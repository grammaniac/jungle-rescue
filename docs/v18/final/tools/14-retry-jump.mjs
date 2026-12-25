// V18-14 in a real browser. 탐험 (explore), 1-2, the log: Tom walks on and falls, the
// control is let go, "다시 도전" is chosen. The game says "준비되면 이동하거나 행동 버튼을 누르세요"
// and waits. Then one jump, by mouse, by key or by finger, and nothing else. Does Tom take
// off and land?
//   with a mouse and keys: Tom walks with W, the dialog is clicked
//   with fingers (a phone in landscape): Tom walks with the thumb stick, the dialog is tapped
// Usage: node 14-retry-jump.mjs GAME_FOLDER SUPPORT_FOLDER [only: mouse space e frame touch]
// With SHOTS=FOLDER two pictures of the screen are kept, 4 and 24 frames after the click of
// the mouse, named NAME-click-4-frames.jpg and NAME-click-24-frames.jpg (NAME from SHOT_NAME).
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2]),only=process.argv.slice(4)
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const save={format:'jungle-7',current:0,unlocked:5,complete:false,s:Array(30).fill(0).map((_,i)=>i<25?1:0),f:Array(30).fill(0),
  t:Array(30).fill(0).map((_,i)=>i<25?30:0),opts:{cinema:false,quality:'low',difficulty:'explore'}}
