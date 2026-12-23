// Check the shipping entry point, save isolation, and the actual two built child
// modules. There is no browser, WebGL context or audio device in this test.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {runGame} from './support/game-vm.mjs'
import {openArcade as openGame,arcadeRecords} from '../playground.js'

const noop=()=>{}
let launch
const el=()=>({style:{},classList:{add:noop,toggle:noop,remove:noop},focus:noop,
  setAttribute:noop,getContext:noop,children:[],append(child){this.children.push(child)},
  querySelector:el,set innerHTML(v){this.body=v;this.children=[]},get innerHTML(){return this.body}})
const nodes={},doc={createElement:el,getElementById:id=>nodes[id]??=el(),addEventListener:noop,querySelectorAll:()=>[]}
const previous={jungleChapter:'3',jungleStage:'18',jungleEnd:'false',
  jungleStars:JSON.stringify({s:Array.from({length:30},(_,i)=>i<18?2:0),t:Array(30).fill(0)})}
runGame({document:doc,window:{},localStorage:{...previous},matchMedia:()=>({matches:false}),
 navigator:{},requestAnimationFrame:noop,addEventListener:noop,assert,console,
 openArcade:(game,cfg,close)=>{launch={game,cfg};close()},readLaunch:()=>launch},function test(){
   menu()
   $('playground').onclick()
   const choices=()=>Array.from($('panel').children).filter(b=>b.id!=='close')
   assert.deepEqual([...choices().map(b=>b.className)].join(','),'arcadeCard dance,arcadeCard rush,chapter encore,chapter encore,chapter encore')
   for(const [i,key] of ['beat','zone','beat','beat','beat'].entries()){
     choices()[i].onclick()
     assert.equal(readLaunch().game,key)
     assert.equal(readLaunch().cfg.festival,Math.max(0,(i-1)*5))
     assert.equal(mode,'menu')
     assert.equal(current,18)
     assert.equal(stars[17],2)
   }
   for(L=4;L<=24;L+=5){
     stageEnd()
     const btn=choices()[1]
     assert.match(btn.innerHTML,/함께 춤추기/)
     btn.onclick()
     assert.equal(readLaunch().cfg.festival,L+1)
     assert.equal(mode,'won')
     assert.equal(choices()[1],btn)
   }
   L=29;complete=true
   endingCard();choices()[0].onclick()
   assert.equal(readLaunch().cfg.festival,30)
   assert.equal(readLaunch().cfg.complete,true)
   menu();playground()
   assert.equal(choices().length,8)
 })

// Take the version from the page, as the game does. The arcade is asked for by that name.
const index=fs.readFileSync('index.html','utf8')
const version=index.match(/<span id="release">V ([\d.]+)</)[1]
assert.equal(version,index.match(/game\.js\?v=([\d.]+)/)[1])
let receive,frame,closed=0
const localStorage={...previous},asked=[]
Object.assign(globalThis,{document:{getElementById:()=>({textContent:'V '+version}),body:{append:noop},
  createElement:tag=>tag==='dialog'?{showModal:noop,remove:noop,close:noop,querySelector:el,replaceChildren:f=>frame=f}:{contentWindow:{}}},
  window:{addEventListener:(k,f)=>receive=f,removeEventListener:()=>receive=null},localStorage,
  fetch:async url=>{asked.push(url);return {ok:true,text:async()=>fs.readFileSync(url.split('?')[0],'utf8')}}})
for(const channel of ['web','offline']){
 if(channel==='offline'){
   const html=fs.readFileSync('dist/Jungle-V'+version+'.html','utf8')
   globalThis.JungleArcade=JSON.parse(html.match(/globalThis\.JungleArcade=(\{[^\n]+\});/)[1])
 }
 for(const game of ['beat','zone']){
   frame=null
   openGame(game,{festival:0,muted:true,stars:[1]},()=>closed++)
   await new Promise(resolve=>setImmediate(resolve))
   assert(frame?.srcdoc)
   const src=frame.srcdoc.split(/<script type="module">/)[1].split('</script>')[0]
   assert(!/\/\*JUNGLE_CONFIG\*\/|DISPLAYFONT|from '\.\//.test(src))
   // Parse and link every module, stopping just before it would ask for a GPU.
   const start=src.indexOf(game==='beat'?'try{game(makeStage())}':'try{playGame(makeRoom())}')
   assert(start>0)
   await import('data:text/javascript;base64,'+Buffer.from(src.slice(0,start)).toString('base64'))
   assert.equal(window.JUNGLE.muted,true)
   const send=(key,score,source=frame.contentWindow)=>receive({source,data:{channel:'jungle17',kind:'score',key,score}})
   for(const key of game==='beat'?['beat']:['normal','rush']){
     const value={beat:1800,normal:155,rush:233}[key]
     send(key,3200,{})
     send(key,NaN);send(key,-10);send(key,value);send(key,value-5)
     assert.equal(arcadeRecords()[key],value)
   }
   receive({source:frame.contentWindow,data:{channel:'jungle17',kind:'leave'}})
   assert.equal(receive,null)
 }
}
assert.equal(closed,4)
assert.deepEqual(asked,['beat','zone'].map(game=>'arcade/'+game+'.html?v='+version))
const {jungleArcade,...unchanged}=localStorage
assert.deepEqual(unchanged,previous)
assert.deepEqual(JSON.parse(jungleArcade),{beat:1800,normal:155,rush:233})
console.log('PASS: V16.3 save, six celebrations, real web and offline modules, session return and isolated best scores')
