import {makeHead} from '../portrait.js'
import {createExplorer,posePortrait} from '../explorer.js'
import * as Heart from '../heart.js'
import {createOpening} from '../opening.js'
import {orangutan,contactCloud} from '../canopy.js'
import {swimPath,mouth,buoy} from '../wild.js'
import {actions,names,validKey,readProfile,journal,controllerState} from '../camp.js'
import {makeVine} from '../vine.js'
import {sampleMotion} from '../motion.js'
// Run with node tests/touch.mjs (Node.js 22+). Use the shipped Three.js scene
// and projection math with a stub renderer. No GPU or browser required.
import * as T from '../three.js'
import {createForest} from '../forest.js'
import {story,fieldNotes} from '../story.js'
import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const noop=()=>{},nodes={},listeners={}
function element(){
  const active=new Set()
  return {style:{},getContext:noop,append:noop,focus:noop,setAttribute(k,v){this[k]=v},
    classList:{toggle:(k,v)=>v?active.add(k):active.delete(k),remove:k=>active.delete(k),contains:k=>active.has(k)}}
}
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8')
const buttons={}
for(const [tag,k] of html.matchAll(/<button [^>]*data-k="([^"]+)"/g)){
  const id=tag.match(/ id="([^"]+)"/)?.[1]
  const b=buttons[k]=element()
  b.dataset={k}
  if(id)nodes[id]=b
}
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:(k,f)=>listeners[k]=f,querySelectorAll:()=>Object.values(buttons),
  elementFromPoint:(x,y)=>x===50&&y===105?buttons.Space:buttons.ShiftLeft}
const context={makeHead,createExplorer,posePortrait,Heart,createOpening,orangutan,contactCloud,swimPath,mouth,buoy,actions,names,validKey,readProfile,journal,controllerState,makeVine,sampleMotion,story,fieldNotes,createForest,T,assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:true}),
  navigator:{},requestAnimationFrame:noop,addEventListener:(k,f)=>listeners[k]=f,listeners,buttons}
