import {makeHead} from '../portrait.js'
import {createExplorer,posePortrait} from '../explorer.js'
import * as Heart from '../heart.js'
import {createOpening} from '../opening.js'
import {orangutan,contactCloud} from '../canopy.js'
import {swimPath,mouth,buoy} from '../wild.js'
import {actions,names,validKey,readProfile,journal,controllerState} from '../camp.js'
import {makeVine} from '../vine.js'
import {sampleMotion} from '../motion.js'
// Run with node tests/game.mjs (Node.js 22+). Use the shipped Three.js scene
// and projection math with a stub renderer. No GPU or browser required.
import * as T from '../three.js'
import {createForest} from '../forest.js'
import {story,fieldNotes} from '../story.js'
import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const noop=()=>{}, nodes={}, listeners={}, pad={dataset:{k:'Space'}}
const element=()=>({style:{},getContext:noop,append:noop,classList:{toggle:noop,remove:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:(k,f)=>listeners[k]=f,querySelectorAll:()=>[pad]}
// The game captures Math.random on module initialization.
let rng=493
const gameMath=Object.create(Math)
gameMath.random=()=>((rng=rng*16807%2147483647)/2147483647)
const context={makeHead,createExplorer,posePortrait,Heart,createOpening,orangutan,contactCloud,swimPath,mouth,buoy,actions,names,validKey,readProfile,journal,controllerState,makeVine,sampleMotion,story,fieldNotes,createForest,Math:gameMath,T,assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:(k,f)=>listeners[k]=f,listeners,pad}
const source=fs.readFileSync(new URL('../game.js',import.meta.url),'utf8')
vm.runInNewContext(source.replace(/^import .*$/gm, '')+'\n;('+verify.toString()+')()',context)
function verify(){
  renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
  cam=new T.PerspectiveCamera(55,16/9,.08,115)
  const input=(code,key)=>({code,key,preventDefault(){this.blocked=true}})
  const tap=(...args)=>{let ev=input(...args);listeners.keydown(ev);listeners.keyup(ev)}
  const frame=()=>loop(last+1000/60)
  const screenY=()=>hero.position.clone().project(cam).y
  // A returning player can open the gallery before the first game has started.
  const finite=v=>assert(Number.isFinite(v),'non-finite audio parameter '+v)
  const param=()=>({setTargetAtTime:finite,setValueAtTime:finite,linearRampToValueAtTime:finite,exponentialRampToValueAtTime:finite})
  const node=()=>({gain:param(),frequency:param(),Q:param(),pan:param(),connect(v){return v},start:finite,stop:finite})
  ac={createGain:node,createStereoPanner:node,createBiquadFilter:node,createOscillator:node,createBufferSource:node,currentTime:0}
  master=node()
  soundscape()
  mode="play";soundtrack();assert(pulseIndex>0);mode="menu"
  mixScene()
  gallery(1);assert.equal(mode,'menu','locked animals stay hidden')
  stars[26]=2;best[26]=9.1
  const before=JSON.stringify(localStorage)
  album();$('animal26').onclick();displayAnimal(.04);mixScene()
  assert.equal(mode,'gallery')
  assert.equal($('specimen').textContent,'붉은판다')
  $('spin').onpointerdown({clientX:14})
  $('spin').onpointermove({clientX:84})
  assert(angle>.9)
  $('spin').onpointerup()
  $('back').onclick()
  assert.equal(JSON.stringify(localStorage),before)
  stars[26]=best[26]=0
  ac=master=null;ambiences=[]
  console.log('PASS: cold gallery, locked entries, drag rotation, stereo parameters and save isolation')
  for(const n of [0,5,10,15,20,25,29]){
    enterStage(n)
    assert.equal(mode,'intro')
    const startView=baseView.clone()
    direct(2);direct(2)
    assert.equal(t,0);assert.equal(clock,0)
    assert.equal($('caption').textContent,story[reel][1])
    if(n===0)tap('Space',' ')
    else if(n===5)$('skip').onclick()
    else direct(3.2)
    assert.equal(mode,'play')
    assert.equal(travel,0)
    assert(cam.position.distanceTo(startView)<.005)
    assert(marker.visible)
  }
  settings()
  $('cinema').onchange({target:{checked:false}})
  enterStage(0);assert.equal(mode,'play')
  assert.equal(localStorage.jungleCinema,false)
  cinema=true
  start(22);weather(1.66);weather(1.77)
  assert(forest.storm&&forest.flash.value>.1)
  assert(rumble>1.77)
  settings()
  $('lightning').onchange({target:{checked:false}})
  weather(1.84);assert.equal(forest.flash.value,0)
  weather(4);assert.equal(rumble,-1)
  assert.equal(localStorage.jungleFlash,false)
  lightning=true
  console.log('PASS: chapter and finale camera, skip, timing, thunder and lightning control')
  unlocked=2;current=12;save()
  start(0);menu()
  assert.equal(+localStorage.jungleStage,12)
  assert.match($('play').innerHTML,/이어하기 · STAGE 13/)
  start(1);win();assert.equal(+localStorage.jungleStage,12)
  start(3);fail('replay');assert.equal(+localStorage.jungleStage,12)
  start(10);assert.equal(+localStorage.jungleStage,12)
  fail('current chapter');assert.equal(+localStorage.jungleStage,10)
  console.log('PASS: replay preserves Stage 13 and death in chapter three resets to 11')
  // Reset the simulated profile for the first chapter unlock test.
  unlocked=current=0;save()
  for(const trigger of [()=>tap('Space',' '),()=>tap('KeyE','e'),()=>tap('KeyE','ㄷ'),
    ()=>$('jumpNow').onclick(),()=>{pad.onpointerdown(input());pad.onpointerup()}]){
    start(0);frame()
    assert.equal(document.activeElement,$('view'))
    const floor=screenY()
    trigger()
    assert.equal($('jumpLabel').textContent,'점프 중')
    for(let i=0;i<24;i++)frame()
    assert((screenY()-floor)*540>150)
    for(let i=0;i<26;i++)frame()
    assert.equal(hero.position.y,0)
    assert.equal($('jumpLabel').textContent,'점프')
  }
  let reload={...input('KeyR'),ctrlKey:true}
  listeners.keydown(reload);assert(!reload.blocked)
  start(0);keys.add('KeyW')
  for(let i=0;i<140&&mode==='play';i++)frame()
  assert.equal(mode,'death')
  assert.match(resetMsg,/가시덩굴/)
  for(const slow of [true,false]){
    easy=slow;start(0);listeners.keydown(input('KeyW','w'))
    let jumps=0
    for(let i=0;i<360&&!nearCage()&&mode==='play';i++){
      if(hint.includes('지금')){tap(jumps?'KeyE':'Space');jumps++}
      frame()
    }
    assert.equal(jumps,2);assert(nearCage())
    tap('KeyE');frame();assert.equal(mode,'rescue')
  }
  easy=false;best[0]=stars[0]=0
  start(0);fails[0]=1;clock=4;win();start(0);clock=8;win()
  assert.equal(best[0],4);assert.equal(stars[0],3)
  assert.equal(JSON.parse(localStorage.jungleStars).t[0],4)
  start(4);clock=4;win()
  assert.equal(+localStorage.jungleStage,5);assert.equal(unlocked,1)
  start(2);s=2;tap('KeyE');frame();assert(on[1])
  tap('Space');frame();assert(!on.some(Boolean));assert.equal(y,0)
  console.log('PASS: jump inputs, hurdles, easy mode, rescue, records, weight reset')
  // Wait past the last bank without releasing. Previously the character
  // stayed suspended forever once the vine carried them beyond end.
  pad.dataset.k='KeyE'
  const pressGrab=()=>{pad.onpointerdown(input());pad.onpointerup()}
  for(const l of [1,5,14,22,28,29]){
    quality=l===22||l===5?'low':'high'
    start(l)
    touch=true
    const hz=l===1?60:20
    const contacts=new Set()
    for(const v of objects){
      const anchor=new T.Vector3(0,8.85,-v.z)
      assert(Math.abs(anchor.distanceTo(v.grip)-7.29)<1e-6)
      assert(v.mid.distanceTo(anchor.lerp(v.grip,.5))>.02)
      const g=v.mesh.geometry
      assert(g.attributes.position.array.every(Number.isFinite))
      assert(g.attributes.normal.array.every(Number.isFinite))
    }
    keys.add('KeyW')
    for(let i=0;i<hz*15;i++){
      if(state==='walk'&&s>=end)break
      if(state==='walk'&&hint.includes('지금')){keys.delete('KeyW');pressGrab()}
      if(state==='swing'&&hint.includes('갈아타기'))pressGrab()
      loop(last+1000/hz)
      if(state==='swing'){
        const v=objects[idx]
        contacts.add(idx)
        const hand=hero.bends[0].localToWorld(new T.Vector3(0,-.376,0))
        assert(hand.distanceTo(v.grip)<1e-5,'hand missed the grip in stage '+(l+1))
        assert(v.tip.y<v.grip.y-1.9,'vine tail too short')
      }
    }
    assert.equal(contacts.size,goal)
    assert.equal(mode,'play')
    assert.equal(state,'walk','Stage '+(l+1)+' stuck at '+s+' (bank '+end+')')
    assert(s>=end)
    assert.equal(y,0)
    if(l===1){
      keys.add('KeyW')
      for(let i=0;i<30;i++)frame()
      assert(nearCage())
      pressGrab();frame()
      assert.equal(mode,'rescue')
    }
  }
  quality='auto'
  touch=false
  pad.dataset.k='Space'
  console.log('PASS: automatic landing on all six vine courses and touch rescue')
  for(const l of [4,8]){
    start(l);s=8.98;x=0
    keys.add('KeyW');edge.add('Space');step(1/32);edge.clear()
    keys.add('KeyD')
    for(let i=0;i<9;i++)step(1/32)
    assert.equal(vy,0);assert(y>0)
    edge.add('Space');step(1/32);edge.clear()
    assert(vy<0,'no double jump at apex')
    keys.clear()
    for(let i=0;i<9;i++)step(1/32)
    assert.equal(y,0);assert.equal(mode,'play')
    start(l);s=9.3;x=0;edge.add('Space');step(1/32);edge.clear()
    assert.equal(mode,'play')
    for(let i=0;i<19;i++)step(1/32)
    assert.equal(mode,'death')
  }
  start(8);s=6;t=3.8;keys.add('KeyW');edge.add('Space');step(1/60)
  assert.equal(mode,'death');assert.match(resetMsg,/늑대/)
  start(26);s=6;timer=1.3;edge.add('Space');step(1/60)
  assert.equal(mode,'death');assert.match(resetMsg,/불길/)
  console.log('PASS: deck jumps, apex, missed landings, wolves and fire')
  const checkpoint=JSON.stringify(localStorage)
  practice=true
  for(const n of [0,1,2,3,4]){
    start(n);assert($('level').innerHTML.includes('연습'))
    fail('practice');step(2.2);assert.equal(mode,'retry')
    start(n);win();step(3.2);assert.equal(mode,'retry')
    assert.equal(JSON.stringify(localStorage),checkpoint)
  }
  menu();assert(!practice)
  console.log('PASS: training success and failure leave the main profile untouched')
  start(0)
  pending=5;bindKey(input('KeyQ','q'))
  tap('KeyQ','q');assert.equal(travel,.8)
  assert(say('Space 점프').includes('Q'))
  bindings=actions.slice()
  const joy={mapping:'standard',connected:true,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))}
  navigator.getGamepads=()=>[joy]
  start(0);joy.buttons[0].pressed=true;frame();assert(travel>0)
  assert(padActive&&say('Space 점프').includes('[A]'))
  joy.buttons[0].pressed=false;frame()
  joy.buttons[9].pressed=true;frame();assert.equal(mode,'pause')
  joy.buttons[9].pressed=false;frame();resume()
  navigator.getGamepads=()=>[];frame();assert.equal(mode,'pause');assert(!padActive)
  console.log('PASS: remap, controller jump, pause and unplug')
  // Restore input, but keep the clock paused until a fresh intentional key.
  start(0)
  listeners.keydown(input('KeyW','w'));frame()
  const position=s,elapsedBefore=t
  listeners.keydown(input('KeyJ','j'))
  listeners.blur()
  assert.equal(mode,'pause')
  assert(!keys.size&&!edge.size)
  const primary=resumeButton
  document.hidden=true;listeners.visibilitychange();listeners.pagehide()
  listeners.keydown(input('Space',' '))
  frame();assert.equal(t,elapsedBefore)
  assert.equal(resumeButton,primary)
  document.hidden=false;listeners.visibilitychange();listeners.pageshow();listeners.focus()
  assert.equal(document.activeElement,primary)
  listeners.keydown({...input('KeyW','w'),repeat:true})
  listeners.keydown({...input('KeyW','w'),metaKey:true})
  frame();assert.equal(mode,'pause');assert.equal(s,position)
  listeners.keydown(input('KeyW','w'));frame()
  assert.equal(mode,'play');assert(s>position)
  assert.equal(document.activeElement,$('view'))
  listeners.keyup(input('KeyW','w'))
  const stopped=s
  frame();assert.equal(s,stopped)
  listeners.blur();listeners.focus();tap('Space',' ')
  assert.equal(travel,.8);assert.equal(jumpBuffer,0)
  start(0)
  document.hidden=true;listeners.visibilitychange()
  document.hidden=false;listeners.visibilitychange()
  tap('Enter','Enter');frame()
  assert(mode==='play'&&s===0&&!travel)
  listeners.pagehide();listeners.pageshow()
  listeners.keydown(input('Unidentified','ㅈ'));frame()
  assert(s>0&&key('KeyW'))
  listeners.keyup(input(undefined,'w'));assert(!key('KeyW'))
  listeners.blur();listeners.focus()
  listeners.keydown(input('ArrowUp','ArrowUp'));frame()
  assert(key('KeyW')&&mode==='play')
  pause();listeners.blur();listeners.focus();tap('KeyW','w')
  assert.equal(mode,'pause','manual pause must stay paused')
  settings();listeners.blur();listeners.focus();tap('KeyE','e')
  assert.equal(mode,'pause');assert(!$('modal').hidden&&!resumeButton)
  pause();tap('Escape','Escape');assert.equal(mode,'play')
  start(6);s=6.48;x=-2;timer=3.7
  listeners.blur();listeners.focus();tap('KeyE','ㄷ');frame()
  assert(timer<.02&&lock>.6&&mode==='play')
  listeners.blur();listeners.focus();resumeButton.onclick()
  assert.equal(mode,'play');assert.equal(document.activeElement,$('view'))
  console.log('PASS: tab, app and page restoration, first action, held keys, manual pause and settings')

  for(const hz of [30,60,120]){
    for(let l=0;l<5;l++){
      start(l)
      let backed=false
      for(let tick=0;tick<20*hz&&mode==='play';tick++){
        keys.clear()
        const go=k=>keys.add('Key'+k),aim=a=>{if(abs(x-a)>.089)go(x>a?'A':'D')}
        if(s>=end&&state==='walk'){aim(0);go('W');if(nearCage()&&abs(x)<1.6)edge.add('KeyE')}
        else if(!l){go('W');if(hint.includes('지금'))tap('Space',' ')}
        else if(l===1){go('W');if(combo&&state==='walk')edge.add('KeyE')}
        else if(l===2){
          if(idx){aim(0);if(abs(x)<.4)go('W')}
          else{const a=on[0]?3:-3;aim(a);if(s<1.85)go('W');if(abs(x-a)<.1)edge.add('KeyE')}
        }else if(l===3){
          if(s<-2)backed=true
          if(state==='hang')edge.add('KeyE')
          else if(backed){keys.add('ShiftLeft');go('W');if(s>=3&&s<4)edge.add('Space')}
          else go('S')
        }else{const i=floorIdx(s+.85);go('W');aim(plats[i]?.position.x||0);keys.add('ShiftLeft')}
        loop(last+1000/hz)
      }
      assert.equal(mode,'rescue','input replay at '+hz+'Hz in '+(l+1)+' '+hint+' '+s+' '+x+' '+resetMsg)
    }
  }
  console.log('PASS: full chapter one via input loop at simulated 30/60/120 Hz')
  // Follow a swimming target through impact, then wait for a missed exit.
  practice=true
  const profileV8=JSON.stringify(localStorage)
  start(7)
  s=3.55;frame()
  const first=objects.slice(0,2).find(o=>!o.open&&!o.warn)
  keys.add(first.i?'KeyD':'KeyA')
  tap('Space',' ');frame()
  assert.equal(state,'hop')
  for(let i=0;i<35&&state==='hop';i++)frame()
  assert.equal(state,'head')
  assert.equal(target,first)
  assert(abs(x-first.p.position.x)<.001&&abs(s+first.p.position.z)<.001)
  for(let i=0;i<6;i++)frame()
  assert(first.bob<0&&mood.includes('발밑'))
  for(let i=0;i<110&&mode==='play';i++)frame()
  assert.equal(state,'wet')
  // The safe display turns to warning on the tick that consumes Space.
  start(24);s=3.55;t=1
  objects[0].offset=2.35-.7*.97-.97*t-.001
  step(0);assert(!objects[0].warn&&!objects[0].open)
  keys.add('KeyA');tap('Space',' ');frame()
  assert(objects[0].warn)
  for(let i=0;i<34&&state==='hop';i++)frame()
  assert.equal(state,'head')
  // Intercept a moving obstacle rather than checking its position at takeoff.
  start(11);s=3;run=5;keys.add('KeyW');keys.add('ShiftLeft')
  t=PI/1.8-4/8.39
  assert(abs(crosswind(t))>1.5)
  tap('Space',' ');frame()
  assert(hop.crossing)
  for(let i=0;i<36&&mode==='play';i++)frame()
  assert.equal(state,'fall');assert(abs(s-7)<.02)
  for(let i=0;i<78;i++)frame()
  assert.equal(y,-10.76)
  // Shift the hands off the sinking shelf and pull up.
  start(13);s=-3.35;keys.add('KeyW');keys.add('ShiftLeft')
  for(let i=0;i<90&&s<3.07;i++)frame()
  tap('Space',' ');frame()
  for(let i=0;i<70&&state==='hop';i++)frame()
  assert.equal(state,'hang')
  keys.clear()
  tap('KeyE','e');frame()
  assert.equal(state,'hang')
  const palms=[0,2].map(i=>hero.bends[i].localToWorld(new T.Vector3(0,-.376,0)))
  const mid=palms[0].lerp(palms[1],.5)
  assert(abs(mid.y-gripLine(st))<.001&&abs(mid.z+end-.61)<.001)
  keys.add('KeyA')
  for(let i=0;i<26;i++)frame()
  keys.clear();tap('KeyE','e');frame()
  assert(hop.mantle)
  for(let i=0;i<58;i++)frame()
  assert(state==='walk'&&s>=end&&y===0)
  assert.equal(JSON.stringify(localStorage),profileV8)
  menu()
  console.log('PASS: moving head, wet failure, intercepted jump, grip alignment and climb')

  practice=true
  const profileV9=JSON.stringify(localStorage)
  // At a fixed depth, a freestyle hand travels aft (+Z) below the surface
  // and reaches forward (-Z) above it. Check the actual rig on both sides.
  start(6);s=6;y=-1.96
  const strokeAt=phase=>{
    t=phase/6
    render(1/60)
    return hero.palms.map(p=>p.localToWorld(new T.Vector3(0,-.08,0)))
  }
  for(const offset of [0,PI]){
    const from=strokeAt(offset+PI/4),to=strokeAt(offset+3*PI/4)
    const pull=offset===0?1:0,recover=1-pull
    for(const hands of [from,to]){
      assert(hands[pull].y<water.position.y)
      assert(hands[recover].y>water.position.y)
    }
    assert(to[pull].z>from[pull].z+.5)
    assert(to[recover].z<from[recover].z-.5)
  }
  console.log('PASS: alternating freestyle arms pull underwater and recover forward above the surface')
  // Contact at the head previously looked valid while the root was too far away.
  start(6)
  for(const [i,ring] of objects.entries()){
    x=ring.position.x;s=-ring.position.z-1.52;timer=3.98
    assert(airPocket(x,s)===ring)
    if(i===1){
      pad.dataset.k='KeyE'
      pad.onpointerdown({preventDefault(){}});pad.onpointerup()
      pad.dataset.k='Space'
    }else tap('KeyE','e')
    frame()
    assert(mode==='play'&&timer<.02&&lock>.6,'breath failed at ring '+i)
    assert.equal(ring.material,matAir)
    assert($('gaugeLabel').textContent.includes('충전'))
  }
  x=-2;s=4.5;timer=1;lock=0
  frame();tap('KeyE','e');frame()
  assert(timer>1,'must not refill outside a ring')
  s=4.73;keys.add('KeyW');tap('KeyE','e')
  for(let i=0;i<9;i++)frame()
  assert(timer<.1&&lock>.5,'buffer a slightly early press')
  listeners.keydown(input('KeyE','e'))
  for(let i=0;i<85;i++)frame()
  assert.equal(timer,0)
  listeners.keyup(input('KeyE','e'));keys.clear()
  frame();assert(timer>0)
  x=4;s=12;timer=3.99
  frame();assert.equal(mode,'death')
  for(const hz of [30,60,120]){
    start(6)
    keys.add('KeyW');keys.add('KeyE')
    for(let i=0;i<hz*12&&mode==='play'&&s<end;i++){
      const desired=objects.find(o=>-o.position.z>s-.3)?.position.x||0
      keys.delete('KeyA');keys.delete('KeyD')
      if(abs(desired-x)>.1)keys.add(desired>x?'KeyD':'KeyA')
      loop(last+1000/hz)
    }
    assert(s>=end&&mode==='play','hold to breathe at '+hz+' Hz')
  }
  console.log('PASS: swimming head contact, early press, touch, held E, missed ring and 30/60/120 Hz swim')
  start(15);s=6
  const until=(predicate,n=320)=>{
    for(let i=0;!predicate()&&i<n;i++)frame()
    assert(predicate(),[s,t,timer,mode,hint].join(' '))
  }
  until(()=>timer>=1.55);tap('Space',' ');frame()
  assert(bout.perfect&&bout.dodged)
  until(()=>timer>=1.69);tap('KeyJ','j');frame()
  assert.equal(objects[0].hp,2)
  until(()=>objects[0].hp===1)
  assert(bout.chain===1&&life===3)
  const atHit=t
  frame()
  if(!calm)assert.equal(t,atHit)
  until(()=>timer>1.86);tap('KeyJ','j')
  for(let i=0;i<28;i++)frame()
  assert(life===2&&objects[0].hp===1&&bout.chain===0)
  until(()=>mode==='death',450)
  assert.equal(state,'hit')
  assert.equal(JSON.stringify(localStorage),profileV9)
  menu()
  console.log('PASS: late dodge, buffered counter, contact pause, failed dodge, defeat and training isolation')

  // Solve each challenge with deterministic input, including all four finale sections.

  for(let l=0;l<30;l++){
    for(let part=0;part<(l===29?4:1);part++){
      start(l,part)
      let backed=false
      for(let tick=0;tick<2400&&mode==='play';tick++){
        keys.clear();edge.clear()
        const go=k=>keys.add('Key'+k),aim=X=>{if(abs(X-x)>.085)go(x>X?'A':'D')},e=()=>edge.add('KeyE'),j=()=>edge.add('Space')
        if(s>=end&&state==='walk'){aim(0);go('W');if(s>end+1.2&&abs(x)<1.5){e()}}
        else if(type==='log'){go('W');aim(0);if(hint.includes('지금'))j()}
        else if(type==='rope'){go('W');if(hint.includes('지금')||hint.includes('갈아타기'))e()}
        else if(type==='cliff'){
          if(s<-3)backed=true
          if(state==='hang'){go('A');e()}else if(backed){keys.add('ShiftLeft');go('W');if(s>=3&&s<4)j()}else go('S')
        }
        else if(type==='croc'){if(s<3)go('W');else if(state!=='hop'){
            let a=objects.slice(idx*2,idx*2+2),f=a.findIndex(o=>!o.open&&!o.warn)
            if(f!==-1||!a.length){go(f?'D':'A');j()}
        }}
        else if(type==='weight'&&idx<route.length){
          const w=weights()
          const solution=Array.from({length:7},(_,i)=>i+1).find(mask=>w.reduce((sum,val,i)=>sum+(mask>>i&1)*val,0)===route[idx])
          assert(solution,'impossible weight target')
          const next=w.findIndex((_,i)=>(solution>>i&1)&&!on[i])
          aim((next-1)*3);if(s<1.95)go('W');else if(abs(x-(next-1)*3)<.13)e()
        }
        else if(['echo','weight'].includes(type)){if(idx<route.length){aim((route[idx]-1)*3);if(s<1.95)go('W');else if(abs(x-(route[idx]-1)*3)<.13)e()}
          else {aim(0);if(abs(x)<.35)go('W')}}
        else if(type==='fight'){go('W');if(timer>1.3&&timer<1.36)j();if(timer>1.94)edge.add('KeyJ')}
        else if(type==='bounce'){if(s<3)go('W');else if(state==='walk')j()}
        else if(type==='swim'){go('W');let p=objects.find(o=>-o.position.z>s-.3);aim(p?p.position.x:0);e()}
        else if(type==='run'||type==='stealth'){
          let a=floorIdx(s+.85);if(type==='run'||t%(L===20?3.8:4.6)<(L===20?2.35:3.1)){go('W');aim(plats[a]?.position.x||0);keys.add('ShiftLeft')}
        }
        else if(type==='raft'){if(s<3)go('W');if(!sub)e();let p=objects.find(o=>-o.position.z>s-1.07);if(p)aim(-p.position.x)}
        step(1/60);if(phase!==part)break
      }
      if(l===29&&part<3){if(phase!==part+1)throw Error('finale phase '+part)}
      else if(mode!=='rescue')throw Error('stage '+(l+1)+' '+mode+' '+resetMsg+' '+s+' '+x+' '+hint)

    }
  }

  step(2.1)
  assert.equal(mode,'epilogue')
  assert.equal(localStorage.jungleEnd,true)
  for(let j=0;j<140;j++)loop(last+80)
  if(mode!=='won'||!complete)throw Error('ending')
  const result=JSON.stringify(localStorage)
  assert.equal(fieldNotes.length,29)
  gallery(0)
  for(let i=0;i<29;i++){
    assert.equal(selected,i)
    const pose=[]
    displayAnimal(.4)
    exhibit.traverse(o=>{if(o.isMesh)pose.push(o.matrixWorld.clone())})
    displayAnimal(.57)
    let moved=false
    exhibit.traverse(o=>{
      if(!o.isMesh)return
      assert(o.matrixWorld.elements.every(Number.isFinite))
      if(!pose.shift().equals(o.matrixWorld))moved=true
    })
    assert(moved&&fieldNotes[i])
    browse(1)
  }
  assert.equal(selected,0)
  closeGallery()
  assert.equal(JSON.stringify(localStorage),result)
  console.log('PASS: all 29 animated gallery entries, wraparound and record retention')
  bonds.enabled=false // This block verifies unconditional death and chapter resets.
  let retry
  modal=(label,title,info,actions)=>retry=actions[0][1]
  for(let n of [3,8,13,19,24,29]){
    current=n
    start(n)
    fail('test')
    step(2.2)
    retry()
    if(L!==n-n%5||phase!==0)throw Error('retry '+n)
    assert.equal(+localStorage.jungleStage,n-n%5)
  }
  console.log('PASS: 30 stages, ending and 6 chapter resets')
  bonds.enabled=true
  const changeQuality=value=>{
    settings()
    const {jungleStage,jungleStars}=localStorage
    $('quality').onchange({target:{value}})
    assert.equal(localStorage.jungleQuality,value)
    assert.equal(localStorage.jungleStage,jungleStage)
    assert.equal(localStorage.jungleStars,jungleStars)
  }
  function groveSize(){
    start(0)
    const grove=world.children.find(o=>o.geometry?.attributes.albedo)
    const coords=grove.geometry.attributes.position
    assert(coords.array.every(Number.isFinite))
    return coords.count
  }
  changeQuality('high')
  const dense=groveSize()
  let disposed=false
  water.material.uniforms.field.value.addEventListener('dispose',()=>disposed=true)
  changeQuality('low')
  assert(groveSize()<dense)
  assert(disposed)
  changeQuality('auto')
  assert.equal(lowDetail(),false)
  software=true
  assert.equal(lowDetail(),true)
  console.log('PASS: graphics options, progress retention, foliage density and texture cleanup')
  // Exercise the full depth, reflection, colour and lens pass wiring. This
  // validates render targets and cameras without claiming to run a browser.
  const calls=[]
  let bound=null
  renderer={
    capabilities:{maxSamples:4},
    setRenderTarget(rt){bound=rt},
    getDrawingBufferSize:v=>v.set(1280,720),
    render(scene,camera){
      scene.updateMatrixWorld();camera.updateMatrixWorld()
      assert(camera.matrixWorldInverse.elements.every(Number.isFinite))
      calls.push(bound)
    }
  }
  software=false;quality='high';start(0)
  assert.equal(calls.length,4)
  assert.equal(calls[0].width,1536)
  assert.equal(calls[1].width,512)
  assert.equal(calls[2].height,720)
  assert.equal(calls[2].samples,4)
  assert.equal(calls[3],null)
  assert.equal(world.overrideMaterial,null)
  assert(water.visible)
  assert.equal(forest.optics.uniforms.mirrorReady.value,1)
  const freed=[]
  calls.slice(0,3).forEach(target=>target.addEventListener('dispose',()=>freed.push(target)))
  calls.length=0;render(1/60);assert.equal(calls.length,3)
  const prior=calls.slice(),cloth=forest.optics.cloth
  calls.length=0;start(22)
  assert.equal(forest.optics.cloth,cloth)
  assert.equal(calls[0],prior[0]);assert.equal(calls[2],prior[1])
  assert.equal(pipeline.passes.lens.uniforms.night.value,1)
  assert.equal(pipeline.passes.lens.uniforms.rain.value,1)
  assert.equal(freed.length,0)
  for(let i=0;i<2;i++)assert.equal(hero.feet[i].parent,hero.bends[i*2+1])
  for(const kind of ['walk','run','jump','swing']){
    for(const u of [-1.1,0,.47,.99,1.1]){
      const pose=sampleMotion(kind,u)
      assert.equal(pose.length,10);assert(pose.every(Number.isFinite))
    }
    assert.notDeepEqual(sampleMotion(kind,0),sampleMotion(kind,.54))
  }
  calls.length=0;quality='low';start(22)
  assert.equal(calls.length,1)
  assert.equal(freed.length,3)
  assert.equal(forest.optics.uniforms.mirrorReady.value,0)
  assert(forest.storm)
  calls.length=0;quality='auto';start(0)
  assert.equal(calls.length,2)
  assert.equal(calls[0].width,1536);assert.equal(calls[1],null)
  assert.equal(pipeline.passes.output,undefined)
  let resizes=0
  renderer.setSize=()=>{}
  resize=()=>resizes++
  quality='auto'
  for(let i=0;i<80;i++)adjustBudget(.04)
  const lowered=frameScale
  assert(lowered<1)
  for(let i=0;i<320;i++)adjustBudget(.016)
  assert(frameScale>lowered&&resizes>=2)
  frameScale=1;samples=elapsed=0
  for(let i=0;i<12;i++)adjustBudget(.3)
  assert(frameScale<1)
  console.log('PASS: V5 camera passes, render-target cleanup, mocap, foot joints and adaptive resolution')
  for(quality of ['auto','high','low']){
    for(let level=0;level<30;level++){
      calls.length=0;start(level)
      assert.equal(mode,'play')
      assert.equal(calls.length,quality==='auto'?2:quality==='low'?1:(type==='cliff'||level===10||level===12)?3:4)
      assert.equal(bound,null)
      assert.equal(forest.optics.uniforms.night.value,+(level>=20&&level<25))
    }
  }
  const frames=[]
  window.requestAnimationFrame=requestAnimationFrame=fn=>frames.push(fn)
  current=12;cinema=false;menu();$('play').onclick()
  assert.equal(mode,'loading');assert.equal($('loading').hidden,false)
  frames.shift()();frames.shift()()
  assert.equal(mode,'play');assert.equal(L,12);assert.equal($('loading').hidden,true)
  console.log('PASS: 90 stage starts across three presets and resume through loading screen')
  keys.clear();start(0)
  const sole=foot=>Math.min(...[.049,-.188].map(z=>foot.localToWorld(new T.Vector3(0,-.092,z)).y))
  posePortrait(hero,1.8)
  for(const foot of hero.feet)assert(Math.abs(sole(foot)-.031)<.01)
  hero.speed=1;hero.moving=true
  for(let j=0;j<24;j++){
    anim=PI*j/12;render(1/60)
    assert(Math.abs(Math.min(...hero.feet.map(sole))-.031)<1e-5)
    assert.equal(hero.position.y,0)
  }
  const checkPose=()=>{
    hero.updateMatrixWorld()
    hero.traverse(o=>{
      assert(o.matrixWorld.elements.every(Number.isFinite))
      if(!o.isMesh)return
      const {position,normal}=o.geometry.attributes
      assert(position.array.every(Number.isFinite))
      assert(normal.array.every(Number.isFinite))
    })
  }
  const tail=hero.sash.children[0].geometry.attributes.position
  const tip=tail.getY(tail.count-1)
  hero.finish(2.35,1,0,1,1);checkPose()
  assert.notEqual(tip,tail.getY(tail.count-1))
  for(const sign of [-1,1]){
    start(0);x=sign*.38;s=end+1.47;win();step(.89);render(.016)
    checkPose()
    const palm=hero.palms[sign<0?1:0].localToWorld(new T.Vector3(0,-.09,0))
    assert(Math.abs(palm.y-hero.neck.getWorldPosition(new T.Vector3()).y-.173)<.05)
  }
  start(6);s=6;render(.6);checkPose()
  const shine=forest.optics.uniforms.damp.value
  assert(shine>.9)
  s=end+1;render(1)
  assert(hero.wet>0&&hero.wet<shine)
  console.log('PASS: Tom stance, planted feet, hand and cloth deformation, forehead gesture, water and gradual drying')
}
