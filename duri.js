// Duri answers Tom three times in the first two stages: a hand among the leaves,
// a hand to hold at the cage, and a rope pulled on Tom's call.
const {sin,cos,PI,max,min,abs,exp,sqrt}=Math
const sat=t=>max(0,min(1,t)),smooth=t=>sat(t)**2*(3-2*sat(t))
const sand=0xd7ad64,amber=0xffce55,wood=0x633826

// Each arm is one rigid piece. It turns at the shoulder and stretches a little
// until the hand meets a point in the world.
function armAim(T){
 const goal=new T.Vector3(),rest=new T.Vector3(),turn=new T.Quaternion()
 return (duri,j,point,w)=>{
   const arm=duri.arms[j]
   arm.parent.worldToLocal(goal.copy(point)).sub(arm.position)
   rest.set((j?1:-1)*.292,-.833,.32)
   arm.scale.setScalar(1+w*(max(.7,min(1.45,goal.length()/rest.length()))-1))
   arm.quaternion.slerp(turn.setFromUnitVectors(rest.normalize(),goal.normalize()),w)
 }
}

// Stage 1-1. A hand waves from the leaves, leans towards the first clue and slips
// away. The rustle then runs ahead to the clue, so the way reads without sound.
export function beckon(K,{x,s,prop}){
 const {world,group,mesh,oval,stick,batch,gem,noise}=K
 const side=Math.sign(x),X=x+side*1.4,S=s-2.7
 // Leaves from the hiding place to the clue, each with the distance the rustle has to run.
 const clumps=[[X,S,1.14],[X+side*.5,S+1.5,.8],[X+side*.3,s-.1,.95]].map(([a,b,size],n)=>{
   const bunches=[-1,1].map(k=>{
     const bunch=group(world,a+k*.17*size,0,b-.12)
     for(let i=0;i<(n?6:9);i++){
       const turn=i*2.4+k,lean=.42+.3*(i%3),h=size*(1.05+.45*abs(sin(i*3.7+k)))
       const leaf=group(bunch)
       leaf.rotation.set(lean*cos(turn),0,-lean*sin(turn))
       mesh(leaf,gem,[0x397c30,0x569a34,0x7cbb42][(i+n+(k>0?1:0))%3],0,h*.46,0,.46*size,h,.15)
     }
     batch(bunch);return bunch
   })
   return {bunches,run:b-S}
 })
 const arm=group(world,X,0,S+.1),fur=0xc9772f,skin=0x84462f,pad=0xd09a76
 for(const [y,r] of [[.1,.36],[.42,.38],[.74,.36],[1.03,.33]])oval(arm,y>1?0xe59a45:fur,0,y,0,r,.48,r)
 // Long fingers and a leathery palm, turned towards Tom.
 oval(arm,skin,0,1.37,0,.42,.46,.2);oval(arm,pad,0,1.37,-.07,.32,.35,.12)
 for(let i=0;i<4;i++){
   const a=(i-1.5)*.34,u=sin(a),v=cos(a)
   const long=i===0||i===3?.44:.52
   stick(arm,skin,u*.14,1.38+v*.1,0,u*long,1.38+v*long,0,.115);oval(arm,skin,u*long,1.39+v*long,0,.125,.15,.12)
 }
 stick(arm,skin,side*-.12,1.26,0,side*-.4,1.42,0,.12);oval(arm,skin,side*-.41,1.43,0,.14,.14,.13)
 batch(arm);arm.scale.setScalar(1.36);arm.name='hand'
 arm.userData.leaves=clumps.flatMap(c=>c.bunches)
 // Early enough for a player who sets off at once. The hand has not left yet,
 // so nothing rustles before its first wave.
 let start=.12,left=-Infinity,shown=0
 return (time,p)=>{
   const open=prop.visible,near=Math.hypot(X-p.x,S-p.s)<2.8||p.s>S-.5
   if(time>=start&&time<start+2.15&&!near&&open){
     if(!shown){noise(2300,.1,.36,0,.7);noise(3400,.06,.2,.18,.8)}
     shown=min(1,time-start<.34?smooth((time-start)/.34):1);left=time
   }else if(shown)shown=max(0,smooth(1-(time-left)/.2))
   // Again for a player who is still waiting at the start.
   if(time>start+8)start=time
   const u=time-start,on=smooth((u-1.2)/.3)
   arm.visible=shown>.01
   arm.position.y=-2.1*(1-shown)
   arm.rotation.z=side*(.04+.36*sin((u-.2)*8.4)*(1-on)*shown+.44*on)
   const run=(time-left)*6.2
   for(const [n,{bunches,run:at}] of clumps.entries()){
     const shake=n?exp(-(((run-at)/1.5)**2)):max(shown>0&&shown<1?1:.25*shown,exp(-run*.7))
     for(const [k,o] of bunches.entries())o.rotation.z=.035*sin(time*1.7+n+k)+.2*shake*sin(time*19+k*2+n)
   }
   prop.rotation.z=.055*sin(time*2.6)+.2*exp(-(((run-s+S)/1.7)**2))*sin(time*17)
 }
}

