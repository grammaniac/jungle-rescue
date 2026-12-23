// After the fix of V18-03. Stage 2-1: Tom's and Duri's real models on the screen, over
// everywhere Tom can walk before the call, through a jump and through the call itself.
// Usage: node 03-camera-models.mjs GAME_FOLDER SUPPORT_FOLDER [pictures] [first size] [number of sizes]
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2]),pictures=process.argv[4]&&process.argv[4]!=='-'?process.argv[4]:''
if(pictures)fs.mkdirSync(pictures,{recursive:true})
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const save={format:'jungle-7',current:1,unlocked:0,complete:false,s:[1,...Array(29).fill(0)],f:Array(30).fill(0),t:[30,...Array(29).fill(0)],opts:{cinema:false,quality:'low'}}
const inner=`
window.go=(n,leg)=>{launch(n,leg)}
window.put=(X,S)=>{trek.p.x=X;trek.p.s=S}
window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()})
window.measure=()=>{
  const corner=new T.Vector3()
  // The outline itself: every corner of every visible part, as the screen shows it.
  const rect=o=>{
    o.updateWorldMatrix(true,true)
    let l=1e9,r=-1e9,top=1e9,bottom=-1e9,count=0
    const innerWidth=window.innerWidth,innerHeight=window.innerHeight
    const walk=m=>{
      if(!m.visible)return
      const at=m.isMesh&&m.geometry.attributes.position
      if(at)for(let i=0;i<at.count;i++){
        corner.fromBufferAttribute(at,i).applyMatrix4(m.matrixWorld).project(cam);count++
        const X=(corner.x+1)/2*innerWidth,Y=(1-corner.y)/2*innerHeight
        if(X<l)l=X;if(X>r)r=X;if(Y<top)top=Y;if(Y>bottom)bottom=Y
      }
      for(const c of m.children)walk(c)
    }
    walk(o)
    return {left:l,right:innerWidth-r,top,bottom:innerHeight-bottom,count}
  }
  const q=trek.action.guide.sites[0],p=trek.p,duri=q.rope?.animal
  return {x:+p.x.toFixed(2),s:+p.s.toFixed(2),y:+p.y.toFixed(2),mark:[q.x,q.s],hint:$('prompt').textContent,called:!!q.called,
    tom:rect(hero),duri:duri?rect(duri):null,back:+(cam.position.z+p.s).toFixed(3),camX:+cam.position.x.toFixed(3),high:+cam.position.y.toFixed(3)}
}
// Everywhere at once, without waiting for pictures: the view depends on Tom's place alone.
window.sweep=(xs,rows)=>{
  const out=[]
  for(const S of rows)for(const X of xs){
    put(X,S);pos(hero,X,trek.p.y,S);trek.action.view(cam,0);cam.updateMatrixWorld()
    const m=measure();m.offered=Math.hypot(m.mark[0]-X,m.mark[1]-S)<1.68;out.push(m)
  }
  return out
}
// The game's own steps without drawing: one press at the start, keys held throughout.
window.act=(n,held,pressed,from)=>{
  const draw=forest.optics.draw,out=[];forest.optics.draw=()=>{}
  if(from)put(...from)
  for(let i=0;i<n;i++){
    keys.clear();edge.clear();for(const k of held)keys.add(k)
    if(!i)for(const k of pressed)edge.add(k)
    step(1/120);keys.clear();for(const k of held)keys.add(k);edge.clear();step(1/120);render(1/60)
    cam.updateMatrixWorld();out.push(measure())
  }
  keys.clear();edge.clear();forest.optics.draw=draw;return out
}
`
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const all=[[360,800],[390,844],[412,915],[360,640],[320,568],[280,653],[344,882],[768,1024],[820,1180],[360,740],[375,667],[414,896],[430,932],[540,960],[600,960],[640,960],[800,1280],[1280,720],[1024,768],[1180,820],[800,600],[1024,1024],[1366,1024],[1440,900],[1920,1080],[844,390],[667,375],[2340,1080]]
const sizes=all.slice(+(process.argv[5]||0),+(process.argv[5]||0)+(+(process.argv[6]||99)))
const table=[]
for(const [width,height] of sizes){
  const touch=width<1000
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(save=>{localStorage.jungleV7??=save},JSON.stringify(save))
  await probe(page,inner)
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  const clock=Date.now(),lap=what=>process.env.LAPS&&console.error(what,Date.now()-clock)
  await page.evaluate(()=>go(1,0));await page.evaluate(()=>frames(8));lap('started')
  const {mark}=await page.evaluate(()=>measure())
  const xs=[];for(let X=-3.88;X<3.9;X+=.097)xs.push(+X.toFixed(3))
  const seen=await page.evaluate(([xs,rows])=>sweep(xs,rows),[xs,[.47,1.5,2.5,3.5,mark[1]-1.68,mark[1]-.8,mark[1],mark[1]+.6,mark[1]+1.24]])
  lap('sweep')
  const least=(list,who,side)=>list.reduce((a,b)=>a[who][side]<=b[who][side]?a:b)
  const offered=seen.filter(r=>r.offered)
  if(process.env.LAPS){
    const w=least(seen,'tom','left'),at=seen.filter(r=>r.x===-3.88)
    console.error('worst Tom left',w.x,w.s,w.tom.left.toFixed(1),'back',w.back,'camX',w.camX,'| at the wall by row:',at.map(r=>r.s+': '+r.tom.left.toFixed(1)+' (back '+r.back+')').join(', '))
    const d=least(seen,'duri','right');console.error('worst Duri right',d.x,d.s,d.duri.right.toFixed(1),'back',d.back)
  }
  // How fast the view moves for each step of Tom's, sideways and along the path.
  let pan=0,dolly=0
  for(let i=1;i<seen.length;i++){
    const a=seen[i-1],b=seen[i];if(a.s!==b.s)continue
    pan=Math.max(pan,Math.abs(b.camX-a.camX)/.097);dolly=Math.max(dolly,Math.abs(b.back-a.back)/.097)
  }
  const row={screen:width+'×'+height,pan:+pan.toFixed(2),dolly:+dolly.toFixed(2),
    tomLeft:Math.round(least(seen,'tom','left').tom.left),tomRight:Math.round(least(seen,'tom','right').tom.right),
    duriLeft:Math.round(least(seen,'duri','left').duri.left),duriRight:Math.round(least(seen,'duri','right').duri.right),
    duriRightInCircle:Math.round(least(offered,'duri','right').duri.right),tomLeftInCircle:Math.round(least(offered,'tom','left').tom.left),
    back:[Math.min(...seen.map(r=>r.back)),Math.max(...seen.map(r=>r.back))].join(' … '),camX:[Math.min(...seen.map(r=>r.camX)),Math.max(...seen.map(r=>r.camX))].join(' … ')}
  const tomSide=list=>Math.round(Math.min(...list.map(m=>Math.min(m.tom.left,m.tom.right))))
  const duriSide=list=>Math.round(Math.min(...list.map(m=>Math.min(m.duri.left,m.duri.right))))
  const act=(n,held,pressed,from)=>page.evaluate(a=>act(...a),[n,held,pressed,from])
  // Walking and running into each wall, in the row of the mark and at the water's edge.
  const walks=[]
  for(const S of [mark[1],mark[1]+1.24,.47])for(const [key,X] of [['KeyA',-2.9],['KeyD',2.9]])for(const run of [[],['ShiftLeft']])
    walks.push(...await act(run.length?16:24,[key,...run],[],[X,S]))
  lap('walks')
  row.tomWalking=tomSide(walks);row.duriWhileWalking=duriSide(walks)
  // A jump at the left wall, in the row of the mark.
  const jump=await act(50,[],['Space'],[-3.88,mark[1]])
  lap('jump')
  row.tomInJump=tomSide(jump);row.jumpHeight=Math.max(...jump.map(m=>m.y))
  // The call from both ends of its circle: Tom's raised arm and Duri's heave.
  const ends=offered.filter(r=>Math.abs(r.s-mark[1])<.01)
  row.callFrom=ends[0].x
  const calls=[]
  for(const from of [ends[0],ends.at(-1)]){
    await page.evaluate(()=>go(1,0));await page.evaluate(()=>frames(3))
    if(pictures&&from===ends[0]&&[360,344,280,390].includes(width)){
      await page.evaluate(([X,S])=>put(X,S),[from.x,mark[1]]);await page.evaluate(()=>frames(3))
      await page.screenshot({path:path.join(pictures,'left-end-'+width+'x'+height+'.png')})
    }
    const call=await act(130,[],['KeyJ'],[from.x,mark[1]])
    assert(call.at(-1).called,'The call did not start')
    calls.push(...call)
    if(pictures&&from===ends[0]&&[360,344].includes(width)){await page.evaluate(()=>frames(2));await page.screenshot({path:path.join(pictures,'call-'+width+'x'+height+'.png')})}
  }
  lap('calls')
  row.tomInCall=tomSide(calls);row.duriInCall=duriSide(calls)
  table.push(row)
  assert.deepEqual(errors,[]);await context.close()
}
console.table(table.map(r=>process.env.SHORT?{screen:r.screen,pan:r.pan,dolly:r.dolly,tomAtRest:Math.min(r.tomLeft,r.tomRight),duriAtRest:Math.min(r.duriLeft,r.duriRight),duriInCircle:r.duriRightInCircle,tomWalking:r.tomWalking,tomInJump:r.tomInJump,tomInCall:r.tomInCall,duriInCall:r.duriInCall,back:r.back,camX:r.camX}:r))
console.log(about)
await browser.close();web.close()
