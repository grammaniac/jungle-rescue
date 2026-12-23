// Second evaluation, V18-01. A key that stays down while the window is away sends
// repeats on the way back. Does such a repeat start an action by itself?
// Usage: node 01-repeat-after-return.mjs GAME_FOLDER [SUPPORT_FOLDER]
import assert from 'node:assert/strict'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')

const save={format:'jungle-7',current:1,unlocked:5,complete:false,s:Array(30).fill(0).map((_,i)=>i<25?1:0),f:Array(30).fill(0),
  t:Array(30).fill(0).map((_,i)=>i<25?30:0),opts:{cinema:false,quality:'low'}}
// Every press that reaches the game is written down with what it started.
const inner=`
const seen=[],count={call:0,jump:0,act:0,down:0}
{const record=recordEvent,leap=takeOff,press=down
 recordEvent=(...a)=>{if(a[0]==='call')count.call++;return record(...a)}
 takeOff=()=>{const flying=travel>0;leap();if(!flying&&travel>0)count.jump++}
 down=(k,b)=>{count.down++;seen.push(k);return press(k,b)}}
window.go=(n,leg)=>{launch(n,leg);forest.optics.draw=()=>{};Object.assign(count,{call:0,jump:0,act:0,down:0});seen.length=0}
window.clearLog=()=>{hurdles=[]}
window.home=()=>{s=0}
window.look=()=>({mode,type,kind:trek?.leg.kind,area:journey?.i+1,x:trek?trek.p.x:x,at:trek?trek.p.s:s,y:trek?trek.p.y:y,time:t,flying:travel>0,travel,life,hearts:trek?.hearts,
  ...count,seen:seen.join(' '),hint:$('prompt').textContent,guide:trek?.action.guide&&{floor:trek.action.guide.floor,mode:trek.action.guide.mode,call:trek.action.guide.call,ready:trek.action.guide.ready,dx:trek.action.guide.dx,crossing:trek.action.guide.crossing},
  signal:trek?.signal?.id??null,pad:trek?.action.guide.sites?.[0]?.x,held:[...keys].sort().join(' '),edge:[...edge].join(' ')})
window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done(look());next()})
// Climb like a player who taps: towards the mark, E when ready or hanging.
let pilot=0
window.climb=on=>{pilot=on}
{let was=false
 const tick=()=>{requestAnimationFrame(tick)
   if(!pilot||mode!=='play'||trek?.leg.kind!=='ascent')return
   const g=trek.action.guide
   keys.delete('KeyA');keys.delete('KeyD')
   if(g.dx<0)keys.add('KeyA');else if(g.dx>0)keys.add('KeyD')
   const want=(g.mode==='walk'&&g.ready)||(g.mode==='hang'&&!g.crossing)
   if(want&&!was)edge.add('KeyE')
   was=want
 }
 tick()}
window.stopClimb=()=>{pilot=0;keys.delete('KeyA');keys.delete('KeyD')}`

const web=await serve(game)
const browser=await launch()
const about=tools(browser,game)
const out=[]
const say=(...a)=>{out.push(a.join(' '));console.log(...a)}
async function open(){
  const context=await browser.newContext({viewport:{width:1280,height:720}})
  const page=await context.newPage(),errors=watch(page),cdp=await context.newCDPSession(page)
  await page.addInitScript(save=>{localStorage.jungleV7??=save},JSON.stringify(save))
  await probe(page,inner)
  await page.goto(web.url)
  await page.waitForSelector('#play:not([disabled])')
  await cdp.send('Emulation.setFocusEmulationEnabled',{enabled:false})
  const {windowId}=await cdp.send('Browser.getWindowForTarget')
  const windowState=state=>cdp.send('Browser.setWindowBounds',{windowId,bounds:{windowState:state}})
  const hide=hidden=>page.evaluate(hidden=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:hidden})
    document.dispatchEvent(new Event('visibilitychange'))
  },hidden)
  const codes={KeyW:['w',87],KeyA:['a',65],KeyS:['s',83],KeyD:['d',68],KeyJ:['j',74],KeyE:['e',69],KeyR:['r',82],Space:[' ',32],Enter:['Enter',13],ShiftLeft:['Shift',16]}
  const send=(type,code,more)=>cdp.send('Input.dispatchKeyEvent',{type,code,key:codes[code][0],windowsVirtualKeyCode:codes[code][1],...more})
  const p={page,errors,
    look:()=>page.evaluate(()=>look()),frames:n=>page.evaluate(n=>frames(n),n),
    go:(n,leg)=>page.evaluate(([n,leg])=>go(n,leg),[n,leg]),
    press:code=>send('rawKeyDown',code),lift:code=>send('keyUp',code),
    repeat:async(code,n=1)=>{for(let i=0;i<n;i++)await send('rawKeyDown',code,{autoRepeat:true})},
    until:(what,...args)=>page.waitForFunction(what,args,{timeout:60000}).catch(async e=>{throw Error('waited for '+what+' at '+JSON.stringify(await p.look()))}),
    async leave(){await windowState('minimized');await page.waitForFunction(()=>look().mode==='pause');await hide(true);await p.frames(5)},
    async back(){await hide(false);await windowState('normal');await page.waitForFunction(()=>document.hasFocus());await p.frames(5)},
    resumeByKey:async()=>{await send('rawKeyDown','Enter');await send('keyUp','Enter');await page.waitForFunction(()=>look().mode==='play')},
    resumeByMouse:async()=>{await page.click('#panel button:has-text("계속하기")');await page.waitForFunction(()=>look().mode==='play')},
    close:()=>context.close()}
  return p
}

