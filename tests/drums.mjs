// Stage 17-2 in the actual trek, with the real rig, silent renderer and HUD.
import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'
const noop=()=>{},nodes={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:noop,querySelectorAll:()=>[]}
runGame({assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:noop},function verify(){
  renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
  cam=new T.PerspectiveCamera(55,16/9,.08,115)
  quality='low';cinema=false;lightning=false;difficulty='survival'
  launch(16,1)
  const dt=1/120,{action,p,leg}=trek
  assert.equal(leg.kind,'drums')
  const idle={dx:0,dz:0}
  const wait=(until,move=()=>idle)=>{
    for(let n=0;n<120*24;n++){
      if(until(action.guide))return
      action.step(dt,move(action.guide))
    }
    assert.fail(JSON.stringify(action.guide))
  }
  for(const aspect of [16/9,1,390/844]){
    const camera=new T.PerspectiveCamera(viewportFov(aspect,ease),aspect,.08,115)
    action.view(camera);camera.updateMatrixWorld()
    for(const x of [-2.55,2.55])for(const y of [.34,4.1]){
      const v=new T.Vector3(x,y,-p.s).project(camera)
      assert(Math.abs(v.x)<1&&Math.abs(v.y)<1&&Math.abs(v.z)<1,'Camera clipped a cue or actor')
    }
  }

  const playing=g=>g.phase==='play'
  wait(playing)
  const first=action.guide.dir
  assert(!action.guide.hit)
  action.step(dt,{tap:(first+1)%4})
  assert(!action.guide.hit)
  // A correction in the same beat counts. A released key still gets its tap.
  const k=['KeyA','KeyW','KeyD','KeyS'][first]
  down(k);keys.delete(k);stepTrek(dt);edge.clear()
  assert(action.guide.hit)
  wait(g=>g.elapsed>.62)
  action.step(dt,{tap:3})
  wait(g=>g.index===1)
  assert(action.guide.hit,'Slightly early tap should carry through the downbeat')
  wait(g=>g.phrase===1,g=>g)
  assert.equal(p.progress,.5)
  assert.equal(action.guide.phase,'show')
  wait(playing)

  // Even survival keeps the first phrase. Holding right cannot win the round.
  const right=()=>({dx:1,dz:0})
  wait(g=>playing(g)&&g.retries===2,right)
  for(let i=0;i<600;i++)action.step(dt,right())
  assert.equal(action.guide.phrase,1)
  assert.equal(action.guide.index,0)
  assert(!action.guide.hit&&!trek.ready)
  assert.equal(trek.hearts,1)
  action.step(dt,idle)
  for(let beat=0;beat<4;beat++){
    wait(g=>g.index===beat)
    action.step(dt,action.guide)
    assert(action.guide.hit)
    for(let i=0;i<19;i++)action.step(dt,idle)
    renderTrek(dt)
    world.updateMatrixWorld()
    hero.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
  }
  wait(g=>g.finished)
  assert(trek.ready)
  assert.equal(p.progress,1)
  stepTrek(dt)
  assert.equal(journey.i,2)
  assert.equal(type,'echo')

  // A fresh visit in drill mode should finish with no campaign transition.
  difficulty='explore'
  startDrill(16,false,-1,1)
  const start=trek
  thumbStick.pointer=1
  for(let i=0;i<25*120&&mode==='play';i++){
    const {dx,dz,elapsed}=start.action.guide
    thumbStick.x=elapsed>.22?dx:0
    thumbStick.z=elapsed>.22?dz:0
    stepTrek(dt)
  }
  releaseStick()
  assert(start.ready&&start.action.guide.finished)
  assert.equal(start.action.guide.retries,0)
  assert.equal(mode,'retry')
  assert.equal(journey.i,1)
  console.log('17-2 drums: framing, eight beats, pose, retry, assist, progression and practice OK')
})