const source=fs.readFileSync(new URL('../game.js',import.meta.url),'utf8')
vm.runInNewContext(source.replace(/^import .*$/gm, '')+'\n;('+verify.toString()+')()',context)
function verify(){
  renderer={render(){}}
  cam=new T.PerspectiveCamera(55,16/9,.08,115)
  practice=true;quality='low'
  const event=(id,y=50)=>({pointerId:id,pointerType:'touch',clientX:50,clientY:y,preventDefault(){}})
  const hold=(k,id)=>buttons[k].onpointerdown(event(id))
  const release=(k,id,y)=>{
    buttons[k].onpointerup(event(id,y))
    buttons[k].onlostpointercapture(event(id))
  }
  const tap=(k,id=3)=>{hold(k,id);release(k,id)}
  function frames(hz,n=1){
    for(let i=0;i<n;i++){
      for(let j=0;j<120/hz;j++){step(1/120);edge.clear();if(mode!=='play')return}
    }
  }
  function until(hz,done){
    for(let i=0;i<hz*3&&!done()&&mode==='play';i++)frames(hz)
    assert(done(),'unexpected '+mode+' / '+state+' at '+s)
  }
  // Two thumbs. Back up, build speed, lift only the sprint finger, take
  // a quarter second to hit jump and actually pull up on the far bank.
  for(const hz of [30,60,120]){
    start(3);hold('KeyS',1)
    until(hz,()=>s<=-2);release('KeyS',1)
    hold('KeyW',2);hold('ShiftLeft',3)
    until(hz,()=>s>=3.04)
    assert(buttons.Space.classList.contains('ready'))
    release('ShiftLeft',3)
    frames(hz,Math.round(hz*.25))
    assert.equal(mode,'play');assert(run>4&&key('ShiftLeft'))
    assert(s<=4.16)
    tap('Space')
    if(hz===30)release('KeyW',2)
    frames(hz)
    assert.equal(state,'hop');assert(!key('ShiftLeft'))
    if(hz!==30)release('KeyW',2)
    until(hz,()=>state==='hang')
    tap('KeyE');until(hz,()=>s>end&&state==='walk')
    assert.equal(y,0)
  }
  console.log('PASS: release sprint, move thumb for 250 ms, jump, grip and climb at 30/60/120 Hz')
  // A tap early in the run-up works, as does sliding straight down without
  // lifting. A captured pointer arriving over jump emits a single action.
  for(const level of [11,13,27,29]){
    start(level,level===29?2:0);s=-2.2
    hold('KeyW',1);hold('ShiftLeft',2)
    if(level===13||level===29)release('ShiftLeft',2)
    until(60,()=>s>=3.05)
    assert.equal(type,'cliff');assert(!objects[0]?.blocked)
    if(level===11){
      buttons.ShiftLeft.onpointermove(event(88,105))
      assert(!jump())
      buttons.ShiftLeft.onpointermove(event(2,105))
      assert(jump());frames(60)
      buttons.ShiftLeft.onpointermove(event(2,105))
      release('ShiftLeft',2,105)
      assert(!jump())
    }else if(level===27)release('ShiftLeft',2,105)
    else tap('Space')
    until(60,()=>state==='hang')
    release('KeyW',1)
  }
  console.log('PASS: tap-to-sprint and captured slide on the other four cliff routes, including the final gate')
  // No extra launch on short approaches, timeouts or blocked crossings.
  start(3);hold('KeyW',1);tap('ShiftLeft');frames(60,5);tap('Space')
  until(60,()=>mode==='death')
  assert.match(resetMsg,/짧았어요/)
  start(3);s=-2;hold('KeyW',1);tap('ShiftLeft')
  until(60,()=>mode==='death');assert.match(resetMsg,/헛디뎠/)
  start(11);s=-2;hold('KeyW',1);tap('ShiftLeft')
  until(60,()=>s>=3);t=PI/1.8-(7-s)/8.4;tap('Space');frames(60)
  assert(hop.crossing)
  console.log('PASS: short approach, missed launch and crosswind still fail')
  for(const level of [0,4,26]){
    start(level);hold('KeyW',1);tap('ShiftLeft',2);frames(60,5)
    tap('Space');frames(60,10)
    assert(travel>0&&key('ShiftLeft')&&s>1.8)
    release('KeyW',1)
    assert(!key('ShiftLeft'))
  }
  start(6);hold('KeyW',1);tap('ShiftLeft',2);assert(!key('ShiftLeft'))
  start(3);hold('ShiftLeft',2);hold('KeyW',1);release('ShiftLeft',2)
  assert(key('ShiftLeft'));hold('KeyS',3);assert(!key('ShiftLeft'))
  release('KeyS',3)
  hold('ShiftLeft',4);buttons.ShiftLeft.onpointercancel(event(4))
  assert(!key('ShiftLeft'))
  tap('ShiftLeft',5);buttons.KeyW.onlostpointercapture(event(1))
  assert(!key('ShiftLeft')&&!key('KeyW'))
  hold('KeyW',6);tap('ShiftLeft',7);listeners.blur();resume()
  assert(!key('ShiftLeft')&&!key('KeyW'))
  hold('KeyW',8);tap('ShiftLeft',9);start(3)
  assert(!key('ShiftLeft')&&!key('KeyW'))
  // On a tablet with an external keyboard, releasing Shift still ends sprint.
  const keyboard=code=>({code,preventDefault(){}})
  listeners.keydown(keyboard('KeyW'));listeners.keydown(keyboard('ShiftLeft'))
  frames(60,3);assert(run>0)
  listeners.keyup(keyboard('ShiftLeft'));frames(60)
  assert.equal(run,0)
  console.log('PASS: running jumps, forward release, reverse, cancellation, blur, restart and physical Shift')
}
