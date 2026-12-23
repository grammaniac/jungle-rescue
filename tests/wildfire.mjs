// Check real campaign input and damage paths, including delayed reactions.
import {wildfireInput} from './support/wildfire.mjs'
import {partnerInput} from './support/partners.mjs'
import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'
const noop=()=>{},nodes={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:noop,querySelectorAll:()=>[]}
runGame({wildfireInput,partnerInput,assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:noop},verify)

function verify(){
 renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low'
 function tick(u={}){
   keys.clear();edge.clear()
   if(u.dx)keys.add(u.dx>0?'KeyD':'KeyA')
   if(u.dz)keys.add(u.dz>0?'KeyW':'KeyS')
   if(u.sprint)keys.add('ShiftLeft')
   if(u.hold)keys.add('KeyE')
   if(u.jump)edge.add('Space')
   if(u.act)edge.add('KeyE')
   if(u.call)edge.add('KeyJ')
   step(1/120)
 }
 function until(stop,drive=()=>({})){
   for(let i=0;i<2400;i++){
     if(stop())return
     assert.equal(mode,'play')
     tick(drive())
   }
   throw Error('stalled '+JSON.stringify(trek.p))
 }
 function startFire(){
   launch(26,2)
   s=end+1.51;openCage();step(3.4)
   assert.equal(trek.leg.kind,'wildfire')
   return trek.action.state
 }
 difficulty='adventure'
 const state=startFire(),p=trek.p
 const drive=()=>wildfireInput(state,p)
 const first=state.waves[0]
 const stationary=first.front
 until(()=>p.jumpCue==='now',drive)
 assert(first.front<stationary)
 render(1/60)
 assert.equal(trek.cue,'now')
 until(()=>state.done===1,drive)
 assert(!first.root.visible)
 const second=state.waves[1]
 until(()=>trek.rest>0,()=>({dz:1}))
 assert.equal(trek.hearts,2)
 until(()=>!trek.rest)
 assert.equal(p.s,state.checkpoint)
 assert.equal(p.x,state.pads[1].x)
 assert.equal(state.done,1)
 assert(!p.air&&second.root.visible)
 for(let i=0;i<200;i++)tick()
 assert.equal(trek.hearts,2)
 until(()=>mode==='rescue',drive)
 assert.equal(state.done,4)
 console.log('PASS: moving front, gold prompt, damage, wet moss checkpoint, rescue')

 for(const preset of ['explore','adventure','survival']){
   difficulty=preset
   for(const sprint of [false,true]){
     const course=startFire(),tr=trek
     let jumps=0,delay=-1
     until(()=>mode==='rescue',()=>{
       assert.equal(tr.rest,0,preset+' '+JSON.stringify(tr.p))
       const u=wildfireInput(course,tr.p)
       if(delay<0&&u.jump)delay=sprint?20:27
       u.jump=delay===0
       if(u.jump)jumps++
       if(delay>=0)delay--
       // On a phone the sprint thumb moves to jump and releases sprint.
       return {...u,sprint:sprint&&!u.jump&&!tr.p.air}
     })
     assert.equal(course.done,4)
     assert.equal(jumps,4)
   }
 }
 console.log('PASS: walking and sprinting on delayed jump cues on all difficulties')
 for(const [stage,area] of [[28,0],[30,6],[29,2]]){
   launch(stage-1,area)
   const q=trek.action.guide.sites.find(site=>site.id===26)
   if(stage!==29){assert(q.traps&&!q.net);continue}
   const play=()=>partnerInput(trek.action.guide,trek.p)
   until(()=>q.called,play)
   assert(q.net.root.visible&&q.goal.root.visible&&q.launch.root.visible)
   const front=q.net.front
   until(()=>trek.p.jumpCue==='now',play)
   assert(q.net.front<front)
   render(1/60)
   assert.equal(trek.cue,'now')
   until(()=>q.lit,play)
   assert(!q.net.root.visible)
   assert.equal(trek.hearts,1)
 }
 console.log('PASS: only 29-3 has the moving net and lit refuges, crossing on survival')
}
