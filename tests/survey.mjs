// Exercise all fifteen surveys in the shipping scene, including silent clues.
import {surveyInput} from './support/surveys.mjs'
import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'
const noop=()=>{},nodes={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:noop,querySelectorAll:()=>[]}
runGame({surveyInput,assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:noop},function verify(){
  renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
  cam=new T.PerspectiveCamera(55,16/9,.08,115)
  quality='low';cinema=false;lightning=false;difficulty='survival'
  const idle={dx:0,dz:0}
  const dt=1/120
  function walk(action,p){
    const u=surveyInput(action.guide,p),k=Math.hypot(u.dx,u.dz)||1
    action.step(dt,{...u,dx:u.dx/k,dz:u.dz/k})
  }
  function framed(action,p){
    for(const aspect of [16/9,1,390/844]){
      const camera=new T.PerspectiveCamera(viewportFov(aspect,ease),aspect,.08,115)
      action.view(camera);camera.updateMatrixWorld()
      const visible=(x,y,s)=>{
        const v=new T.Vector3(x,y,-s).project(camera)
        assert(Math.abs(v.x)<1&&Math.abs(v.y)<1&&Math.abs(v.z)<1,'Clipped object at '+[x,y,s,aspect,v.x,v.y])
      }
      visible(p.x,p.y,p.s)
      for(const b of action.guide.sites)visible(b.x,3.52,b.s)
    }
  }
  let total=0,melodies=0
  for(let i=0;i<routes.length;i++){
    const j=routes[i].findIndex(l=>l.kind==='survey')
    if(j<0)continue
    total++;lightning=i===22;launch(i,j)
    const {action,p,leg}=trek
    const {sites}=action.guide
    if(leg.variant===2){
      melodies++
      framed(action,p)
      const heard=[]
      for(let k=0;k<9*120&&action.guide.showing;k++){
        const {highlight}=action.guide
        if(highlight!==heard.at(-1))heard.push(highlight)
        action.step(dt,idle)
      }
      assert.equal(heard.length,leg.count)
      assert.equal(action.guide.q,i===14?heard.at(-1):heard[0])
      assert(!action.guide.q.o.visible,'Playback must finish before input')
      assert(!p.hint.includes('m'))
      while(action.guide.n===0&&action.guide.time<20)walk(action,p)
      assert.equal(action.guide.n,1)
      const wrong=sites.find(q=>!q.lit&&q!==action.guide.q)
      p.x=wrong.x;p.s=wrong.s
      framed(action,p)
      action.step(dt,{...idle,act:true})
      assert(action.guide.showing)
      assert.equal(action.guide.n,1,'Replay preserves the completed phrase')
      assert.equal(trek.hearts,1)
    }else if(i===6||i===12){
      const {q}=action.guide,first=q.x
      for(let j=0;j<120;j++)action.step(dt,idle)
      assert.notEqual(q.x,first,'Moving clues should drift')
      assert(!q.o.visible)
      for(let j=0;j<8*120;j++)action.step(dt,idle)
      assert(q.o.visible&&p.hint.includes('m'),'Progressive accessibility hint')
    }else if(action.guide.quiet){
      const {q}=action.guide
      p.x=q.x;p.s=q.s
      action.step(dt,{dx:1,dz:0,sprint:true,act:true})
      assert(!q.lit,'Slow down before investigating')
    }
    for(let f=0;f<120*60&&!trek.ready&&!trek.rest;f++){
      walk(action,p)
      if(!(f%240))render(dt)
    }
    assert(!trek.rest,'Unexpected damage in '+leg.name)
    assert(trek.ready,'Did not reach the exit of '+leg.name)
    assert.equal(action.guide.n,leg.count)
  }
  assert.equal(total,15);assert.equal(melodies,5)
  console.log('PASS: fifteen surveys, memory replay, reverse melody, moving clues, stealth and hints')
})
