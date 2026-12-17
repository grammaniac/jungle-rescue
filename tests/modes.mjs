// Exercise the actual play, fail and retry handlers with Three.js and a stub GPU.
import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'
const noop=()=>{},nodes={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:noop,querySelectorAll:()=>[]}
const context={assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:noop}
runGame(context,verify)
function verify(){
 renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low';cinema=false
 let choices
 const realModal=modal
 modal=(label,title,info,actions,close)=>{
   choices=actions
   return realModal(label,title,info,actions,close)
 }
 const choose=pattern=>{
   const action=choices.find(([name])=>pattern.test(name))
   assert(action,'No action matching '+pattern)
   action[1]()
 }
 const retry=()=>{
   assert.equal(mode,'death')
   step(2);assert.equal(mode,'retry');choose(/^다시 도전/)
 }
 assert.equal(difficulty,'adventure')
 const old=JSON.parse(JSON.stringify(snapshot()))
 delete old.opts.difficulty;delete old.bonds.gold;old.opts.easy=true
 settings()
 $('difficulty').onchange({target:{value:'survival'}})
 assert.equal(difficulty,'survival');assert($('easy').disabled)
 assert.equal(journal(localStorage).load().opts.difficulty,'survival')
 assert.equal(readProfile({...old,opts:{difficulty:'other'}}).opts.difficulty,undefined)
 restore(readProfile(old))
 assert.equal(difficulty,'adventure');assert.equal(pace(),.8);assert.equal(bonds.gold,0)
 easy=false
 console.log('PASS: menu difficulty, invalid mode, V7 save migration and speed assist')

 // Retrying late in a chapter keeps all costs. Restarting the entire chapter
 // resets its charges and its resume point together, including after reload.
 start(8);bonds.spent=2;bonds.next[1]=3;wallet.used=2;wallet.count=0
 stars[0]=3;best[0]=7
 pause();settings();assert($('difficulty').disabled)
 selectDifficulty('survival');assert.equal(difficulty,'adventure')
 resume();fail('retry')
 assert.equal(fails[8],1);assert.equal(current,8);assert.equal(bonds.next[1],0)
 retry();assert.equal(L,8)
 const reloaded=journal(localStorage).load()
 assert.equal(reloaded.bonds.spent,2);assert.equal(reloaded.hearts.used,2)
 assert.equal(reloaded.hearts.count,0);assert.equal(reloaded.current,8)
 assert.equal(reloaded.s[0],3);assert.equal(reloaded.t[0],7)
 pause();choose(/^단계 처음부터/)
 assert.equal(L,8);assert.equal(current,8)
 assert.equal(bonds.spent,2);assert.equal(wallet.used,2)
 menu();chapterList();choose(/울음이 멎는 늪/)
 assert.equal(L,5);assert.equal(current,5)
 assert.equal(journal(localStorage).load().current,5)
 assert.equal(bonds.spent,0);assert.equal(wallet.used,0);assert.equal(wallet.count,0)
 start(1);fail('old chapter')
 assert.equal(current,5)
 console.log('PASS: adventure retries and manual restart cannot refresh charges at a later checkpoint')

 menu();selectDifficulty('explore')
 assert(pace()<1);assert(gripLimit()>2.3)
 bonds.enabled=false
 start(6);s=13;x=2;keys.add('KeyE');step(.01);keys.clear()
 assert.equal(field.lastAir,objects[1])
 s=16;x=0;timer=4.01;step(.01);assert.equal(mode,'play')
 timer=5.999;clock=23;step(.01);retry()
 assert.equal(L,6);assert.equal(s,13);assert.equal(x,2);assert.equal(timer,0)
 assert(clock>=23)
 start(22);idx=1;change('swing');step(0);fail('transfer');retry()
 assert.equal(idx,1);assert.equal(state,'swing')
 start(7);idx=2;target=objects[3];change('head');fail('jaw');retry()
 assert.equal(target,objects[3]);assert.equal(idx,2);assert(!target.open)
 const frozen=t
 step(3);assert.equal(t,frozen);assert.equal(mode,'play')
 keys.add('KeyD');step(.25);keys.clear()
 assert(t>frozen);assert.equal(mode,'play')
 start(0);s=11.5;step(.01);retry()
 assert(s>8&&s<9)
 for(const n of [4,8,26]){
   start(n);s=14;fail('bridge');retry()
   assert.equal(s,-plats[2].position.z);assert.equal(x,plats[2].position.x)
   assert.equal(timer,0)
 }
 start(21);sub=1;s=16;x=1.5;step(.01);retry()
 assert.equal(sub,1);assert(s>13&&s<14)
 start(18);idx=2;fail('branch');retry()
 assert.equal(idx,2);assert.equal(s,-objects[1].position.z)
 start(12);idx=route.length;fail('bridge');retry()
 assert.equal(idx,route.length);assert.equal(target.position.y,0)
 start(29,2);fail('ledge');retry()
 assert.equal(phase,2);assert.equal(type,'cliff');assert(s< -1.4)
 console.log('PASS: safe checkpoint timing, log, swim, vine, croc, raft, stealth, branch, bridges and finale')

 menu();selectDifficulty('survival')
 bonds.enabled=true;wallet.count=2
 start(28);useHeart()
 assert.equal(helper(),undefined);assert(!magic);assert($('heart').hidden);assert(pace()>1)
 start(26);assert(!cache)
 pause();choose(/^챕터 처음부터/)
 assert.equal(current,25);assert.equal(L,25)
 start(26);fail('chapter');retry()
 assert.equal(current,25);assert.equal(L,25);assert.equal(wallet.count,2)
 for(let n=0;n<5;n++){start(n);win()}
 assert(bonds.gold&1);assert(journal(localStorage).load().bonds.gold&1)
 start(5);win();menu();selectDifficulty('adventure')
 assert.equal(bonds.next[1],0);assert(bonds.gold&1)
 console.log('PASS: survival, blocked assists, gold badge and streak isolation')

 const saved=JSON.stringify(snapshot())
 for(let i=0;i<6;i++){
   practiceList();$('range'+i).onclick()
   assert.equal(choices.length,5)
   choices.forEach(([name],j)=>assert(name.includes(levels[i*5+j][0])))
 }
 for(let i=0;i<4;i++){
   practiceChoice(29)
   choices[i+1][1]()
   assert.equal(phase,i);assert.equal(clock,0)
   step(.1);pause();choose(/^다시 연습/)
   assert.equal(phase,i);assert.equal(clock,0)
   openCage();step(2.1);assert.equal(mode,'retry')
   choose(/^같은 구간/);assert.equal(phase,i);assert.equal(clock,0)
 }
 startDrill(28,true)
 assert(practice&&drillFull);assert.equal(L,28)
 menu();assert.equal(JSON.stringify(snapshot()),saved)
 console.log('PASS: six training menus, full stage, four finale drills, repeat and profile isolation')
 // A new leg can be rehearsed without the preceding obstacle, including an
 // escort after a cage. The practice wallet is independent of the campaign.
 practiceChoice(4)
 choose(/강변까지 함께/)
 assert(practice&&trek.leg.variant===2&&journey.i===2)
 useHeart();assert(trek.help)
 step(1.5);assert.equal(mode,'retry')
 choose(/^같은 구간/);assert(trek.leg.name==='강변까지 함께')
 menu();assert.equal(JSON.stringify(snapshot()),saved)
 wallet.count=2;wallet.used=0
 launch(1);useHeart();useHeart()
 assert.equal(wallet.count,1);assert(wallet.used&1)
 step(1.5);assert.equal(type,'rope')
 assert(!trek&&journey.i===1)
 assert.equal(journal(localStorage).load().hearts.count,1)
 // Forward without evading cargo. Verify the three retry policies using
 // normal controller input and a real checkpoint reset.
 for(const choice of ['adventure','explore','survival']){
   menu();selectDifficulty(choice);launch(4)
   if(choice==='survival'){useHeart();assert(!trek.help)}
   for(let j=0;j<120*100&&mode==='play';j++){
     keys.add('KeyW');step(1/120)
   }
   assert.equal(mode,'retry')
   choose(/^다시 도전/)
   assert.equal(L,choice==='survival'?0:4)
   assert.equal(mode,'play')
   assert.equal(trek.hearts,choice==='survival'?1:choice==='explore'?5:3)
   assert(!trek.rest)
 }
 console.log('PASS: practice escort, free gem, paid gem, three trail retry policies')
}
