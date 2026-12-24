// A pad that went away and comes back can have a button down: one that was never let go,
// or the one that woke the pad. Nobody pressed that now. It ends no pause, confirms
// nothing, starts nothing and moves nothing, in the main game and in a stage of the
// playground alike, and it counts again once it has been let go. The first pad of a visit
// is taken as it is found, and a pad that goes away still stops the game that was played
// with it. Run with node tests/pad-return.mjs.
import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'
const noop=()=>{}
// As much of a page as a dialog needs: its buttons can be chosen, pressed and closed.
const element=()=>({style:{},children:[],getContext:noop,classList:{add:noop,toggle:noop,remove:noop,contains:()=>false},
  setAttribute(k,v){this[k]=v},append(child){this.children.push(child)},focus(){document.activeElement=this},click(){this.onclick?.()},
  getClientRects:()=>[1],querySelector:()=>null,querySelectorAll:()=>[],
  set innerHTML(v){this.body=v;this.children=[]},get innerHTML(){return this.body}})
const nodes={}
const document={getElementById:id=>id==='close'?nodes.panel?.children.find(b=>b.id==='close')||null:nodes[id]??=element(),
  createElement:element,addEventListener:noop,querySelectorAll:()=>[]}
const part=id=>document.getElementById(id)
part('modal').querySelectorAll=()=>part('panel').children.filter(b=>b.id!=='close'&&!b.disabled)
part('menu').querySelectorAll=()=>[part('play')]
const pad=index=>({connected:true,mapping:'standard',index,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))})
const sent=[]
runGame({assert,document,part,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),navigator:{getGamepads:()=>[]},
  requestAnimationFrame:noop,addEventListener:noop,pad,sent,
  openArcade:()=>({pad:(k,down)=>sent.push(k+(down?' down':' up')),rest:()=>sent.push('rest')})},function verify(){
 renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low';cinema=false;difficulty='adventure'
 // The main screen needs a real page to be drawn, so there only the pad is read.
 const frame=()=>mode==='menu'?pollPad():loop(last+1000/60)
 const frames=n=>{while(n--)frame()}
 const B=1,A=0,X=2,LB=4,Start=9,Left=14,Right=15
 let joy=pad(0),plugged=[]
 navigator.getGamepads=()=>plugged
 const plug=(...pads)=>{plugged=pads;frames(2)}
 const hold=(...list)=>{for(const i of list)joy.buttons[i].pressed=true}
 const free=(...list)=>{for(const i of list.length?list:joy.buttons.keys())joy.buttons[i].pressed=false}
 const tap=i=>{hold(i);frames(3);free(i);frames(3)}
 const name={[A]:'A',[B]:'B',[X]:'X',[LB]:'LB',[Start]:'Start',[Left]:'Left',[Right]:'Right'}
 const names=list=>list.map(i=>name[i]).join(' and ')
 let jumps=0,gems=0
 {const leap=takeOff,spend=useHeart
  takeOff=()=>{const before=travel;leap();if(!before&&travel)jumps++}
  useHeart=()=>{gems++;spend()}}

 // The first pad of a visit shows itself with a button down, as a browser lets a page see
 // a pad only once a button of it is pressed. That press counts.
 launch(0,1);frames(3);assert.equal(type,'log')
 hold(A);plug(joy)
 assert(jumps===1&&padActive,'The press that showed the first pad was lost');free();frames(60)

 // The main game, played with the pad. The pad goes away: the game pauses.
 function rest(){
   launch(0,1);frames(3);free();plug(joy);tap(Right)
   assert(padActive&&mode==='play');jumps=gems=0
   plug();assert(mode==='pause'&&!padActive,'The game went on without its pad')
 }
 for(const held of [[B],[Start],[A],[B,Start],[A,B,Start],[X],[LB]]){
   const what=names(held)
   rest()
   hold(...held);plug(joy);frames(40)
   assert.equal(mode,'pause',what+' held while the pad came back went on with the game')
   assert(!padActive,what+' held while the pad came back was taken for a press')
   free();frames(10)
   assert.equal(mode,'pause',what+' let go after the pad came back went on with the game')
   assert(!jumps&&!gems)
 }
 // Pressed anew, each of the three goes on with the game, once.
 for(const again of [B,Start,A]){
   rest();hold(again);plug(joy);frames(20);free();frames(4)
   tap(again);assert(mode==='play'&&padActive,name[again]+' pressed anew after the pad came back did not go on with the game')
   assert.equal(jumps,0,'The press that went on with the game made Tom jump as well')
 }
 // The other buttons need not wait for the one that is still down.
 rest();hold(B);plug(joy);frames(20)
 tap(Start);assert.equal(mode,'play','Start pressed anew did nothing while B was still down from before')
 free();frames(4);assert.equal(mode,'play');tap(Start);assert.equal(mode,'pause');tap(B);assert.equal(mode,'play')
 // A pause that the button made itself, and that button never let go (the report of V18-15).
 for(const button of [Start,B]){
   launch(0,1);frames(3);free();plug(joy);tap(Right)
   if(button===Start){hold(Start);frames(3);assert.equal(mode,'pause')}
   else{tap(Start);assert.equal(mode,'pause');hold(B);frames(1);assert.equal(mode,'play');pause();hold(B)}
   plug();plug(joy);frames(40)
   assert.equal(mode,'pause',name[button]+' held through a pad that went and came back went on with the game')
   free();frames(10);assert.equal(mode,'pause')
   tap(button);assert.equal(mode,'play')
 }
 console.log('PASS: the main game rests until a button is pressed anew, whatever is down when its pad comes back')

 // A direction that is down when the pad comes back moves no choice of the dialog and,
 // once the game goes on, not Tom either. Let go and pushed again it does.
 rest();hold(Right);plug(joy)
 const chosen=document.activeElement
 frames(20);assert.equal(document.activeElement,chosen,'A direction held while the pad came back moved the choice')
 hold(A);frames(3);free(A);frames(3);assert.equal(mode,'play')
 const from=x;frames(20);assert.equal(x,from,'The direction held since the pad came back moves Tom')
 free();frames(3);hold(Right);frames(20);assert(x>from,'The direction pushed anew does not move Tom');free();frames(3)
 // A pad that the game was not played with can go and come back as it likes. With a
 // button down it starts nothing in the middle of the game.
 launch(0,1);frames(3);free();plug(joy);padActive=false;jumps=gems=0
 plug();assert.equal(mode,'play','A pad that was not played with stopped the game when it went away')
 hold(A,LB,Start);plug(joy);frames(30)
 assert(mode==='play'&&!jumps&&!gems&&!travel&&!padActive,'A pad came back with buttons down and '+(mode!=='play'?'paused the game':jumps?'made Tom jump':'used a gem'))
 free();frames(3);tap(A);assert.equal(jumps,1,'A pressed anew did not jump');frames(60)
 tap(Start);assert.equal(mode,'pause')
 console.log('PASS: a direction or an action that is down when the pad comes back does nothing until it is let go')

 // Two pads. The one that is read goes away and the other answers in its place in the same
 // reading, with a button down. The game that was played with the first one stops, and
 // what is down on the other one was not pressed now: it goes on with nothing, it makes
 // no jump, and it does not make the other pad the one that is played with. Each button
 // by itself, as Start alone would pause the game and hide that it was taken for a press.
 const other=pad(1)
 const push=(list,on)=>{for(const i of list)other.buttons[i].pressed=on}
 for(const held of [[B],[Start],[A],[B,Start]]){
   const what=names(held)+' down on another pad'
   plug();launch(0,1);frames(3);free();push([A,B,Start],false);plug(joy,other);tap(Right)
   assert(padActive&&mode==='play');jumps=gems=0
   // Beside the pad that is read the other one is not read at all.
   push(held,true);frames(6)
   assert(mode==='play'&&!jumps,what+' acted beside the pad that is played with')
   plugged=[null,other];frames(1)
   assert.equal(mode,'pause',what+': the game went on when its pad gave way to another one')
   frames(40)
   assert(mode==='pause'&&!padActive&&!jumps,what+(mode!=='pause'?' went on with the game':jumps?' made Tom jump':' was taken for a press'))
   push(held,false);frames(4);assert.equal(mode,'pause')
   push([Start],true);frames(3);push([Start],false);frames(3)
   assert.equal(mode,'play','The other pad cannot go on with the game')
 }
 console.log('PASS: another pad in the place of the one that was read is a pad that came back')

 // The main screen: A that is down when the pad comes back presses no button.
 let starts=0
 menu();part('modal').hidden=true;part('play').click=()=>{starts++}
 free();plug(joy);tap(A);assert.equal(starts,1);plug()
 hold(A);plug(joy);frames(30);assert.equal(starts,1,'A held while the pad came back pressed a button of the main screen')
 free();frames(3);tap(A);assert.equal(starts,2)
 console.log('PASS: A that is down when the pad comes back presses no button of the main screen')

 // A stage of the playground gets each press and each release once. For what is down
 // when the pad comes back it gets nothing, neither the press nor, later, the release.
 const went=()=>sent.splice(0).join(', ')
 playground();launchArcade('beat');assert.equal(mode,'arcade')
 const code={[A]:'Space',[B]:'KeyJ',[Start]:'Start',[Right]:'KeyD'}
 for(const held of [[B],[Start],[A],[B,Start],[Right]]){
   const what=names(held)
   free();plug(joy);tap(Left);assert(padActive);went()
   // Played with, and gone: the stage is told to rest.
   plug();assert.equal(went(),'rest',what)
   hold(...held);plug(joy);frames(40)
   assert.equal(went(),'',what+' held while the pad came back went to the stage')
   free();frames(10)
   assert.equal(went(),'',what+' let go after the pad came back went to the stage')
   for(const i of held){tap(i);assert.equal(went(),code[i]+' down, '+code[i]+' up',name[i]+' pressed anew must go to the stage once')}
 }
 // B pauses the stage and is never let go while the pad goes and comes back.
 free();plug(joy);tap(Left);went()
 hold(B);frames(3);assert.equal(went(),'KeyJ down')
 plug();assert.equal(went(),'KeyJ up, rest')
 plug(joy);frames(40);assert.equal(went(),'','B held through a pad that went and came back went to the stage again')
 // Start pressed anew goes through while B is still down from before.
 hold(Start);frames(3);assert.equal(went(),'Start down');free(Start);frames(3);assert.equal(went(),'Start up')
 free();frames(3);assert.equal(went(),'')
 tap(B);assert.equal(went(),'KeyJ down, KeyJ up')
 // A pad that the stage was not played with: gone and back with A down, nothing happens.
 padActive=false;plug();assert.equal(went(),'')
 hold(A);plug(joy);frames(30);assert.equal(went(),'','A pad came back with A down and pressed it in the stage')
 free();frames(3)
 console.log('PASS: a stage of the playground hears nothing of a button that is down when the pad comes back, and each new press once')
})
