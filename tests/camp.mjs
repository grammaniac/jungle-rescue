import assert from 'node:assert/strict'
import {readProfile,journal,actions,controllerState} from '../camp.js'
const base={format:'jungle-7',current:12,unlocked:2,complete:false,s:Array(30).fill(0),t:Array(30).fill(0),f:Array(30).fill(0),opts:{bindings:actions,volume:.7,quality:'high'}}
for(const invalid of [{s:[]},{t:[null]},{unlocked:0},{current:30},{current:3.1},{complete:1},{f:Array(30).fill(-1)},{format:'unknown'}]){
 assert.throws(()=>readProfile({...base,...invalid}))
}
assert.deepEqual(readProfile({...base,opts:{bindings:actions.map(()=>'Space'),music:9,quality:[]}}).opts,{})
const store={},log=[]
const j=journal(store,{save:async data=>log.push(data)})
j.write(base,assert.fail);j.write({...base,current:13},assert.fail)
j.write({...base,current:13},assert.fail)
await new Promise(resolve=>setTimeout(resolve,10))
assert.equal(log.length,2)
assert.equal(journal(store).load().current,13)
assert.equal(journal(store).previous().current,12)
store.jungleV7='{'
const recovery=journal(store)
assert(recovery.recovered);assert.deepEqual(recovery.load(),base)
const p={buttons:Array.from({length:16},(_,i)=>({pressed:[0,2,7].includes(i)})),axes:[-.55,-.7]}
assert.deepEqual([...controllerState(p)],['KeyA','KeyW','ShiftLeft','Space','KeyE'])
console.log('PASS: portable profiles, invalid input, rollback, queued PC writes, standard gamepad mapping')
