// Second evaluation, own search. (a) What stays in graphics memory when the new scenes
// are started again and again. (b) Pause, a turned screen and a fall in the middle of
// the bridge scene of 2-1. (c) Sizes of what a finger must hit in the new dialogs.
// Usage: node own-search.mjs GAME_FOLDER SUPPORT_FOLDER [a|b|c]
import assert from 'node:assert/strict'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2]),only=process.argv[4]||'abc'
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const save={format:'jungle-7',current:2,unlocked:5,complete:true,s:Array.from({length:30},(_,n)=>1+n%3),f:Array(30).fill(0),
  t:Array.from({length:30},()=>20),opts:{cinema:false,quality:'low'}}
const inner=`
window.go=(n,leg)=>{launch(n,leg)}
window.memory=()=>({geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,programs:renderer.info.programs.length,
  objects:(()=>{let n=0;world?.traverse(()=>n++);return n})(),garbage:garbage.length})
window.put=(X,S)=>{if(trek){trek.p.x=X;trek.p.s=S}else{x=X;s=S}}
window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()})
window.look=()=>{const q=trek?.action.guide.sites?.[0];return {mode,area:journey?.i+1,x:trek?+trek.p.x.toFixed(2):x,s:trek?+trek.p.s.toFixed(2):s,hearts:trek?.hearts,
  called:!!q?.called,lit:!!q?.lit,bridge:q?.bridge?+q.bridge.rotation.x.toFixed(3):null,duri:q?.rope?[+q.rope.animal.position.x.toFixed(2),+(-q.rope.animal.position.z).toFixed(2),+q.rope.animal.position.y.toFixed(2)]:null,
  pad:q?[q.x,q.s]:null,hint:$('prompt').textContent,toast:$('toast').hidden?'':$('toast').textContent,aspect:+cam.aspect.toFixed(3),time:trek?+trek.action.guide.time.toFixed(2):t}}`
const web=await serve(game),browser=await launch(),about=tools(browser,game)
async function open(width=1280,height=720,touch=false){
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const page=await context.newPage(),errors=watch(page),cdp=await context.newCDPSession(page)
  await page.addInitScript(save=>{if(window===top)localStorage.jungleV7??=save},JSON.stringify(save))
  await probe(page,inner)
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  const key=(type,code,k,vk)=>cdp.send('Input.dispatchKeyEvent',{type,code,key:k,windowsVirtualKeyCode:vk})
  return {page,errors,context,look:()=>page.evaluate(()=>look()),frames:n=>page.evaluate(n=>frames(n),n),
    tap:async(code,k,vk)=>{await key('rawKeyDown',code,k,vk);await page.evaluate(()=>frames(2));await key('keyUp',code,k,vk)},
    until:(what,arg)=>page.waitForFunction(what,arg,{timeout:60000})}
}
if(only.includes('a')){
  const p=await open()
  const rows=[]
  for(const [n,leg,name] of [[0,0,'1-1 hand'],[0,1,'1-2 log and rescue'],[1,0,'2-1 bridge'],[1,1,'2-2 rope'],[2,0,'3-1 (unchanged, for comparison)']]){
    const series=[]
    for(let i=0;i<6;i++){
      await p.page.evaluate(([n,leg])=>go(n,leg),[n,leg]);await p.frames(6)
      series.push(await p.page.evaluate(()=>memory()))
    }
    const key=k=>series.map(m=>m[k]).join(' ')
    rows.push({scene:name,geometries:key('geometries'),textures:key('textures'),programs:key('programs'),sceneObjects:key('objects'),
      grows:['geometries','textures','programs','objects'].filter(k=>series[5][k]>series[1][k]).join(' ')||'no'})
  }
  console.table(rows)
  assert.deepEqual(p.errors,[]);await p.context.close()
}
if(only.includes('b')){
  const p=await open(390,844,true)
  await p.page.evaluate(()=>go(1,0));await p.frames(8)
  const {pad}=await p.look()
  await p.page.evaluate(([X,S])=>put(X,S),pad);await p.frames(4)
  console.log('before the call          ',JSON.stringify(await p.look()))
  await p.tap('KeyJ','j',74)
  await p.until(()=>look().called)
  await p.until(()=>look().bridge>-1.3)
  const mid=await p.look()
  console.log('bridge on its way down   ',JSON.stringify(mid))
  // Pause in the middle, turn the phone, wait, turn back, continue.
  await p.page.keyboard.press('Escape');await p.until(()=>look().mode==='pause')
  const held=await p.look()
  await p.page.setViewportSize({width:844,height:390});await p.frames(20)
  const turned=await p.look()
  await p.page.setViewportSize({width:390,height:844});await p.frames(20)
  console.log('paused, turned and back  ',JSON.stringify(await p.look()))
  assert.equal(turned.bridge,held.bridge,'the bridge stands still in a pause')
  await p.page.click('#panel button:has-text("계속하기")');await p.until(()=>look().mode==='play')
  await p.until(()=>look().lit)
  const down=await p.look()
  console.log('after the scene          ',JSON.stringify(down))
  assert(Math.abs(down.bridge)<.05,'the bridge lies flat but for its last bounce')
  // Walk off the side of the bridge: a heart is lost and Tom stands at the mark again.
  await p.page.evaluate(([S])=>put(2.4,S+4),[pad[1]]);await p.frames(30)
  const fell=await p.look()
  console.log('off the side of the bridge',JSON.stringify(fell))
  await p.frames(60)
  console.log('a second later           ',JSON.stringify(await p.look()))
  assert.deepEqual(p.errors,[]);await p.context.close()
}
if(only.includes('c')){
  const rows=[]
  for(const [width,height] of [[390,844],[360,640],[844,390],[1280,720]]){
    const touch=width<1000,p=await open(width,height,touch)
    const sizes=async label=>rows.push(...(await p.page.evaluate(()=>[...document.querySelectorAll('#panel button,#snapshot')].filter(b=>b.getClientRects().length).map(b=>{
      const r=b.getBoundingClientRect();return {what:(b.id==='close'?'✕ close':b.textContent.trim().slice(0,12)||b.id),w:Math.round(r.width),h:Math.round(r.height)}}))).map(r=>({screen:width+'×'+height,dialog:label,...r,small:Math.min(r.w,r.h)<44?'under 44 px':''})))
    await p.page.click('#album');await p.page.click('#ourPhoto');await p.page.waitForSelector('.family')
    await sizes('우리들의 사진')
    await p.context.close()
  }
  console.table(rows)
}
console.log(about)
await browser.close();web.close()
