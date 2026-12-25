// V18-14 with a real mouse and real keys on an X11 display. 탐험 (explore), 1-2, the log:
// Tom walks on with W and falls, W is let go, "다시 도전" is clicked with the mouse. The game
// waits. Then one jump and nothing else:
//   click   one click of the mouse on the 점프 button of the screen
//   space   one short press of Space
//   e       one short press of E
//   held    E goes down while the dialog is open and stays down through the new try, so
//           the display repeats it. No repeat may end the wait or start a jump (V18-01).
//           Let go and pressed anew, E takes Tom off.
// Nothing here is a synthetic event: the X server sends every key and every click.
// Usage: DISPLAY=:99 node 14-real-key.mjs GAME_FOLDER SUPPORT_FOLDER [click space e held]
import path from 'node:path'
import {execFileSync} from 'node:child_process'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const cases=process.argv.slice(4).length?process.argv.slice(4):['click','space','e','held']
const {probe,serve,tools}=await import(support+'/tests/support/browser.mjs')
const {createRequire}=await import('node:module')
const {chromium}=createRequire(import.meta.url)('playwright')
const x=(...a)=>execFileSync('xdotool',a,{encoding:'utf8'}).trim()
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const save={format:'jungle-7',current:0,unlocked:5,complete:false,s:Array(30).fill(0).map((_,i)=>i<25?1:0),f:Array(30).fill(0),
  t:Array(30).fill(0).map((_,i)=>i<25?30:0),opts:{cinema:false,quality:'low',difficulty:'explore'}}
const inner=`
const count={fail:0,jump:0,top:0,air:0,frame:0}
{const record=recordEvent,leap=takeOff
 recordEvent=(...a)=>{if(a[0]==='fail')count.fail++;return record(...a)}
 takeOff=()=>{const before=travel;leap();if(!before&&travel)count.jump++}
 $('jumpNow').onclick=()=>{focusGame();takeOff()}}
// The highest point of Tom and the frames in the air, frame by frame.
{const watch=()=>{count.frame++;count.top=Math.max(count.top,y||0);if(y>0)count.air++;requestAnimationFrame(watch)};watch()}
// The picture effects cost most of a frame where the browser draws without a graphics card.
// A new try builds the section anew, so they are switched off again after it.
window.light=()=>{forest.optics.draw=()=>{}}
window.go=(n,leg)=>{launch(n,leg);light();Object.assign(count,{fail:0,jump:0,top:0,air:0})}
window.fresh=()=>Object.assign(count,{jump:0,top:0,air:0})
window.look=()=>({mode,type,difficulty,at:+s.toFixed(2),frame:count.frame,fails:count.fail,jumps:count.jump,top:+count.top.toFixed(2),air:count.air,waiting:!!field?.waitingForInput,
  left:+(travel||0).toFixed(2),height:+(y||0).toFixed(2),button:$('jumpLabel').textContent,held:[...keys].sort().join(' '),focus:document.hasFocus(),
  toast:$('toast').hidden?'':$('toast').textContent,dialog:$('modal').hidden?'':$('panel').querySelector('h2')?.textContent||'dialog'})`
