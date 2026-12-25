// V18-19. The tab is hidden while the main game is played with a pad, and the game rests.
// A button of the pad goes down while the tab is hidden and is still down when the tab is
// back. Does the game go on by itself? And a button that was down before the tab was
// hidden and never let go? This is no pad that came back: the pad was there all the time.
// The game's own code runs here without a browser, one frame after the other.
// Usage: node 19-hidden-tab-pad.mjs GAME_FOLDER
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
const folder=path.resolve(process.argv[2])
const {runGame}=await import(pathToFileURL(path.join(folder,'tests/support/game-vm.mjs')).href)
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
const pad={connected:true,mapping:'standard',index:0,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
const rows=[]
runGame({document,part,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),navigator:{getGamepads:()=>[pad]},
  requestAnimationFrame:noop,addEventListener:noop,pad,rows},function verify(){
 renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low';cinema=false;difficulty='adventure'
 const frames=n=>{while(n--)loop(last+1000/60)}
 const B=1,A=0,Start=9,Right=15
 const hold=i=>{pad.buttons[i].pressed=true},free=()=>{for(const b of pad.buttons)b.pressed=false}
 const tap=i=>{hold(i);frames(3);free();frames(3)}
 let jumps=0
 {const leap=takeOff;takeOff=()=>{const before=travel;leap();if(!before&&travel)jumps++}}
 // 1-2, played with the pad. The tab is hidden and the game rests.
 function rest(){
   document.hidden=false;free();launch(0,1);frames(3);tap(Right)
   if(!padActive||mode!=='play')throw Error('The game is not played with the pad')
   jumps=0;document.hidden=true;frames(2);pause()
   if(mode!=='pause')throw Error('The game does not rest')
 }
 for(const [name,i] of [['B',B],['Start',Start],['A',A]]){
   rest()
   // Down while the tab is hidden, and still down when it is back.
   hold(i);frames(5);const hidden=mode
   document.hidden=false;frames(5);const back=mode
   free();frames(5)
   rows.push([name+' goes down while the tab is hidden and is still down when the tab is back',hidden==='pause'?'rests':'GOES ON','the tab is back: '+(back==='pause'?'rests':'goes on'+(jumps?' and Tom jumps':'')),
     back==='pause'?'—':'THE GAME GOES ON WITHOUT A NEW PRESS'])
 }
 for(const [name,i] of [['B',B],['Start',Start]]){
   document.hidden=false;free();launch(0,1);frames(3);tap(Right)
   // Start pauses the game and stays down. B goes on with a game that Start paused, and
   // stays down: the game has seen it. Then the tab is hidden and the game rests.
   if(i===Start){hold(Start);frames(3)}else{tap(Start);hold(B);frames(3)}
   document.hidden=true;frames(2);if(mode==='play')pause()
   const before=mode
   frames(5);document.hidden=false;frames(10);const back=mode
   free();frames(3)
   rows.push([name+' is down before the tab is hidden and is never let go',before==='pause'?'rests':'goes on','the tab is back: '+(back==='pause'?'rests':'goes on'),back==='pause'?'—':'THE GAME GOES ON WITHOUT A NEW PRESS'])
 }
})
let commit='unknown'
try{
  const git=(...a)=>execFileSync('git',['-C',folder,...a],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()
  commit=git('rev-parse','--short=10','HEAD')+(git('status','--porcelain','--untracked-files=no')?' + local edits':'')
}catch{}
console.log('what the pad does | while the tab is hidden | afterwards | not as the rule for a pad that comes back would have it')
for(const r of rows)console.log(r.join(' | '))
const wrong=rows.filter(r=>r.at(-1)!=='—').length
console.log(wrong+' of '+rows.length+' cases go on without a new press')
console.log('Node '+process.version+' · the game\'s own code without a browser, 60 frames a second · commit '+commit)
process.exit(wrong?1:0)
