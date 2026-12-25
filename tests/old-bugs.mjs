// Six places where earlier versions went wrong: breathing in 7-2, the retry of
// 14-4, the drums of 17-2, the fire of 27-4, the net of 29-3 and the four gates
// of stage 30. A scripted player clears and fails each of them on all three
// difficulties, with keys and with the stick, and checks where a retry returns.
//   node tests/old-bugs.mjs          this version alone
//   node tests/old-bugs.mjs FOLDER   also compare every step with the version in
//                                    FOLDER, such as a checkout of v17.0
import assert from 'node:assert/strict'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {wildfireInput} from './support/wildfire.mjs'
import {partnerInput} from './support/partners.mjs'
import {pursuitInput} from './support/pursuits.mjs'

const levels=['adventure','explore','survival'],noop=()=>{}
// Building the scenes takes most of the time, so the difficulties run side by side.
const play=async root=>(await Promise.all(levels.map(level=>new Promise((done,failed)=>
  new Worker(new URL(import.meta.url),{workerData:{root,level}}).on('message',done).on('error',failed))))).flat()

async function playLevel({root,level}){
 // The same numbers for both versions, whatever else asks for one in between.
 let seed=1
 Math.random=()=>(seed=(seed*48271)%2147483647)/2147483647
 const maths=Object.create(Math)
 const {runGame}=await import(pathToFileURL(path.join(root,'tests/support/game-vm.mjs')))
 const nodes={},runs=[]
 const element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop},
   setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
 const document={getElementById:id=>nodes[id]??=element(),createElement:element,
   addEventListener:noop,querySelectorAll:()=>[]}
 runGame({assert,runs,noop,name:level,reseed:n=>seed=n,Math:maths,wildfireInput,partnerInput,pursuitInput,document,console,window:{},localStorage:{},
   matchMedia:()=>({matches:false}),navigator:{},requestAnimationFrame:noop,addEventListener:noop},verify)
 return runs
}

