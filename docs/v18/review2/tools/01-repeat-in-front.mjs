// Second evaluation, V18-01, wider scope. The window never loses the keyboard here.
// The game itself forgets the pressed keys at a fall, at the next section and at a
// pause. Does the repeat of a key that is still down start an action there?
// Usage: node 01-repeat-in-front.mjs GAME_FOLDER SUPPORT_FOLDER
import assert from 'node:assert/strict'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const save={format:'jungle-7',current:1,unlocked:5,complete:false,s:Array(30).fill(0).map((_,i)=>i<25?1:0),f:Array(30).fill(0),
  t:Array(30).fill(0).map((_,i)=>i<25?30:0),opts:{cinema:false,quality:'low'}}
const inner=`
const count={call:0,jump:0,fail:0,toggles:0}
{const record=recordEvent,leap=takeOff
 recordEvent=(...a)=>{if(a[0]==='call')count.call++;if(a[0]==='fail')count.fail++;return record(...a)}
 takeOff=()=>{const flying=travel>0;leap();if(!flying&&travel>0)count.jump++}}
window.go=(n,leg)=>{launch(n,leg);forest.optics.draw=()=>{};Object.assign(count,{call:0,jump:0,fail:0,toggles:0})}
window.look=()=>({mode,type,state,kind:trek?.leg.kind,area:journey?.i+1,x:trek?trek.p.x:x,at:trek?trek.p.s:s,time:t,flying:travel>0,life,hearts:trek?.hearts,...count,
  hint:$('prompt').textContent,held:[...keys].sort().join(' '),on:type==='weight'&&on?on.map(Number).join(''):'',pads:type==='weight'?objects.map(o=>+o.position.x.toFixed(2)).join(' '):'',
  drum:trek?.leg.kind==='drums'?JSON.stringify(trek.action.guide):''})
window.spot=()=>{const g=trek?.action.guide;if(!g?.q||!g.sites)return null;const gate=!g.sites.includes(g.q);return [g.q.x,g.q.s-(gate?1:0),gate]}
window.put=(X,S)=>{if(trek){trek.p.x=X;trek.p.s=S}else{x=X;s=S}}
window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done(look());next()})`

const web=await serve(game),browser=await launch(),about=tools(browser,game)
async function open(){
  const context=await browser.newContext({viewport:{width:1280,height:720}})
  const page=await context.newPage(),errors=watch(page),cdp=await context.newCDPSession(page)
  await page.addInitScript(save=>{localStorage.jungleV7??=save},JSON.stringify(save))
  await probe(page,inner)
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  const codes={KeyW:['w',87],KeyA:['a',65],KeyS:['s',83],KeyD:['d',68],KeyJ:['j',74],KeyE:['e',69],KeyR:['r',82],Space:[' ',32],Enter:['Enter',13],Escape:['Escape',27]}
  const send=(type,code,more)=>cdp.send('Input.dispatchKeyEvent',{type,code,key:codes[code][0],windowsVirtualKeyCode:codes[code][1],...more})
  const p={page,errors,look:()=>page.evaluate(()=>look()),frames:n=>page.evaluate(n=>frames(n),n),
    go:(n,leg)=>page.evaluate(([n,leg])=>go(n,leg),[n,leg]),put:(x,s)=>page.evaluate(([x,s])=>put(x,s),[x,s]),
    press:code=>send('rawKeyDown',code),lift:code=>send('keyUp',code),
    repeat:async(code,n=1)=>{for(let i=0;i<n;i++)await send('rawKeyDown',code,{autoRepeat:true})},
    until:(what,...args)=>page.waitForFunction(what,args,{timeout:40000}).catch(async e=>{throw Error('waited for '+what+' at '+JSON.stringify(await p.look()))}),
    close:()=>context.close()}
  return p
}
const results=[]
const report=(name,bug,detail)=>{results.push(bug);console.log((bug?'STARTS BY ITSELF':'quiet           ')+' | '+name+' | '+detail)}

// A. 1-2: jump sideways off the log with Space still down. After the fall Tom
// stands at the start again. The key repeats.
{
  const p=await open()
  await p.go(0,1);await p.frames(5)
  await p.press('KeyW');await p.until(()=>look().at>4.4);await p.lift('KeyW')
  await p.press('KeyD');await p.press('Space');await p.repeat('Space',2)
  await p.until(()=>look().fail>0)
  await p.lift('KeyD')
  const fell=await p.look()
  // The defeat dialog is answered with the mouse. Space is still down and repeats.
  await p.page.waitForSelector('#panel button',{timeout:20000})
  const label=await p.page.locator('#panel button:not(#close)').first().textContent()
  await p.repeat('Space',2)
  await p.page.locator('#panel button:not(#close)').first().click()
  await p.until(()=>look().mode==='play')
  const again=await p.look()
  await p.repeat('Space',1);await p.frames(6)
  const after=await p.look()
  report('1-2 log: fall with Space still down, start again',after.jump>again.jump,'jumps before the fall '+fell.jump+', after "'+label.trim()+'" by mouse '+again.jump+', after one repeat '+after.jump+' (at '+after.at.toFixed(2)+')')
  await p.lift('Space');assert.deepEqual(p.errors,[]);await p.close()
}
// B. 3-3: two scales. E puts a weight on. The game is paused and continued with the
// mouse while E is still down.
{
  const p=await open()
  await p.go(2,2);await p.frames(5)
  const pads=(await p.look()).pads.split(' ').map(Number)
  await p.put(pads[0],2);await p.frames(3)
  await p.press('KeyE');await p.repeat('KeyE',2);await p.frames(4)
  const set=await p.look()
  await p.page.click('#pause');await p.until(()=>look().mode==='pause')
  await p.repeat('KeyE',2)
  await p.page.click('#panel button:has-text("계속하기")');await p.until(()=>look().mode==='play')
  await p.repeat('KeyE',1);await p.frames(6)
  const after=await p.look()
  report('3-3 scales: E still down through pause and 계속하기 (mouse)',after.on!==set.on,'weights after the press '+set.on+', after one repeat '+after.on+' | '+after.hint)
  await p.lift('KeyE');assert.deepEqual(p.errors,[]);await p.close()
}
// C. 1-1 to 1-2: the last clue is read with E, the gate is passed with E still down.
{
  const p=await open()
  await p.go(0,0);await p.frames(5)
  // Walk the section as a player would, but fast: stand on each mark and press E.
  for(let i=0;i<12&&(await p.look()).area===1;i++){
    const at=await p.page.evaluate(()=>window.spot?.())
    if(!at)break
    await p.put(at[0],at[1]);await p.frames(3)
    if(at[2]){await p.press('KeyE');await p.repeat('KeyE',2);await p.frames(4);break}
    await p.press('KeyE');await p.frames(3);await p.lift('KeyE');await p.frames(20)
  }
  await p.until(()=>look().area===2&&look().mode==='play')
  const start=await p.look()
  await p.repeat('KeyE',1);await p.frames(6)
  const after=await p.look()
  report('1-1 to 1-2: E still down at the gate, next section',after.jump>start.jump,'jumps at the start of the log '+start.jump+', after one repeat '+after.jump)
  await p.lift('KeyE');assert.deepEqual(p.errors,[]);await p.close()
}
await browser.close();web.close()
console.log(about)
console.log(results.filter(Boolean).length+' of '+results.length+' cases start an action from a repeat alone, with the window in front all the time')
