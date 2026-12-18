import assert from 'node:assert/strict'
import {fieldJournal} from '../journal.js'

function tester(store={},document){
 let screen
 const modal=(label,title,body,actions,back)=>{screen={label,title,body,actions,back}}
 const journal=fieldJournal({document,store,modal,dismiss(){}})
 const click=label=>{
   const item=screen.actions.find(([text])=>text===label)
   assert.ok(item?.[1],label)
   item[1]()
 }
 journal.open()
 return {...journal,click,screen:()=>screen}
}
const store={jungleV7:'save',junglePrevious:'backup'}
const j=tester(store)
const stage={stage:2,area:'늪지대',difficulty:'explore',device:'touch'}
j.log('start',stage)
assert.equal(j.report().attempts.length,0)
assert.deepEqual(store,{jungleV7:'save',junglePrevious:'backup'})
j.click('동의하고 기록 시작')
for(const s of [{stage:0},{stage:31},{stage:1.5},{stage:'1'},{...stage,practice:true},null])j.log('start',s)
j.log('fail',stage)
assert.equal(j.report().attempts.length,0)

j.log('start',{...stage,userId:'private',agent:'private'})
j.log('pause',{...stage,seconds:2.01})
j.log('resume',{...stage,seconds:2.1})
j.log('enter',{...stage,area:'두 번째 덩굴',seconds:5})
j.log('friend',{stage:2,seconds:6})
j.log('gem',{stage:2,seconds:7})
j.log('exit',{stage:3})
assert.equal(j.report().attempts[0].result,'playing')
assert.equal(j.report().lastIncomplete,null)
const reason='<img src=x onerror="oops()">'
j.log('fail',{stage:2,reason,seconds:9.07})
j.log('fail',{stage:2,reason})
j.log('exit',stage)
j.log('start',stage)
j.log('fail',{...stage,area:'두 번째 덩굴',seconds:1,reason})
const row=j.report().stages[0]
assert.deepEqual(row.reasons,[{area:'두 번째 덩굴',reason,count:2}])
assert.equal(row.retries,1)
assert.equal(row.seconds,10.1)
assert.equal(row.gems,1)
assert.equal(row.friends,1)
assert.equal(j.report().attempts[0].pauses,1)
assert.ok(!JSON.stringify(store).includes('private'))
j.open()
j.click('단계별 기록 보기')
assert.ok(!j.screen().body.includes('<img'))
assert.ok(j.screen().body.includes('&lt;img'))
j.click('돌아가기')

j.log('start',stage)
j.log('exit',{stage:2,seconds:8})
assert.equal(j.report().lastIncomplete.result,'exit')
j.log('start',{stage:5})
j.log('pause',{stage:5,seconds:3})
const reloaded=tester(store)
assert.deepEqual(reloaded.report().lastIncomplete,{stage:5,area:'',result:'interrupted',seconds:3})
assert.equal(reloaded.report().summary.interruptions,1)
assert.equal(reloaded.report().summary.exits,1)
for(const stage of [5,1,2,3,3]){
 reloaded.log('start',{stage})
 reloaded.log('clear',{stage,seconds:5.5})
}
assert.equal(reloaded.report().summary.chapterOneComplete,false)
assert.equal(reloaded.report().summary.chapterOneStages,4)
assert.equal(reloaded.report().summary.retries,4)
reloaded.log('start',{stage:4})
reloaded.log('clear',{stage:4})
assert.equal(reloaded.report().summary.chapterOneComplete,true)
reloaded.click('기록 끄기')
const snapshot=JSON.stringify(store)
reloaded.log('start',stage)
tester(store).log('start',stage)
assert.equal(JSON.stringify(store),snapshot)

let download
const document={createElement(tag){
 assert.equal(tag,'a')
 return {click(){download=this}}
}}
const saved=tester(store,document)
const originalTimeout=globalThis.setTimeout
try{
 globalThis.setTimeout=(fn,delay)=>originalTimeout(fn,delay).unref()
 saved.click('JSON 파일 저장')
}finally{globalThis.setTimeout=originalTimeout}
assert.match(download.download,/\.json$/)
const {resolveObjectURL}=await import('node:buffer')
assert.deepEqual(JSON.parse(await resolveObjectURL(download.href).text()),saved.report())
saved.click('테스트 기록 삭제')
saved.click('취소')
assert.equal(JSON.stringify(store),snapshot)
saved.click('테스트 기록 삭제')
saved.click('테스트 기록 삭제')
assert.deepEqual(store,{jungleV7:'save',junglePrevious:'backup'})
assert.equal(saved.report().attempts.length,0)

const other=tester({junglePlaytestV1:'{'})
other.click('동의하고 기록 시작')
for(let i=0;i<301;i++){
 other.log('start',stage)
 other.log('clear',{...stage,seconds:i})
}
assert.equal(other.report().attempts.length,300)
assert.equal(other.report().attempts[0].seconds,1)
const temp=tester(Object.freeze({}))
temp.click('동의하고 기록 시작')
temp.log('start',stage)
temp.log('clear',stage)
assert.equal(temp.report().summary.clears,1)
assert.match(temp.screen().body,/저장소/)
console.log('PASS: optional local playtests, retries and chapter completion, interruptions, JSON export, deletion, cap, blocked storage')

