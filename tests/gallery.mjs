import {createExplorer,posePortrait} from '../explorer.js'
import {makeHead} from '../portrait.js'
import * as Heart from '../heart.js'
import {createOpening} from '../opening.js'
import {orangutan,contactCloud} from '../canopy.js'
import {swimPath,mouth,buoy} from '../wild.js'
import {actions,names,validKey,readProfile,journal,controllerState} from '../camp.js'
import {makeVine} from '../vine.js'
import {sampleMotion} from '../motion.js'
// Run with node tests/gallery.mjs (Node.js 22+). Use the shipped Three.js scene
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
const context={createExplorer,posePortrait,makeHead,Heart,createOpening,orangutan,contactCloud,swimPath,mouth,buoy,actions,names,validKey,readProfile,journal,controllerState,makeVine,sampleMotion,story,fieldNotes,createForest,Math:gameMath,T,assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:(k,f)=>listeners[k]=f,listeners,pad}
const source=fs.readFileSync(new URL('../game.js',import.meta.url),'utf8')
vm.runInNewContext(source.replace(/^import .*$/gm, '')+'\n;('+verify.toString()+')()',context)
function verify(){
 const old=document.createElement
 const exports=[]
 let w=900,h=600,dpr=1.5,projection
 renderer={
   render:(scene,camera)=>{
     scene.updateMatrixWorld();camera.updateMatrixWorld()
     projection=new T.Vector3(.25,.75,.2).project(camera)
   },
   getSize:size=>size.set(w,h),getPixelRatio:()=>dpr,
   setDrawingBufferSize:(x,y,r)=>{w=x;h=y;dpr=r}
 }
 cam=new T.PerspectiveCamera(55,w/h,.08,115)
 quality='low'
 const before=JSON.stringify(localStorage)
 album()
 $('tomCard').onclick()
 assert.equal(selected,-1);assert.equal($('specimen').textContent,'Tom')
 assert($('equip').hidden&&$('prev').hidden&&$('next').hidden&&$('call').hidden)
 assert.equal(mode,'gallery')
 assert.equal(hero,null)
 assert(!studio.detail)
 $('detail').onclick();displayAnimal(.2)
 assert(studio.detail)
 assert(exhibit.rotation.y>2.8)
 $('detail').onclick();displayAnimal(.1)
 assert(!studio.detail)
 assert(exhibit.rotation.y<.5)
 assert.equal(JSON.stringify(localStorage),before)
 closeGallery()
 assert.equal(mode,'menu')
 console.log('PASS: Tom portrait and close-up available before rescues without changing progress')
 stars[4]=2;stars[6]=3
 const progress=JSON.stringify(snapshot())
 gallery(4);displayAnimal(.57)
 $('posePlay').onclick()
 displayAnimal(.51);assert.equal(fieldTime,.57)
 $('poseReplay').onclick();assert.equal(fieldTime,0);assert(!studio.paused)
 displayAnimal(.14);assert.equal(fieldTime,.14)
 $('cleanView').onclick();assert(studio.clean&&$('tools').hidden)
 $('spin').onpointerdown({clientX:18});$('spin').onpointermove({clientX:134});$('spin').onpointerup()
 assert(studio.clean&&angle>.7)
 $('spin').onpointerdown({clientX:18});$('spin').onpointerup()
 assert(!studio.clean&&!$('tools').hidden)
 $('next').onclick();assert.equal(selected,6);$('next').onclick();assert.equal(selected,4)
 console.log('PASS: replay, pause, hidden controls, drag and tap to return, rescued animals only')
 $('posePlay').onclick()
 document.createElement=tag=>tag==='a'?{click(){exports.push(this.download)}}:old(tag)
 for(const aspect of [3/4,16/9,4/3]){
   cam.aspect=aspect;cam.updateProjectionMatrix()
   for(const tall of [false,true]){
     $(tall?'frameTall':'frameWide').onclick()
     displayAnimal(.1)
     const preview=projection.clone()
     const scaleX=parseFloat($('photoFrame').style.width)/100
     const scaleY=parseFloat($('photoFrame').style.height)/100
     let captured=false
     $('view').toDataURL=()=>{
       captured=true
       assert.equal(w,tall?1080:1920)
       assert.equal(h,tall?1920:1080)
       assert.equal(dpr,1)
       assert(abs(preview.x/scaleX-projection.x)<1e-8)
       assert(abs(preview.y/scaleY-projection.y)<1e-8)
       return 'data:image/png;base64,PNG'
     }
     $('portrait').onclick()
     assert(captured)
     assert.equal(exports.at(-1),'Jungle-05-'+(tall?'1080x1920':'1920x1080')+'.png')
     assert(w===900&&h===600&&dpr===1.5&&cam.aspect===aspect&&cam.fov===55)
     assert.equal(fieldTime,0)
   }
 }
 assert.equal(exports.length,6)
 $('view').toDataURL=()=>{throw Error('capture failure')}
 $('portrait').onclick()
 assert.equal(exports.length,6)
 assert(w===900&&h===600&&dpr===1.5)
 document.createElement=old
 closeGallery()
 assert.equal(JSON.stringify(snapshot()),progress)
 console.log('PASS: 16:9 and 9:16 exports match preview, restore viewport on success/failure, maintain saves')
 gallery(-2)
 assert.equal(mode,'menu')
 stars[7]=1
 const rescued=JSON.stringify(snapshot())
 album();$('crocCard').onclick()
 assert.equal(selected,-2)
 assert.equal($('specimen').textContent,'악어 뚝')
 assert($('call').hidden&&$('equip').hidden&&$('next').hidden&&$('prev').hidden)
 const fly=exhibit.getObjectByName('butterfly')
 const jaw=exhibit.getObjectByName('jaw')
 const pupil=exhibit.getObjectByName('pupil')
 const y=fly.position.y,x=pupil.position.x
 displayAnimal(2)
 assert(fly.position.y<y-.4)
 assert(pupil.position.x*x<0)
 displayAnimal(.75)
 assert(jaw.rotation.x<-.28)
 displayAnimal(.55)
 assert(jaw.rotation.x>-.06&&fly.position.y>.65)
 $('poseReplay').onclick();displayAnimal(0)
 assert.equal(fly.position.y,y)
 assert.equal(objects.length,0)
 $('next').onclick()
 assert.equal(selected,-2)
 closeGallery()
 assert.equal(JSON.stringify(snapshot()),rescued)
 console.log('PASS: stage 8 observation, butterfly, crossed eyes and sneeze without changing saves or spawning hazards')
}
