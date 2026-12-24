// The re-check, follow-up of V18-03. Stage 2-1: does the view move in one piece while Tom
// walks on along the path, past the bridge?
// 1 · Tom is put on every hundredth of the path and the view is asked where it stands.
//     A view without a jump moves a little each time. On the bridge a walking Tom stays
//     within 1.62 of the middle; further out he is in the water, or in a jump.
// 2 · The real thing: Duri lowers the bridge, Tom walks over it with W, 60 pictures a second.
//     The view moves a little in every picture then. A jump is one picture that stands out:
//     more than 0.2 and more than twice the next largest move.
// Usage: node 03-camera-step.mjs GAME_FOLDER SUPPORT_FOLDER
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const save={format:'jungle-7',current:1,unlocked:0,complete:false,s:[1,...Array(29).fill(0)],f:Array(30).fill(0),t:[30,...Array(29).fill(0)],opts:{cinema:false,quality:'low'}}
const inner=`
window.go=(n,leg)=>{launch(n,leg)}
window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()})
window.path=(X,from,to,step)=>{
  const out=[],p=trek.p
  for(let S=from;S<=to+1e-9;S+=step){
    p.x=X;p.s=S;trek.action.view(cam,0)
    out.push({s:+S.toFixed(3),back:cam.position.z+S,high:cam.position.y,side:cam.position.x})
  }
  return out
}
// The game's own steps without drawing, with W held.
window.lower=()=>{
  const q=trek.action.guide.sites[0],p=trek.p,draw=forest.optics.draw;forest.optics.draw=()=>{}
  p.x=q.x;p.s=q.s;keys.clear();edge.clear();edge.add('KeyJ')
  let i=0
  for(;i<2400&&trek.action.guide.n<1;i++){step(1/120);edge.clear()}
  forest.optics.draw=draw;return {steps:i,n:trek.action.guide.n,at:p.s}
}
window.walk=(X,to)=>{
  const p=trek.p,draw=forest.optics.draw,out=[];forest.optics.draw=()=>{}
  p.x=X
  for(let i=0;i<600&&p.s<to&&mode==='play';i++){
    keys.clear();edge.clear();keys.add('KeyW');step(1/120);keys.clear();keys.add('KeyW');step(1/120);render(1/60)
    out.push({s:p.s,x:p.x,back:cam.position.z+p.s,high:cam.position.y,side:cam.position.x})
  }
  keys.clear();forest.optics.draw=draw;return out
}
window.mark=()=>{const q=trek.action.guide.sites[0];return [q.x,q.s,trek.leg?.length||0]}`
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const rows=[],walks=[]
for(const [width,height] of [[344,882],[280,653],[360,800],[390,844],[412,915],[540,960],[768,1024],[1024,768],[1024,1024],[1280,720]]){
  const touch=width<1000
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(save=>{localStorage.jungleV7??=save},JSON.stringify(save))
  await probe(page,inner)
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  await page.evaluate(()=>go(1,0));await page.evaluate(()=>frames(8))
  const [mx,ms]=await page.evaluate(()=>mark())
  for(const X of [-1.6,-.8,0,.8,1.6]){
    await page.evaluate(()=>go(1,0));await page.evaluate(()=>frames(4))
    const down=await page.evaluate(()=>lower())
    const list=await page.evaluate(([X,to])=>walk(X,to),[X,ms+5.5])
    let worst={jump:-1,at:0,back:[0,0]},usual=[]
    for(let i=1;i<list.length;i++){
      const a=list[i-1],b=list[i],jump=Math.hypot(b.back-a.back,b.high-a.high,b.side-a.side);usual.push(jump)
      if(jump>worst.jump)worst={jump,at:b.s,back:[a.back,b.back],x:b.x}
    }
    usual.sort((a,b)=>a-b)
    walks.push({screen:width+'×'+height,'Tom walks at x':X,'bridge down':down.n>0,pictures:list.length,'ends at s':+list.at(-1).s.toFixed(2),
      'largest move of the view in one picture':+worst.jump.toFixed(3),'second largest':+usual.at(-2).toFixed(3),'at s':+worst.at.toFixed(2),'past the mark by':+(worst.at-ms).toFixed(2),
      distance:worst.back.map(n=>n.toFixed(2)).join(' → '),verdict:worst.jump>.2&&worst.jump>2*usual.at(-2)?'JUMPS':'—'})
  }
  for(const X of [-3.88,-1.62,0,1.62,3.88]){
    const list=await page.evaluate(([X,from,to])=>path(X,from,to,.01),[X,.5,ms+6])
    let worst={jump:-1,at:0,back:[0,0],high:[0,0],side:[0,0]}
    for(let i=1;i<list.length;i++){
      const a=list[i-1],b=list[i],jump=Math.hypot(b.back-a.back,b.high-a.high,b.side-a.side)
      if(jump>worst.jump)worst={jump,at:b.s,back:[a.back,b.back],high:[a.high,b.high],side:[a.side,b.side]}
    }
    const f=v=>v.map(n=>n.toFixed(2)).join(' → ')
    rows.push({screen:width+'×'+height,'Tom at x':X,'largest move of the view for 0.01 of path':+worst.jump.toFixed(3),'at s':worst.at,'past the mark by':+(worst.at-ms).toFixed(2),
      distance:f(worst.back),height:f(worst.high),verdict:worst.jump>.05?'JUMPS':'—',faults:errors.length})
  }
  await context.close()
}
await browser.close();web.close()
console.log('1 · Tom put on every hundredth of the path')
console.table(rows)
console.log(rows.filter(r=>r.verdict!=='—').length+' of '+rows.length+' lines see the view jump')
console.log('2 · Tom walks over the lowered bridge')
console.table(walks)
console.log(walks.filter(r=>r.verdict!=='—').length+' of '+walks.length+' walks see the view jump')
console.log(about)