// Stage 1-2. Out of the cage, hand in hand, then the way on. All of it fits in the
// two seconds between the save and the next stage. side is Tom's side of the path.
export function welcome(T){
 const hold=new T.Vector3(),aim=armAim(T)
 const clasp=st=>smooth((st-.44)/.34)*(1-smooth((st-1.34)/.24))
 const show=st=>smooth((st-1.3)/.38)
 return {
   // The cage stands 4.4 m beyond the end of the course.
   leave(duri,st,side){
     const out=smooth((st-.26)/.64)
     duri.position.x=-side*(.68*smooth((st-.48)/.42)+.16*show(st))
     duri.position.z=2.72*out-.3*show(st)
     duri.rotation.y=side*(.94*smooth((st-.5)/.36)+1.3*show(st))
   },
   tom(hero,st,side,x,s,end){
     const u=smooth(st/.6),on=show(st)
     hero.position.x=x+(side*.66-x)*u
     hero.position.z=-s+(s-end-1.74)*u
     hero.rotation.y=side*(1.62*u-1.14*on)
     hero.neck.rotation.y=side*(-.12*u+.3*on)
     hero.neck.rotation.x=-.3*u+.42*on
     // Knees bend so that Tom's hand comes down to Duri's. Hips drop by what the legs lose.
     const low=smooth((st-.3)/.42)*(1-smooth((st-1.34)/.36)),bend=.7*low
     hero.body.position.y-=.88*(1-cos(bend))
     hero.spine.rotation.x-=.34*low
     for(const j of [1,3]){
       hero.limbs[j].rotation.x+=bend;hero.bends[j].rotation.x-=2*bend
       hero.feet[(j-1)/2].rotation.x+=bend
     }
     hold.set(-side*.02,.83+.05*sin((st-.84)*13)*clasp(st),-end-1.3)
     hero.reach(side>0?0:2,hold,clasp(st))
   },
   duri(duri,hero,st,side){
     const near=side>0?0:1,on=show(st)
     duri.position.y=.1*abs(sin(PI*sat((st-.84)/.54)*2))
     duri.head.rotation.y=side*(.12*clasp(st)-1.06*on)
     duri.head.rotation.x-=.3
     // Follow the real palm, so the hands stay together through the little shake.
     hero.bends[near*2].localToWorld(hold.set(0,-.414,0))
     aim(duri,near,hold,smooth((st-.64)/.18)*(1-smooth((st-1.34)/.24)))
     const far=duri.arms[1-near]
     far.getWorldPosition(hold)
     hold.x-=side*.72;hold.y+=.46;hold.z-=.44
     aim(duri,1-near,hold,on)
   }
 }
}