const web=await serve(game)
const say=o=>(o.waiting?'waits':'goes on')+', '+o.jumps+' jump'+(o.jumps===1?'':'s')+', '+o.left.toFixed(2)+' s of the jump left, height '+o.height.toFixed(2)+', button "'+o.button+'"'
console.log('input | section | after the fall | back in play, half a second later | right after the input | in the end | keys that the page got | not as expected')
let wrong=0,about=''
for(const which of cases){
  const browser=await chromium.launch({headless:false,args:['--window-position=0,0','--window-size=1000,720','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-first-run']})
  about=tools(browser,game)
  const context=await browser.newContext({viewport:null})
  const page=await context.newPage(),cdp=await context.newCDPSession(page)
  let row
  try{
    await page.addInitScript(save=>{
      localStorage.jungleV7??=save
      window.keylog=[]
      for(const type of ['keydown','keyup'])addEventListener(type,e=>keylog.push([type==='keydown'?'down':'up',e.code,e.repeat?'repeat':'',window.look?.().frame]),true)
      addEventListener('pointerdown',e=>{window.lastPointer=[e.clientX,e.clientY,e.screenX,e.screenY];keylog.push(['click',e.target?.id||e.target?.textContent?.trim().slice(0,8)||'','' ])},true)
    },JSON.stringify(save))
    await probe(page,inner)
    await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
    await cdp.send('Emulation.setFocusEmulationEnabled',{enabled:false})
    await page.evaluate(()=>go(0,1))
    // Where the page lies on the screen, from one real click. It also gives the game the keyboard.
    x('mousemove','500','300');x('click','1');await sleep(500)
    const [cx,cy,sx,sy]=await page.evaluate(()=>lastPointer)
    const click=async locator=>{
      const b=await locator.boundingBox()
      x('mousemove',String(Math.round(b.x+b.width/2+sx-cx)),String(Math.round(b.y+b.height/2+sy-cy)));await sleep(120);x('click','1')
    }
    const look=()=>page.evaluate(()=>look())
    // The section anew, so that the first click has left nothing behind.
    await page.evaluate(()=>go(0,1));await sleep(400)
    if((await look()).mode==='pause'){await click(page.locator('#panel button:has-text("계속하기")'));await sleep(500)}
    const began=await look()
    // On along the log until Tom is in the water, then W is let go.
    x('keydown','w')
    await page.waitForFunction(()=>look().fails>0,null,{timeout:120000})
    x('keyup','w')
    await page.waitForSelector('#panel button:has-text("다시 도전")',{timeout:60000})
    await sleep(300)
    const fell=await look()
    if(which==='held'){x('keydown','e');await sleep(1200)}
    await page.evaluate(()=>{keylog.length=0})
    await click(page.locator('#panel button:has-text("다시 도전")'))
    await page.waitForFunction(()=>look().mode==='play',null,{timeout:60000})
    await page.evaluate(()=>light())
    await sleep(500);await page.evaluate(()=>fresh())
    const back=await look()
    let right,between=''
    // A short press: down for 90 ms. How many frames the page drew meanwhile is counted
    // from its own record of the key going down and up.
    const press=async key=>{x('keydown',key);await sleep(90);x('keyup',key);await sleep(30)}
    if(which==='click'){await click(page.locator('#jumpNow'));await sleep(60);right=await look()}
    else if(which==='space'){await press('space');right=await look()}
    else if(which==='e'){await press('e');right=await look()}
    else{
      // E is still down. The display goes on repeating it for a second and a half.
      await sleep(1500)
      const during=await look()
      x('keyup','e');await sleep(400)
      const free=await look()
      between='E down since the dialog, 1.5 s of repeats: '+say(during)+' · let go: '+say(free)
      var quiet=during.waiting&&!during.jumps&&!during.top&&free.waiting&&!free.jumps
      await page.evaluate(()=>fresh())
      await press('e');right=await look()
    }
    // A jump takes 0.8 s of the game. Nothing else is pressed while it lasts.
    await page.waitForFunction(()=>look().jumps>0&&look().left===0,null,{timeout:20000}).catch(()=>{})
    await sleep(300)
    const end=await look()
    const log=await page.evaluate(()=>keylog)
    const short=[];let run=0
    let wentDown,drawn=''
    for(const [kind,code,rep,frame] of log){
      if(rep){run++;continue}
      if(run){short.push(run+' repeats');run=0}
      short.push(kind+' '+code)
      // The last press: the frames that the page drew between its down and its up.
      if(kind==='down')wentDown=frame
      if(kind==='up'&&wentDown!==undefined)drawn=', '+(frame-wentDown)+' frame'+(frame-wentDown===1?'':'s')+' drawn while the last press was down'
    }
    if(run)short.push(run+' repeats')
    const landed=end.top>1&&end.left===0&&end.height===0&&!end.waiting&&end.mode==='play'&&end.button==='점프'
    const verdict=!back.waiting?'THE GAME DID NOT WAIT':which==='held'&&!quiet?'A REPEAT ENDED THE WAIT':landed&&end.jumps===1?'—':landed?'JUMPED '+end.jumps+' TIMES':end.top>0?'DID NOT LAND':'STAYS ON THE GROUND'
    row=[{click:'the 점프 button of the screen, one click of the mouse',space:'Space, one short press',e:'E, one short press',held:'E held down through the new try, then let go and pressed anew'}[which],
      began.type+' in '+began.difficulty+(began.focus?'':' (THE PAGE HAS NO KEYBOARD)'),fell.dialog+' → "다시 도전"',
      'at '+back.at+(back.waiting?', waiting':', NOT waiting')+' · "'+back.toast.slice(-22)+'"',
      (between?between+' · pressed anew: ':'')+say(right),say(end)+', highest '+end.top.toFixed(2)+', '+end.air+' frames in the air',short.join(', ')+drawn,verdict]
    if(verdict!=='—')wrong++
  }catch(fault){
    wrong++
    row=[which,'','','','','','','THE CHECK ITSELF FAILED: '+String(fault.message||fault).split('\n')[0].slice(0,160)]
    try{x('keyup','w');x('keyup','e');x('keyup','space')}catch{}
  }
  console.log(row.join(' | '))
  await browser.close()
}
web.close()
console.log(wrong+' of '+cases.length+' inputs are not as expected')
console.log(about.replace('Chromium','Chromium headed on X11,')+' · real keys and clicks from the X server')
process.exit(wrong?1:0)
