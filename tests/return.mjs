// Leave in the middle of a run and come back, in a real browser with real keys and
// fingers: another window, a hidden tab, a turned screen and the pause button. Nothing
// may stay pressed, and no call, jump or sprint may start by itself.
// Headless Chromium never hides a page, so that one signal is sent by hand.
// Usage: node tests/return.mjs. About a minute and a half.
import assert from 'node:assert/strict'
import {launch,probe,serve,tools,watch} from './support/browser.mjs'

const screens={pc:[1280,720],phone:[390,844],tablet:[820,1180]}
const save={format:'jungle-7',current:1,unlocked:0,complete:false,s:Array(30).fill(0),f:Array(30).fill(0),
  t:Array(30).fill(0),opts:{cinema:false,quality:'low'}}
// Pictures are not needed here. Without them every frame arrives in time.
const inner=`
const count={call:0,jump:0,press:0}
{const record=recordEvent,leap=takeOff,pressed=down
 recordEvent=(...a)=>{if(a[0]==='call')count.call++;return record(...a)}
 takeOff=()=>{const flying=travel>0;leap();if(!flying&&travel>0)count.jump++}
 down=(k,button)=>{count.press++;return pressed(k,button)}}
window.go=(n,leg)=>{launch(n,leg);forest.optics.draw=()=>{};hurdles=[];Object.assign(count,{call:0,jump:0,press:0})}
// Back to the start of the clear log without touching any input.
window.home=()=>{s=0}
// Stand on the first scale of 3-3, or on the next mark of 1-1 (its gate is entered from the front).
window.stand=()=>{
  if(type==='weight'){x=objects[0].position.x;s=2;return}
  const g=trek.action.guide,gate=!g.sites.includes(g.q)
  trek.p.x=g.q.x;trek.p.s=g.q.s-gate
  return gate}
window.look=()=>({mode,area:journey.i+1,x:trek?trek.p.x:x,at:trek?trek.p.s:s,pad:trek?.action.guide.sites?.[0].x,time:t,flying:travel>0,...count,gems:wallet.count,sound:ac?.state,hint:$('prompt').textContent,
  weights:type==='weight'?on.map(Number).join(''):'',
  held:[...keys,...fingersDown.keys(),...thumbStick.pointer===null?[]:['stick'],...touchRun?['run']:[]].sort().join(' ')})
window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done(look());next()})
window.screenNow=()=>mode+($('modal').hidden?'':' with a dialog')`

const web=await serve()
async function open(browser,name){
  const [width,height]=screens[name],touch=name!=='pc'
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const page=await context.newPage(),errors=watch(page),cdp=await context.newCDPSession(page)
  await page.addInitScript(save=>{localStorage.jungleV7??=save},JSON.stringify(save))
  await probe(page,inner)
  await page.goto(web.url)
  await page.waitForSelector('#play:not([disabled])')
  // Playwright keeps every page focused. A player's window is not.
  await cdp.send('Emulation.setFocusEmulationEnabled',{enabled:false})
  const {windowId}=await cdp.send('Browser.getWindowForTarget')
  const windowState=state=>cdp.send('Browser.setWindowBounds',{windowId,bounds:{windowState:state}})
  const hide=hidden=>page.evaluate(hidden=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:hidden})
    document.dispatchEvent(new Event('visibilitychange'))
  },hidden)
  const p={
    page,look:()=>page.evaluate(()=>look()),
    go:(n,leg)=>page.evaluate(([n,leg])=>go(n,leg),[n,leg]),home:()=>page.evaluate(()=>home()),
    // Twenty frames in which Tom must stay where he is.
    async still(mode,held=''){
      const {before,after}=await page.evaluate(async()=>({before:look(),after:await frames(20)})),{at,call,jump}=before
      assert.deepEqual([after.mode,after.held,after.at,after.call,after.jump],[mode,held,at,call,jump],name+': something moved by itself')
      return after
    },
    async moves(least=0){
      const {before,after}=await page.evaluate(async()=>{const before=await frames(3);return {before,after:await frames(10)}})
      const speed=(after.at-before.at)/(after.time-before.time)
      assert.equal(after.mode,'play');assert(speed>Math.max(1,least),name+': speed '+speed+' with '+after.held)
      return after
    },
    until:(what,...args)=>page.waitForFunction(what,args,{timeout:9000}).catch(async e=>{
      throw Error(name+': waited for '+what+' at '+JSON.stringify(await p.look()))
    }),
    async leave(){
      await windowState('minimized');await page.waitForFunction(()=>look().mode==='pause');await hide(true)
      const {sound}=await p.still('pause')
      assert.equal(sound,'suspended',name+': sound goes on behind another tab')
    },
    async back(){
      await hide(false);await windowState('normal');await page.waitForFunction(()=>document.hasFocus()&&look().sound==='running')
      await p.still('pause')
      assert.match(await page.evaluate(()=>document.activeElement.textContent),/^계속하기/)
    },
    async done(){assert.deepEqual(errors,[],name);await context.close()},
    cdp
  }
  return p
}

