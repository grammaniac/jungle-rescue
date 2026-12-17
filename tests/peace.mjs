// Run with node tests/peace.mjs (Node.js 22+). Use the shipped Three.js scene
// and projection math with a stub renderer. No GPU or browser required.
import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'

const noop=()=>{}, nodes={}, listeners={}, pad={dataset:{k:'Space'}}
const element=()=>({style:{},getContext:noop,append:noop,classList:{toggle:noop,remove:noop,add:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:(k,f)=>listeners[k]=f,querySelectorAll:()=>[pad]}
// The game captures Math.random on module initialization.
let rng=493
const gameMath=Object.create(Math)
gameMath.random=()=>((rng=rng*16807%2147483647)/2147483647)
const context={Math:gameMath,assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:(k,f)=>listeners[k]=f,listeners,pad}
runGame(context,verify)
function verify(){
  renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
  cam=new T.PerspectiveCamera(55,16/9,.08,115)
  const tick=(key,dt=1/60)=>{
    if(key)edge.add(key)
    step(dt);edge.clear()
  }
  const until=(check,n=360)=>{
    while(n--&&!check())tick()
    assert(check(),[mode,L,s,t,timer,hint].join(' '))
  }
  const combatSound=fightSound
  fightSound=()=>assert.fail('hit sound during rescue')
  practice=true
  start(15);s=6.8
  assert.equal(pads.J,'진정')
  assert.equal(bout.fx,undefined)
  // Mashing or holding J does not bypass a missed dodge.
  keys.add('KeyJ')
  until(()=>timer>1.9)
  assert.equal(life,2);assert.equal(bout.pending,0)
  assert.equal(objects[0].freed,0)
  until(()=>mode==='death',540)
  assert.equal(state,'retreat')
  keys.clear()
  for(const stage of [15,17]){
    start(stage);s=6.8
    let n=0
    for(const actor of objects){
      assert.equal(actor.hp,undefined)
      assert(actor.bindings.every(k=>k.visible))
      // A missed intervention leaves the original wrist available.
      const side=bout.side
      until(()=>timer>1.3);tick('Space')
      until(()=>timer>2.74);until(()=>timer<.1)
      assert.equal(bout.side,side)
      assert.equal(actor.freed,0)
      for(let arm=0;arm<2;arm++){
        const selected=actor.bindings[bout.side>0?1:0]
        until(()=>timer>1.33)
        tick('Space')
        if(!arm){
          until(()=>timer>1.69);tick('KeyJ') // buffered tap
        }else keys.add('KeyJ') // sustained touch
        until(()=>bout.pending>0)
        keys.clear()
        until(()=>bout.duration-bout.pending>.42)
        render(1)
        assert(bout.hand>.95&&selected.visible)
        assert.equal(bout.stop,0);assert.equal(lock,0)
        if(arm)until(()=>bout.trust>.95)
        until(()=>!bout.pending)
        assert(!selected.visible)
        assert.equal(actor.freed,arm+1)
        assert.equal(life,3)
        assert.equal(bout.impact,-3)
      }
      assert.equal(idx,++n)
    }
    keys.add('KeyW')
    until(()=>s>=end)
    keys.clear()
    assert.equal(mode,'play')
  }
  fightSound=combatSound
  console.log('PASS: snare + four darts, missed windows, taps/holds, trust, retreat, no damage FX')
  practice=false
  start(19);s=6.9
  assert.equal(pads.J,'반격')
  assert(bout.fx)
  // Drive the two guards and leader with actual dodge + counter inputs.
  const counter=()=>{
    until(()=>timer>=1.55);tick('Space')
    until(()=>timer>=1.85);tick('KeyJ')
    until(()=>timer===0)
  }
  for(let j=0;j<6;j++)counter()
  until(()=>bout.shield)
  until(()=>timer>1.83)
  assert.equal(life,3)
  assert(!bout.shield)
  assert(bonds.spent&chapterBit())
  assert(objects[2].clubs.some(c=>!c.visible))
  until(()=>timer===0)
  until(()=>timer>=1.83)
  assert.equal(life,2)
  until(()=>timer===0)
  counter();counter()
  assert.equal(idx,3)
  keys.add('KeyW');until(()=>nearCage());keys.clear()
  tick('KeyE');assert.equal(mode,'rescue')
  until(()=>st>2.51);render(1)
  const mother=bout.mother
  assert(mother.visible)
  assert(mother.position.distanceTo(captive.getWorldPosition(new T.Vector3()))<1.3)
  assert($('prompt').textContent.includes('어미'))
  difficulty='survival'
  start(19)
  idx=2;s=6.9;objects[2].hp=2
  tick()
  assert(!bout.shield)
  until(()=>timer>1.83)
  assert.equal(life,2)
  console.log('PASS: 3 poachers, disarm, one protection, mother and child reunion')
}
