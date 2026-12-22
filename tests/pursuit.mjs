import assert from 'node:assert/strict'
import * as T from '../three.js'
import {pursuitInput} from './support/pursuits.mjs'
import {routes} from '../expedition.js'
import {pursuit} from '../pursuit.js'

// Build the real transforms and camera without a graphics context.
function crossing(variant,difficulty='adventure',seed=1,options={}){
  const p={x:0,y:0,s:1,yaw:0,air:false,moving:false,progress:0}
  const log={hits:[],done:0}
  const world=new T.Group(),cam=new T.PerspectiveCamera(55,1.78,.1,120)
  const group=(parent,x=0,y=0,s=0)=>{
    const g=new T.Group()
    g.position.set(x,y,-s)
    parent.add(g)
    return g
  }
  const box=(parent,c,x,y,s,w=1,h=1,l=1)=>{
    const g=group(parent,x,y,s)
    assert.notEqual(c,undefined)
    assert.ok([x,y,s,w,h,l].every(Number.isFinite))
    g.scale.set(w,h,l)
    return g
  }
  const noop=()=>{}
  const K={...options,T,world,p,variant,difficulty,seed,group,box,oval:box,
    length:variant===2?80:112,
    mesh:(parent,g,...parts)=>box(parent,...parts),stick:box,batch:noop,
    glimmer:noop,note:noop,noise:noop,msg:noop,groundShadow:noop,
    beast:(parent,x,s)=>Object.assign(group(parent,x,0,s),{pose:noop}),
    done(){log.done++},
    hurt(reason,restore){log.hits.push({s:p.s,reason});restore()}
  }
  const {step,view,state}=pursuit(K)
  const advance=(input={},dt=1/120)=>step(dt,{dx:0,dz:1,sprint:true,hold:true,act:false,jump:false,...input})
  const paint=()=>{
    view(cam,1/60)
    world.updateMatrixWorld(true)
    world.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
    assert.ok(cam.position.toArray().every(Number.isFinite))
  }
  const steer=(normalized=false,edgeOnly=false)=>{
    const h=variant===2?state.hazards[state.done]:state.hazards.find(h=>h.s>p.s-1.5&&h.s<p.s+8)
    const target=h?(variant===2?h.switchX:-h.side*2.14):0
    const dx=Math.abs(p.x-target)>.128?Math.sign(target-p.x):0
    const jump=state.holes.some(([start])=>start>p.s&&start-p.s<1.49)&&!p.air
    const step=normalized&&dx?Math.SQRT1_2:1
    const act=edgeOnly&&/E +(?:자물쇠 풀기|그물 내리기|잎으로 아기 지키기)/.test(p.hint)
    advance({dx:dx*step,dz:step,jump,act,hold:!edgeOnly})
  }
  return {p,log,state,advance,paint,steer}
}

for(const mode of ['explore','adventure','survival']){
  for(const seed of [1,2]){
    for(const variant of [0,1,2]){
      const {p,log,state,steer,advance,paint}=crossing(variant,mode,seed)
      for(let i=0;i<120*12;i++)advance({dz:0})
      assert.equal(p.s,1)
      let i=0
      for(;i<120*58&&!log.done&&!log.hits.length;i++){
        steer()
        assert.ok(p.progress>=0&&p.progress<=1)
        if(i%333===0)paint()
      }
      assert.deepEqual(log.hits,[],JSON.stringify({mode,variant,seed,p,hit:log.hits[0]}))
      assert.equal(log.done,1)
      assert.equal(state.done,[3,0,4][variant])
      assert.equal(p.progress,1)
      advance()
      assert.equal(log.done,1)
      if(seed===1)console.log(mode,variant,(i/120).toFixed(2)+'s')
    }
  }
}

// Diagonal touch movement slows forward travel. A tap only when prompted
// must suffice on every device, even if E is never held.
for(const variant of [0,1,2]){
  const {log,steer}=crossing(variant,'survival',27)
  for(let i=0;i<120*55&&!log.done&&!log.hits.length;i++)steer(true,true)
  assert.deepEqual(log.hits,[])
  assert.equal(log.done,1)
}