async function keyboard(browser){
  const p=await open(browser,'pc')
  const codes={KeyW:['w',87],KeyA:['a',65],KeyD:['d',68],KeyJ:['j',74],KeyE:['e',69],KeyR:['r',82],Space:[' ',32],Enter:['Enter',13],ShiftLeft:['Shift',16]}
  const send=(type,code,more)=>p.cdp.send('Input.dispatchKeyEvent',{type,code,key:codes[code][0],windowsVirtualKeyCode:codes[code][1],...more})
  const press=code=>send('rawKeyDown',code),lift=code=>send('keyUp',code)
  // A key that stays down sends repeats.
  const hold=async code=>{for(let i=0;i<4;i++)await send('rawKeyDown',code,{autoRepeat:true})}

  await p.go(0,1)
  await press('KeyW');await p.moves()
  // The key goes up over another window, so this page never hears of it.
  await p.leave();await p.back()
  await press('Enter');await p.still('play')
  await press('KeyW');await p.moves();await lift('KeyW');await p.still('play')
  // Now it is still down on the way back.
  await p.home();await press('KeyW');await p.moves()
  await p.leave();await p.back();await hold('KeyW');await p.still('pause')
  await lift('KeyW');await p.still('pause')
  // The first new key both continues and acts.
  await press('ShiftLeft');await press('KeyW');await p.moves(6.5)
  await p.leave();await p.back();await p.home();await press('Space')
  assert.equal((await p.look()).jump,1);await lift('Space');await p.until(()=>!look().flying)
  assert.equal((await p.still('play')).jump,1)

  // 2-1: J held too early must not call Duri later, not even after a break.
  const walk=async(code,there)=>{await press(code);await p.until(there);await lift(code)}
  await p.go(1,0)
  await press('KeyJ');await hold('KeyJ')
  await p.leave();await p.back();await hold('KeyJ');await p.still('pause')
  await press('Enter');await walk('KeyA',()=>look().x<look().pad+.3);await walk('KeyW',()=>/^J/.test(look().hint))
  await hold('KeyJ');assert.equal((await p.still('play')).call,0,'A held key called Duri')
  await lift('KeyJ');await press('KeyJ');await p.until(()=>look().call===1)
  await hold('KeyJ');await p.still('play','KeyJ')
  await p.leave();await p.back();await hold('KeyJ');await p.still('pause');await lift('KeyJ')
  await walk('KeyD',()=>look().x>-.3);assert.equal((await p.look()).call,1)
  await walk('KeyW',()=>look().area===2)

  // A key that stays down goes on repeating. Whatever the game does in between, the
  // repeats start nothing, and the key acts again only when it is pressed again.
  const acts=({jump,call,press,weights,held})=>({jump,call,press,weights,held})
  async function silent(code,where){
    const before=acts(await p.look())
    await hold(code)
    assert.deepEqual(acts(await p.page.evaluate(()=>frames(20))),before,where+': a held '+code+' acts by itself')
    await p.still('play')
  }
  const button=name=>p.page.click('#panel button:has-text("'+name+'")')
  const resumed=()=>p.until(()=>look().mode==='play')
  async function pauseAndContinue(code){
    await p.page.click('#pause');await p.until(()=>look().mode==='pause');await hold(code)
    await p.still('pause');await button('계속하기');await resumed()
  }
  // 1-2: Space jumps straight from the key event.
  await p.go(0,1)
  await press('Space');await hold('Space');await p.until(()=>!look().flying)
  assert.equal((await p.look()).jump,1)
  await p.leave();await p.back();await hold('Space');await p.still('pause')
  await press('Enter');await lift('Enter');await resumed();await silent('Space','1-2 after another window and Enter')
  await p.leave();await p.back();await hold('Space');await button('계속하기');await resumed()
  await silent('Space','1-2 after another window and the button')
  await pauseAndContinue('Space');await silent('Space','1-2 after a pause')
  await lift('Space');await press('Space');assert.equal((await p.look()).jump,2,'The next press jumps')
  await hold('Space');await p.until(()=>!look().flying);assert.equal((await p.look()).jump,2);await lift('Space')
  // Off the side of the log with Space down, and on with the button of the dialog.
  await walk('KeyW',()=>look().at>4.4)
  await press('KeyD');await press('Space');await hold('Space');await p.until(()=>look().mode!=='play');await lift('KeyD')
  await p.page.waitForSelector('#panel button:has-text("다시 도전")',{timeout:20000})
  await hold('Space');await button('다시 도전');await resumed()
  await silent('Space','1-2 after a fall');await lift('Space')
  // 3-3: E moves the weight under Tom, R takes all weights off.
  await p.go(2,2);await p.page.evaluate(()=>stand())
  await press('KeyE');await hold('KeyE');await p.until(()=>look().weights==='100')
  await pauseAndContinue('KeyE');await silent('KeyE','3-3 after a pause')
  await lift('KeyE');await press('KeyE');await p.until(()=>look().weights==='000');await lift('KeyE')
  await press('KeyR');await hold('KeyR');await pauseAndContinue('KeyR');await silent('KeyR','3-3 after a pause');await lift('KeyR')
  // 17-1: J calls a friend here too, though this is no section with a partner.
  await p.go(16,0)
  await press('KeyJ');await hold('KeyJ');await pauseAndContinue('KeyJ');await silent('KeyJ','17-1 after a pause');await lift('KeyJ')
  // 1-1: the gate is opened with E, and E is still down when the log of 1-2 begins.
  await p.go(0,0)
  for(let i=0;i<12;i++){
    const gate=await p.page.evaluate(async()=>{const gate=stand();await frames(3);return gate})
    await press('KeyE')
    if(gate)break
    await lift('KeyE');await p.page.evaluate(()=>frames(20))
  }
  await hold('KeyE');await p.until(()=>look().area===2&&look().mode==='play')
  assert.equal((await p.look()).jump,0);await silent('KeyE','1-2 after the gate of 1-1')
  await lift('KeyE');await press('KeyE');assert.equal((await p.look()).jump,1,'The next press jumps');await lift('KeyE')

  // A dialog opens with a button chosen. The repeats of a key that is still down do not
  // press it, and a long Enter does not go on to the next screen. These keys pass through
  // the browser's own handling of buttons; a second down of a held key is a repeat.
  const board=p.page.keyboard
  await p.until(()=>!look().flying);await board.down('Space');await p.until(()=>!look().flying)
  await p.page.click('#pause');await p.until(()=>look().mode==='pause')
  for(let i=0;i<3;i++)await board.down('Space')
  await board.up('Space');await p.still('pause')
  // Pressed anew, the same key does press the button.
  await board.down('Space');await board.up('Space');await resumed()
  // Out to the main screen by keys alone, with a long Enter on its button.
  await board.press('Escape');await p.until(()=>look().mode==='pause')
  for(let i=0;i<14&&!/^메인 화면/.test(await p.page.evaluate(()=>document.activeElement.textContent.trim()));i++)await board.press('Tab')
  await board.down('Enter');await p.page.waitForFunction(()=>screenNow()==='menu')
  // The first repeat comes later than the browser takes the focus off the closed dialog.
  // Nothing is chosen then, and the game's own start key hears the repeats.
  await p.page.waitForFunction(()=>document.activeElement===document.body)
  for(let i=0;i<3;i++)await board.down('Enter')
  await board.up('Enter')
  // A start from the main screen takes a moment to show.
  const left=await p.page.waitForFunction(()=>screenNow()!=='menu',null,{timeout:4000}).then(()=>p.page.evaluate(()=>screenNow()),()=>'')
  assert.equal(left,'','A long Enter went on from the main screen')
  await p.done()
}

