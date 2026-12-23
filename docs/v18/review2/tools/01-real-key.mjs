// Second evaluation, V18-01 with a real key held down on an X11 display: the X server
// repeats it, another window takes the focus by a mouse click, and a click on
// "계속하기" brings the game back. Nothing here is a synthetic repeat.
// Usage: DISPLAY=:99 node 01-real-key.mjs GAME_FOLDER SUPPORT_FOLDER AWAY_MS [key] [case]
import path from 'node:path'
import {execFileSync,spawn} from 'node:child_process'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]),away=+process.argv[4]||3000
const key=process.argv[5]||'space',which=process.argv[6]||'log',how=process.argv[7]||'mouse'
const {probe,serve}=await import(support+'/tests/support/browser.mjs')
const {createRequire}=await import('node:module')
const {chromium}=createRequire(import.meta.url)('playwright')
const x=(...a)=>execFileSync('xdotool',a,{encoding:'utf8'}).trim()
const sleep=ms=>new Promise(r=>setTimeout(r,ms))

const save={format:'jungle-7',current:1,unlocked:5,complete:false,s:Array(30).fill(0).map((_,i)=>i<25?1:0),f:Array(30).fill(0),
  t:Array(30).fill(0).map((_,i)=>i<25?30:0),opts:{cinema:false,quality:'low'}}
const inner=`
const count={call:0,jump:0}
{const record=recordEvent,leap=takeOff
 recordEvent=(...a)=>{if(a[0]==='call')count.call++;return record(...a)}
 takeOff=()=>{const flying=travel>0;leap();if(!flying&&travel>0)count.jump++}}
window.go=(n,leg)=>{launch(n,leg);forest.optics.draw=()=>{};hurdles=[];Object.assign(count,{call:0,jump:0})}
window.look=()=>({mode,x:trek?trek.p.x:x,at:trek?trek.p.s:s,flying:travel>0,...count,hint:$('prompt').textContent,held:[...keys].sort().join(' '),
  pad:trek?.action.guide.sites?.[0]?.x,focus:document.hasFocus(),hidden:document.hidden})
window.place=(X,S)=>{trek.p.x=X;trek.p.s=S}`

const web=await serve(game)
const browser=await chromium.launch({headless:false,args:['--window-position=0,0','--window-size=1000,720','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-first-run']})
const context=await browser.newContext({viewport:null})
const page=await context.newPage(),cdp=await context.newCDPSession(page)
await page.addInitScript(save=>{
  localStorage.jungleV7??=save
  window.keylog=[]
  for(const type of ['keydown','keyup'])addEventListener(type,e=>keylog.push([Math.round(performance.now()),type==='keydown'?'down':'up',e.code,e.repeat?'repeat':'']),true)
  for(const type of ['blur','focus'])addEventListener(type,()=>keylog.push([Math.round(performance.now()),type,'','']))
  addEventListener('pointerdown',e=>{window.lastPointer=[e.clientX,e.clientY,e.screenX,e.screenY]},true)
},JSON.stringify(save))
await probe(page,inner)
await page.goto(web.url)
await page.waitForSelector('#play:not([disabled])')
await cdp.send('Emulation.setFocusEmulationEnabled',{enabled:false})
if(which==='log')await page.evaluate(()=>go(0,1))
else{await page.evaluate(()=>go(1,0));await page.evaluate(()=>place(look().pad,6))}
// The other window first, so that it does not take the keyboard later by itself.
const term=spawn('xterm',['-geometry','30x8+1010+40'],{stdio:'ignore'});await sleep(1200)
// Where the page lies on the screen, from one real click. It also gives the game the keyboard.
x('mousemove','500','500');x('click','1');await sleep(400)
const [cx,cy,sx,sy]=await page.evaluate(()=>lastPointer)
const toScreen=(X,Y)=>[String(Math.round(X+sx-cx)),String(Math.round(Y+sy-cy))]
const resumeBox=()=>page.locator('#panel button:has-text("계속하기")').boundingBox()
if(await page.evaluate(()=>look().mode==='pause')){const b=await resumeBox();x('mousemove',...toScreen(b.x+b.width/2,b.y+b.height/2));x('click','1');await sleep(500)}
const note=async label=>console.log(label.padEnd(40),JSON.stringify(await page.evaluate(()=>look())))
await page.evaluate(()=>{keylog.length=0})
await note('ready')
x('keydown',key);await sleep(1500)
await note('key down for 1.5 s')
// Another window takes the keyboard by a mouse click. The key stays down.
x('mousemove','1080','90');x('click','1');await sleep(away)
await note('other window for '+away+' ms')
if(how==='mouse'){
  const box=await resumeBox()
  x('mousemove',...toScreen(box.x+box.width/2,box.y+box.height/2));x('click','1');await sleep(1500)
  await note('clicked 계속하기, key still down')
}else{
  // Back by a click beside the dialog, then Enter on the keyboard.
  x('mousemove',...toScreen(40,300));x('click','1');await sleep(700)
  await note('window back, key still down')
  x('key','Return');await sleep(1500)
  await note('Enter pressed, key still down')
}
x('keyup',key);await sleep(300)
x('keydown',key);await sleep(120);x('keyup',key);await sleep(900)
await note('released and pressed again')
const log=await page.evaluate(()=>keylog)
// Shorten runs of repeats.
const lines=[];let run=0
for(const [t,kind,code,rep] of log){
  if(rep){run++;continue}
  if(run){lines.push('      … '+run+' repeats');run=0}
  lines.push(String(t).padStart(7)+' ms  '+kind+' '+code)
}
if(run)lines.push('      … '+run+' repeats')
console.log(lines.join('\n'))
console.log('Chromium '+browser.version()+' headed on X11, key '+key+', case '+which+', back by '+how+', away '+away+' ms')
term.kill();await browser.close();web.close()
