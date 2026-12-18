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
runGame(context,verify)
function verify(){
 renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low'
 const idle={dx:0,dz:0}
 function tick(input=idle){
   keys.clear();edge.clear()
   if(input.dx)keys.add(input.dx>0?'KeyD':'KeyA')
   if(input.dz)keys.add(input.dz>0?'KeyW':'KeyS')
   if(input.hold)keys.add('KeyE')
   if(input.jump)edge.add('Space')
   if(input.act)edge.add('KeyE')
   if(input.call)edge.add('KeyJ')
   step(1/120)
 }
 const current=()=>trek.action.guide.q
 function advance(test,drive=()=>partnerInput(trek.action.guide,trek.p)){
   for(let frame=0;frame<120*45;frame++){
     if(test())return
     assert.equal(mode,'play')
     tick(drive())
   }
   throw Error('Stalled at '+trek.leg.name+' '+JSON.stringify(trek.p))
 }
 function enter(stage,id){
   const area=routes[stage-1].findIndex(leg=>leg.team?.includes(id))
   launch(stage-1,area)
   advance(()=>current().id===id&&current().called)
   return current()
 }
 function wait(seconds){for(let i=0;i<120*seconds;i++)tick()}
 function crossed(q){
   const before=trek.hearts
   advance(()=>q.lit)
   assert.equal(trek.hearts,before)
 }
 difficulty='adventure'
 const vine=enter(6,0)
 wait(4)
 assert(!vine.grabbed&&!vine.lit)
 advance(()=>vine.hanging)
 render(.017)
 const hand=hero.bends[0].localToWorld(new T.Vector3(0,-.376,0))
 assert(hand.distanceTo(vine.vine.grip)<.07)
 crossed(vine)
 console.log('PASS: timed vine grab, grip pose and release')
 const stones=enter(8,6)
 wait(2)
 advance(()=>trek.rest>0,()=>({dx:Math.abs(trek.p.x)>.07?-Math.sign(trek.p.x):0,dz:1}))
 assert.equal(trek.hearts,2)
 wait(1)
 assert(!stones.lit)
 crossed(stones)
 const raft=enter(15,7)
 const dock=raft.rider
 wait(2)
 assert.equal(raft.rider,dock)
 advance(()=>trek.rest>0,()=>({dx:0,dz:1}))
 assert.equal(trek.hearts,2)
 wait(1)
 crossed(raft)
 console.log('PASS: center shortcut blocked, driftwood collision, recovery and steering')
 const lock=enter(29,9)
 advance(()=>!lock.safe&&Math.hypot(trek.p.x-(lock.correct-1)*2.8,trek.p.s-lock.s-3)<.4,
   ()=>({...partnerInput(trek.action.guide,trek.p),hold:false}))
 tick({act:true,dx:0,dz:0})
 assert(!lock.clicked)
 crossed(lock)
 const traps=enter(29,26)
 advance(()=>trek.rest>0,()=>({dx:Math.abs(trek.p.x)>.07?-Math.sign(trek.p.x):0,dz:1}))
 assert.equal(trek.hearts,2)
 wait(1)
 crossed(traps)
 advance(()=>current().called)
 const gate=current()
 wait(3)
 assert.equal(gate.push,0)
 advance(()=>gate.phase===1)
 assert(!gate.lit)
 assert(trek.action.guide.sites.every(q=>q.animal.visible))
 crossed(gate)
 console.log('PASS: patrol warning, snares, two pressure plates and three companions')
 for(const modeName of ['explore','adventure','survival']){
   difficulty=modeName
   const log=enter(30,4)
   wait(2.4)
   assert(!log.opened)
   advance(()=>log.line.visible)
   assert(!log.lit)
   assert(trek.action.guide.sites[0].animal.visible)
   crossed(log)
 }
 console.log('PASS: finale log and winch in all three difficulty modes')
}
