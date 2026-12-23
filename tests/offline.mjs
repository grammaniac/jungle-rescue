import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

// Check the actual inline script in the distribution, using a stub GPU and DOM.
const version=fs.readFileSync('index.html','utf8').match(/game\.js\?v=([\d.]+)/)[1]
const html=fs.readFileSync('dist/Jungle-V'+version+'.html','utf8')
const script=html.split('<script type=module>')[1].split('</script>')[0]
assert(script.startsWith('globalThis.JungleAtlas='))
assert(script.includes(fs.readFileSync('assets/wolf-denali.mp3').toString('base64')))
assert(!html.includes('src="game.js'))
assert(!script.includes("from './"))
const nodes={},noop=()=>{},el=()=>({style:{},classList:{add:noop,toggle:noop,remove:noop},append:noop,setAttribute:noop,focus:noop,getContext:noop})
const doc={getElementById:k=>nodes[k]??=el(),createElement:el,querySelectorAll:()=>[],addEventListener:noop}
Object.assign(globalThis,{assert,window:{},localStorage:{},document:doc,matchMedia:()=>({matches:false}),requestAnimationFrame:noop,addEventListener:noop})
const probe=script+`
renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
cam=new T.PerspectiveCamera(55,1.8,.08,115)
quality='low';cinema=false
$('play').onclick();assert.equal(trek.leg.kind,'survey')
function walkTo(target){
 for(let frame=0;frame<8*120;frame++){
   const {p}=trek
   if(Math.hypot(p.x-target.x,p.s-target.s)<.95)break
   keys.clear()
   if(Math.abs(target.x-p.x)>.08)keys.add(target.x>p.x?'KeyD':'KeyA')
   if(Math.abs(target.s-p.s)>.08)keys.add(target.s>p.s?'KeyW':'KeyS')
   step(1/120)
 }
 keys.clear()
}
for(const q of trek.action.guide.sites){
 walkTo(q);edge.add('KeyE');step(1/120);edge.clear();assert(q.lit)
}
walkTo({x:0,s:end})
edge.add('KeyE');step(1/120);assert.equal(type,'log')
assert.equal(journey.i,1)
for(const level of [1,3,4]){
 launch(level)
 step(1/60);render(1/60)
 assert(trek&&mode==='play')
}
console.log('PASS: embedded HTML game source, walking, first survey and main obstacle, partner, ascent and pursuit')
`
const temp=fs.mkdtempSync('dist/check-')
const entry=temp+'/inline.mjs'
try {
  fs.writeFileSync(entry,probe)
  await import(pathToFileURL(entry))
} finally {
  fs.rmSync(entry,{force:true})
  fs.rmdirSync(temp)
}

// The standalone file must also contain both playable arcade modules.
// Start clean so the inline modules above cannot supply missing web assets.
execFileSync(process.execPath,['tests/playground.mjs'],{stdio:'inherit'})