// V16 records duration and recovery for each visited leg of a production run.
// The clock is cumulative across legs. Paused or repeated timestamps should
// never consume elapsed time twice. Practice never alters the current attempt.
const field={junglePlaytestEnabled:'yes'}
const run=tester(field,document)
const start={stage:8,area:'물밑의 표식',device:'touch',leg:1,difficulty:'adventure'}
const second={...start,area:'이빨 사이로',leg:2}
run.log('start',start)
run.log('enter',start)
run.log('call',{...start,animal:0,seconds:1.24})
run.log('tick',{...start,seconds:5.04})
run.log('call',{...start,animal:6,seconds:5.78})
run.log('call',{...start,animal:6,seconds:5.78,practice:true})
run.log('hit',{...start,seconds:7.3,reason:'물에 빠졌습니다'})
run.log('pause',{...start,seconds:9.4})
run.log('pause',{...start,seconds:9.4})
run.log('tick',{...start,seconds:65})
assert.equal(run.report().attempts[0].seconds,9.4)
run.log('resume',{...start,seconds:9.4})
run.log('tick',{...start,seconds:8})
run.log('enter',{...second,seconds:12.46})
run.log('enter',{...second,seconds:12.46})
run.log('friend',{...second,animal:4,seconds:14})
run.log('hit',{...second,reason,seconds:15.5})
run.log('tick',{...second,seconds:20})
const during=run.report()
assert.deepEqual(during.attempts[0].legs.map(l=>[l.leg,l.area,l.result,l.seconds]),
 [[1,start.area,'clear',12.5],[2,second.area,'playing',7.5]])
assert.equal(during.attempts[0].pauses,1)
const interrupted=tester(field).report()
assert.equal(interrupted.lastIncomplete.area,second.area)
assert.equal(interrupted.lastIncomplete.seconds,20)
assert.equal(interrupted.stages[0].legs[0].clears,1)
assert.equal(interrupted.stages[0].legs[1].interruptions,1)
run.log('fail',{...second,seconds:20.1,reason})
run.log('fail',{...second,seconds:20.1,reason})
run.log('hit',{...second,seconds:20.1,reason})
run.log('start',second) // A checkpoint retry may start after leg one.
run.log('friend',{...second,animal:4,seconds:2.8})
run.log('gem',{...second,seconds:4})
run.log('clear',{...second,seconds:6.1})
const after=run.report()
assert.deepEqual(tester(field).report(),after)
assert.equal(after.attempts.length,2)
assert.deepEqual(after.attempts[0].legs[1].hazards,[{reason,seconds:3}])
assert.equal(after.attempts[1].legs[0].leg,2)
assert.equal(after.summary.seconds,26.2)
assert.equal(after.summary.retries,1)
assert.equal(after.summary.calls,2)
assert.deepEqual(after.summary.callsByAnimal,{0:1,6:1})
assert.equal(after.stages[0].friends,2)
assert.deepEqual(after.stages[0].rescuesByAnimal,{4:2})
assert.equal(after.summary.gems,1)
assert.equal(after.summary.hits,2)
assert.equal(after.summary.failures,1)
assert.equal(after.stages[0].legs[0].attempts,1)
assert.equal(after.stages[0].legs[1].attempts,2)
assert.equal(after.stages[0].legs[1].seconds,13.7)
assert.deepEqual(after.stages[0].legs[1].hazards,[{reason,count:1}])
assert.deepEqual(after.stages[0].legs[1].rescuesByAnimal,{4:2})
assert.equal(after.stages[0].legs[1].retries,1)
assert.equal(after.stages[0].legs[1].clears,1)
run.open()
assert.match(run.screen().body,/직접 호출 2회.*두리 1.*보글 1.*자동 구조 2회.*콩이 2/)
run.click('단계별 기록 보기')
assert.match(run.screen().body,/구간별 시간.*물밑의 표식.*12.5초.*이빨 사이로.*13.7초/)
assert.ok(!run.screen().body.includes('<img'))
assert.ok(run.screen().body.includes('&lt;img'))
run.click('돌아가기')
try{
 globalThis.setTimeout=(fn,delay)=>originalTimeout(fn,delay).unref()
 run.click('JSON 파일 저장')
}finally{globalThis.setTimeout=originalTimeout}
assert.equal(download.download,'Jungle-V16-Playtest.json')
assert.deepEqual(JSON.parse(await resolveObjectURL(download.href).text()),after)
console.log('PASS: per-leg time, pause, hazard counts, manual calls, automatic rescues, checkpoint retries and JSON')

const legacy={...stage,result:'clear',friends:1,gems:0,seconds:54}
const migrated=tester({junglePlaytestV1:JSON.stringify([legacy]),junglePlaytestEnabled:'yes'})
assert.equal(migrated.report().summary.friends,1)
assert.equal(migrated.report().summary.calls,0)
assert.deepEqual(migrated.report().stages[0].legs,[])
migrated.log('start',{...stage,leg:1})
migrated.log('clear',{...stage,leg:1,seconds:9.6})
assert.equal(migrated.report().summary.seconds,63.6)
assert.equal(migrated.report().stages[0].legs[0].seconds,9.6)
const quota={
 getItem(k){return this[k]},
 setItem(k,v){
   if(k==='junglePlaytestV1')throw Error('quota')
   this[k]=v
 }
}
const local=tester(quota)
local.click('동의하고 기록 시작')
local.log('start',start)
local.log('tick',{...start,seconds:5})
local.open()
assert.match(local.screen().body,/먼저 JSON/)
assert.equal(local.report().summary.seconds,5)
// A full disk must not prevent a tester turning off consent in another tab.
delete quota.junglePlaytestEnabled
local.log('tick',{...start,seconds:10})
assert.equal(local.report().attempts.length,0)
console.log('PASS: V15 log compatibility, full storage and consent revocation')
