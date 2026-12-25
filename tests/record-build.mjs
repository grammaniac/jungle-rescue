// The record of a try names the game that made it. The version is the one that the
// release sets and the first screen shows, the cover is the one that this page has, and
// the file that the record is saved to is named after the version. So the game of the
// next release marks its records with the next version without anyone thinking of it.
// Run with node tests/record-build.mjs.
import {runGame} from './support/game-vm.mjs'
import {resolveObjectURL} from 'node:buffer'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8')
const released=read('scripts/release.mjs').match(/const version='([\d.]+)'/)[1]
const shown=read('index.html').match(/<span id="release">([^<]*)<\/span>/)[1]
assert.equal(shown,'V '+released,'The first screen shows another version than the release sets')
// The page says which cover it shows in the same place where its style reads it.
assert.match(read('index.html'),/:root\[data-cover=b\]/)
assert.match(read('index.html'),/document\.documentElement\.dataset\.cover='b'/)
assert.match(read('scripts/offline.py'),/<html data-cover="b" /)

const noop=()=>{},wait=setTimeout
// One visit: a page with this cover and this version on its first screen. Earlier records
// may be there. One stage is started and left, then the record is saved to a file.
async function visit({cover,release=shown,earlier}){
  const store={junglePlaytestEnabled:'yes',...earlier&&{junglePlaytestV1:JSON.stringify(earlier)}},seen={}
  const nodes={},element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop},
    setAttribute(k,v){this[k]=v},focus(){document.activeElement=this},click(){seen.file=this.download;seen.address=this.href}})
  const document={getElementById:id=>nodes[id]??=element(),createElement:element,addEventListener:noop,querySelectorAll:()=>[],
    documentElement:{dataset:cover?{cover}:{}}}
  document.getElementById('release').textContent=release
  // The file is written by the game's own button. Its address is given back after three seconds, which nobody waits for here.
  globalThis.setTimeout=(run,delay)=>wait(run,delay).unref()
  try{
    runGame({assert,document,console,window:{},localStorage:store,matchMedia:()=>({matches:false}),navigator:{},
      requestAnimationFrame:noop,addEventListener:noop,seen},function verify(){
      renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
      cam=new T.PerspectiveCamera(55,16/9,.08,115)
      quality='low';cinema=false;difficulty='adventure'
      let screen
      modal=(label,title,body,actions)=>{screen={title,body,actions}}
      launch(0,0)
      for(let i=0;i<30;i++)step(1/60)
      recordEvent('exit','메인 화면')
      openJournal()
      seen.screen=screen.body
      screen.actions.find(([text])=>text==='JSON 파일 저장')[1]()
    })
  }finally{globalThis.setTimeout=wait}
  return {stored:JSON.parse(store.junglePlaytestV1),file:seen.file,screen:seen.screen,saved:JSON.parse(await resolveObjectURL(seen.address).text())}
}
const marks=list=>list.map(record=>record.version+' '+record.cover)

// The cover that everybody gets, and the second one, as the page or the single file sets it.
const a=await visit({})
assert.deepEqual(marks(a.stored),[released+' a'])
assert.equal(a.file,'Jungle-V'+released+'-Playtest.json')
assert.deepEqual(a.saved.exportedBy,{version:released})
assert.deepEqual(marks(a.saved.attempts),[released+' a'])
assert.match(a.screen,new RegExp('V '+released.replaceAll('.','\\.')+' · 표지 A　도전 1'))
const b=await visit({cover:'b'})
assert.deepEqual(marks(b.stored),[released+' b'])
assert.equal(b.file,'Jungle-V'+released+'-Playtest.json')
assert.match(b.screen,new RegExp('V '+released.replaceAll('.','\\.')+' · 표지 B　도전 1'))
console.log('PASS: a new record names V'+released+' and the cover of its page, A or B, and is saved to '+b.file)

// Records that an older game left in this browser stay as they are: no version, no cover.
// The game of the next release marks its own records with its own version.
const old={stage:1,area:'숲의 입구',difficulty:'adventure',device:'keyboard',result:'clear',reason:'',seconds:41,pauses:0,gems:0,hits:0,calls:0,callsByAnimal:{},
  friends:0,rescuesByAnimal:{},legs:[{leg:1,area:'숲의 입구',seconds:41,result:'clear',gems:0,hits:0,calls:0,callsByAnimal:{},friends:0,rescuesByAnimal:{},hazards:[]}]}
const next=await visit({cover:'b',release:'V 18.0.1',earlier:[old,...a.stored]})
assert.deepEqual(marks(next.stored),['unknown unknown',released+' a','18.0.1 b'])
assert.deepEqual(marks(next.saved.attempts),marks(next.stored))
assert.deepEqual(next.saved.exportedBy,{version:'18.0.1'})
assert.equal(next.file,'Jungle-V18.0.1-Playtest.json')
assert.deepEqual(next.saved.builds.map(row=>[row.version,row.cover,row.summary.attempts,row.summary.clears]),
  [['unknown','unknown',1,1],[released,'a',1,0],['18.0.1','b',1,0]])
assert.deepEqual(next.stored[0],{...old,version:'unknown',cover:'unknown'},'An older record was changed')
assert.match(next.screen,/버전 미상 · 표지 미상　도전 1　성공 1/)
// A page that does not say what it is makes records that say so too, and never guesses.
const blank=await visit({cover:'c',release:''})
assert.deepEqual(marks(blank.stored),['unknown unknown'])
assert.equal(blank.file,'Jungle-Playtest.json')
console.log('PASS: older records stay unknown beside new ones, the file and its rows follow the version of the game, and a page that names no version or another cover is unknown')