// Forward-only cannot rush through any course.
for(const variant of [0,1,2]){
  const {p,log,state,advance,steer,paint}=crossing(variant)
  for(let i=0;i<120*15&&!log.hits.length;i++)advance({hold:false})
  assert.equal(log.hits.length,1)
  assert.equal(log.done,0)
  assert.equal(p.s,1)
  // After a successful obstacle, fail on purpose and verify recovery.
  for(let i=0;i<120*22&&state.checkpoint===1;i++)steer()
  assert.ok(state.checkpoint>1)
  for(let i=0;i<120*20&&log.hits.length===1;i++)advance({hold:false,dz:variant===2?1:0})
  assert.equal(log.hits.length,2)
  assert.equal(p.s,state.checkpoint)
  paint()
  for(let i=0;i<120*55&&!log.done;i++)steer()
  assert.equal(log.done,1)
  assert.equal(log.hits.length,2)
}


// Each actual journey seed and all difficulty settings, with held inputs
// and with one tap on the action prompt plus normalized touch diagonals.
for(const [i,legs] of routes.entries())for(const [part,leg] of legs.entries()){
  if(leg.kind!=='pursuit')continue
  for(const mode of ['explore','adventure','survival'])for(const tap of [false,true]){
    const level=i+1
    const {p,log,state,advance,paint}=crossing(leg.variant,mode,73+i*113+part*17,{level,calm:tap,lightning:!tap})
    let shielded=false,actions=0
    for(let frame=0;frame<60*60&&!log.done&&!log.hits.length;frame++){
      const input=pursuitInput(state,p,leg)
      if(tap){
        if(input.act)actions++
        input.hold=false
        if(input.dx){
          input.dx*=Math.SQRT1_2
          input.dz*=Math.SQRT1_2
        }
      }
      advance(input,1/60)
      if(leg.variant===2){
        if(level===17){
          assert.doesNotMatch(p.hint,/그물/)
          assert.equal(p.status,'아기 보호  '+state.done+' / 4')
          shielded||=p.hint.includes('아기가 잎 아래')
        }else assert.ok(p.status.startsWith('그물  '+state.done+' / 4'))
      }
      if(frame%317===0)paint()
    }
    const diagnostic=JSON.stringify({level,leg,mode,tap,p,hits:log.hits})
    assert.deepEqual(log.hits,[],diagnostic)
    assert.equal(log.done,1,diagnostic)
    if(level===17)assert.ok(shielded,diagnostic)
    if(level===17&&tap)assert.equal(actions,4,diagnostic)
  }
}

// Missing the first lever should teach the same action that the HUD requested.
for(const level of [17,7]){
  const {advance,log,p}=crossing(2,'adventure',1,{level})
  advance({dz:0,hold:false})
  if(level===17)assert.match(p.hint,/잎으로 아기 보호/)
  for(let i=0;i<120*10&&!log.hits.length;i++)advance({hold:false})
  assert.equal(log.hits.length,1)
  if(level===17){
    assert.match(log.hits[0].reason,/잎.*아기/)
    assert.doesNotMatch(log.hits[0].reason,/그물/)
  }else assert.match(log.hits[0].reason,/그물/)
}

// Missing a turnout and touching fire have distinct feedback. Recovery
// must remain possible without skipping any required lock.
for(const [level,variant] of [[13,0],[27,0],[27,1]]){
  const {p,state,log,advance}=crossing(variant,'adventure',1,{level})
  for(let frame=0;frame<120*25&&!log.hits.length;frame++){
    const input=pursuitInput(state,p,{variant})
    if(level===13&&p.s>12)input.dx=Math.abs(p.x)>.11?-Math.sign(p.x):0
    if(level===27&&p.s>21)input.jump=false
    advance(input)
  }
  assert.equal(log.hits.length,1)
  assert.match(log.hits[0].reason,level===13?/갈림길/:/불길/)
  assert.equal(p.s,state.checkpoint)
  for(let frame=0;frame<120*55&&!log.done;frame++)advance(pursuitInput(state,p,{variant}))
  assert.equal(log.hits.length,1)
  assert.equal(log.done,1)
}

