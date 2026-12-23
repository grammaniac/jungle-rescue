// Second evaluation, V18-03. Stage 2-1 on upright screens: wherever the call to Duri
// is offered, is Tom on the screen? Measured with the game's own camera, for the
// baseline and the candidate, and photographed at the left end of the call.
// Usage: node 03-camera.mjs GAME_FOLDER SUPPORT_FOLDER [pictures]
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2]),pictures=process.argv[4]
if(pictures)fs.mkdirSync(pictures,{recursive:true})
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const save={format:'jungle-7',current:1,unlocked:0,complete:false,s:[1,...Array(29).fill(0)],f:Array(30).fill(0),t:[30,...Array(29).fill(0)],opts:{cinema:false,quality:'low'}}
const inner=`
window.go=(n,leg)=>{launch(n,leg)}
window.put=(X,S)=>{trek.p.x=X;trek.p.s=S}
window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()})
// Tom as a box of his own size around his feet, and Duri's body where she stands.
const toScreen3=(X,Y,Z)=>{const v=new T.Vector3(X,Y,Z).project(cam);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}
function boxOnScreen(X,S,half,tall){
  const pts=[];for(const a of [-half,half])for(const h of [0,tall])for(const d of [-.2,.2])pts.push(toScreen3(X+a,h,-S+d))
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
  const w=Math.max(0,Math.min(r,innerWidth)-Math.max(l,0)),h=Math.max(0,Math.min(b,innerHeight)-Math.max(t,0))
  return {left:Math.round(l),right:Math.round(r),top:Math.round(t),bottom:Math.round(b),part:+(w*h/((r-l)*(b-t))).toFixed(2)}
}
window.look=()=>{
  const q=trek.action.guide.sites[0],p=trek.p,duri=q.rope?.animal
  return {x:+p.x.toFixed(2),s:+p.s.toFixed(2),pad:[q.x,q.s],hint:$('prompt').textContent,call:/^(J|\\[호출\\])/.test($('prompt').textContent),called:!!q.called,
    tom:boxOnScreen(p.x,p.s,.34,1.8),neck:toScreen3(p.x,1.5,-p.s).map(Math.round),duri:duri?boxOnScreen(duri.position.x,-duri.position.z,.45,1.2):null,aspect:+cam.aspect.toFixed(3)}
}`
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const sizes=[[360,800],[390,844],[412,915],[360,640],[320,568],[280,653],[344,882],[768,1024],[820,1180]]
const table=[]
for(const [width,height] of sizes){
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(save=>{localStorage.jungleV7??=save},JSON.stringify(save))
  await probe(page,inner)
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  await page.evaluate(()=>go(1,0));await page.evaluate(()=>frames(8))
  const {pad}=await page.evaluate(()=>look())
  // Along the row of the mark, from the wall on the left to the right end of the call.
  const row=[]
  for(let X=-3.88;X<=pad[0]+1.7;X+=.12){
    await page.evaluate(([X,S])=>put(X,S),[X,pad[1]]);await page.evaluate(()=>frames(2))
    row.push(await page.evaluate(()=>look()))
  }
  const offered=row.filter(r=>r.call)
  const worst=offered.reduce((a,b)=>a.tom.part<=b.tom.part?a:b)
  const cut=offered.filter(r=>r.tom.part<.999)
  table.push({screen:width+'×'+height,aspect:worst.aspect,callFrom:offered[0].x,callTo:offered.at(-1).x,leastOfTom:worst.tom.part,atX:worst.x,neckAtLeftEnd:offered[0].neck[0],
    cutBelow:cut.length?Math.max(...cut.map(r=>r.x)):null,duriAtLeftEnd:offered[0].duri?.part??'—',duriAtMark:row.reduce((a,b)=>Math.abs(b.x-pad[0])<Math.abs(a.x-pad[0])?b:a).duri?.part??'—'})
  if(pictures&&(width===360&&height===800||width===344)){
    // The left end of the call, where a player can walk: the wall is at x = -3.88.
    await page.evaluate(([X,S])=>put(X,S),[offered[0].x,pad[1]]);await page.evaluate(()=>frames(6))
    const at=await page.evaluate(()=>look())
    await page.screenshot({path:path.join(pictures,'left-end-'+width+'x'+height+'.png')})
    console.log('photo '+width+'×'+height+': x '+at.x+', s '+at.s+', "'+at.hint+'", Tom on screen '+at.tom.part+', neck at '+at.neck[0]+' px')
  }
  assert.deepEqual(errors,[]);await context.close()
}
console.table(table)
console.log(about)
await browser.close();web.close()
