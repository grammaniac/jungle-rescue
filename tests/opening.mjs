import {makeHead} from '../portrait.js'
import {createExplorer,posePortrait} from '../explorer.js'
import * as Heart from '../heart.js'
// Drive the actual menu handlers with a controllable Web Audio clock.
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import * as T from '../three.js'
import {actions,names,validKey,readProfile,journal,controllerState} from '../camp.js'
import {createOpening} from '../opening.js'

const noop=()=>{},handlers={},nodes={},sources=[],requests=[]
const document={
  getElementById:id=>nodes[id]??={style:{},classList:{toggle:noop},setAttribute:noop,
    contains(el){return this===el},getContext:noop,focus:noop,append:noop},
  querySelectorAll:()=>[],addEventListener:(key,fn)=>handlers[key]=fn
}
const param=()=>({setValueAtTime:noop,setTargetAtTime:noop,cancelScheduledValues:noop,
  linearRampToValueAtTime:noop,exponentialRampToValueAtTime:noop})
const unit=()=>({gain:param(),pan:param(),frequency:param(),Q:param(),connect:n=>n,disconnect:noop})
class AudioContext{
  currentTime=0
  sampleRate=44100
  createGain(){return unit()}
  createStereoPanner(){return unit()}
  createBiquadFilter(){return unit()}
  createBuffer(){return {getChannelData:()=>new Float32Array(1024)}}
  createBufferSource(){
    const src={...unit(),start(at,offset){this.offset=offset;sources.push(this)},stop(at){this.stopAt=at}}
    return src
  }
  async decodeAudioData(data){
    return {duration:data==='assets/opening.mp3'?90:60,title:data}
  }
}
const fetch=async path=>{
  requests.push(path)
  return {ok:true,arrayBuffer:async()=>path}
}
const code=readFileSync(new URL('../game.js',import.meta.url),'utf8')
const ctx=vm.createContext({T,makeHead,createExplorer,posePortrait,Heart,actions,names,validKey,readProfile,journal,controllerState,createOpening,
  document,AudioContext,window:{AudioContext},console,fetch,localStorage:{},setInterval:noop,
  navigator:{},matchMedia:()=>({matches:false}),addEventListener:noop,requestAnimationFrame:noop})
const run=src=>vm.runInContext(src,ctx)
const settle=()=>new Promise(resolve=>setImmediate(resolve))
const music=()=>sources.filter(s=>s.buffer?.title==='assets/opening.mp3')
run(code.replace(/^import .*$/gm,''))
assert.equal(requests.length,0)
handlers.pointerdown({target:nodes.theme})
nodes.theme.onclick()
await settle()
run('syncTheme()')
assert.equal(music().length,1)
assert.equal(music()[0].loop,true)
assert.equal(nodes.themeLabel.textContent,'일시 정지')
run('ac.currentTime=13.25;syncTheme()')
nodes.theme.onclick()
assert.equal(nodes.themeLabel.textContent,'이어 듣기')
assert.equal(music()[0].stopAt,13.32)
run('ac.currentTime=17')
nodes.theme.onclick()
assert.equal(music()[1].offset,13.25)
run("mode='intro';reel=0;syncTheme()")
assert.equal(music().length,2)
run("mode='play';syncTheme()")
assert.equal(music()[1].stopAt,17.85)
run("menu();muted=true;syncTheme();muted=false;music=0;syncTheme()")
assert.equal(music().length,2)
run("music=.56;syncTheme();syncTheme()")
assert.equal(music()[2].offset,0)
run("mode='intro';reel=1;syncTheme()")
assert.equal(music()[2].stopAt,17.85)
assert.equal(requests.filter(p=>p==='assets/opening.mp3').length,1)
console.log('PASS: title control, first chapter, pause/seek, loop, music and mute controls, fade')

let release
const player=createOpening(new AudioContext(),unit(),()=>new Promise(resolve=>{release=resolve}))
player.sync(true,true)
player.sync(false,true)
release('assets/opening.mp3')
await settle();player.sync(false,true)
assert.equal(music().length,3,'late decode must not play over the game')
let attempts=0
const retry=createOpening(new AudioContext(),unit(),async()=>{
  if(++attempts===1)throw Error('offline')
  return 'assets/opening.mp3'
})
retry.sync(true,true);await settle()
assert.equal(retry.state(),'retry')
retry.toggle();await settle();retry.sync(true,true)
assert.equal(retry.state(),'playing')
console.log('PASS: slow download, skipped intro and retry after a failed request')
