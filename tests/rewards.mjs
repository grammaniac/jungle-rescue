import {makeHead} from '../portrait.js'
import {createExplorer,posePortrait} from '../explorer.js'
import * as Heart from '../heart.js'
import {createOpening} from '../opening.js'
import {orangutan,contactCloud} from '../canopy.js'
import {swimPath,mouth,buoy} from '../wild.js'
import {actions,names,validKey,readProfile,journal,controllerState} from '../camp.js'
import {makeVine} from '../vine.js'
import {sampleMotion} from '../motion.js'
// Run with node tests/rewards.mjs (Node.js 22+). Use the shipped Three.js scene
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
  const pressE=()=>{edge.add('KeyE');step(.008);edge.clear()}
  const before=snapshot()
  delete before.bonds
  restore(readProfile(before))
  assert.equal(bonds.charm,-1)
  start(0);win()
  assert.equal(stars[0],3);assert.equal(bonds.charm,0)
  start(1);assert(hero.charm)
  x=4;s=3;pressE()
  assert.equal(aid.n,0)
  assert.equal(fails[L],0)
  assert.equal(bonds.spent,1)
  pause();assert.equal(mode,'pause');resume()
  const frozen=t
  for(let i=0;i<71;i++){step(1/60);render(1/60)}
  assert.equal(state,'swing');assert.equal(t,frozen)
  const stored=journal(localStorage).load()
  restore(stored);start(1)
  x=4;s=3;pressE()
  assert.equal(mode,'death');assert.equal(current,0)
  assert.equal(bonds.spent,0)
  assert(stars[0]);assert.equal(fails[1],1)
  console.log('PASS: old save, first reward, pause during recovery, grip, persisted charge, chapter reset')
  // Only the first visit creates the flying leaf. Its rig must never overwrite
  // the target vector that holds the trunk against the player's moving palm.
  for(const side of [-1,1]){
    start(4);s=end+1.42;x=side*.24;win()
    assert.equal(!!field.gift,side===-1)
    for(const beat of [1.92,2.22,2.76]){
      step(beat-st);render(1/60)
      const tip=captive.trunk.localToWorld(new T.Vector3(0,-.719,.47))
      const hand=hero.palms[0].localToWorld(new T.Vector3(0,-.112,0))
      assert(tip.distanceTo(hand)<.005)
      assert(captive.trunk.scale.x<1.63)
    }
    step(.22);render(1/60)
    if(field.gift)assert(field.gift.visible)
    assert.equal(mode,'rescue')
  }
  console.log('PASS: three trunk taps on the palm on either side, with and without the first rescue gift')
  stars.fill(1)
  const rescued=n=>{
    assert.equal(aid?.n,n)
    const oldTime=t
    for(const dt of [.18,.35,.41,.25]){
      step(dt);render(dt)
      assert(hero.position.toArray().every(Number.isFinite))
    }
    assert.equal(t,oldTime);assert(!aid);assert.equal(mode,'play')
  }
  start(5);change('swing');st=.26;t=.75;pressE()
  assert(aid)
  rescued(4)
  start(7);assert.equal(helper(),undefined)
  restartChapter(L)
  x=-2.54;s=1.75;pressE()
  assert(hasSecret(0))
  for(let i=0;i<64;i++){step(.0625);assert(!objects[0].open&&!objects[0].warn)}
  s=6;target=objects[0];idx=1;change('head');st=1.66;step(.01)
  rescued(4);assert.equal(idx,0);assert(s<4);assert.equal(state,'walk')
  start(8);x=-2.54;s=1.75;pressE();assert(hasSecret(1))
  t=2.5;step(.008);assert.match(mood,/서리/)
  start(15);idx=1;x=-2.54;s=end-3;pressE();assert(hasSecret(2))
  assert(reunion());assert.equal(journal(localStorage).load().bonds.secrets,7)
  console.log('PASS: transfer, one shared rescue per chapter, three encounters, safe head and wolf warning')
  restartChapter(6);start(6);s=11;x=4;timer=3.999;step(.01)
  rescued(6);assert.equal(timer,0);assert(lock>0)
  start(21);sub=1;s=-objects[0].position.z-.98;x=objects[0].position.x;step(.01)
  rescued(6);step(.01);assert.equal(mode,'play')
  restartChapter(17);start(17);life=1;timer=1.779;step(.01)
  rescued(19);assert.equal(life,1)
  start(27);s=4.18;step(.01)
  rescued(26);assert(s<0)
  restartChapter(28);start(28);x=4;s=3;pressE();rescued(19)
  start(29,2);assert.equal(helper(),undefined)
  practice=true
  const storedBonds=JSON.stringify(bonds)
  start(1);s=3;x=4;pressE();assert.equal(mode,'death')
  assert.equal(JSON.stringify(bonds),storedBonds)
  practice=false
  console.log('PASS: oxygen, raft, combat, fall, final chapter, practice isolation')
  restartChapter(0)
  for(let k=0;k<5;k++){start(k);win()}
  assert.equal(bonds.badges,1)
  step(2.22);render(1)
  const tip=captive.trunk.localToWorld(new T.Vector3(0,-.719,.47))
  assert(tip.distanceTo(hero.bends[0].localToWorld(new T.Vector3(0,-.414,0)))<.005)
  restartChapter(5)
  for(let k=5;k<10;k++){start(k);if(k===6)bonds.spent|=2;win()}
  assert.equal(bonds.badges,1)
  cinema=true;start(29,3);win();step(2.01);direct(11.25)
  assert.match($('caption').textContent,/숲 전체/)
  direct(4);assert.equal(mode,'won')
  gallery(4);$('equip').onclick();assert.equal(journal(localStorage).load().bonds.charm,4)
  $('equip').onclick();assert.equal(bonds.charm,-1)
  console.log('PASS: badge conditions, trunk and palm contact, bonus ending, keyring')
}