// One case: get ready, hold the key, go away, come back, continue, and let the
// held key repeat. started() tells how often the action began.
async function trial(name,{setup,key,ready,started,resume='resumeByKey',control=false}){
  const p=await open()
  try{
    await setup(p)
    await p.press(key);await p.repeat(key,3)
    if(ready)await ready(p)
    const before=await started(p)
    if(!control){await p.leave();await p.back();await p.repeat(key,2);await p[resume]()}
    const mid=await started(p)
    await p.repeat(key,1);await p.frames(8)
    const once=await started(p)
    await p.repeat(key,3);await p.frames(8)
    const more=await started(p)
    await p.lift(key);await p.frames(3);await p.press(key);await p.frames(8)
    const fresh=await started(p)
    await p.lift(key)
    const state=await p.look()
    say((once-mid?'STARTS BY ITSELF':'quiet           ')+' | '+name+(control?' (control: window never left)':' ('+(resume==='resumeByKey'?'Enter':'mouse')+')')+
      ' | before '+before+', after return '+mid+', one repeat '+once+', three more '+more+', released and pressed again '+fresh+' | '+JSON.stringify({hint:state.hint,seen:state.seen}))
    assert.deepEqual(p.errors,[],name)
    return {name,bug:once-mid>0,before,mid,once,more,fresh}
  }finally{await p.close()}
}

const jumps=async p=>(await p.look()).jump,calls=async p=>(await p.look()).call
const cases=[]
// 1-2: the clear log. Space starts a jump on the key event itself.
const log={setup:async p=>{await p.go(0,1);await p.page.evaluate(()=>clearLog());await p.frames(5)},key:'Space',
  ready:p=>p.until(()=>!look().flying&&look().jump===1),started:jumps}
cases.push(['1-2 log, Space held through the landing',log])
cases.push(['1-2 log, Space held through the landing',{...log,resume:'resumeByMouse'}])
cases.push(['1-2 log, Space held, same repeats',{...log,control:true}])
// 2-1: the candidate already ignores J here.
const duri={setup:async p=>{
  await p.go(1,0);await p.frames(5)
  await p.press('KeyA');await p.until(()=>look().x<look().pad+.3);await p.lift('KeyA')
},key:'KeyJ',ready:async p=>{await p.press('KeyW');await p.until(()=>/^J/.test(look().hint)||look().call>0);await p.lift('KeyW')},started:calls}
cases.push(['2-1 bridge, J held before the mark',duri])
// 17-1: the scaffold. Duri waits for J at the brake.
const scaffold={setup:async p=>{
  await p.go(16,0);await p.frames(5);await p.page.evaluate(()=>climb(1))
  await p.until(()=>look().guide.floor===3&&look().guide.mode!=='walk')
},key:'KeyJ',ready:async p=>{await p.until(()=>look().guide.call);await p.page.evaluate(()=>stopClimb())},started:calls}
cases.push(['17-1 scaffold, J held while climbing to the brake',scaffold])
cases.push(['17-1 scaffold, J held while climbing to the brake',{...scaffold,resume:'resumeByMouse'}])

const only=process.argv[4]
const results=[]
for(const [name,c] of cases)if(!only||name.includes(only))results.push(await trial(name,c))
await browser.close();web.close()
console.log(about)
console.log(results.filter(r=>r.bug).length+' of '+results.length+' cases start an action from a repeat alone')