const inner=`
const count={fail:0,jump:0}
{const record=recordEvent,leap=takeOff
 recordEvent=(...a)=>{if(a[0]==='fail')count.fail++;return record(...a)}
 takeOff=()=>{const before=travel;leap();if(!before&&travel)count.jump++}
 $('jumpNow').onclick=()=>{focusGame();takeOff()}}
// The picture effects cost most of a frame where the browser draws without a graphics card.
window.light=()=>{forest.optics.draw=()=>{}}
window.go=(n,leg)=>{launch(n,leg);light();count.fail=count.jump=0}
window.look=()=>({mode,type,difficulty,at:+s.toFixed(2),time:+t.toFixed(3),fails:count.fail,jumps:count.jump,waiting:!!field?.waitingForInput,
  left:+(travel||0).toFixed(2),height:+(y||0).toFixed(2),button:$('jumpLabel').textContent,finger:$('touchJump').textContent,touch,
  toast:$('toast').hidden?'':$('toast').textContent,dialog:$('modal').hidden?'':$('panel').querySelector('h2')?.textContent||'dialog'})
// So many frames: the greatest height on the way and the frames with Tom in the air.
window.frames=n=>new Promise(done=>{let top=0,air=0;const next=()=>{top=Math.max(top,y||0);if(y>0)air++;n--?requestAnimationFrame(next):done({...look(),top:+top.toFixed(2),air})};next()})
window.fresh=()=>{count.jump=0}`
// What the jump is made with. Each gets the page and answers when the input is over.
const keys={Space:[' ',32],KeyE:['e',69],KeyW:['w',87]}
const centre=async(v,id)=>{const b=await v.page.locator(id).boundingBox();return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}}
const inputs={
  mouse:[['the 점프 button of the screen, one click of the mouse',false,async v=>{
    const at=await centre(v,'#jumpNow')
    await v.page.mouse.move(at.x,at.y);await v.page.mouse.down();await v.wait(80);await v.page.mouse.up()
  }]],
  space:[['Space, down for two frames',false,async v=>{await v.key('rawKeyDown','Space');await v.frames(2);await v.key('keyUp','Space')}]],
  e:[['E, down for two frames',false,async v=>{await v.key('rawKeyDown','KeyE');await v.frames(2);await v.key('keyUp','KeyE')}]],
  // Down and up before the game draws its next frame: both events in one turn of the page.
  frame:[...['Space','KeyE'].map(code=>[(code==='Space'?'Space':'E')+', down and up within one frame',false,v=>v.page.evaluate(([code,key])=>{
      for(const type of ['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(type,{code,key,bubbles:true,cancelable:true}))
    },[code,keys[code][0]])]),
    ['the touch button 점프, a finger down and up within one frame',true,v=>v.page.evaluate(()=>{
      const b=document.getElementById('touchJump'),r=b.getBoundingClientRect()
      for(const type of ['pointerdown','pointerup'])b.dispatchEvent(new PointerEvent(type,{pointerId:9,pointerType:'touch',isPrimary:true,
        clientX:r.x+r.width/2,clientY:r.y+r.height/2,bubbles:true,cancelable:true}))
    })]],
  touch:[['the touch button 점프, a finger for two frames',true,async v=>{
      const at=await centre(v,'#touchJump')
      await v.cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...at,id:3}]});await v.frames(2)
      await v.cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }],
    ['the touch button 점프, one tap of the finger',true,async v=>{const at=await centre(v,'#touchJump');await v.page.touchscreen.tap(at.x,at.y)}],
    // A screen reader or a switch presses a button without a pointer.
    ['the touch button 점프, pressed without a pointer',true,v=>v.page.evaluate(()=>document.getElementById('touchJump').click())]]
}
const web=await serve(game),browser=await launch(),about=tools(browser,game)
console.log('input | section | after the fall | back in play | right after the input | 24 frames later | in the end | not as expected | faults')
let wrong=0,total=0
for(const [group,cases] of Object.entries(inputs))for(const [name,finger,input] of cases){
  if(only.length&&!only.includes(group))continue
  total++
  const context=await browser.newContext(finger?{viewport:{width:800,height:450},hasTouch:true,isMobile:true}:{viewport:{width:800,height:450}})
  const page=await context.newPage(),errors=watch(page),cdp=await context.newCDPSession(page)
  try{
    await page.addInitScript(save=>{localStorage.jungleV7??=save},JSON.stringify(save))
    await probe(page,inner)
    await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
    const v={page,cdp,wait:ms=>page.waitForTimeout(ms),frames:n=>page.evaluate(n=>frames(n),n),look:()=>page.evaluate(()=>look()),
      key:(type,code,more)=>cdp.send('Input.dispatchKeyEvent',{type,code,key:keys[code][0],windowsVirtualKeyCode:keys[code][1],...more})}
    await page.evaluate(()=>go(0,1));await v.frames(6)
    const began=await v.look()
    // On along the log until Tom is in the water, then the control is let go.
    if(finger){
      const b=await page.locator('#stickBase').boundingBox()
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height*.2),id:1}]})
      await page.waitForFunction(()=>look().fails>0)
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }else{
      await v.key('rawKeyDown','KeyW')
      await page.waitForFunction(()=>look().fails>0)
      await v.key('keyUp','KeyW')
    }
    await page.waitForSelector('#panel button')
    const fell=await v.look()
    const button=page.locator('#panel button:not(#close)').first(),label=(await button.textContent()).trim()
    if(finger)await button.tap();else await button.click()
    await page.waitForFunction(()=>look().mode==='play')
    const shot=process.env.SHOTS&&group==='mouse'
    if(!shot)await page.evaluate(()=>light())
    await v.frames(6);await page.evaluate(()=>fresh())
    const back=await v.look()
    await input(v)
    const right=await v.look()
    const picture=n=>page.screenshot({path:path.join(process.env.SHOTS,(process.env.SHOT_NAME||'14')+'-click-'+n+'-frames.jpg'),type:'jpeg',quality:82})
    const began24=Date.now(),at4=await v.frames(4)
    if(shot)await picture(4)
    const rest=await v.frames(20),at24={...rest,top:Math.max(at4.top,rest.top),air:at4.air+rest.air},took=(Date.now()-began24)/1000
    if(shot){await picture(24);await page.evaluate(()=>light())}
    // A jump takes 0.8 s of the game, and a frame is at most 0.08 s of it.
    let end=at24,top=at24.top,air=at24.air
    for(let i=0;i<12&&(end.left>0||end.waiting);i++){end=await v.frames(6);top=Math.max(top,end.top);air+=end.air}
    const say=o=>(o.waiting?'waits':'goes on')+', '+o.left.toFixed(2)+' s of the jump left, height '+o.height.toFixed(2)+', button "'+(finger?o.finger:o.button)+'"'
    const landed=top>1&&end.left===0&&end.height===0&&!end.waiting&&end.mode==='play'&&(finger?end.finger:end.button)==='점프'
    const verdict=!back.waiting?'THE GAME DID NOT WAIT':landed&&end.jumps===1?'—':landed?'JUMPED '+end.jumps+' TIMES':top>0?'DID NOT LAND':'STAYS ON THE GROUND'
    if(verdict!=='—'||errors.length)wrong++
    console.log([name,began.type+' in '+began.difficulty+(finger?', touch controls'+(back.touch?'':' (NOT TAKEN FOR TOUCH)'):''),
      fell.dialog+' → "'+label+'"','at '+back.at+(back.waiting?', waiting':', NOT waiting')+' · "'+back.toast.slice(-22)+'"',
      say(right),say(at24)+' ('+took.toFixed(1)+' s on the clock)',
      say(end)+', highest '+top.toFixed(2)+', '+air+' frames in the air, '+end.jumps+' jump'+(end.jumps===1?'':'s')+', '+(end.time-back.time).toFixed(2)+' s of the game went by, Tom moved '+(end.at-back.at).toFixed(2),
      verdict,errors.length?errors.length+': '+errors[0].slice(0,90):0].join(' | '))
  }catch(fault){
    wrong++
    console.log([name,'','','','','','','THE CHECK ITSELF FAILED: '+String(fault.message||fault).split('\n')[0].slice(0,160),errors.length].join(' | '))
  }
  await context.close()
}
await browser.close();web.close()
console.log(wrong+' of '+total+' inputs do not make Tom take off and land once')
console.log(about)
process.exit(wrong?1:0)
