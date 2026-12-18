// Boundary cases for the runtime rules, without a DOM, audio context or GPU.
import assert from 'node:assert/strict'
import {analogStick,walkStep,hopPosition,cliffLaunch} from '../movement.js'
import {carePose,encounterStep} from '../encounter.js'
import {retryPlan,stageRewards} from '../progress.js'
import {viewportFov,obstacleView} from '../camera.js'
import {playPulse,animalCall,impactSound} from '../sound.js'

const ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
const near=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' vs '+b)

// Preserve radial sensitivity, cardinal snap and diagonal normalization.
assert.deepEqual(analogStick(14,0,100),{x:0,z:0})
near(analogStick(0,57,100).z,.5)
assert.deepEqual(analogStick(12,100,100),{x:0,z:1})
const diagonal=analogStick(100,100,100)
near(diagonal.x,Math.SQRT1_2)
near(diagonal.z,Math.SQRT1_2)

const approach={type:'cliff',x:0,s:4.1,dx:0,dz:1,dt:.05,speed:7.4,end:13,
 run:4,ledgeTime:0,touchRun:true,analog:true,sprint:true,launch:false}
const last=walkStep(approach)
near(last.s,4.16)
near(last.run,4.06)
assert(walkStep({...approach,ledgeTime:.2}).s>4.16)
assert(walkStep({...approach,run:3.9}).s>4.16)
const launch={...approach,t:0,danger:false}
const grip=cliffLaunch(launch)
assert(grip.good)
near(grip.height,19.6*grip.duration**2/8)
const moving={...launch,danger:true,t:Math.PI/1.8-(7-launch.s)/8.23}
assert(cliffLaunch(moving).collision)
assert(!cliffLaunch({...moving,run:3.9}).collision)
assert(!cliffLaunch({...launch,x:1.72}).good)
const hop={x:0,X:2,s:1,Z:5,y:0,Y:0,height:2,duration:1}
assert.deepEqual(hopPosition(hop,.5,ease),{x:1,s:3,y:2,landed:false})
assert.deepEqual(hopPosition(hop,1.5,ease),{x:2,s:5,y:0,landed:true})
assert.equal(hopPosition({...hop,mantle:true,y:-2},.4,ease).s,1)

// A jump on the impact frame can still dodge. A queued response survives the hit.
const q={dodged:false,buffer:0}
const inputs={before:1.77,dt:.02,rate:1.12,jump:true,action:true}
const beat=encounterStep(q,inputs)
assert(beat.dodge&&beat.perfect&&beat.strike&&beat.respond)
const late=encounterStep(q,{...inputs,before:1.78})
assert(!late.dodge&&!late.respond&&!late.strike)
const queued=encounterStep(q,{...inputs,before:1.65})
assert(queued.dodge&&!queued.respond)
assert(encounterStep({dodged:true,buffer:queued.buffer},
 {...inputs,dt:.12,before:queued.timer,jump:false,action:false}).respond)
assert.equal(carePose(.91,.05,0,ease).contact,0)
assert.equal(carePose(1.52,.4,1,ease).contact,1)
assert.equal(carePose(1.52,0,1,ease).contact,0)

// A clean survival clear awards the chapter. Automatic assistance prevents
// only the bond badge, while a spent gem disqualifies the full clean clear.
const bonds=Object.freeze({next:Object.freeze([0,4]),badges:0,spent:0})
const wallet=Object.freeze({used:0,medals:0})
const rewards=(b={},w={})=>stageRewards(9,{...bonds,...b},{...wallet,...w},'survival')
assert.deepEqual(rewards(),{complete:true,next:5,medal:true,earned:true,gold:true})
assert.deepEqual(rewards({spent:2}),{complete:true,next:5,medal:true,earned:false,gold:true})
assert.deepEqual(rewards({},{used:2}),{complete:true,next:5,medal:false,earned:false,gold:false})
assert(!rewards({next:[0,2]}).gold)
assert.deepEqual(retryPlan(8,12,'survival'),{survival:true,retry:5,resume:12})
assert.equal(retryPlan(8,9,'survival').resume,5)
assert.equal(retryPlan(8,9,'adventure').resume,8)

// The portrait view pulls up and back while keeping the same focal point.
const scene={type:'croc',mode:'play',level:4,state:'walk',x:0,y:0,s:3,end:12}
const wide=obstacleView({...scene,aspect:1.5},ease)
const narrow=obstacleView({...scene,aspect:.5},ease)
assert(narrow.eyeZ>wide.eyeZ&&narrow.eyeY>wide.eyeY)
assert.equal(narrow.aimZ,wide.aimZ)
assert.equal(viewportFov(1.5,ease),55)
assert.equal(viewportFov(.4,ease),78)

// Listening puzzles leave room for the cue. Danger adds a percussion accent.
const notes=[],noises=[]
const note=(...args)=>notes.push(args),noise=(...args)=>noises.push(args)
playPulse(3,.07,110,'echo',false,note,noise)
assert.equal(notes.length+noises.length,0)
playPulse(3,.07,110,'fight',true,note,noise)
assert.equal(notes.length,2)
assert.equal(noises.length,1)
assert([...notes,...noises].every(event=>event.at(-1)==='music'))
animalCall(2,note,noise)
assert.equal(notes.length,6)
impactSound(1,false,-1,note,noise)
assert.equal(notes.at(-1).at(-1),-.23)
console.log('PASS: movement, encounter timing, progress, camera and sound rules')