// A storm gate must actually wait with flashing disabled. A tap when
// prompted after the discharge is enough.
{
  const {p,state,log,advance}=crossing(2,'adventure',1,{level:22,calm:true,lightning:false})
  let waited=false
  for(let frame=0;frame<120*60&&!log.done;frame++){
    const input=pursuitInput(state,p,{variant:2})
    input.hold=false
    if(p.hint?.includes('번개')){
      waited=true
      const count=state.done
      advance({...input,act:true})
      if(p.hint.includes('번개'))assert.equal(state.done,count)
    }else advance(input)
  }
  assert.ok(waited)
  assert.equal(log.hits.length,0)
  assert.equal(log.done,1)
}

// Drive the jump key only from displayed prompts. Movement still has to
// steer past every pillar. Simulate 120Hz physics and 30/60Hz screen updates.
function bySignal(level,hz,lag,variant=1,difficulty='adventure'){
 const index=routes[level-1].findIndex(leg=>leg.variant===variant&&leg.kind==='pursuit')
 const {p,log,state,advance}=crossing(variant,difficulty,73+(level-1)*113+index*17,{level})
 let waiting=-1,pressed=0,preparations=0,prior=''
 for(let n=0;n<120*55&&!log.done&&!log.hits.length;n++){
   if(!(n%(120/hz))){
     const cue=p.hint||''
     if(cue.includes('준비')&&!prior.includes('준비'))preparations++
     if(cue.includes('지금')&&waiting===-1)waiting=n+Math.round(lag*120/1000)
     prior=cue
   }
   const input=pursuitInput(state,p,{variant})
   if(input.dx){input.dx*=Math.SQRT1_2;input.dz*=Math.SQRT1_2}
   input.jump=waiting===n
   if(input.jump){pressed++;waiting=-1}
   advance(input)
 }
 return {done:log.done,hits:log.hits,pressed,preparations}
}

for(const hz of [30,60])for(const lag of [0,300,400]){
  const result=bySignal(14,hz,lag)
  assert.equal(result.done,1,JSON.stringify({hz,lag,result}))
  assert.equal(result.pressed,6)
  assert.equal(result.preparations,6)
}

// On a diagonal, jumping immediately on the first gold signal must
// carry the player across the gap even though forward speed is lower.
for(const sprint of [true,false]){
  const {advance,p,log}=crossing(1,'adventure',1,{level:14})
  let issued=false
  for(let i=0;i<120*15&&p.s<15.7&&!log.hits.length;i++){
    const jump=!issued&&p.jumpCue==='now'
    issued||=jump
    advance({dz:Math.SQRT1_2,dx:Math.SQRT1_2,sprint,jump})
  }
  assert.deepEqual(log.hits,[])
  assert.ok(issued&&p.s>=15.7)
}

// Clear the first rock, then miss the next gap without pressing jump.
{
  const {p,state,advance,log}=crossing(1,'adventure',1,{level:14})
  for(let i=0;i<120*20&&!log.hits.length;i++){
    const u=pursuitInput(state,p,{variant:1})
    if(p.s>35)u.jump=false
    advance(u)
  }
  assert.match(log.hits[0]?.reason,/틈/)
  assert.ok(Math.abs(state.checkpoint-33.31)<1e-6)
  assert.equal(p.s,state.checkpoint)
}

// Sprinting close to the cart limits forward travel over the flames.
for(const hz of [30,60])for(const lag of [0,300]){
  const result=bySignal(27,hz,lag,0)
  assert.equal(result.done,1,JSON.stringify({hz,lag,result}))
  assert.equal(result.pressed,3)
}
