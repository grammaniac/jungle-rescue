// A key that stays down sends repeats, and a repeat is no press. Whatever makes the
// game forget the held keys (another window, a pause, a fall, the next section, a new
// start), the repeats that follow start nothing: no jump, grab, call, reset or gem, and
// nothing that works while a key is down. Only a direction or the sprint comes back.
// A repeat presses no button of a dialog either. Run with node tests/held-keys.mjs.
import {surveyInput} from './support/surveys.mjs'
import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'
const noop=()=>{},nodes={},listeners={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:(k,f)=>listeners[k]=f,querySelectorAll:()=>[]}
runGame({surveyInput,assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,listeners,addEventListener:(k,f)=>listeners[k]=f},function verify(){
 renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low';cinema=false;difficulty='adventure'
 const sent={Space:' ',KeyE:'e',KeyJ:'j',KeyR:'r',KeyQ:'q',KeyK:'k',KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ShiftLeft:'Shift',
   ArrowUp:'ArrowUp',Enter:'Enter',Escape:'Escape'}
 const event=(code,more)=>({code,key:sent[code],preventDefault(){},target:{},...more})
 const press=code=>listeners.keydown(event(code)),lift=code=>listeners.keyup(event(code))
 const frame=()=>loop(last+1000/60)
 const frames=n=>{while(n--)frame()}
 // What a keyboard goes on sending while the key is down.
 const repeats=(code,n=6)=>{while(n--){listeners.keydown(event(code,{repeat:true}));frame();frame()}}
 // The buttons of the last dialog.
 const dialog=modal
 let choices=[]
 modal=(label,title,info,actions,close)=>{choices=actions;return dialog(label,title,info,actions,close)}
 function choose(pattern){
   const action=choices.find(([name])=>pattern.test(name))
   assert(action,'No button '+pattern+' among '+choices.map(([name])=>name))
   action[1]()
 }
 // Everything that one press can start: a jump, a call, a gem, and whatever a section
 // reads from the keys pressed in this frame.
 const begun={jump:0,call:0,gem:0,pressed:''}
 {const leap=takeOff,spend=useHeart,record=recordEvent,add=edge.add.bind(edge)
  takeOff=()=>{begun.jump++;leap()}
  useHeart=()=>{begun.gem++;spend()}
  recordEvent=(...a)=>{if(a[0]==='call')begun.call++;return record(...a)}
  edge.add=k=>{begun.pressed+=k+' ';return add(k)}}
 const started=()=>JSON.stringify(begun)
 let quiet
 const acting=['Space','KeyE','KeyJ','KeyR','KeyQ']
 const down=()=>acting.filter(k=>keys.has(k)||key(k)).join(' ')

 // Where a press does something that can be counted.
 const places={
   // 1-2: on the log Space and E jump straight from the key event.
   log:{at:[0,1],does:['Space','KeyE'],count:()=>begun.jump},
   // 3-3: E puts the weight under Tom on the scales, R and Space take all of them off.
   scales:{at:[2,2],stand(){x=objects[0].position.x;s=2},does:['KeyE','KeyR','KeyE','Space'],count:()=>changes},
   // 2-1: J calls Duri to the rope.
   bridge:{at:[1,0],stand(){
     const {p,action}=trek,mark=action.guide.sites[0]
     for(let i=0;i<300&&!/^J/.test(p.hint);i++){p.x=mark.x;p.s=mark.s;frame()}
     assert.match(p.hint,/^J/)
   },does:['KeyJ'],count:()=>begun.call},
   // 1-1: E reads a clue.
   clue:{at:[0,0],does:['KeyE'],count:()=>begun.pressed.split('KeyE').length}
 }
 const open=place=>{launch(...place.at);frames(3)}
 // How often the weights on the scales changed.
 let changes=0,weights=''
 const weigh=()=>{const now=type==='weight'?on.join():'';if(now!==weights)changes++;weights=now}
 // The ways in which the game forgets which keys are down. The keys stay down through
 // all of them and go on repeating.
 const still=(codes,what)=>{for(const code of codes)repeats(code,2);assert.equal(mode,what,'A held key answered')}
 const breaks={
   'another window, back with Enter'(codes){
     listeners.blur();assert.equal(mode,'pause');listeners.focus();still(codes,'pause')
     press('Enter');lift('Enter')
   },
   'another window, back with the button'(codes){listeners.blur();still(codes,'pause');resume()},
   'the pause button and the button to continue'(codes){pause();still(codes,'pause');resume()},
   'Escape and Escape'(codes){
     press('Escape');lift('Escape');still(codes,'pause')
     press('Escape');lift('Escape')
   },
   'a fall and a new try'(codes){
     if(trek){trek.rest=.01;trek.hearts=0;trek.reason='낙석';step(.02)}
     else{fail('추락');assert.equal(mode,'death');step(2)}
     still(codes,'retry')
     choose(/^다시 도전/)
   },
   'a new start of the section'(codes,at){pause();still(codes,'pause');launch(...at)}
 }
 let cells=0
 for(const [where,place] of Object.entries(places))for(const [how,away] of Object.entries(breaks)){
   const through=' held through '+how+' at the '+where
   wallet=Heart.fresh();wallet.count=2
   open(place);assert.equal(mode,'play',through)
   // The keys go down before Tom is where they count. A gem would open the whole section,
   // so its key goes down where the game does not hear it.
   for(const code of acting)if(code!=='KeyQ')press(code)
   frame()
   away(acting,place.at);frames(2)
   assert.equal(mode,'play',through)
   place.stand?.();frames(3)
   for(const code of acting){
     weigh()
     const gems=wallet.count,same=changes
     quiet=started()
     repeats(code);weigh()
     assert.equal(started(),quiet,code+through+': the repeats started something')
     assert.equal(down(),'',code+through+': the game takes the key for held')
     assert.equal(wallet.count,gems,code+through+': a gem is gone')
     assert.equal(changes,same,code+through+': the weights changed')
     cells++
   }
   // Let go and press again: that is one press.
   for(const code of place.does){
     const {count}=place
     weigh();const before=count()
     lift(code);frame();press(code);frame();weigh()
     assert.equal(count(),before+1,code+through+': a new press must act once')
     repeats(code);weigh();assert.equal(count(),before+1,code+through+': the key acts again while it is down')
   }
   for(const code of acting)lift(code)
 }
 // One press of the gem key spends one gem, however long it stays down.
 wallet=Heart.fresh();wallet.count=2;open(places.log)
 press('KeyQ');frame();assert.equal(begun.gem,1);repeats('KeyQ');lift('KeyQ')
 assert.equal(begun.gem,1);assert.equal(wallet.count,1)
 console.log('PASS: '+cells+' cases of Space, E, J, R and Q held through a return, a pause, a fall and a new start: the repeats start nothing, the next press acts once')

 // The end of a section. The gate of 1-1 is opened with E, and E is still down on the log.
 launch(0,0)
 for(let i=0;i<120*60&&journey.i===0;i++){
   const u=surveyInput(trek.action.guide,trek.p)
   keys.clear();edge.clear()
   if(u.dx)keys.add(u.dx>0?'KeyD':'KeyA')
   if(u.dz)keys.add(u.dz>0?'KeyW':'KeyS')
   if(u.sprint)keys.add('ShiftLeft')
   if(u.act){keys.add('KeyE');edge.add('KeyE')}
   step(1/120)
 }
 assert.equal(journey.i,1);assert.equal(type,'log');assert.equal(mode,'play')
 quiet=started()
 repeats('KeyE');repeats('Space')
 assert.equal(started(),quiet,'A key held at the gate jumps on the log');assert.equal(travel,0)
 press('Space');assert.equal(begun.jump,JSON.parse(quiet).jump+1);lift('Space')
 // The cage of 14-3 is opened with E. The trail behind it starts with E still down.
 launch(13,2);s=end+1.51;x=0;frame()
 press('KeyE');frames(2)
 for(let i=0;i<600&&!(mode==='play'&&trek);i++)frame()
 assert(trek&&journey.i===3,'The next section did not start')
 quiet=started();repeats('KeyE');repeats('KeyJ')
 assert.equal(started(),quiet,'A key held at the cage acts on the trail')
 assert.equal(down(),'','The trail takes a key from the cage for held')
 lift('KeyE')
 // A stage begins with a key still down from the menu.
 for(const [n,leg] of [[0,1],[3,1],[2,2],[1,0],[16,0]])for(const code of acting){
   launch(n,leg);frames(2);quiet=started();repeats(code)
   const where=code+' held at the start of '+(n+1)+'-'+(leg+1)
   assert.equal(started(),quiet,where+' starts something');assert.equal(down(),'',where+' counts as held')
 }
 console.log('PASS: a key held at a gate, at a cage or in the menu starts nothing in the section that follows')

 // What works only while a key is down stops as well, until the key is pressed again.
 const mine=Heart.sites.find(([,kind])=>kind==='mine')[0]-1
 wallet=Heart.fresh();launch(mine,routes[mine].findIndex(Number.isInteger))
 assert.equal(cache?.kind,'mine','No treasure to dig for')
 const gems=wallet.count
 x=cache.x;s=cache.s;press('KeyE');frames(6)
 assert(cache.hold>0,'E does not dig')
 listeners.blur();resume();repeats('KeyE',40)
 assert.equal(cache.hold,0,'Digging goes on with a key held through a break');assert.equal(wallet.count,gems)
 lift('KeyE');press('KeyE');frames(70);lift('KeyE')
 assert.equal(wallet.count,gems+1,'A new press digs the gem out')
 console.log('PASS: digging stops at a break and starts again with a new press, stage '+(mine+1))

 // A direction and the sprint are not actions. They come back with the first repeat, as before.
 for(const [how,away] of Object.entries(breaks))for(const code of ['KeyW','ArrowUp']){
   launch(0,1);frames(2)
   press(code);frames(6);assert(s>0)
   away(code,[0,1]);frames(2)
   assert.equal(type,'log')
   const from=s,what=code+' held through '+how
   quiet=started()
   repeats(code)
   assert(key('KeyW')&&s>from+.2,what+': Tom stands still at '+s)
   assert.equal(started(),quiet,what+': the repeat counts as a press')
   const walking=(s-from)/12
   listeners.keydown(event('ShiftLeft',{repeat:true}));const run=s;frames(12)
   assert(key('ShiftLeft')&&(s-run)/12>walking*1.2,what+': no sprint')
   lift(code);lift('ShiftLeft');const stop=s;frames(3);assert.equal(s,stop,what)
 }
 // A direction held while the game is still paused starts nothing.
 launch(0,1);frames(2);press('KeyW');frames(4);listeners.blur()
 const paused=s;repeats('KeyW');assert.equal(mode,'pause');assert.equal(s,paused);lift('KeyW');resume()
 console.log('PASS: a direction or the sprint still held comes back with its repeat, without a press')

 // After a fall the explorer's game waits at the safe point until the player is ready.
 // A direction that was never let go does not end that wait: Tom would walk off the
 // same edge by himself. A new press ends it, and then the held direction counts again.
 difficulty='explore'
 for(const code of ['KeyW','ArrowUp']){
   launch(3,1);frames(2);press(code);press('ShiftLeft')
   for(let i=0;i<1200&&mode==='play';i++)frame()
   assert.equal(mode,'death',code+': Tom did not fall from the cliff of 4-2');step(2);choose(/^다시 도전/)
   assert(mode==='play'&&field.waitingForInput,code+': the explorer is not waited for after the fall')
   const from=s
   repeats(code,12);repeats('ShiftLeft',4)
   assert(field.waitingForInput&&s===from&&!key('KeyW')&&!key('ShiftLeft'),code+': a key held through the fall ended the wait, Tom is at '+s)
   // Something else pressed anew is the sign. The direction that is still down counts again.
   press('KeyD');frame();assert(!field.waitingForInput,code+': a new press must end the wait');lift('KeyD')
   repeats(code);assert(key('KeyW')&&s>from,code+': the held direction does not come back after the wait')
   lift(code);lift('ShiftLeft')
   // Let go and pressed again, the same key ends the wait as well.
   fail('추락');step(2);choose(/^다시 도전/);assert(field.waitingForInput)
   press(code);frame();assert(!field.waitingForInput&&key('KeyW'),code+': pressed anew it must end the wait');lift(code)
 }
 difficulty='adventure'
 console.log('PASS: a direction held through a fall does not end the wait at the safe point, a new press does')

 // A player's own key follows the same rule, and Escape does not flicker.
 bindings[actions.indexOf('KeyJ')]='KeyK'
 const called=begun.call;open(places.bridge);places.bridge.stand()
 press('KeyK');frame();assert.equal(begun.call,called+1)
 listeners.blur();resume();quiet=started();repeats('KeyK');repeats('KeyJ')
 assert.equal(started(),quiet,'A remapped key calls by itself')
 bindings=actions.slice()
 launch(0,1);frames(2);press('Escape');assert.equal(mode,'pause')
 repeats('Escape');assert.equal(mode,'pause','A held Escape continues the game')
 lift('Escape');press('Escape');assert.equal(mode,'play')
 repeats('Escape');assert.equal(mode,'play','A held Escape pauses again');lift('Escape')
 console.log('PASS: remapped keys and Escape')

 // A repeat of Enter or Space never reaches a button: the browser would press it. The
 // first press is left to the browser, so the buttons still work from the keyboard.
 const kept=(code,more)=>{const e=event(code,more);e.preventDefault=()=>{e.kept=true};listeners.keydown(e);return Boolean(e.kept)}
 launch(0,1);frames(2);press('Space');frame();pause()
 // The dialog opens with its first button chosen, under a Space that is still down.
 for(const code of ['Space','Enter'])assert(kept(code,{repeat:true}),'A repeat of '+code+' reaches the button of the dialog')
 assert.equal(mode,'pause');lift('Space')
 assert(!kept('Space'),'The first press must reach the button');lift('Space');assert.equal(mode,'pause')
 // On the main screen Enter starts the game, a repeat of it does not.
 let starts=0
 menu();document.body={};document.activeElement=document.body;$('modal').hidden=true;$('play').click=()=>{starts++}
 for(let i=0;i<4;i++)assert(kept('Enter',{repeat:true}))
 assert.equal(starts,0,'A long Enter starts the game from the main screen')
 press('Enter');lift('Enter');assert.equal(starts,1)
 delete document.body
 // The dialog that waits for a stage of the playground has one button, the way back.
 // The game hears no key there, and still a repeat must not press that button.
 mode='arcade'
 for(const code of ['Space','Enter'])assert(kept(code,{repeat:true}),'A repeat of '+code+' reaches the way back while a stage is on its way')
 assert(!kept('Enter'),'The first press must reach the way back')
 assert(!kept('Space',{repeat:true,ctrlKey:true}),'A shortcut is not the business of the game')
 menu()
 // A key that is down while a new key is asked for is not taken by its repeat.
 const slot=actions.indexOf('KeyJ')
 pending=slot;listeners.keydown(event('KeyK',{repeat:true}))
 assert.equal(pending,slot);assert.deepEqual([...bindings],[...actions],'A repeat was taken for the new key')
 press('KeyK');lift('KeyK');assert.equal(bindings[slot],'KeyK');assert.equal(pending,-1)
 bindings=actions.slice()
 // In the gallery Escape leaves the clean view first. Held, it goes no further.
 stars[26]=2;album();$('animal26').onclick();assert.equal(mode,'gallery');cleanPortrait(true)
 press('Escape');assert(!studio.clean)
 for(let i=0;i<3;i++)listeners.keydown(event('Escape',{repeat:true}))
 assert.equal(mode,'gallery','A held Escape left the gallery');lift('Escape')
 press('Escape');lift('Escape');assert.equal(mode,'menu');stars[26]=0
 console.log('PASS: repeats of Enter and Space press no button, start no game from the main screen and choose no key, a held Escape takes one step')
})
