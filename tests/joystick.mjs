// Node-only: real Three.js scenes, simulated two-thumb input.
import {runGame} from './support/game-vm.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const noop=()=>{},nodes={},listeners={}
function element(){
  const active=new Set()
  return {style:{},getContext:noop,append:noop,focus:noop,setAttribute(k,v){this[k]=v},
    classList:{toggle:(k,v)=>v?active.add(k):active.delete(k),remove:k=>active.delete(k),contains:k=>active.has(k)}}
}
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8')
const buttons={}
for(const [tag,k] of html.matchAll(/<button [^>]*data-k="([^"]+)"/g)){
  const id=tag.match(/ id="([^"]+)"/)?.[1]
  const b=buttons[k]=element()
  b.dataset={k}
  if(id)nodes[id]=b
}
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:(k,f)=>listeners[k]=f,querySelectorAll:()=>Object.values(buttons),
  elementFromPoint:(x,y)=>x===50&&y===105?buttons.Space:buttons.ShiftLeft}
const context={assert,document,console,window:{},innerWidth:390,innerHeight:844,devicePixelRatio:2,
  localStorage:{getItem(k){return this[k]},setItem(k,v){this[k]=v}},matchMedia:()=>({matches:true}),
  navigator:{},requestAnimationFrame:noop,addEventListener:(k,f)=>listeners[k]=f,listeners,buttons}
