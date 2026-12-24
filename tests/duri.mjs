// Duri's three answers in the first two stages: the hand among the leaves, the hand
// held at the cage and the rope pulled on Tom's call. They are staging, so none of
// them may spend, count or unlock anything that the player did not ask for.
import {partnerInput} from './support/partners.mjs'
import {surveyInput} from './support/surveys.mjs'
import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'
const noop=()=>{},nodes={},listeners={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{add:noop,toggle:noop,remove:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:noop,querySelectorAll:()=>[]}
runGame({partnerInput,surveyInput,assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,listeners,addEventListener:(k,f)=>listeners[k]=f},function verify(){
 renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low';cinema=false
 store.junglePlaytestEnabled='yes'
 const dt=1/120,idle={dx:0,dz:0}
 const log=()=>JSON.parse(store.junglePlaytestV1).at(-1)
 const near=(a,b,limit,what)=>assert(Math.abs(a-b)<=limit,what+': '+a+' instead of '+b)
 // Everything that a rescue, a call or a gem may change.
 const purse=()=>JSON.stringify([wallet.count,wallet.used,bonds.spent,bonds.badges,bonds.gold,stars,fails,current,unlocked,complete])
 const heard=[]
 const quiet=msg
 noise=(freq,vol,dur,delay=0)=>heard.push([t+delay,'noise',vol])
 note=(a,b,vol=.15,len=.22,delay=0)=>heard.push([t+delay,'note',vol])
 let said=[]
 msg=(text,time)=>{said.push(text);quiet(text,time)}

 // ---- 1-1: a hand among the leaves
 function press(u){
   keys.clear();edge.clear()
   if(u.dx)keys.add(u.dx>0?'KeyD':'KeyA')
   if(u.dz)keys.add(u.dz>0?'KeyW':'KeyS')
   if(u.sprint)keys.add('ShiftLeft')
   if(u.hold)keys.add('KeyE')
   if(u.act)edge.add('KeyE')
   if(u.jump)edge.add('Space')
   if(u.call)edge.add('KeyJ')
 }
 difficulty='adventure'
 launch(0,0)
 const before=purse(),first=world.getObjectByName('hand'),clue=trek.action.guide.sites[0]
 assert(first,'No hand in the leaves')
 const guide=p=>$('prompt').textContent
 render(dt)
 const opening=guide()
 const spans=[]
 let sway=0,rest=0
 // The leaves at the hiding place, from the very first picture on.
 const turned=()=>Math.max(...first.userData.leaves.map(o=>Math.abs(o.rotation.z)))
 let calm=turned(),wild=calm
 for(let i=0;i<120*11;i++){
   press(idle);step(dt)
   if(first.visible!==Boolean(spans.length%2))spans.push(trek.action.guide.time)
   wild=Math.max(wild,turned())
   // The rustle begins with the hand, a moment before the hand is tall enough to see.
   if(trek.action.guide.time<.11)calm=wild
   const swing=Math.abs(clue.prop.rotation.z)
   if(spans.length===2&&t>spans[1]&&t<spans[1]+1.6)sway=Math.max(sway,swing)
   if(spans.length===2&&t>spans[1]+2.4)rest=Math.max(rest,swing)
   if(first.visible&&i%12===0){
     world.updateMatrixWorld()
     for(const aspect of [16/9,1,844/390,390/844]){
       const camera=new T.PerspectiveCamera(viewportFov(aspect,ease),aspect,.08,115)
       trek.action.view(camera);camera.updateMatrixWorld()
       const palm=first.localToWorld(new T.Vector3(0,1.4,0)).project(camera)
       assert(Math.abs(palm.x)<.96&&Math.abs(palm.y)<.9,'Hand outside the picture at '+aspect)
     }
   }
 }
 assert(spans.length>=3,'The hand must show, hide and come back for a waiting player')
 assert.equal(first.userData.leaves.length,6)
 assert(calm<.04,'Before the hand shows the leaves only sway: '+calm)
 assert(wild<.26,'A bundle of leaves turns over: '+wild)
 near(spans[0],.16,.08,'First sight of the hand')
 assert(spans[1]-spans[0]>1.2&&spans[1]-spans[0]<3,'Hand in view for '+(spans[1]-spans[0]))
 assert(spans[2]>spans[1]+4,'Hand too busy')
 assert(sway>.12&&sway>rest*2,'The rustle must reach the first clue: '+[sway,rest])
 render(dt)
 assert.equal(guide(),opening,'The scene must not change the hint')
 assert.equal(purse(),before)
 assert.equal(clue.lit,false)
 assert.equal(trek.action.guide.sites.length,2,'Two clues, as before')

 // Tom never finds an arm without an owner. It is gone before he can look behind the leaves.
 launch(0,0)
 const hand=world.getObjectByName('hand')
 let shows=0
 for(let i=0;i<120*60&&trek;i++){
   const {action,p}=trek
   press(surveyInput(action.guide,p));step(dt)
   if(!hand.visible||trek?.p!==p)continue
   shows++
   assert(Math.hypot(hand.position.x-p.x,-hand.position.z-p.s)>1.3,'Tom reaches the hidden hand')
   assert(!action.guide.sites[0].lit,'Hand after the first clue')
 }
 assert(shows>30,'A player who leaves at once must still see the hand: '+shows)
 assert.equal(journey.i,1)
 assert.equal(purse(),before)
 console.log('PASS: 1-1 hand in four screen shapes, leaves at rest before it, repeated for a waiting player, silent rustle to the clue, gone before Tom arrives')

 // ---- 1-2: hand in hand, then the way on
 const palmOf=j=>hero.bends[j*2].localToWorld(new T.Vector3(0,-.414,0))
 const pawOf=(duri,j)=>duri.arms[j].localToWorld(new T.Vector3((j?1:-1)*.292,-.833,.32))
 let writes=0
 const write=commit
 commit=()=>{writes++;write()}
 function rescue(side){
   s=end+1.5;x=side*.4;writes=0
   const duri=captive,close=side>0?0:1,far=1-close
   openCage()
   assert.equal(mode,'rescue')
   const saved=purse(),kept=writes
   let frames=0,together=0,shown=0,during=kept,last
   while(mode==='rescue'&&captive===duri&&frames<600){
     keys.clear();edge.clear();step(dt);frames++
     if(mode!=='rescue'||captive!==duri)break
     during=writes
     render(dt)
     const gap=palmOf(close).distanceTo(pawOf(duri,close))
     if(st>.84&&st<1.32){assert(gap<.06,'Hands '+gap+' apart at '+st);together++}
     if(st>1.8){
       const paw=pawOf(duri,far),shoulder=duri.arms[far].getWorldPosition(new T.Vector3())
       assert(paw.z<shoulder.z-.3&&paw.y>shoulder.y+.1,'Duri must point down the path')
       shown++
     }
     // No jump in either hand from one frame to the next.
     const now=[palmOf(close),pawOf(duri,close),pawOf(duri,far)]
     if(last)for(const [i,p] of now.entries())assert(p.distanceTo(last[i])<.16,'Hand '+i+' jumps '+p.distanceTo(last[i])+' at '+st)
     last=now
     for(const animal of [duri]){
       const point=animal.getWorldPosition(new T.Vector3())
       assert(point.y>-.02&&point.y<.3,'Duri floats at '+point.y)
     }
   }
   near(frames*dt,2,.03,'The rescue must keep its two seconds')
   assert(together>40&&shown>15)
   return {saved,kept,during}
 }
 for(const side of [1,-1]){
   stars.fill(0);best.fill(0);fails.fill(0);current=unlocked=0;bonds=newBonds();wallet=Heart.fresh()
   launch(0,1)
   const {saved,kept,during}=rescue(side)
   assert.equal(kept,1,'One save before the scene')
   assert.equal(during,1,'No second save during it')
   assert(stars[0]>0&&stars.slice(1).every(n=>!n))
   assert.equal(current,1)
   assert.equal(purse(),saved)
   assert.equal(L,1,'Stage 2 follows by itself')
 }
 // Playing it again or practising shows the same scene and keeps the record.
 stars[0]=3;current=9;unlocked=1
 launch(0,1)
 rescue(1)
 assert.equal(stars[0],3);assert.equal(current,9)
 const record=JSON.stringify([stars,best,fails,current,unlocked,bonds,wallet])
 startDrill(0,false)
 assert.equal(rescue(-1).during,0,'Practice must not save')
 assert.equal(JSON.stringify([stars,best,fails,current,unlocked,bonds,wallet]),record)
 practice=false
 console.log('PASS: 1-2 handshake on both sides, one save, one star record, two seconds, replay and practice')

 // ---- 2-1: Duri holds the rope and waits
 const duris=()=>{let n=0;world.traverseVisible(o=>{if(o.species===0)n++});return n}
 const bridge=()=>trek.action.guide.sites[0].bridge
 const ropeOf=()=>trek.action.guide.sites[0].rope
 const upright=-Math.PI/2
 const calls=()=>practice?0:log().calls
 function arrive(){
   const rope=ropeOf(),duri=rope.animal
   assert.equal(duri.species,0)
   assert.equal(duris(),1)
   for(let i=0;i<120*7;i++){
     press(i>240?{...partnerInput(trek.action.guide,trek.p),call:false}:idle);step(dt)
     assert.equal(bridge().rotation.x,upright,'The bridge moved before the call')
     if(t>1){
       world.updateMatrixWorld()
       for(const j of [0,1])assert(rope.palm(j).distanceTo(rope.knot.position)<.16,'Duri lets go of the knot at '+t)
     }
   }
   assert.equal(duris(),1);assert.equal(calls(),0)
   assert(!trek.action.guide.sites[0].called)
   assert.equal(trek.p.hint,'J　두리와 함께 다리 내리기')
   return duri
 }
 function pull(call){
   const rope=ropeOf(),duri=rope.animal,called=calls(),start=trek.action.guide.time
   heard.length=0;said=[]
   call()
   let angle=upright,landed=0,last,open=0
   for(let i=0;i<120*4;i++){
     // Keep the button down the whole time.
     if(i)edge.clear()
     step(dt)
     const age=trek.action.guide.time-start,next=bridge().rotation.x
     world.updateMatrixWorld()
     if(!landed){
       assert(next>=angle-1e-9,'The bridge rises again')
       if(next>-.012)landed=age
     }
     angle=next
     if(age<1.8)for(const j of [0,1])assert(rope.palm(j).distanceTo(rope.knot.position)<.16,'Hand off the knot at '+age)
     const now=[rope.palm(0),rope.palm(1)]
     if(last)for(const [j,p] of now.entries())assert(p.distanceTo(last[j])<.2,'Hand '+j+' jumps '+p.distanceTo(last[j])+' at '+age)
     last=now
     if(!open&&trek.action.guide.sites[0].lit)open=age
     assert.equal(duris(),1)
   }
   near(landed,1.66,.03,'Time of touchdown')
   near(open,1.86,.03,'The way opens as fast as before')
   const wood=heard.filter(([at,kind,vol])=>kind==='noise'&&vol>.5)
   assert.equal(wood.length,1,'One knock of wood, not '+wood.length)
   assert.equal(rope.animal,duri);assert(duri.visible)
   if(!practice)assert.equal(calls(),called+1,'One press, one call')
   near(bridge().rotation.x,0,.002,'Bridge at rest')
 }
 const mapped=(code,k)=>({code,key:k,preventDefault(){},target:{}})
 const openers={
   adventure:()=>{edge.add('KeyJ');keys.add('KeyJ')},
   // A player's own key, through the real listener.
   explore:()=>{bindings[actions.indexOf('KeyJ')]='KeyK';listeners.keydown(mapped('KeyK','k'))},
   survival:()=>{edge.add('KeyJ');keys.add('KeyJ')}
 }
 for(const known of [false,true])for(const name of ['adventure','explore','survival']){
   // Direct starts, old saves without the first star and later replays all work.
   stars.fill(0);if(known)stars[0]=2
   bonds=newBonds();wallet=Heart.fresh();wallet.count=2
   difficulty=name;practice=false
   launch(1,0)
   const intact=purse(),hearts=trek.hearts
   arrive()
   assert.equal(purse(),intact);assert.equal(trek.hearts,hearts)
   pull(openers[name])
   bindings=actions.slice()
   assert.equal(purse(),intact,'Calling Duri is free')
   assert.equal(trek.hearts,hearts)
   const {gems,friends}=log()
   assert.equal(gems+friends,0)
 }
 // A key held through a break sends repeats. They call nobody, the next press does.
 launch(1,0);arrive()
 listeners.keydown(mapped('KeyL','l'));listeners.blur();resume()
 for(let i=0;i<5;i++){listeners.keydown({...mapped('KeyJ','j'),repeat:true});step(dt);edge.clear()}
 assert.equal(calls(),0,'A held key called Duri')
 pull(()=>listeners.keydown(mapped('KeyJ','j')))
 startDrill(1,false,-1,0)
 arrive();pull(openers.adventure)
 practice=false
 // Names of the call button on every device.
 assert.equal(say('J　두리와 함께 다리 내리기'),'J　두리와 함께 다리 내리기')
 bindings[actions.indexOf('KeyJ')]='KeyK';assert(say('J　두리와').startsWith('K'));bindings=actions.slice()
 touch=true;assert(say('J　두리와').startsWith('[호출]'));touch=false
 padActive=true;assert(say('J　두리와').startsWith('[B]'));padActive=false
 console.log('PASS: 2-1 one Duri on the knot, no movement before the call, one call per press, touchdown with its sound, three difficulties, practice, own key')

 // ---- 2-1: the picture holds Tom and Duri wherever Tom may stand, on every shape of screen
 difficulty='adventure';practice=false;launch(1,0)
 for(let i=0;i<150;i++){press(idle);step(dt)}
 const corner=new T.Vector3()
 // The least room between a model's outline and the sides of a picture, as a share of its width.
 const room=(o,camera)=>{
   let least=1
   o.traverseVisible(m=>{
     const at=m.isMesh&&m.geometry.attributes.position
     if(at)for(let i=0;i<at.count;i++)least=Math.min(least,(1-Math.abs(corner.fromBufferAttribute(at,i).applyMatrix4(m.matrixWorld).project(camera).x))/2)
   })
   return least
 }
 const shapes={phone:390/844,narrow:360/800,fold:344/882,slim:280/653,short:360/640,tablet:768/1024,square:1,
   'tablet on its side':1024/768,'small window':800/600,wide:16/9,'phone on its side':844/390}
 const cameras=Object.entries(shapes).map(([name,aspect])=>[name,new T.PerspectiveCamera(viewportFov(aspect,ease),aspect,.08,115)])
 const knot=trek.action.guide.sites[0],friend=ropeOf().animal
 const least={tom:1,duri:1}
 function pictures(where,tom,duri){
   render(dt);world.updateMatrixWorld()
   for(const [name,camera] of cameras){
     trek.action.view(camera);camera.updateMatrixWorld()
     const a=room(hero,camera),b=room(friend,camera)
     least.tom=Math.min(least.tom,a);least.duri=Math.min(least.duri,b)
     assert(a>=tom,'Tom leaves the picture on a '+name+' screen '+where+': '+a)
     assert(b>=duri,'Duri leaves the picture on a '+name+' screen '+where+': '+b)
   }
 }
 // Both walls, the middle of the path and both ends of the circle, from the start to the water's edge.
 for(const s of [.47,knot.s-1.67,knot.s,knot.s+1.24])for(const x of [-3.88,knot.x-1.67,knot.x,knot.x+1.67,0,3.88]){
   trek.p.x=x;trek.p.s=s
   pictures('at '+[x,s],.02,.02)
 }
 // Where nothing has to give way the view is the old one: between the two on a phone, with Tom on a wide screen.
 // On screens about as wide as they are tall, following Tom would leave Duri outside even here.
 trek.p.x=knot.x;trek.p.s=knot.s
 for(const [name,camera] of cameras){
   const {aspect}=camera,widen=Math.max(0,1.28-aspect)
   if(['square','tablet on its side','small window'].includes(name))continue
   trek.action.view(camera)
   const x=knot.x+(.55-knot.x)*Math.min(1,widen*1.6)
   near(camera.position.x,x*.84,1e-9,'View on a '+name+' screen');near(camera.position.z+knot.s,6.85+widen*4.4,1e-9,'Distance on a '+name+' screen')
 }
 // The call from the left end of the circle: Tom's raised arm, Duri's heave, until she leaves for the far bank.
 trek.p.x=knot.x-1.67
 edge.add('KeyJ')
 for(let i=0;i<120*2.2;i++){
   step(dt);edge.clear()
   if(i%12===0)pictures('during the call',.012,.012)
 }
 assert(knot.called&&knot.lit)
 // Once Tom is on the bridge the view is his alone again.
 trek.p.x=1;trek.p.s=knot.s+3.5
 for(const [name,camera] of cameras){trek.action.view(camera);near(camera.position.x,.84,1e-9,'View on the bridge, '+name)}
 // From the picture of the two to Tom's own the view glides. No step of the way is a jump:
 // on the bridge, along its edges, and beside it, where only a leap takes Tom.
 let glide=0
 for(const x of [-3.88,-1.62,0,1.62,3.88])for(const [name,camera] of cameras){
   let before
   for(let i=0;i<=400;i++){
     trek.p.x=x;trek.p.s=knot.s+i/100;trek.action.view(camera)
     // Without Tom's own step forward.
     const at=camera.position.clone();at.z+=trek.p.s
     const move=before?at.distanceTo(before):0
     assert(move<.1,'The view jumps by '+move.toFixed(2)+' on a '+name+' screen at '+[x,(i/100).toFixed(2)])
     glide=Math.max(glide,move);before=at
   }
 }
 console.log('PASS: 2-1 Tom and Duri both in the picture on '+cameras.length+' shapes of screen, least room '+
   (least.tom*100).toFixed(1)+'% and '+(least.duri*100).toFixed(1)+'% of the width, no jump on the way to the bridge (at most '+glide.toFixed(3)+' in a hundredth of a step)')

 // A fall after the bridge is down brings Tom back, not the bridge up.
 difficulty='adventure';stars.fill(0);launch(1,0)
 arrive();pull(openers.adventure)
 const lost=trek.hearts
 for(let i=0;i<120*6&&trek.hearts===lost;i++){
   press({dx:trek.p.s>trek.action.guide.sites[0].s+3?1:0,dz:trek.p.s>trek.action.guide.sites[0].s+3?0:1});step(dt)
 }
 assert.equal(trek.hearts,lost-1,'The river must still cost a heart')
 for(let i=0;i<180;i++){press(idle);step(dt)}
 near(bridge().rotation.x,0,.002,'The bridge stays down after a fall')
 assert.equal(calls(),1);assert.equal(duris(),1)
 // The gem skips the section without a call. Duri is not credited with it.
 difficulty='adventure';wallet=Heart.fresh();wallet.count=2;launch(1,0)
 for(let i=0;i<150;i++){press(idle);step(dt)}
 const leg=journey.i
 keys.clear();edge.clear();edge.add('KeyQ');step(dt);edge.clear()
 for(let i=0;i<240&&journey.i===leg&&!trek.ready;i++){
   assert.equal(bridge().rotation.x,upright);assert(!trek.action.guide.sites[0].called);step(dt)
 }
 assert.equal(journey.i,leg+1)
 assert.equal(log().gems,1);assert.equal(log().calls,0);assert.equal(log().friends,0)
 assert.equal(wallet.count,1)
 console.log('PASS: 2-1 fall after the crossing opens, gem skip kept apart from a call')

 // ---- 2-2: the real rescue is still there
 function vines(){
   assert.equal(type,'rope')
   assert(!trek)
   s=2.6;x=0
   for(let i=0;i<240;i++){keys.clear();edge.clear();step(dt);if(objects[0].Z-s>2.4)break}
   edge.add('KeyE');step(dt);edge.clear()
 }
 function through(){
   const {action,p}=trek
   for(let i=0;i<120*60&&trek;i++){press(partnerInput(trek.action.guide,trek.p));step(dt)}
 }
 stars.fill(0);stars[0]=2;current=1;bonds=newBonds();wallet=Heart.fresh();wallet.count=2;fails.fill(0)
 difficulty='adventure';launch(1,0)
 const start=purse()
 through()
 assert.equal(purse(),start,'2-1 spends nothing')
 assert.equal(log().friends,0)
 assert(log().calls>=1)
 vines()
 assert.equal(mode,'play');assert(aid,'The first missed vine must bring the real rescue')
 assert.equal(aid.n,0,'It is Duri who comes')
 assert.equal(log().friends,1);assert(bonds.spent&chapterBit());assert.equal(fails[1],0);assert.equal(wallet.count,2)
 for(let i=0;i<120*8&&aid;i++){keys.clear();edge.clear();step(dt)}
 assert(!aid);assert.equal(mode,'play')
 fail('두 번째 실수','wet')
 assert.equal(mode,'death','Only one rescue in a chapter')
 // Where the rules allow no rescue, the scene in 2-1 must not add one.
 for(const [label,set] of [['off',()=>{bonds.enabled=false}],['survival',()=>{difficulty='survival'}],['practice',()=>{}]]){
   stars.fill(0);stars[0]=2;bonds=newBonds();wallet=Heart.fresh();fails.fill(0);difficulty='adventure';practice=false
   set()
   if(label==='practice')startDrill(1,true)
   else launch(1,0)
   through();vines()
   assert.equal(mode,'death',label+' must not bring a rescue')
   assert.equal(bonds.spent,0)
   practice=false
 }
 console.log('PASS: 2-2 first missed vine brings one real rescue, none when off, in survival or in practice')
})
