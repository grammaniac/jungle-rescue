import assert from 'node:assert/strict'
import * as T from '../three.js'
import {ascent} from '../ascent.js'
import {routes} from '../expedition.js'

// Only renderer-owned meshes are stubbed. Simulate the same input edges
// delivered by the game, including a touch player who taps E twice.
function route(variant,difficulty,seed,hz=120,level=1,calm=false){
  const world=new T.Group(),p={},garbage=[],failures=[],calls=[]
  let wins=0,resume,time=0
  const group=(parent,x=0,y=0,s=0)=>{
    const g=new T.Group()
    assert([x,y,s].every(Number.isFinite))
    g.position.set(x,y,-s)
    parent.add(g)
    return g
  }
  const box=(g,c,...a)=>group(g,...a)
  const noop=()=>{}
  const api=ascent({
    p,T,seed,variant,difficulty,level,calm,world,group,box,garbage,gem:new T.OctahedronGeometry(.5),
    mesh:(g,geometry,...a)=>box(g,...a),stick:box,glimmer:g=>group(g),groundShadow:group,
    beast:g=>Object.assign(group(g),{pose:noop}),callFriend:id=>calls.push(id),
    batch:g=>g.clear(),msg:noop,note:noop,noise:noop,
    done(){wins++},
    hurt(reason,restore){failures.push(reason);resume=restore}
  })
  const advance=(input={})=>{
    time+=1/hz
    api.step(1/hz,input)
    assert([p.x,p.y,p.s,p.yaw,p.progress].every(Number.isFinite))
    assert(p.progress>=0&&p.progress<=1)
  }
  let edge=false
  const steer=()=>{
    const g=api.guide
    const launch=g.mode==='walk'&&g.ready
    const pullUp=g.mode==='hang'&&!g.crossing
    const dx=g.dx
    if(seed%2)advance({dx,jump:launch,hold:true,call:g.call})
    else {
      advance({dx,act:(launch||pullUp)&&!edge,call:g.call})
      edge=pullUp||launch
    }
  }
  const checkFrame=()=>{
    for(const aspect of [390/844,16/9]){
      const camera=new T.PerspectiveCamera(aspect<1?78:55,aspect,.08,115)
      api.view(camera,1)
      camera.updateMatrixWorld(true)
      for(const [x,y] of [[p.x,p.y],[p.x,p.y+2],[api.guide.x,p.y+3.15]]){
        const v=new T.Vector3(x,y,-p.s).project(camera)
        assert(Math.abs(v.x)<1&&Math.abs(v.y)<1,'hero or target off screen')
      }
    }
  }
  function finish(){
    const hitCount=failures.length
    let crossings=0
    while(!wins&&time<90&&hitCount===failures.length){
      if(api.guide.crossing)crossings++
      if(api.guide.mode==='walk'&&Math.round(time*hz)%13===0)checkFrame()
      steer()
    }
    assert.equal(failures.length,hitCount)
    if(variant===1)assert(crossings>0)
    assert.equal(p.progress,1)
    advance({act:true})
    assert.equal(wins,1)
    return time
  }
  function reachFloor(n){
    while(api.guide.floor<n&&time<90&&!resume)steer()
    assert.equal(api.guide.floor,n)
    assert.equal(api.guide.mode,'walk')
  }
  const fail=()=>{
    for(let i=0;i<10*hz&&!resume;i++)advance()
    assert.equal(api.guide.mode,'lost')
    const at=p.y
    steer()
    assert.equal(p.y,at)
    resume()
    resume=null
    assert.equal(api.guide.mode,'walk')
    assert(!p.air)
  }
  return {p,api,advance,steer,finish,fail,failures,calls,reachFloor}
}

for(const mode of ['adventure','explore','survival']){
  for(const variant of [0,1,2,3]){
    for(const [seed,hz] of [[1701,120],[650,30]]){
      const routeTime=route(variant,mode,seed,hz).finish()
      assert(routeTime>=22&&routeTime<60)
      if(hz===120)console.log(mode,variant,routeTime.toFixed(1)+'s')
    }
  }
}

// Test missed jumps and both failure paths after a checkpoint.
for(const variant of [1,3]){
  const {p,api,advance,steer,fail,finish}=route(variant,'adventure',133)
  advance({jump:true})
  assert(p.air&&p.y>0)
  for(let i=0;i<120;i++)advance()
  assert(!p.air&&Math.abs(p.y)<1e-6)
  for(let i=0;i<3600&&api.guide.floor<5;i++)steer()
  assert.equal(api.guide.floor,5)
  if(variant===1){
    for(let i=0;i<480&&api.guide.mode!=='hang';i++)steer()
    assert(api.guide.crossing)
  }
  fail()
  assert.equal(api.guide.floor,4)
  assert.equal(p.progress,4/api.guide.levels)
  finish()
}

const slow=route(3,'explore',177)
for(let i=0;i<120*10&&slow.api.guide.floor===0;i++)slow.steer()
for(let i=0;i<120*15;i++)slow.advance()
assert.equal(slow.api.guide.floor,1)
slow.finish()

