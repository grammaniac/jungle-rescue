// The waiting limits of the browser checks: one number makes them longer or shorter, no
// number makes one of them endless, and none shortens a pause that lets a page settle.
// Run with node tests/patience.mjs.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {limits} from './support/patience.mjs'

// The limits that the checks ask for, read from the checks themselves.
const asked=new Set([90000]),paused=new Set()
for(const name of fs.readdirSync('tests').filter(name=>name.endsWith('.mjs'))){
  const text=fs.readFileSync('tests/'+name,'utf8')
  for(const [,ms] of text.matchAll(/\ballow\((\d+)\)/g))asked.add(+ms)
  for(const [,ms] of text.matchAll(/\bsettle\((\d+)\)/g))paused.add(+ms)
  // A pause is written as settle(ms). As a limit it would shrink with the number.
  assert(!/waitForTimeout\(allow\(/.test(text),name+' pauses for a limit')
}
assert(asked.size>1&&paused.size,'The checks name no limits or no pauses any more')

for(const none of [undefined,'','1'])assert.deepEqual([limits(none).patience,limits(none).allow(),limits(none).allow(4000),limits(none).settle(500)],[1,90000,4000,500])
assert.deepEqual([limits('3').allow(),limits('3').allow(4000),limits('3').settle(500)],[270000,12000,1500])
assert.deepEqual([limits('0.02').allow(),limits('0.02').allow(4000)],[1800,80])
for(const bad of ['0','-1','61','abc','Infinity','-0.5',' ','1e999'])assert.throws(()=>limits(bad),/JUNGLE_PATIENCE is a number above 0 and up to 60/,bad)
// From the longest to the smallest number that is taken.
const numbers=['60','3','1','0.5','0.02','0.004','0.001','0.0001','0.00001','0.0000055','0.000001','1e-7','1e-300']
for(const number of numbers){
  const {allow,settle,patience}=limits(number)
  for(const ms of asked){
    const limit=allow(ms)
    assert(Number.isInteger(limit)&&limit>=1,'JUNGLE_PATIENCE='+number+' leaves '+ms+' ms without a limit: '+limit)
    assert(patience<1?limit<=ms:limit>=ms,'JUNGLE_PATIENCE='+number+' turns '+ms+' ms into '+limit)
  }
  for(const ms of paused)assert(settle(ms)>=ms,'JUNGLE_PATIENCE='+number+' cuts a pause of '+ms+' ms to '+settle(ms))
}
console.log('PASS: '+asked.size+' waiting limits and '+paused.size+' pauses under '+numbers.length+' numbers from 60 to 1e-300: every limit at least 1 ms, no pause shortened, eight wrong numbers refused')
