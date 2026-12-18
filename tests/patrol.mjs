import {runGame} from './support/game-vm.mjs'
import {guardAudio,patrolCycle} from '../patrol.js'
import assert from 'node:assert/strict'

const noop=()=>{},nodes={},listeners={},tracks=[],requests=[]
function element(){
 const names=new Set()
 return {style:{},getContext:noop,append:noop,focus:noop,setAttribute:noop,
   classList:{add:k=>names.add(k),remove:k=>names.delete(k),contains:k=>names.has(k),
     toggle:(k,v)=>v?names.add(k):names.delete(k)}}
}
const document={getElementById:k=>nodes[k]??=element(),createElement:element,
  addEventListener:(k,f)=>listeners[k]=f,querySelectorAll:()=>[]}
const output={}
const context={
 decodeAudioData:async()=>({duration:1.4}),
 createGain:()=>({gain:{},connect:channel=>assert.equal(channel,output),disconnect:noop}),
 createBufferSource(){
   return {playbackRate:{},connect:g=>g,disconnect:noop,
     start(at,offset){this.offset=offset;tracks.push(this)},stop(){this.stopped=true}}
 }
}
const fetch=async url=>{
 requests.push(url)
 return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}
}
const settle=()=>new Promise(done=>setImmediate(done))
const fixture={}
runGame({fixture,document,assert,console,context,output,fetch,window:{},localStorage:{},
 matchMedia:()=>({matches:false}),navigator:{},requestAnimationFrame:noop,addEventListener:noop},
 function test(){
   renderer={render(){}}
   cam=new T.PerspectiveCamera(55,16/9,.08,115)
   quality='low';cinema=false
   // Exercise the shipping game clock and skeletal animation with stub audio nodes.
   ac=context;buses={fx:output}
   note=()=>assert.fail('unexpected synthesized alarm')
   fixture.open=index=>{start(index);return objects[0]}
   fixture.advance=seconds=>{
     for(let i=0;i<Math.round(120*seconds);i++)step(1/120)
     render(.05)
   }
   fixture.leave=()=>{document.hidden=true;document.dispatch()}
   fixture.restore=()=>{document.hidden=false;resume()}
   fixture.reachBank=()=>{s=end+.01;step(1/120)}
 })
document.dispatch=()=>listeners.visibilitychange()
for(const [index,period] of [[8,4.6],[20,3.8]]){
 const guard=fixture.open(index),initial=tracks.length
 await settle()
 const neck=guard.getObjectByName('wolfNeck'),jaw=guard.getObjectByName('wolfJaw')
 assert(neck&&jaw)
 fixture.advance(period-1.5)
 assert.equal(nodes.meter.textContent,'이동 가능')
 assert.equal(tracks.length,initial)
 fixture.advance(.36)
 assert.match(nodes.meter.textContent,/멈추세요/)
 assert(nodes.meter.classList.contains('howl'))
 assert(neck.rotation.x<-.96&&jaw.rotation.x>.49&&guard.howl>.95)
 const pos=guard.position.x
 fixture.advance(.2)
 assert.equal(guard.position.x,pos)
 assert.equal(tracks.length,initial+1)
 assert(Math.abs(tracks.at(-1).playbackRate.value-1.4/1.42)<1e-6)
 fixture.leave()
 assert(tracks.at(-1).stopped)
 fixture.restore()
 fixture.advance(.05)
 assert(tracks.at(-1).offset>.43&&tracks.at(-1).offset<.51)
 fixture.advance(.94)
 assert(!nodes.meter.classList.contains('howl'))
 assert.equal(nodes.meter.textContent,'이동 가능')
 assert.equal(jaw.rotation.x,0)
 assert(Math.abs(neck.rotation.x)<.5)
 fixture.advance(period-1.2)
 assert.equal(tracks.length,initial+3)
 fixture.reachBank()
 assert(tracks.at(-1).stopped)
 assert(!nodes.meter.classList.contains('howl'))
 const cue=(remaining,fed=false)=>patrolCycle(period-remaining,index+1,fed,true)
 assert(cue(1.8).warning&&!cue(1.8).howling)
 assert(cue(1.38).howling&&!cue(1.38).detects)
 assert(cue(.9).detects&&!cue(.9,true).detects)
 assert(cue(.7,true).detects)
}
assert.deepEqual(requests,['assets/wolf-denali.mp3'])
// A slow download cannot replay a warning in another scene.
let release
const slow=guardAudio(context,output,()=>new Promise(done=>release=done))
const count=tracks.length
slow.sync(patrolCycle(0,9),1)
slow.sync(patrolCycle(3.5,9),1)
slow.stop()
release(await fetch('late'))
await settle()
assert.equal(tracks.length,count)
console.log('PASS: 9/21 wolf recording, jaw and neck, detection, tab return, safe bank and late download')