runGame(context,verify)
function verify(){
  renderer={setPixelRatio(){},setSize(){},render(scene,camera){camera.updateMatrixWorld()}}
  cam=new T.PerspectiveCamera(55,16/9,.08,115)
  practice=true;quality='low'
  const base=$('stickBase'),toggle=$('moveToggle')
  base.getBoundingClientRect=()=>({left:10,top:400,width:120,height:120})
  const at=(dx=0,dz=0,id=1)=>({pointerId:id,clientX:70+dx,clientY:460-dz,preventDefault(){}})
  const move=(dx,dz)=>base.onpointermove(at(dx,dz))
  const tap=k=>{
    assert(!buttons[k].hidden,'hidden control '+k+' at stage '+(L+1))
    buttons[k].onpointerdown(at(0,0,2));buttons[k].onpointerup(at(0,0,2))
  }
  function frames(n=1){
    for(let i=0;i<n;i++){
      step(1/120);edge.clear()
      assert.equal(mode,'play')
    }
  }
  function until(done){
    for(let i=0;i<360&&!done();i++)frames()
    assert(done(),'stopped at '+state+' s='+s)
  }
  start(3)
  assert.equal(base.hidden,false)
  assert($('arrows').hidden)
  base.onpointerdown(at(1,2))
  frames(6)
  assert.equal(s,2.6)
  move(2,21);assert(moveStick('z')>.4&&moveStick('z')<.5);assert.equal(moveStick('x'),0)
  move(42,42)
  const before=s
  frames(12)
  assert(Math.abs(Math.hypot(x,s-before)-.418)<.0001,'diagonal must not be faster or slower')
  base.onpointercancel(at(0,0,999));assert(key('KeyW'))
  base.onpointercancel(at());assert(!key('KeyW')&&!key('KeyD'))
  base.onpointerdown(at(0,46));tap('ShiftLeft')
  assert(key('ShiftLeft'))
  toggle.onclick()
  assert(!key('ShiftLeft')&&!key('KeyW'))
  assert(base.hidden&&!$('arrows').hidden)
  assert.equal(localStorage.jungleSteering,'arrows')
  buttons.KeyA.onpointerdown(at())
  assert.equal(moveStick('x'),-1)
  toggle.onclick()
  assert.equal(moveStick('x'),0)
  assert.equal(localStorage.jungleSteering,'stick')
  console.log('PASS: dead zone, cardinal snap, speed, cancellation and saved d-pad toggle')

  for(const slide of [false,true]){
    start(3)
    base.onpointerdown(at(0,-51))
    until(()=>s<=-2)
    move(2,45)
    if(slide)buttons.ShiftLeft.onpointerdown(at(0,0,2))
    else tap('ShiftLeft')
    until(()=>s>=3.06)
    assert(key('ShiftLeft')&&buttons.Space.classList.contains('ready'))
    if(slide)buttons.ShiftLeft.onpointerup({pointerId:2,clientX:50,clientY:105})
    else{frames(30);tap('Space')}
    frames()
    assert.equal(state,'hop')
    until(()=>state==='hang')
    assert(!buttons.KeyE.hidden&&buttons.Space.hidden)
    tap('KeyE');until(()=>state==='walk'&&s>end)
    assert.equal(buttons.KeyE.textContent,'구조')
    base.onlostpointercapture(at());assert(!key('KeyW'))
  }
  start(3);base.onpointerdown(at(0,43));tap('ShiftLeft')
  listeners.blur();resume()
  assert(!key('KeyW')&&!key('ShiftLeft'))
  base.onpointerdown(at(0,43));tap('ShiftLeft');listeners.resize()
  assert(!key('KeyW')&&!key('ShiftLeft'))
  // A browser clicks for the first finger only. The second one still pauses and uses a gem.
  const hit=document.elementFromPoint
  for(const id of ['pause','heart']){
    let clicks=0
    $(id).click=()=>clicks++
    const release=(isPrimary,inside)=>{
      document.elementFromPoint=()=>({closest:q=>inside&&q==='#'+id})
      $(id).onpointerup({...at(0,0,2),isPrimary})
    }
    release(false,true);assert.equal(clicks,1)
    release(true,true);release(false,false);assert.equal(clicks,1,'one press, one click, none after sliding away')
  }
  document.elementFromPoint=hit
  console.log('PASS: two-thumb sprint, jump, slide, grip, climb, blur, rotation, pause and gem')

  assert.equal(cam.aspect,390/844)
  for(const [level,visible] of [
    [0,'ShiftLeft Space'],[1,'KeyE'],[2,'KeyE Space'],[3,'ShiftLeft Space'],
    [4,'ShiftLeft Space'],[6,'KeyE ShiftLeft'],[7,'Space'],[8,'ShiftLeft Space'],
    [10,'KeyE Space'],[15,'KeyJ Space'],[17,'KeyJ Space'],[19,'KeyJ Space'],[18,'Space'],[21,'KeyE']
  ]){
    start(level)
    const actual=['KeyE','KeyJ','ShiftLeft','Space'].filter(k=>!buttons[k].hidden)
    assert.equal(actual.join(' '),visible,'unexpected actions at '+(level+1))
    if(level===6)assert.equal(buttons.KeyE.textContent,'숨쉬기')
    if(level===19)assert.equal(buttons.KeyJ.textContent,'반격')
    if(level===15||level===17)assert.equal(buttons.KeyJ.textContent,'진정')
    const projected=hero.position.clone().project(cam)
    assert(Math.abs(projected.x)<.75&&Math.abs(projected.y)<.68,'hero outside view at '+(level+1))
    if(type==='croc'||type==='weight')for(const side of [-3.5,3.5]){
      assert(Math.abs(new T.Vector3(side,0,-3).project(cam).x)<.94,'cropped side path')
    }
  }
  practice=false;wallet=Heart.fresh()
  for(const [stage,kind,X,Z] of Heart.sites){
    wallet.count=1
    start(stage-1);x=X;s=Z;frames()
    if(kind==='mine'){
      assert(!buttons.KeyE.hidden&&buttons.KeyE.textContent==='발굴')
      buttons.KeyE.onpointerdown(at(0,0,2))
      frames(110)
      // A button hidden by successful excavation cannot keep E latched.
      assert(buttons.KeyE.hidden&&!key('KeyE'))
      buttons.KeyE.onlostpointercapture(at(0,0,2))
    }else if(kind==='jump'){
      tap('Space');frames(32)
    }else{
      assert.equal(buttons.KeyE.textContent,kind==='chest'?'노크':'조사')
      for(let i=0;i<(kind==='chest'?3:1);i++){tap('KeyE');frames()}
    }
    assert.equal(wallet.count,2,'unreachable touch treasure '+stage)
  }
  assert.equal(wallet.found,511)
  console.log('PASS: all nine hidden treasures using visible touch controls')
  practice=true
  const walkTo=({x:tx,s:ts})=>{
    const aim=()=>at(thumb(tx-x),thumb(ts-s))
    const thumb=gap=>Math.abs(gap)<.09?0:Math.sign(gap)*44
    base.onpointerdown(aim())
    tap('ShiftLeft')
    until(()=>{
      if(Math.hypot(tx-x,ts-s)<.23)return true
      base.onpointermove(aim())
      return false
    })
    base.onpointerup(at())
    assert(!key('ShiftLeft'))
  }
  launch(1)
  assert.equal(type,'trek')
  assert.equal(buttons.KeyJ.textContent,'호출')
  assert(!buttons.KeyJ.hidden&&!buttons.Space.hidden&&!buttons.KeyE.hidden&&!buttons.ShiftLeft.hidden)
  const first=trek.action.guide.q
  walkTo(first)
  tap('KeyJ');frames()
  assert(first.called)
  until(()=>first.lit)
  launch(0)
  assert(buttons.KeyJ.hidden)
  tap('Space');frames()
  assert(trek.p.air)
  for(const q of trek.action.guide.sites){
    walkTo(q)
    tap('KeyE');frames()
    assert(q.lit)
  }
  // The route can extend slightly past the original finish marker.
  s=end+1;base.onpointerdown(at(0,48));tap('ShiftLeft')
  assert(key('ShiftLeft'))
  base.onpointerup(at());assert(!key('ShiftLeft'))
  console.log('PASS: portrait camera, actions for every obstacle type, caches, treks and companions')
}

// Recreate the VM with the same saved preferences and verify a fresh HUD.
context.localStorage.jungleSteering='arrows'
for(const id of ['stickBase','stickKnob','arrows','moveToggle'])delete nodes[id]
runGame(context,function persisted(){
  assert($('stickBase').hidden&&!$('arrows').hidden)
  assert.equal($('moveToggle').textContent,'조이스틱')
  console.log('PASS: restored touch controls on a new page load')
})
