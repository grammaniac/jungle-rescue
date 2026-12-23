// Second evaluation, V18-01, the everyday case with a real key on X11: at the gate of
// 1-1 the player presses E a little long. The next section is the log of 1-2.
// Usage: DISPLAY=:99 node 01-real-key-gate.mjs GAME_FOLDER SUPPORT_FOLDER HOLD_MS
import path from 'node:path'
import {execFileSync} from 'node:child_process'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]),hold=+process.argv[4]||1000
const {probe,serve}=await import(support+'/tests/support/browser.mjs')
const {createRequire}=await import('node:module')
const {chromium}=createRequire(import.meta.url)('playwright')
const x=(...a)=>execFileSync('xdotool',a,{encoding:'utf8'}).trim()
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const save={format:'jungle-7',current:0,unlocked:0,complete:false,s:Array(30).fill(0),f:Array(30).fill(0),t:Array(30).fill(0),opts:{cinema:false,quality:'low'}}
const inner=`
const count={jump:0}
{const leap=takeOff;takeOff=()=>{const flying=travel>0;leap();if(!flying&&travel>0)count.jump++}}
window.go=(n,leg)=>{launch(n,leg);forest.optics.draw=()=>{}}
window.look=()=>({mode,type,area:journey?.i+1,at:trek?trek.p.s:s,flying:travel>0,...count,hint:$('prompt').textContent,held:[...keys].sort().join(' '),focus:document.hasFocus()})
window.spot=()=>{const g=trek?.action.guide;if(!g?.q||!g.sites)return null;const gate=!g.sites.includes(g.q);return [g.q.x,g.q.s-(gate?1:0),gate]}
window.put=(X,S)=>{trek.p.x=X;trek.p.s=S}`
const web=await serve(game)
const browser=await chromium.launch({headless:false,args:['--window-position=0,0','--window-size=1000,720','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-first-run']})
const context=await browser.newContext({viewport:null})
const page=await context.newPage(),cdp=await context.newCDPSession(page)
await page.addInitScript(save=>{
  localStorage.jungleV7??=save
  window.keylog=[]
  for(const type of ['keydown','keyup'])addEventListener(type,e=>keylog.push([Math.round(performance.now()),type==='keydown'?'down':'up',e.code,e.repeat?'repeat':'']),true)
},JSON.stringify(save))
await probe(page,inner)
await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
await cdp.send('Emulation.setFocusEmulationEnabled',{enabled:false})
await page.evaluate(()=>go(0,0))
x('mousemove','500','400');x('click','1');await sleep(400)
if(await page.evaluate(()=>look().mode==='pause')){x('key','Return');await sleep(400)}
// The clues are read with short real presses of E.
for(let i=0;i<12;i++){
  const at=await page.evaluate(()=>spot())
  if(!at||at[2])break
  await page.evaluate(([X,S])=>put(X,S),at);await sleep(150)
  x('key','e');await sleep(700)
}
const gate=await page.evaluate(()=>spot())
await page.evaluate(([X,S])=>put(X,S),gate);await sleep(200)
await page.evaluate(()=>{keylog.length=0})
console.log('at the gate            ',JSON.stringify(await page.evaluate(()=>look())))
x('keydown','e');await sleep(hold);x('keyup','e');await sleep(1500)
console.log('E held for '+hold+' ms      ',JSON.stringify(await page.evaluate(()=>look())))
const log=await page.evaluate(()=>keylog)
console.log(log.map(([t,kind,code,rep])=>t+' '+kind+' '+code+(rep?' repeat':'')).join(' | '))
console.log('Chromium '+browser.version()+' headed on X11, repeat delay of this display 660 ms')
await browser.close();web.close()
