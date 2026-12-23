// Second evaluation, V18-05. The first frames of stage 1-1, one by one, at 60 frames
// a second: the turn of the two leaf bundles at Duri's hiding place, where they lie on
// the screen, and what the picture shows.
// Usage: node 05-bush.mjs GAME_FOLDER SUPPORT_FOLDER [pictures] [frames a second]
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2]),pictures=process.argv[4],rate=+process.argv[5]||60
if(pictures)fs.mkdirSync(pictures,{recursive:true})
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const save={format:'jungle-7',current:0,unlocked:0,complete:false,s:Array(30).fill(0),f:Array(30).fill(0),t:Array(30).fill(0),opts:{cinema:false,quality:'low'}}
const inner=`
window.go=(n,leg)=>{launch(n,leg)}
window.bundles=()=>{
  const q=trek.action.guide.sites[0],hand=world.getObjectByName('hand'),root=hand.parent
  const near=root.children.filter(o=>o!==hand&&o.isGroup!==undefined&&Math.abs(o.position.z-hand.position.z)<.4&&Math.abs(o.position.x-hand.position.x)<.4&&o.position.y===0)
  const v=new T.Vector3()
  const on=(o,y)=>{o.updateWorldMatrix(true,false);v.set(0,y,0).applyMatrix4(o.matrixWorld);const y3=v.y;v.project(cam);return [Math.round((v.x+1)/2*innerWidth),Math.round((1-v.y)/2*innerHeight),+y3.toFixed(2)]}
  return {tom:[trek.p.x,trek.p.s],clue:[q.x,q.s],hide:[hand.position.x,-hand.position.z],prompt:$('prompt').textContent,
    turns:near.map(o=>o.rotation.z),foot:near.map(o=>on(o,0)),tip:near.map(o=>on(o,1)),count:near.length,armSeen:hand.visible}
}`
const web=await serve(game),browser=await launch(),about=tools(browser,game)
for(const [width,height] of [[1280,720],[390,844]]){
  const touch=width<1000
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(save=>{
    if(window!==top)return
    localStorage.jungleV7??=save
    // The page's clock can be held and moved by hand, one frame at a time.
    const real=window.requestAnimationFrame.bind(window);let queue=[],clock=0
    window.manual=false
    window.requestAnimationFrame=cb=>{if(!window.manual)return real(t=>{clock=t;cb(t)});queue.push(cb);return 0}
    window.tick=ms=>{clock+=ms;const q=queue;queue=[];for(const cb of q)cb(clock)}
    window.realFrames=n=>new Promise(done=>{const next=()=>n--?real(next):done();next()})
    window.waiting=()=>queue.length
  },JSON.stringify(save))
  await probe(page,inner)
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  await page.evaluate(async()=>{manual=true;await realFrames(3)})
  assert(await page.evaluate(()=>waiting())>0,'the loop is held')
  await page.evaluate(()=>go(0,0))
  const rows=[]
  for(let frame=0;frame<=Math.round(rate*.2)+2;frame++){
    if(frame)await page.evaluate(ms=>tick(ms),1000/rate)
    await page.evaluate(()=>realFrames(2))
    const b=await page.evaluate(()=>bundles())
    if(!frame)console.log(width+'×'+height+': Tom at '+b.tom.join(', ')+', first clue at '+b.clue.map(v=>+v.toFixed(2)).join(', ')+', hiding place at '+b.hide.map(v=>+v.toFixed(2)).join(', ')+
      ', distance '+Math.hypot(b.hide[0]-b.tom[0],b.hide[1]-.1-b.tom[1]).toFixed(2)+' m, bundles found '+b.count)
    rows.push({frame,time:+(frame/rate).toFixed(3),turn0:b.turns[0].toExponential(2),turn1:b.turns[1].toExponential(2),
      foot0:b.foot[0].slice(0,2).join(','),tip0:b.tip[0].slice(0,2).join(','),tipHeight0:b.tip[0][2],tip1:b.tip[1].slice(0,2).join(','),tipHeight1:b.tip[1][2],hand:b.armSeen})
    if(pictures&&(frame<=9||frame===12)){
      const cx=b.foot[0][0],cy=b.foot[0][1],w=Math.round(width*.22),h=Math.round(height*.3)
      const clip={x:Math.max(0,Math.min(width-w,cx-w/2)),y:Math.max(0,Math.min(height-h,cy-h*.8)),width:w,height:h}
      await page.screenshot({path:path.join(pictures,width+'x'+height+'-f'+String(frame).padStart(2,'0')+'.png'),clip})
      if(frame===1||frame===12)await page.screenshot({path:path.join(pictures,width+'x'+height+'-full-f'+String(frame).padStart(2,'0')+'.png')})
    }
  }
  console.table(rows)
  assert.deepEqual(errors,[]);await context.close()
}
console.log(about+' · '+rate+' frames a second')
await browser.close();web.close()
