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