// The storm pushes in opposite directions on the two exposed ledges.
// Observe motion with neutral controls and verify a shelter stays still.
{
  const {p,advance,reachFloor}=route(1,'adventure',177,30,24)
  for(const n of [1,3,4]){
    reachFloor(n)
    const x=p.x
    for(let i=0;i<42;i++)advance()
    if(n===4)assert.equal(p.x,x)
    else assert((p.x-x)*(n===1?1:-1)>.1)
  }
}

// The second rock sends Tom back to the last shelter. The same impact
// in explore is harmless.
for(const difficulty of ['adventure','explore']){
  const game=route(2,difficulty,650,30,12,true)
  game.reachFloor(6)
  assert.match(game.p.status,/낙석/)
  for(let i=0;i<24;i++)game.advance({jump:true,act:true})
  assert.equal(game.api.guide.ready,false)
  assert.match(game.p.hint,/붉은 원/)
  if(difficulty==='adventure'){
    game.fail()
    assert.match(game.failures[0],/낙석/)
    assert.equal(game.api.guide.floor,4)
  }else{
    for(let i=0;i<90;i++)game.advance()
    assert.equal(game.api.guide.mode,'walk')
    assert.equal(game.failures.length,0)
  }
  game.finish()
}

// Wait at the relay, call once and move *away* from the lower pedal.
// Only the animal brake is down. Neither E nor repeated J can skip it.
{
  const game=route(3,'adventure',1701,30,29)
  game.reachFloor(4)
  const {api,advance,calls,p}=game
  for(let i=0;i<150;i++)advance({jump:true,hold:true})
  assert(api.guide.call)
  assert.match(p.hint,/다래/)
  for(let i=0;i<75;i++)advance({call:true,act:true,dx:-Math.sign(api.guide.x)})
  assert.deepEqual(calls,[19])
  assert.match(p.hint,/함께 밟기/)
  assert.equal(api.guide.mode,'walk')
  assert(!api.guide.ready&&!api.guide.call)
  game.reachFloor(5)
  game.fail()
  assert.equal(api.guide.floor,4)
  assert(!api.guide.call,'winch stays latched on retry')
  game.finish()
  assert.deepEqual(calls,[19,19])
}

for(const [n,legs] of routes.entries()){
  for(const [i,leg] of legs.entries())if(leg.kind==='ascent'){
    const chapter=Math.floor(n/5)+1
    for(const mode of ['adventure','explore','survival']){
      const hz=mode==='adventure'?120:30
      const game=route(leg.variant,mode,73+n*113+i*17,hz,n+1,hz===30)
      game.finish()
      const expected=chapter===4?[0,0]:chapter===6?[19,19]:[]
      assert.deepEqual(game.calls,mode==='explore'?[]:expected)
    }
  }
}

// Validate the production rig, hand contacts and final materials in the
// actual scene. Renderless tests only, the camera is a Three perspective.
import {runGame} from './support/game-vm.mjs'
const noop=()=>{},nodes={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{toggle:noop,remove:noop,add:noop},setAttribute:noop})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,addEventListener:noop,querySelectorAll:()=>[]}
runGame({assert,ascent,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:noop},function verify(){
  for(const [variant,level] of [19,28,12,30].entries()){
    cam=new T.PerspectiveCamera(55,16/9,.08,115)
    L=level-1;phase=0;type='trek';end=46;mode='play';state='walk';t=anim=travel=vy=guard=0
    disposeScene();landscape();hero=explorer()
    const p={}
    const scene=ascent({T,p,world,hero,group,mesh,box,oval,stick,batch,groundShadow,garbage,glimmer,gem,cone,tube,noise,msg,note,beast,
      difficulty:'adventure',seed:19,level,variant,calm:false,done:()=>{},hurt:assert.fail})
    let contacts=0
    for(let i=0;i<900&&scene.guide.floor<2;i++){
      const dt=1/120
      t+=dt
      const g=scene.guide
      scene.step(dt,{dx:g.dx,jump:g.mode==='walk'&&g.ready,hold:true})
      x=p.x;s=p.s;y=p.y;travel=p.air?.4:0;hero.moving=p.moving;anim+=.08
      pos(hero,x,y,s);animateExplorer(dt,t);hero.rotation.y=p.yaw;scene.pose(hero);hero.finish(t,.7,.05)
      scene.view(cam,dt)
      if(scene.guide.mode==='hang'&&!scene.guide.crossing){
        const hand=i=>hero.bends[i].localToWorld(new T.Vector3(0,-.376,0))
        const mid=hand(0).lerp(hand(2),.5)
        assert(Math.abs(mid.y-(g.floor+1)*3.15+.215)<.02,'hands reach rail')
        assert(Math.abs(mid.z+12+(g.floor+1)*1.87-1.973)<.02,'hands line up in depth')
        contacts++
      }
    }
    assert(contacts>0)
    assert.equal(scene.guide.floor,2)
    world.updateMatrixWorld()
    world.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
  }
})
