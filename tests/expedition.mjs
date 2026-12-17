// Exercise the actual play, fail and retry handlers with Three.js and a stub GPU.
import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'
const noop=()=>{},nodes={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:noop,querySelectorAll:()=>[]}
const context={assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:noop}
runGame(context,verify)
function verify(){
 renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low'
 store.junglePlaytestEnabled='yes'
 const stats={obstacles:0,ascent:0,pursuit:0,survey:0,partner:0}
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
   }else if(leg.kind==='pursuit'){
     const a=action.state,escort=leg.variant===2
     const h=escort?a.hazards[a.done]:a.hazards.find(h=>h.s>p.s-1.5&&h.s<p.s+8)
     const X=h?(escort?h.switchX:-h.side*2.14):0
     go(abs(p.x-X)>.128?X-p.x:0,1)
     if(!p.air&&a.holes.some(([start])=>start>p.s&&start-p.s<1.49))edge.add('Space')
     keys.add('KeyE')
   }else{
     const {q,sites}=action.guide
     let X=q.x,S=q.s
     if(q.id===9&&q.called){X=(q.correct-1)*2.8;S=q.s+3}
     for(const a of sites){
       if(!a.lit)continue
       if(a.gap&&p.s<a.s+8.13&&a.id!==7){
         X=a.id===0?0:1.56*sin((p.s-a.s-2.08)*1.03)
         if(p.s<a.s+1.25)X=0
         S=a.s+8.24
       }
       if(a.traps){
         const row=a.traps.find(r=>r.z>p.s-.48)
         if(row){
           X=row.safe
           S=abs(p.x-X)>.19?p.s:row.z+.67
         }
       }
     }
     go(abs(X-p.x)>.1?X-p.x:0,abs(S-p.s)>.1?S-p.s:0)
     if(Math.hypot(X-p.x,S-p.s)<1.26){
       edge.add(q.id!=null&&!q.called?'KeyJ':'KeyE')
     }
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
 console.log('PASS: routes, active companions, checkpoints, post-rescue escorts, ending, journal',stats,'extra section simulation seconds',Math.round(elapsed))
}

