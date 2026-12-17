import assert from 'node:assert/strict'
import * as T from '../three.js'
import {pursuit} from '../pursuit.js'

// Build the real transforms and camera without a graphics context.
function crossing(variant,difficulty='adventure',seed=1){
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
  const K={T,world,p,variant,difficulty,seed,group,box,oval:box,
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
    const act=edgeOnly&&/E +(?:자물쇠 풀기|그물 내리기)/.test(p.hint)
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

