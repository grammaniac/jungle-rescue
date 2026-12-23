// Exercise the actual play, fail and retry handlers with Three.js and a stub GPU.
import {wildfireInput} from './support/wildfire.mjs'
import {surveyInput} from './support/surveys.mjs'
import {partnerInput} from './support/partners.mjs'
import {pursuitInput} from './support/pursuits.mjs'
import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'
const noop=()=>{},nodes={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:noop,querySelectorAll:()=>[]}
const context={wildfireInput,partnerInput,surveyInput,pursuitInput,assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:noop}
runGame(context,verify)
function verify(){
 renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low'
 store.junglePlaytestEnabled='yes'
 const stats={drums:0,wildfire:0,obstacles:0,ascent:0,pursuit:0,survey:0,partner:0}
 function controls(){
   keys.clear();edge.clear()
   const {leg,p,action}=trek
   function go(dx,dz){
     if(dx)keys.add(dx>0?'KeyD':'KeyA')
     if(dz)keys.add(dz>0?'KeyW':'KeyS')
   }
   keys.add('ShiftLeft')
   if(leg.kind==='ascent'){
     const g=action.guide
     go(g.dx,0)
     if(g.mode==='walk'&&g.ready)edge.add('Space')
     keys.add('KeyE')
     if(g.call)edge.add('KeyJ')
   }else{
     keys.delete('ShiftLeft')
     const u=leg.kind==='drums'?action.guide:leg.kind==='wildfire'?wildfireInput(action.state,p):leg.kind==='survey'?surveyInput(action.guide,p):leg.kind==='pursuit'?pursuitInput(action.state,p,leg):partnerInput(action.guide,p)
     go(u.dx,u.dz)
     if(u.sprint)keys.add('ShiftLeft')
     if(u.jump)edge.add('Space')
     if(u.hold)keys.add('KeyE')
     if(u.act)edge.add('KeyE')
     if(u.call)edge.add('KeyJ')
   }
 }
 function checkScene(){
   render(.017)
   world.updateMatrixWorld(true)
   assert(cam.position.toArray().every(Number.isFinite))
   world.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite),o.name))
 }
 let elapsed=0
 for(let stage=0;stage<30;stage++){
   cinema=true
   campaign(stage)
   if(mode==='intro'){direct(.02);endScene()}
   assert.equal(L,stage)
   assert.equal(mode,'play')
   for(let i=0;i<routes[stage].length;i++){
     const leg=routes[stage][i]
     assert.equal(journey.i,i)
     if(typeof leg==='number'){
       // Core obstacle mechanics are exercised separately by game.mjs.
       assert(!trek);assert.equal(phase,leg)
       s=end+1.51;x=0;clock+=4;openCage();stats.obstacles++
       if(journey.releasing){
         assert(!stars[stage])
         assert.equal(mode,'rescue')
         render(.17);step(3.4)
         assert(trek)
       }
       continue
     }
     stats[leg.kind]++
     assert.equal(trek.leg,leg)
     const before=trek
     checkScene()
     let frames=0
     while(mode==='play'&&before===trek&&frames++<120*96){
       controls();step(1/120);edge.clear()
       if(frames%701===0)checkScene()
     }
     assert.notEqual(mode,'retry',stage+' '+leg.name+' '+before.reason)
     if(mode==='play'&&before===trek)throw Error(stage+' '+leg.name+' stuck '+JSON.stringify(trek.p))
     elapsed+=frames/120
   }
   if(stage===29){
     assert.equal(mode,'chorus')
     assert(complete)
     for(let i=0;i<150&&mode==='chorus';i++)playChorus(.05)
   }
   assert.equal(mode,'rescue')
   assert(stars[stage])
   console.log('STAGE',stage+1,'OK')
 }
 step(3.4)
 assert.equal(mode,'epilogue')
 direct(16)
 assert.equal(trek.leg.kind,'epilogue')
 for(let i=0;i<1350&&mode==='play';i++){
   if([0,425,475,525].includes(i))edge.add('KeyE')
   step(1/120);edge.clear()
   if(i%120===0&&mode==='play')checkScene()
 }
 assert.equal(mode,'won')
 assert(complete&&stars.every(Boolean))
 const log=JSON.parse(store.junglePlaytestV1)
 assert.equal(log.length,30)
 assert(log.every(a=>a.result==='clear'))
 assert.equal(log.reduce((n,a)=>n+a.legs.length,0),105)
 assert(log.some(a=>a.callsByAnimal[0]>0))
 assert(log.some(a=>a.callsByAnimal[6]>0))
 assert(log.every(a=>a.calls===a.legs.reduce((n,leg)=>n+leg.calls,0)))
 console.log('PASS: routes, active companions, checkpoints, post-rescue escorts, ending, journal',stats,'extra section simulation seconds',Math.round(elapsed))
}

