import * as T from '../three.js'
import {waterField,swimPath,mouth,buoy} from '../wild.js'
import assert from 'node:assert/strict'

function pulse(hz){
  const resources=[]
  const water=waterField(T,22.2,resources)
  const {width,height,data}=water.map.image
  assert(Number.isInteger(height)&&data.length===width*height*4)
  assert.deepEqual(Array.from(data.slice(0,4)),[128,128,128,0])
  water.disturb(0,5,-.17,1,4)
  let maxTravel=0
  for(let i=0;i<hz;i++){
    water.advance(1/hz)
    maxTravel=Math.max(maxTravel,Math.abs(water.at(1,5)))
  }
  assert(maxTravel>.001)
  water.upload()
  const frame=data.slice()
  for(let i=0;i<5*hz;i++)water.advance(1/hz)
  water.upload()
  assert(data.every((v,i)=>Math.abs(v-(i%4===3?0:128))<=1))
  assert(resources.includes(water.map))
  resources.forEach(r=>r.dispose())
  return frame
}
const reference=pulse(60)
for(const hz of [30,120])assert.deepEqual(pulse(hz),reference)
console.log('PASS: wave travel, damping, fractional stage lengths, identical 30/60/120 Hz fields')

for(const rate of [.68,.8,.91,.97]){
  const pair=[0,1].map(i=>({i,z:7,rate:1.88,offset:i*1.6,bob:0,speed:0}))
  for(let step=0;step<3200;step++){
    const t=step/(1000*rate)
    assert(pair.some(o=>mouth(o,t,rate)===0))
    for(const o of pair){
      const pose=swimPath(o,t,{})
      assert(Math.abs(pose.x)<2.4&&Math.sign(pose.x)===(o.i?1:-1))
      assert(Math.abs(pose.s-o.z)<.42)
      if(mouth(o,t,rate)===0){
        for(const dt of [.47,.47+.22])assert.notEqual(mouth(o,t+dt,rate),2)
      }
    }
  }
}
for(const hz of [30,60,120]){
  const o={bob:0,speed:-2.04}
  for(let i=0;i<hz;i++)buoy(o,1/hz,true)
  assert(Math.abs(o.bob+.105)<.001)
  for(let i=0;i<hz;i++)buoy(o,1/hz,false)
  assert(Math.abs(o.bob)<.001)
}
console.log('PASS: paired jaw windows, landing time margin, loaded and released buoyancy')
