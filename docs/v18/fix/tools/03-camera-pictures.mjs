// Pictures of stage 2-1 with Tom at the left end of the call circle, and in the middle of the call.
// Usage: node 03-camera-pictures.mjs GAME_FOLDER SUPPORT_FOLDER PICTURES NAME
import fs from 'node:fs'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]),pictures=process.argv[4],name=process.argv[5]
fs.mkdirSync(pictures,{recursive:true})
const {launch,probe,serve,watch}=await import(support+'/tests/support/browser.mjs')
const save={format:'jungle-7',current:1,unlocked:0,complete:false,s:[1,...Array(29).fill(0)],f:Array(30).fill(0),t:[30,...Array(29).fill(0)],opts:{cinema:false,quality:'low'}}
const inner=`
window.go=(n,leg)=>{launch(n,leg)}
window.put=(X,S)=>{trek.p.x=X;trek.p.s=S}
window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()})
window.mark=()=>{const q=trek.action.guide.sites[0];return [q.x,q.s]}
window.age=()=>trek.action.guide.sites[0].called?trek.action.guide.time:-1`
const web=await serve(game),browser=await launch()
for(const [width,height] of [[360,800],[1024,768]]){
  const touch=width<1000&&width<height
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const page=await context.newPage();watch(page)
  await page.addInitScript(save=>{localStorage.jungleV7??=save},JSON.stringify(save))
  await probe(page,inner)
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  await page.evaluate(()=>go(1,0));await page.evaluate(()=>frames(10))
  const [x,s]=await page.evaluate(()=>mark())
  await page.evaluate(([X,S])=>put(X,S),[x-1.66,s]);await page.evaluate(()=>frames(6))
  await page.screenshot({path:path.join(pictures,`${name}-${width}x${height}-left-end.png`)})
  await page.keyboard.press('KeyJ')
  // Duri heaves about half a second after the call.
  const from=Date.now();while(Date.now()-from<650)await page.evaluate(()=>frames(1))
  await page.screenshot({path:path.join(pictures,`${name}-${width}x${height}-heave.png`)})
  await context.close()
}
await browser.close();web.close()
