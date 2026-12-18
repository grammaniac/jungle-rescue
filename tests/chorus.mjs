// Exercise the actual play, fail and retry handlers with Three.js and a stub GPU.
import {partnerInput} from './support/partners.mjs'
import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'
const noop=()=>{},nodes={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:noop,querySelectorAll:()=>[]}
const context={partnerInput,assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:noop}
runGame(context,function verify(){
 renderer={render(){}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low';cinema=true
 store.junglePlaytestEnabled='yes'
 const log=()=>JSON.parse(store.junglePlaytestV1||'[]')
 const beats=[]
 noise=(f)=>{if(f===580)beats.push(t)}
 let replies=0
 const sound=voice
 voice=id=>{replies++;sound(id)}
 // No new button, no additional keypresses, no automatic rescue spent.
 launch(1)
 for(let frame=0;frame<360&&!trek.signal;frame++){
   const input=partnerInput(trek.action.guide,trek.p)
   keys.clear();edge.clear()
   if(input.dx)keys.add(input.dx>0?'KeyD':'KeyA')
   if(input.dz)keys.add(input.dz>0?'KeyW':'KeyS')
   if(input.call)edge.add('KeyJ')
   step(1/120)
 }
 keys.clear();edge.clear()
 assert(trek.signal);assert.equal($('callPulse')['data-beat'],1)
 for(let frame=0;frame<121;frame++)step(1/120)
 assert.equal(beats.length,3)
 assert.equal(replies,1)
 assert.equal($('callPulse')['data-beat'],3)
 assert.equal(log()[0].calls,1)
 assert.equal(log()[0].friends,0)
 for(let frame=0;frame<60;frame++)step(1/120)
 assert($('callPulse').hidden)
 menu()
 startDrill(29,false,3)
 openCage()
 assert.equal(mode,'chorus')
 $('skip').onclick()
 assert.equal(mode,'rescue')
 step(2.3)
 assert.equal(mode,'retry')
 assert(!complete&&!stars[29])
 assert.equal(log().length,1)
 menu()
 for(const aspect of [16/9,1,.46]){
   cam.aspect=aspect;cam.fov=viewportFov(aspect,ease);cam.updateProjectionMatrix()
   calm=aspect===1
   launch(29,7)
   s=end+1.55;x=0
   beats.length=0
   const count=fauna.length,entries=log().length
   openCage()
   assert.equal(mode,'chorus')
   assert(complete&&stars[29]&&localStorage.jungleEnd)
   assert.equal(log().at(-1).result,'clear')
   assert(!marker.visible&&$('hud').hidden&&!$('scene').hidden)
   const shotAt=u=>{
     playChorus(u-t)
     assert.equal(mode,'chorus')
     world.updateMatrixWorld(true);cam.updateMatrixWorld()
     world.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
   }
   for(const offset of knocks){
     shotAt(.58+offset+.00001)
     const hand=hero.bends[2].localToWorld(new T.Vector3(0,-.376,0))
     assert(hand.distanceTo(new T.Vector3(.97,1.31,-end-2.98))<.13,'fist reaches lock')
     const point=hand.project(cam)
     assert(Math.abs(point.x)<.93&&Math.abs(point.y)<.88)
   }
   assert.equal(beats.length,3)
   shotAt(4.7)
   for(const x of [-3.15,3.15]){
     const point=new T.Vector3(x,1,-end-1).project(cam)
     assert(Math.abs(point.x)<.96&&Math.abs(point.y)<.86,'wide shot fits phone')
   }
   if(calm)$('skip').onclick()
   else{shotAt(6.2);assert.equal(beats.length,6);playChorus(.8)}
   endScene()
   assert.equal(mode,'rescue')
   assert(!chorus&&!$('hud').hidden&&$('scene').hidden)
   assert.equal(fauna.length,count)
   assert.equal(log().length,entries)
   step(2.2)
   assert.equal(mode,'epilogue')
   menu()
 }
 cinema=false
 launch(29,7);openCage()
 assert.equal(mode,'rescue')
 step(2.2)
 assert.equal(mode,'won')
 console.log('PASS: three-beat call, seven companions, camera, lock, practice, skip and durable rescue')
})