// Stage 2-1. Duri takes the rope while Tom arrives, but nothing moves until the
// call. Both palms stay on one knot until it is hung up again.
// Seconds after the call at which the planks touch the near bank.
export const landing=1.66
export function ropeBridge(K,{s,bridge}){
 const {T,world,group,mesh,oval,stick,batch,tube,cone,note,noise,msg,beast,groundShadow,garbage}=K
 const at=(x,y,ahead)=>new T.Vector3(x,y,-s-ahead)
 const ring=at(1.74,2.34,.74),hook=at(2.03,1.6,.7),held=at(2.2,1.16,.6),pulled=at(2.7,1.02,.46)
 const post=group(world,ring.x,0,-ring.z)
 mesh(post,cone,wood,0,1.27,0,.4,2.54,.4)
 for(const y of [.22,2.28,2.45])mesh(post,tube,sand,0,y,0,.38,.09,.38)
 stick(post,wood,0,1.7,0,.34,1.78,0,.1)
 batch(post)
 const eye=new T.TorusGeometry(.13,.032,6,16)
 garbage.push(eye)
 mesh(world,eye,amber,ring.x,ring.y+.32,-ring.z).rotation.y=.3
 ring.y+=.2
 const knot=group(world)
 for(const [x,y,z,r] of [[0,0,0,.31],[-.08,.08,.06,.23],[.09,-.05,.05,.24],[.02,.09,-.09,.21]])oval(knot,x?amber:sand,x,y,z,r,r*.9,r)
 stick(knot,sand,.02,-.06,0,.09,-.62,.05,.08);oval(knot,amber,.09,-.63,.05,.15,.19,.15)
 batch(knot)
 const rope=Array.from({length:14},()=>mesh(world,tube,sand,0,0,0,.08,1,.08))
 const lead=mesh(world,tube,sand,0,0,0,.08,1,.08)
 const duri=beast(world,3,s+.52,0),shade=groundShadow(world,3,-s-.52,1.45,1.05)
 const up=new T.Vector3(0,1,0),tip=new T.Vector3(),b=new T.Vector3(),aim=armAim(T)
 function link(o,from,to){
   o.position.addVectors(from,to).multiplyScalar(.5)
   b.subVectors(to,from)
   // Overlap the pieces slightly so a slack curve shows no gaps.
   o.scale.y=b.length()+.03
   o.quaternion.setFromUnitVectors(up,b.normalize())
 }
 const edge=()=>bridge.localToWorld(tip.set(1.28,.2,6.2))
 bridge.updateWorldMatrix(true,false)
 // Taut when Duri holds the knot with the bridge upright. Any difference hangs slack.
 const length=edge().distanceTo(ring)+ring.distanceTo(held)
 function hang(shake){
   edge()
   const span=tip.distanceTo(ring),slack=max(0,length-span-ring.distanceTo(knot.position))
   const sag=min(1.5,sqrt(.375*span*slack))+shake
   const from=new T.Vector3().copy(tip),to=new T.Vector3()
   for(const [i,part] of rope.entries()){
     const u=(i+1)/rope.length
     to.lerpVectors(tip,ring,u)
     to.y=max(.08,to.y-4*sag*u*(1-u))
     to.x+=.22*slack*sin(u*PI*2)*sat(slack-.8)
     link(part,from,to);from.copy(to)
   }
   link(lead,ring,knot.position)
 }
 const palm=new T.Vector3()
 let tight=false,down=false
 // age is the time since the call, or a negative number while Tom is on his way.
 function step(time,age,p){
   const called=age>=0
   const grab=max(smooth((time-.2)/.42),called?smooth(age/.2):0)
   const taut=max(smooth((time-.58)/.26),called?smooth((age-.08)/.2):0)
   if(taut&&!tight){
     tight=true
     noise(260,.2,.2,0,2,.3);note(128,196,.07,.3,0,'triangle',.3)
   }
   const ready=called?sin(PI*sat(age/.3)):0
   const pull=called?smooth((age-.26)/.42)*(1-.45*smooth((age-1.05)/.6)):0
   const back=called?smooth((age-1.82)/.3):0
   const leap=called?sat((age-2.3)/1.02):0
   const breath=sin(time*2.6)

   // Balanced upright, then a pull and gravity. A short bounce ends with the crossing open.
   const fall=called?.05*smooth((age-.3)/.42)+.95*sat((age-.5)/(landing-.5))**2.25:0
   const bounce=age>landing?.045*abs(sin((age-landing)*17))*exp(-(age-landing)*8):0
   bridge.rotation.x=-PI/2*(1-fall+bounce)
   if(age>=landing&&!down){
     down=true
     noise(310,.68,.27,0,1.3);note(215,76,.17,.34,0,'triangle');noise(1640,.27,.14,.11)
     msg('두리　·　다리를 내리거나 덩굴을 보내요',2.1)
   }

   knot.position.copy(hook).lerp(held,taut).lerp(pulled,pull).lerp(hook,back)
   knot.position.x-=.05*ready
   knot.position.y+=.012*breath*taut*(1-pull)
   knot.rotation.z=.5*(1-taut)*sin(time*4)*(1-back)+.35*taut*(1-back)
   const shake=called?0:.1*sin(time*31)*exp(-max(0,time-.72)*5)*taut
   hang(shake)

   const lean=.14*taut+.58*pull-.16*ready-.14*back
   const yaw=-PI/2+.3
   duri.position.set(3.16-.28*grab+.32*pull,.26*sin(abs(lean)),-s-.52)
   duri.position.y+=.2*sin(PI*sat((time-.2)/.42))*(called?0:1)
   duri.rotation.set(-lean,yaw,0,'YXZ')
   if(leap){
     const u=smooth(leap)
     duri.position.x+=(1.22-duri.position.x)*u
     duri.position.z=-s-.52-8.7*u
     duri.position.y=1.9*sin(PI*leap)
     // Face the far bank in flight, then turn back towards Tom.
     duri.rotation.y=yaw-1.3*smooth(leap*4)+PI*1.25*smooth((leap-.72)/.28)
   }
   shade.position.x=duri.position.x;shade.position.z=duri.position.z
   // Nothing lies under a friend in mid-air above the river.
   shade.visible=!leap||leap===1
   duri.pose(time,sat(leap*6)*sat((1-leap)*6))
   const x=p.x-duri.position.x,z=-p.s-duri.position.z
   const look=Math.atan2(sin(Math.atan2(x,z)-duri.rotation.y),cos(Math.atan2(x,z)-duri.rotation.y))
   duri.head.rotation.y=max(-.95,min(.95,look))*(called?1-.8*pull:.75)
   duri.head.rotation.x+=.24*pull
   const hold=grab*(1-smooth((age-2.1)/.2))
   for(const j of [0,1]){
     palm.set(j?.09:-.09,.02,0).applyAxisAngle(up,duri.rotation.y).add(knot.position)
     aim(duri,j,palm,called?hold:grab)
   }
   if(leap===1){
     // Wave from the far bank while Tom crosses.
     const wave=smooth((age-3.4)/.3)
     palm.set(-.62+.16*sin(time*9),1.72,.3).applyAxisAngle(up,duri.rotation.y).add(duri.position)
     aim(duri,0,palm,wave)
   }
 }
 step(0,-1,{x:0,s:1})
 return {animal:duri,knot,step,palm:j=>duri.arms[j].localToWorld(new T.Vector3((j?1:-1)*.292,-.833,.32))}
}
