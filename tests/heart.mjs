import {makeHead} from '../portrait.js'
import {createExplorer,posePortrait} from '../explorer.js'
import * as Heart from '../heart.js'
import {createOpening} from '../opening.js'
import {orangutan,contactCloud} from '../canopy.js'
import {swimPath,mouth,buoy} from '../wild.js'
import {actions,names,validKey,readProfile,journal,controllerState} from '../camp.js'
import {makeVine} from '../vine.js'
import {sampleMotion} from '../motion.js'
// Run with node tests/heart.mjs (Node.js 22+). Use the shipped Three.js scene
// and projection math with a stub renderer. No GPU or browser required.
import * as T from '../three.js'
import {createForest} from '../forest.js'
import {story,fieldNotes} from '../story.js'
import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const noop=()=>{}, nodes={}, listeners={}, pad={dataset:{k:'Space'}}
const element=()=>({style:{},getContext:noop,append:noop,classList:{toggle:noop,remove:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:(k,f)=>listeners[k]=f,querySelectorAll:()=>[pad]}
// The game captures Math.random on module initialization.
let rng=493
const gameMath=Object.create(Math)
gameMath.random=()=>((rng=rng*16807%2147483647)/2147483647)
const context={makeHead,createExplorer,posePortrait,Heart,createOpening,orangutan,contactCloud,swimPath,mouth,buoy,actions,names,validKey,readProfile,journal,controllerState,makeVine,sampleMotion,story,fieldNotes,createForest,Math:gameMath,T,assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:(k,f)=>listeners[k]=f,listeners,pad}
const source=fs.readFileSync(new URL('../game.js',import.meta.url),'utf8')
vm.runInNewContext(source.replace(/^import .*$/gm, '')+'\n;('+verify.toString()+')()',context)
function verify(){
  renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
  cam=new T.PerspectiveCamera(55,16/9,.08,115)
  quality='low';cinema=false
  const tick=(dt=.008)=>{step(dt);edge.clear()}
  const tap=code=>{down(code);tick();keys.delete(code)}
  const legacy=snapshot()
  delete legacy.hearts
  legacy.opts.bindings=actions.slice(0,9);legacy.opts.bindings[5]='KeyQ'
  restore(readProfile(legacy))
  assert.equal(wallet.count,1)
  assert.equal(bindings[5],'KeyQ')
  assert.equal(new Set(bindings).size,10)
  bindings=actions.slice()
  assert(controllerState({axes:[],buttons:[{},{},{},{},{pressed:true}]}).has('KeyQ'))
  assert.equal(Heart.sites.length,9)
  for(const [n,kind,X,Z] of Heart.sites){
    wallet.count=1
    start(n-1);x=X;s=Z
    tick()
    if(kind==='jump'){
      down('Space')
      for(let j=0;j<35;j++)tick()
    }else if(kind==='mine'){
      down('KeyE')
      for(let j=0;j<125;j++)tick()
    }else if(kind==='chest'){
      for(let j=0;j<3;j++)tap('KeyE')
    }else tap('KeyE')
    assert.equal(mode,'play',kind)
    assert.equal(wallet.count,2,'missed treasure '+n)
    assert.equal(journal(localStorage).load().hearts.found,wallet.found)
    start(n-1);assert(!cache)
  }
  assert.equal(wallet.found,511)
  wallet=Heart.fresh();wallet.count=3
  assert.equal(Heart.collect(wallet,0),false);assert.equal(wallet.found,0)
  console.log('PASS: old profiles, remapped Q, LB, all nine sites, duplicate prevention and full bag')
  wallet.count=0
  for(let j=0;j<5;j++){
    start(0);fail('fall')
    assert.equal(wallet.count,j===4?1:0)
  }
  assert(friendGift)
  restore(journal(localStorage).load())
  assert.equal(wallet.count,1)
  start(0);tap('KeyQ');assert(magic);assert.equal(wallet.count,0)
  assert.equal(journal(localStorage).load().hearts.count,0)
  pause();resume();assert(magic)
  const before=JSON.stringify(snapshot())
  practice=true;start(7);$('heart').onclick();assert(magic)
  assert.equal(JSON.stringify(snapshot()),before)
  practice=false;start(7);tap('KeyQ');assert(!magic)
  console.log('PASS: five deaths, persistent spend, pause, free practice, empty bag')
  // A full chapter earns a separate award when no gem is spent.
  restartChapter(0)
  for(let i=0;i<5;i++){start(i);win()}
  assert.equal(wallet.medals,1)
  wallet.medals=0;stars.fill(3)
  const all=new Set()
  for(let n=0;n<30;n++){
    wallet.count=3
    start(n)
    for(let gate=0;gate<(n===29?4:1);gate++){
      assert.equal(phase,gate)
      assert(!magic)
      const charge=bonds.spent
      if(n===29&&gate===3)wallet.count=1
      const balance=wallet.count
      tap('KeyQ');assert(magic)
      tap('KeyQ')
      assert.equal(wallet.count,balance-1)
      keys.add('KeyW')
      all.add(type)
      for(let j=0;j<560&&!nearCage();j++){
        tick(1/30)
        if(j%12===0){
          render(1/30)
          assert(hero.matrixWorld.elements.every(Number.isFinite))
          if(type==='croc'&&magic.age>1.5)for(const o of objects){
            assert(!o.open&&!o.warn)
            assert(Math.abs(o.jaw.rotation.x)<.001)
            assert(Math.abs(Math.abs(o.p.position.x)-.51)<.01)
          }
        }
      }
      assert(nearCage()&&mode==='play','failed '+n+' '+phase+' '+state)
      assert.equal(charge,bonds.spent)
      tap('KeyE')
      assert.equal(mode,n===29&&gate<3?'play':'rescue')
    }
  }
  assert.equal(all.size,12);assert.equal(wallet.medals,0)
  console.log('PASS: all 30 stages, 12 course types, independent final gates, no rescue charges, badge rules')
  for(const n of [1,3,6,7,15,21,26]){
    wallet.count=2
    start(n)
    if(n===1){change('swing');idx=0;s=7}
    if(n===3){change('hang');timer=.001;s=end-.82;y=-2.36}
    if(n===6){s=9;timer=3.999}
    if(n===7){s=6;leap(1,7,.001,.5,()=>assert.fail('late landing'))}
    if(n===15){life=1;timer=1.779}
    if(n===21){sub=1;s=7.89}
    if(n===26){s=5;timer=10}
    const used=bonds.spent
    tap('KeyQ');keys.add('KeyW')
    for(let i=0;i<220&&!nearCage();i++)tick(.05)
    assert(nearCage());assert.equal(bonds.spent,used)
    assert.equal(wallet.count,1)
  }
  console.log('PASS: last-moment activation cancels pending danger and keeps auto rescue intact')
}