function verify(){
 renderer={render(){}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low';cinema=false;bonds.enabled=false
 const dt=1/120,easy=()=>difficulty==='explore',hard=()=>difficulty==='survival'
 let choices,log,ticks
 const realModal=modal
 modal=(label,title,info,actions,close)=>{choices=actions;return realModal(label,title,info,actions,close)}
 const round=v=>Number.isFinite(v)?+v.toFixed(5):v
 function note(){
   const p=trek?trek.p:{x,y,s}
   log.push([mode,state,L,journey?.i,phase,round(p.x),round(p.y),round(p.s),trek?.hearts,round(clock),round(timer),
     trek?p.status:mood,trek?.action.guide?.retries,$('prompt').textContent].join('|'))
 }
 function tick(u,stick){
   keys.clear();edge.clear();releaseStick()
   if(stick){
     thumbStick.pointer=1;thumbStick.x=u.dx||0;thumbStick.z=u.dz||0
   }else{
     if(u.dx)keys.add(u.dx>0?'KeyD':'KeyA')
     if(u.dz)keys.add(u.dz>0?'KeyW':'KeyS')
   }
   if(u.sprint)keys.add('ShiftLeft')
   if(u.hold)keys.add('KeyE')
   if(u.jump)edge.add('Space')
   if(u.act)edge.add('KeyE')
   if(u.call)edge.add('KeyJ')
   step(dt)
   if(++ticks%30===0)note()
 }
 // Play until the game itself ends the section, one way or the other.
 function run(drive,stop,stick){
   const load=loadArea
   loadArea=noop // Nobody looks at the next section.
   for(let i=0;i<120*150;i++){
     if(stop()){loadArea=load;return note()}
     tick(mode==='play'?drive():{},stick)
   }
   assert.fail('stalled '+JSON.stringify({L,i:journey?.i,mode,state,x,s,hint:$('prompt').textContent}))
 }
 const side=(d,near=.09)=>Math.abs(d)>near?Math.sign(d):0
 const toCage=()=>({dx:side(-x),dz:1,act:nearCage()&&Math.abs(x)<1.6})
 const text=()=>$('prompt').textContent

 // What a player does with the cues on the screen, for the parts without a helper.
 const swim=()=>{
   if(s>=end)return toCage()
   const ring=objects.find(o=>-o.position.z>s-.3)
   return {dx:side((ring?.position.x||0)-x,.1),dz:1,hold:true}
 }
 const vine=()=>s>=end&&state==='walk'?toCage():
   {dz:state==='walk'&&s<2.6?1:0,act:/지금 덩굴 잡기|갈아타기!/.test(text())}
 const heads=()=>{
   if(s>=end&&state==='walk')return toCage()
   if(state==='hop')return {}
   if(s<2.45)return {dz:1}
   // The mouth that stays shut longest, if it leaves time to look for the next.
   const left=o=>(2.35-(t*crocRate()+o.offset)%3.2)/crocRate()
   const pair=objects.slice(idx*2,idx*2+2)
   if(!pair.length)return {jump:true}
   const best=left(pair[1])>left(pair[0])?1:0
   return {dx:best?1:-1,jump:left(pair[best])>1.15||state==='head'&&left(pair[best])>.6&&st>.9}
 }
 const cliffTop=()=>{
   if(s>=end&&state==='walk')return toCage()
   if(state==='hang')return {act:true}
   if(state==='hop')return {}
   if(!cliffTop.ready){
     cliffTop.ready=s<-2.2
     return {dz:-1}
   }
   return {dz:1,sprint:true,jump:s>=3.05}
 }
 const signal=()=>{
   if(idx>=route.length)return s<2.6&&Math.abs(x)>.3?{dx:side(-x)}:toCage()
   if(s<1.9)return {dz:1}
   if(timer/.78<route.length+.1)return {}
   const pad=objects[route[idx]],off=pad.position.x-x
   return {dx:side(off,.12),act:Math.abs(off)<.4&&ticks%24===0}
 }
 const partner=()=>partnerInput(trek.action.guide,trek.p)
 const fire=()=>wildfireInput(trek.action.state,trek.p)
 const rocks=()=>pursuitInput(trek.action.state,trek.p,trek.leg)
 const forward=()=>({dz:1})

 const spots=[
  {name:'7-2 breathing',stage:6,leg:1,play:swim,
   // Two breaths, then the player forgets the third.
   lose:()=>({...swim(),hold:objects.indexOf(field.lastAir)<1}),
   near(){const ring=objects[1];return mode==='play'&&type==='swim'&&x===ring.position.x&&s===-ring.position.z&&timer===0}},
  {name:'14-4 falling rocks',stage:13,leg:3,play:rocks,
   // Past the first safe point, then straight ahead without a jump.
   lose:()=>trek.action.state.checkpoint>1?forward():rocks()},
  {name:'17-2 drums',stage:16,leg:1,play:()=>trek.action.guide},
  {name:'27-4 fire',stage:26,leg:3,play:fire,
   lose:()=>trek.action.state.done>1?forward():fire()},
  {name:'29-3 net',stage:28,leg:2,play:partner,
   lose(){const u=partner();return {...u,jump:false}}},
  {name:'30-2 vines',stage:29,leg:1,gate:0,play:vine,
   // The second vine is out of reach.
   lose:()=>state==='swing'&&st>.3?{act:true}:vine(),
   near:()=>state==='swing'&&idx===0},
  {name:'30-4 crocodiles',stage:29,leg:3,gate:1,play:heads,
   // Stand on the second head until it dives.
   lose:()=>state==='head'&&idx===2?{}:heads(),
   near:()=>state==='head'&&idx===2},
  {name:'30-6 cliff',stage:29,leg:5,gate:2,play:cliffTop,
   lose:()=>({dz:1}),near:()=>state==='walk'&&s<-1.4},
  {name:'30-8 Julia',stage:29,leg:7,gate:3,play:signal,
   // The bridge is open. Walk off its side.
   lose:()=>idx<route.length?signal():{dz:1,dx:s>4?1:side(-x)},
   near:()=>idx===route.length&&target.position.y===0&&state==='walk'}
 ]
 for(const spot of spots){
   const {stage,leg,gate}=spot
   function begin(how){
     menu();selectDifficulty(name)
     bonds.enabled=false;complete=false;current=stage;stars[stage]=fails[stage]=0
     log=[];ticks=0;cliffTop.ready=false
     reseed(4711+stage*31+leg)
     launch(stage,leg)
     assert.equal(journey.i,leg)
     runs.push({name:spot.name+', '+name+', '+how,log})
   }
   const over=()=>mode==='rescue'||mode==='retry'||L!==stage||journey.i!==leg
   for(const stick of [false,true]){
     begin(stick?'cleared with the stick':'cleared with keys')
     run(spot.play,over,stick)
     assert(mode!=='retry',spot.name+' '+name+': '+resetMsg)
     if(gate<3)assert(L===29&&journey.i===leg+1&&typeof journey.legs[leg+1]==='object')
     else if(gate===3)assert(complete&&mode==='rescue'&&stars[29])
     else if(leg+1===journey.legs.length||journey.legs[leg]===0)assert.equal(mode,'rescue')
     else assert.equal(journey.i,leg+1)
   }

   if(!spot.lose){
     // A wrong beat costs neither a heart nor the first phrase.
     begin('missed')
     run(()=>trek.action.guide.phrase?{}:trek.action.guide,()=>trek.action.guide.retries>=2)
     assert(trek.action.guide.phrase===1&&trek.hearts===(easy()?5:hard()?1:3)&&mode==='play')
     continue
   }
   begin('failed')
   const area=trek
   run(spot.lose,()=>mode==='retry'||mode==='rescue'||journey.i!==leg)
   assert.equal(mode,'retry',spot.name+' '+name+' cannot be failed')
   log.push(choices.map(([label])=>label).join(' / '))
   const [label,again]=choices[0]
   assert.equal(label,name==='adventure'?'다시 도전 · '+num(stage+1)+'-'+(leg+1)+'부터':'다시 도전')
   again();note()
   assert.equal(mode,'play')
   if(name==='survival'){
     // Back to the first stage of the chapter, for good.
     const first=stage-stage%5
     assert(L===first&&journey.i===0&&trek.hearts===1&&current===first)
     assert.equal(journal(localStorage).load().current,first)
   }else{
     assert(L===stage&&journey.i===leg)
     if(gate!==undefined)assert.equal(phase,gate)
     if(area){
       assert.equal(trek.hearts,easy()?5:3)
       // The last safe point on the way, or the start of the section.
       assert.equal(trek===area,easy())
       assert(easy()?trek.p.s>4:trek.p.s<=1.1,spot.name+' returns to '+trek.p.s)
     }else if(easy())assert(spot.near(),spot.name+' does not return to its safe point')
     else assert(s<=2.6&&state==='walk'&&idx===0)
     assert.equal(current,stage)
   }
   // The section can be finished from there.
   if(name!=='survival'){
     cliffTop.ready=false
     run(spot.play,over)
     assert(mode!=='retry',spot.name+' '+name+' after a retry: '+resetMsg)
   }
 }
}

if(isMainThread){
 const runs=await play(fileURLToPath(new URL('..',import.meta.url)))
 console.log('PASS: six old trouble spots, '+runs.length+' runs on three difficulties, cleared, failed and tried again')
 if(process.argv[2]){
   const other=path.resolve(process.argv[2]),before=await play(other)
   assert.deepEqual(before.map(r=>r.name),runs.map(r=>r.name))
   let samples=0
   for(const [i,{name,log}] of runs.entries())for(let j=0;j<Math.max(log.length,before[i].log.length);j++,samples++)
     assert.equal(log[j],before[i].log[j],name+', sample '+j)
   console.log('PASS: the same '+samples+' samples of position, hearts, time left and prompt in '+other)
 }
}else parentPort.postMessage(await playLevel(workerData))
