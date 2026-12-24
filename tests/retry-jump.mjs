// After a fall the explorer's game puts Tom at a safe point and waits for a sign that the
// player is ready. On the log a jump begins on the input itself, so the jump has to be
// that sign: a click of the button of the screen, or a key or a finger that is up again
// before the next frame, takes Tom off and lands him with nothing else pressed. A key
// that was never let go is still no sign and starts nothing (tests/held-keys.mjs has the
// cliff). Run with node tests/retry-jump.mjs.
import {runGame} from './support/game-vm.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const noop=()=>{},nodes={},listeners={},buttons={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop,contains:()=>false},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
// The buttons of the touch controls, as the page has them.
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8')
for(const [tag,k] of html.matchAll(/<button [^>]*data-k="([^"]+)"/g)){
  const id=tag.match(/ id="([^"]+)"/)?.[1],b=buttons[k]=element()
  b.dataset={k}
  if(id)nodes[id]=b
}
assert(nodes.touchJump&&buttons.Space===nodes.touchJump,'The page has no touch button for the jump')
const pad={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:(k,f)=>listeners[k]=f,querySelectorAll:()=>Object.values(buttons),elementFromPoint:()=>null}
runGame({assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),navigator:{getGamepads:()=>[pad]},
  requestAnimationFrame:noop,listeners,buttons,pad,addEventListener:(k,f)=>listeners[k]=f},function verify(){
 renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low';cinema=false;difficulty='explore'
 const sent={Space:' ',KeyE:'e',KeyW:'w',KeyD:'d'}
 const event=(code,more)=>({code,key:sent[code],preventDefault(){},target:{},...more})
 const press=code=>listeners.keydown(event(code)),lift=code=>listeners.keyup(event(code))
 const repeat=code=>listeners.keydown(event(code,{repeat:true}))
 let hz=60
 const frame=()=>loop(last+1000/hz)
 const frames=n=>{while(n--)frame()}
 const finger=id=>({pointerId:id,pointerType:'touch',clientX:50,clientY:50,preventDefault(){}})
 const touchDown=k=>buttons[k].onpointerdown(finger(7))
 // A browser sends both when a finger goes up.
 const touchUp=k=>{buttons[k].onpointerup(finger(7));buttons[k].onlostpointercapture(finger(7))}
 const button=on=>{pad.buttons[0].pressed=on;pad.buttons[0].value=+on}
 // The buttons of the last dialog.
 const dialog=modal
 let choices=[]
 modal=(label,title,info,actions,close)=>{choices=actions;return dialog(label,title,info,actions,close)}
 function choose(pattern){
   const action=choices.find(([name])=>pattern.test(name))
   assert(action,'No button '+pattern+' among '+choices.map(([name])=>name))
   action[1]()
 }
 let jumps=0
 {const leap=takeOff;takeOff=()=>{const before=travel;leap();if(!before&&travel)jumps++}}

 // 1-2 in the explorer's game: on along the log until Tom is in the water, then the new try.
 // Whatever was down is let go before the dialog, unless it is held through the fall.
 function fallAndRetry(beyond,held=[]){
   launch(0,1);frames(3)
   assert.equal(type,'log')
   // The second safe point lies beyond the first thorn vine.
   if(beyond){s=hurdles[0]+1;x=0;frame()}
   for(const code of held)press(code)
   press('KeyW')
   for(let i=0;i<hz*50&&mode==='play';i++)frame()
   assert.equal(mode,'death','Tom did not fall from the log')
   if(!held.includes('KeyW'))lift('KeyW')
   step(2);choose(/^다시 도전/)
   assert(mode==='play'&&field.waitingForInput,'The explorer is not waited for after the fall')
   assert.match($('toast').textContent,beyond?/^첫 가시덩굴 너머.*준비되면/:/^장애물 앞.*준비되면/)
   frames(2)
   assert(field.waitingForInput&&!travel&&!y,'The wait ended by itself')
   jumps=0
 }
 // Every way to jump. Each ends with nothing down.
 const ways={
   'a click of the 점프 button of the screen':()=>$('jumpNow').onclick(),
   'Space, down for three frames':()=>{press('Space');frames(3);lift('Space')},
   'Space, down and up within one frame':()=>{press('Space');lift('Space')},
   'E, down for three frames':()=>{press('KeyE');frames(3);lift('KeyE')},
   'E, down and up within one frame':()=>{press('KeyE');lift('KeyE')},
   'the touch button, a finger for three frames':()=>{touchDown('Space');frames(3);touchUp('Space')},
   'the touch button, a finger down and up within one frame':()=>{touchDown('Space');touchUp('Space')},
   'the touch button pressed without a pointer, as a screen reader does':()=>buttons.Space.onclick({detail:0}),
   'A of a pad, down for one frame':()=>{button(true);frame();button(false);frame()}
 }
 for(hz of [30,60,120])for(const beyond of [false,true])for(const [name,jump] of Object.entries(ways)){
   const where=name+(beyond?', beyond the first thorn vine':', before the log')+', '+hz+' frames a second'
   fallAndRetry(beyond)
   const from=s,clock0=t
   let top=0
   {const move=step;step=dt=>{move(dt);top=Math.max(top,y)}
    try{
      jump()
      // The jump has begun, so the wait is over: not a frame may pass with both.
      assert.equal(jumps,1,where+': the jump did not begin')
      assert(!field.waitingForInput,where+': Tom is in a jump and the game still waits')
      assert.equal($('jumpLabel').textContent,'점프 중')
      // Nothing else is pressed. A jump takes 0.8 s.
      frames(hz)
    }finally{step=move}}
   assert(top>1.7&&top<=1.8,where+': Tom rose to '+top)
   assert(travel===0&&y===0&&mode==='play'&&state==='walk',where+': Tom did not land, '+travel+' s of the jump are left at height '+y)
   assert.equal($('jumpLabel').textContent,'점프',where+': the button still says that Tom is in a jump')
   assert.equal(jumps,1,where+': one input made '+jumps+' jumps')
   assert(t-clock0>=.8,where+': the game stood still')
   // A jump on the spot moves Tom no further, as before the fall.
   assert.equal(s,from,where+': Tom moved without a direction')
 }
 console.log('PASS: after a new try on the log one jump takes Tom off and lands him: '+Object.keys(ways).length+' ways to jump, both safe points, 30, 60 and 120 frames a second')

 // A key that was never let go goes on repeating. That is no jump and no sign (V18-01).
 hz=60
 for(const code of ['Space','KeyE','KeyW'])for(const beyond of [false,true]){
   fallAndRetry(beyond,[code])
   const from=s
   let top=0
   for(let i=0;i<24;i++){repeat(code);frame();top=Math.max(top,y)}
   assert(field.waitingForInput&&!jumps&&!travel&&top===0&&s===from&&mode==='play',code+': a key held through the fall '+(jumps?'made Tom jump':'ended the wait'))
   // Let go and pressed anew, the same key is the sign.
   lift(code);frame();assert(field.waitingForInput,code+': letting go ended the wait')
   press(code);assert(code==='KeyW'||!field.waitingForInput,code+': pressed anew it must end the wait at once')
   frame();assert(!field.waitingForInput,code+': pressed anew it must end the wait')
   assert.equal(jumps,code==='KeyW'?0:1);lift(code)
 }
 // The button of the screen jumps once, also while the wait is over and Tom is in the air.
 fallAndRetry(false)
 $('jumpNow').onclick();frames(6);$('jumpNow').onclick();frames(60)
 assert(jumps===1&&travel===0&&y===0,'A second click in the air made another jump')
 console.log('PASS: a key held through the fall still starts nothing on the log, pressed anew it does')

 // Where the game waits and no jump can begin, the jump button of the screen is no sign:
 // the cliff of 4-2 has no such button, and a click that reached it would end no wait.
 launch(3,1);frames(2);fail('추락');step(2);choose(/^다시 도전/)
 assert(mode==='play'&&type==='cliff'&&field.waitingForInput&&$('jumpNow').hidden)
 $('jumpNow').onclick();frames(3)
 assert(field.waitingForInput&&!travel,'The jump button of the log ended the wait at the cliff')
 press('KeyD');frame();assert(!field.waitingForInput);lift('KeyD')
 console.log('PASS: the wait at the cliff is as before')
})
