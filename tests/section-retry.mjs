// Exercise campaign retries through the real failure and rehearsal menus.
import assert from 'node:assert/strict'
import {runGame} from './support/game-vm.mjs'
import {pursuitInput} from './support/pursuits.mjs'

const noop=()=>{},nodes={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:noop,querySelectorAll:()=>[]}
runGame({assert,pursuitInput,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:noop},function verify(){
 renderer={render(){}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low';cinema=false
 store.junglePlaytestEnabled='yes'
 const log=()=>JSON.parse(store.junglePlaytestV1)
 const realModal=modal
 let choices
 modal=(label,title,info,actions,close)=>{
   choices=actions
   return realModal(label,title,info,actions,close)
 }
 const find=pattern=>choices.find(([name])=>pattern.test(name))
 function choose(pattern){
   const action=find(pattern)
   assert(action,'No button matching '+pattern)
   action[1]()
 }
 function loseObstacle(){
   fail('추락')
   assert.equal(mode,'death')
   step(2)
   assert.equal(mode,'retry')
 }
 function loseTrail(){
   trek.rest=.01;trek.hearts=0;trek.reason='낙석';step(.02)
   assert.equal(mode,'retry')
 }
 function open14(){
   // Leave the real cage with a time that misses its speed star.
   launch(13,2)
   clock=18.5;s=end+1.51;x=0;openCage();step(3.4)
   assert.equal(trek.leg.name,'낙석 지대')
   assert.equal(journey.i,3)
   assert(journey.targetTime>0&&journey.targetTime<clock)
 }
 function runEscape(clear=false){
   for(let i=0;i<120*90&&mode==='play';i++){
     keys.clear();edge.clear();keys.add('KeyW')
     if(clear){
       const u=pursuitInput(trek.action.state,trek.p,trek.leg)
       if(u.dx)keys.add(u.dx>0?'KeyD':'KeyA')
       if(u.jump)edge.add('Space')
       if(u.sprint)keys.add('ShiftLeft')
     }
     step(1/120)
   }
   assert.equal(mode,clear?'rescue':'retry')
 }
 wallet.used=bonds.spent=4;wallet.count=2
 open14()
 const targetTime=journey.targetTime
 runEscape()
 assert.equal(log().at(-1).legs.at(-1).hits,3)
 assert.equal(choices[0][0],'다시 도전 · 14-4부터')
 choose(/^다시 도전/)
 assert(!practice&&journey.i===3&&trek.hearts===3&&trek.p.s===1)
 assert.equal(journey.targetTime,targetTime)
 assert.equal(clock,18.5)
 assert.equal(fails[13],1)
 const saved=journal(localStorage).load()
 assert.equal(saved.current,13)
 assert.equal(saved.s[13],0)
 assert(!('journey' in saved))
 runEscape()
 const before=JSON.stringify(snapshot()),attempts=store.junglePlaytestV1
 choose(/^이 구간 연습/)
 assert(practice&&journey.i===3&&drillArea===3)
 runEscape()
 assert(find(/^본편 재도전/))
 choose(/^같은 구간 연습/)
 pause();choose(/^다시 연습/)
 useHeart();step(1.5)
 assert.equal(mode,'retry')
 assert.equal(JSON.stringify(snapshot()),before)
 assert.equal(store.junglePlaytestV1,attempts)
 choose(/^본편 재도전 · 14-4부터/)
 assert(!practice&&journey.i===3&&trek.hearts===3&&!trek.help)
 assert.equal(fails[13],2)
 assert.equal(journey.time,0)
 assert.equal(journey.targetTime,targetTime)
 runEscape(true)
 assert.match($('prompt').textContent,/재도전 후/)
 assert($('prompt').textContent.includes(journey.time.toFixed(1)+'초'))
 assert.equal(best[13],18.5)
 assert.equal(stars[13],1)
 assert.equal(current,14)
 assert.equal(wallet.count,2)
 assert.equal(wallet.used,4)
 assert.equal(bonds.spent,4)
 assert.equal(log().map(a=>a.result).join(','),'fail,fail,clear')
 for(const a of log().slice(1)){
   assert(a.seconds>0&&a.legs.length===1&&a.legs[0].leg===4&&a.legs[0].seconds===a.seconds)
 }
 console.log('PASS: 14-4 retry, practice return, gate time, stars, charges and journal')

 // A different drill, even the same section from the menu, has no ticket.
 open14();runEscape();choose(/^이 구간 연습/)
 menu();practiceChoice(13);choose(/낙석 지대/)
 useHeart();step(1.5)
 assert(!find(/^본편 재도전/))
 startDrill(13,true);nextArea();nextArea()
 s=end+1.51;openCage();step(3.4)
 runEscape();choose(/^이 구간 연습/)
 assert(practice&&drillArea===3&&journey.i===3)
 useHeart();step(1.5)
 assert(!find(/^본편 재도전/))
 startDrill(29,true);nextArea();fail('연습');step(2)
 choose(/^이 구간 연습/)
 assert(practice&&!drillFull&&drillGate===0&&!trek)
 menu();open14();runEscape();choose(/^14단계 처음부터/)
 assert(!practice&&journey.i===0&&journey.targetTime===undefined&&clock===0)
 // Only the first section has no earlier progress to preserve.
 loseTrail()
 assert.equal(choices[0][0],'다시 도전')
 choose(/^다시 도전/)
 assert.equal(journey.i,0)
 nextArea()
 const climb=trek
 loseTrail()
 assert.equal(choices[0][0],'다시 도전 · 14-2부터')
 choose(/^다시 도전/)
 assert(!practice&&journey.i===1&&trek!==climb&&trek.hearts===3)
 assert.equal(trek.p.s,climb.p.s)
 assert.equal(journey.targetTime,undefined)
 assert.equal(clock,0)
 loseTrail();choose(/^14단계 처음부터/)
 assert.equal(journey.i,0)
 console.log('PASS: drill isolation, first section, pre-cage retry and full restart')

 for(const name of ['explore','survival']){
   menu();selectDifficulty(name);open14()
   const area=trek
   runEscape()
   assert.equal(choices[0][0],'다시 도전')
   assert(find(/^이 구간 연습/))
   choose(/^다시 도전/)
   if(name==='explore')assert(trek===area&&trek.hearts===5&&journey.i===3)
   else assert(trek!==area&&trek.hearts===1&&journey.i===0&&L===10)
 }
 console.log('PASS: post-cage explore and survival policies unchanged')

 // Spend a gem on 29-4 and let a friend catch the first fall on 29-5.
 // Neither charge may return after a practice run and an obstacle retry.
 menu();selectDifficulty('adventure')
 stars[0]=3;bonds.enabled=true;wallet.count=2
 launch(28,3);useHeart();step(1.5)
 assert.equal(type,'rope')
 fail('첫 추락');assert(aid);step(1.3)
 assert.equal(state,'swing')
 loseObstacle()
 assert.equal(choices[0][0],'다시 도전 · 29-5부터')
 const fall=log().at(-1)
 assert.equal(fall.result,'fail')
 assert.equal(fall.legs.map(l=>l.leg).join(','),'4,5')
 assert.equal(fall.legs[0].gems,1)
 assert.equal(fall.legs[1].friends,1)
 const profile29=JSON.stringify(snapshot()),log29=store.junglePlaytestV1
 choose(/^이 구간 연습/)
 assert(practice&&L===28&&type==='rope')
 openCage();step(2.2)
 assert.equal(JSON.stringify(snapshot()),profile29)
 assert.equal(store.junglePlaytestV1,log29)
 choose(/^본편 재도전 · 29-5부터/)
 assert(!practice&&journey.i===4&&type==='rope'&&state==='walk')
 assert.equal(clock,0)
 assert.equal(wallet.count,1)
 assert(wallet.used&32)
 assert(bonds.spent&32)
 assert.equal(helper(),undefined)
 step(.5);openCage()
 assert.equal(best[28],.5)
 assert.equal(stars[28],2)
 assert.equal(current,29)
 assert.equal(log().at(-1).legs[0].leg,5)
 assert.equal(log().at(-1).friends,0)
 assert.equal(log().at(-1).gems,0)
 console.log('PASS: 29-5 obstacle practice returns without refunding a gem or a rescue')

 // Each gate is preceded by a distinct trail. Simulate 20 seconds spent
 // clearing each gate so dropping any of them would award a false speed star.
 launch(29)
 for(let gate=0;gate<4;gate++){
   const leg=gate*2+2
   assert(trek&&journey.i===leg-2)
   step(.1);nextArea()
   assert.equal(phase,gate)
   step(.5);loseObstacle()
   assert.equal(choices[0][0],'다시 도전 · 30-'+leg+'부터')
   assert(find(/^30단계 처음부터/))
   assert.equal(fails[29],gate+1)
   assert(!complete&&!stars[29]&&!best[29])
   if(gate===3){
     const before=store.junglePlaytestV1
     choose(/^이 구간 연습/)
     assert(practice&&phase===3&&type==='echo')
     loseObstacle();choose(/^같은 구간 연습/)
     pause();choose(/^다시 연습/)
     openCage();step(2.2)
     assert.equal(store.junglePlaytestV1,before)
     assert(!complete&&!stars[29]&&!best[29])
     choose(/^본편 재도전 · 30-8부터/)
   }else choose(/^다시 도전/)
   assert(!practice&&!trek&&journey.i===leg-1&&phase===gate)
   assert.equal(clock,20*gate)
   assert.equal(journey.elapsed,clock)
   assert.equal(journey.time,0)
   assert.equal(log().at(-1).legs[0].leg,leg)
   assert(wallet.count===1&&(wallet.used&32)&&(bonds.spent&32))
   step(.25);clock+=19.75;openCage()
 }
 assert(complete&&mode==='rescue')
 assert.equal(best[29],80)
 assert.equal(stars[29],1)
 assert(!(wallet.medals&32)&&!(bonds.badges&32))
 assert.equal(log().slice(-5).map(a=>a.result).join(','),'fail,fail,fail,fail,clear')
 assert.equal(log().at(-1).legs.length,1)
 const finished=journal(localStorage).load()
 assert(finished.complete&&finished.s[29]===1&&finished.t[29]===80)
 launch(29,7);loseObstacle();choose(/^30단계 처음부터/)
 assert(trek&&journey.i===0&&clock===0)
 assert.equal(stars[29],1)
 assert.equal(best[29],80)
 console.log('PASS: four finale retries, practice isolation, cumulative gate time and awards')

 menu();startDrill(13,false,-1,3)
 keys.add('KeyW');keys.add('ShiftLeft')
 for(let i=0;i<600&&trek.p.jumpCue!=='now';i++)step(1/120)
 render(1/60)
 assert.equal($('prompt')['data-jump'],'now')
 edge.add('Space');step(1/120);edge.clear()
 assert(trek.p.queued>0)
 pause()
 assert(!trek.p.queued)
 assert.equal($('prompt')['data-jump'],'')
 resume();step(.2)
 assert(!trek.p.air)
 console.log('PASS: visible jump signal and cancellation of queued input on pause')
})