async function fingers(browser,name){
  const p=await open(browser,name)
  // One event per finger, exactly as the glass reports them.
  const touch=(type,id,x,y)=>p.cdp.send('Input.dispatchTouchEvent',{type,touchPoints:[{id,x,y}]})
  const middle=async button=>{
    const box=await p.page.locator(button).boundingBox()
    assert(box,name+': no '+button)
    return [box.x+box.width/2,box.y+box.height/2,box.width]
  }
  let thumb
  async function push(right=0,up=1){
    const [x,y,width]=await middle('#stickBase')
    await touch('touchStart',1,x,y);thumb=[x+right*width*.4,y-up*width*.4];await touch('touchMove',1,...thumb)
  }
  const lift=()=>touch('touchEnd',1,...thumb)
  const walk=async(right,up,there)=>{await push(right,up);await p.until(there);await lift()}
  async function tap(button,ms=0){
    const [x,y]=await middle(button)
    await touch('touchStart',2,x,y);await p.page.waitForTimeout(ms);await touch('touchEnd',2,x,y)
  }
  // Drive with one thumb, sprint and jump with the other.
  async function run(){
    const {jump}=await p.look()
    await p.home();await push();await p.moves()
    await tap('#touchSprint');assert.equal((await p.moves(6.5)).held,'run stick')
    await p.home();await tap('#touchJump');await p.until(()=>!look().flying)
    await p.home();assert.equal((await p.moves()).jump,jump+1,name+': one tap, one jump')
  }
  await p.go(0,1);await run()

  // Turn the screen under both thumbs.
  const [x,y]=await middle('#touchSprint')
  await touch('touchStart',2,x,y)
  const {width,height}=p.page.viewportSize()
  await p.page.setViewportSize({width:height,height:width})
  await p.until(([w])=>innerWidth===w&&!/stick|run/.test(look().held),height)
  await touch('touchMove',1,thumb[0],thumb[1]-9)
  await touch('touchEnd',2,x,y);await lift();await p.still('play')
  await run();await lift();await p.still('play')
  await p.page.setViewportSize({width,height});await p.until(([w])=>innerWidth===w,width)

  // Leave with both thumbs down and lift them on the way back.
  await run();const sprint=await middle('#touchSprint');await touch('touchStart',2,...sprint)
  await p.leave();await p.back();await lift();await touch('touchEnd',2,...sprint);await p.still('pause')
  await tap('#panel button:has-text("계속하기")');await p.still('play')
  // The pause button under the other thumb. The first one has to start again.
  await run();await tap('#pause');await p.still('pause')
  await touch('touchMove',1,thumb[0]+5,thumb[1]);await lift()
  await tap('#panel button:has-text("계속하기")');await p.still('play')
  // A gesture of the system takes the finger away.
  await run();await p.cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await p.still('play')
  // The gem button under the other thumb spends one gem.
  await run();const {gems}=await p.look();await tap('#heart');assert.equal((await p.look()).gems,gems-1,name+': the gem did not answer')
  await lift()

  // 2-1: hold the call button while the other thumb stays on the stick.
  await p.go(1,0);await walk(-1,0,()=>look().x<look().pad+.3)
  await push();await p.until(()=>/^\[호출\]/.test(look().hint))
  await tap('#touchFight',600);assert.equal((await p.look()).call,1,name+': one tap, one call')
  await p.leave();await p.back();await lift()
  await tap('#panel button:has-text("계속하기")');assert.equal((await p.still('play')).call,1)
  await walk(1,0,()=>look().x>-.3);await walk(0,1,()=>look().area===2)
  await p.done()
}

let about
try{
  await Promise.all([keyboard,b=>fingers(b,'phone'),b=>fingers(b,'tablet')].map(async job=>{
    const browser=await launch()
    about??=tools(browser)
    try{await job(browser)}finally{await browser.close()}
  }))
}finally{web.close()}
console.log(about)
console.log('PASS: keys released elsewhere or still held on return start nothing, a new key walks, sprints or jumps at once, one press is one call')
console.log('PASS: Space, E, R and J held through another window, a pause, a fall and the next section start nothing by their repeats')
console.log('PASS: a held Space does not answer the pause dialog and a long Enter stays on the main screen')
console.log('PASS: two fingers on phone and tablet through a turned screen, another tab, the pause button and a system gesture')
