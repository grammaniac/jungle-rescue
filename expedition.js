import {refuge,sweep,sweepJump} from './wildfire.js?v=18.0'
import {ropeBridge} from './duri.js?v=18.0'

// Ordered routes. An integer is the original obstacle at that gate.
// Objects are independent playable sections, sharing one rescue and one score.
const a=(name,variant=0)=>({name,kind:'ascent',variant,length:46})
const p=(name,variant=0)=>({name,kind:'pursuit',variant,length:variant===2?80:112})
const f=(name,variant=0,count=3)=>({name,kind:'survey',variant,count,length:variant===2?18:count*8+6})
const b=(name,...team)=>({name,kind:'partner',team,length:team.length*13+6})
export const routes=[
 [f('누가 길을 표시했을까',0,2),0],
 [b('두리의 매듭',0),0],
 [f('사라진 저울추',1),a('돌계단의 이끼',1),0],
 [a('흰 절벽의 뿌리'),0],
 [p('코끼리 수송차'),0,p('강변까지 함께',2)],
 [b('목재 댐',4,0),0],
 [f('갈대 사이 공기풀',0,4),0,p('물가의 발자국',2)],
 [b('물밑의 표식',6,4),0],
 [f('보초의 장부',1,4),b('침수된 야영지',6,0),0],
 [p('덫을 실은 수레'),a('철책을 넘어서',3),0,p('무너지는 수문',1)],
 [b('서리의 발자국',9,0),f('돌종의 화음',2),0],
 [a('물보라 벼랑',2),b('독수리 둥지',0,4),0],
 [f('광차 부품',1,4),p('탈선한 광차'),0],
 [b('광산의 경보기',9,4),a('무너진 채석장',1),0,p('낙석 지대',1)],
 [f('거꾸로 흐르는 노래',2,4),a('안개 속 손잡이',2),b('오래된 수로',6,7),0],
 [f('진정초 바구니',0,4),b('올가미의 흔적',9,0),0],
 [a('벌목장의 비계',3),{name:'숲의 북',kind:'drums',length:18},0,p('숲 그늘까지 호위',2)],
 [b('붉은 깃을 따라',9,6),p('마취총을 실은 수레'),0],
 [a('벌집 곁의 가지'),b('달콤한 향기',0,9),0,p('쓰러지는 나무',1)],
 [f('밀렵단의 열쇠',1,5),p('우두머리의 뒷길'),a('마지막 목책',3),0],
 [b('작은 문 너머',19,6,9),f('어둠 속의 부표',2,4),0],
 [p('떠내려간 밧줄'),b('달빛 나룻배',7,4,19),0,p('가족이 있는 곳',2)],
 [a('빗속의 등대',2),f('송신탑의 신호',2,5),b('번개가 멎는 틈',0,19),0],
 [f('두 번째 암호표',1,5),b('수문의 톱니',19,6,4),a('옛 관제탑',1),0],
 [b('흐름을 읽는 눈',9,7,6),0,p('터진 둑',1),p('마른 언덕을 향해',2)],
 [f('어미의 기억',2,5),a('거목의 심장'),b('짓밟힌 길',4,9,19),0],
 [p('화약을 실은 수레'),f('불씨를 끌 푸른 잎',0,5),0,{name:'산불의 경계',kind:'wildfire',length:32}],
 [b('모루의 꼬리 신호',26,0,4),a('시계탑 외벽',1),0,p('부서지는 회랑',1)],
 [f('출항 명부',1,5),a('감시탑의 사각',3),b('조용한 침입',9,26,19),p('선착장의 마지막 차'),0],
 [b('두리와 콩이의 길',0,4),0,b('물의 약속',6,7),1,a('탑이 흔들린다',3),2,b('돌아온 친구들',9,26,19),3]
]
export const skills={
 0:['두리','다리를 내리거나 덩굴을 보내요'],
 4:['콩이','통나무를 들면 받침을 빼세요'],
 6:['보글','물속의 돌을 찾아요. 굽은 길을 따라가세요'],
 7:['뚝','등에 올라타 물에 뜬 통나무를 피하세요'],
 9:['서리','진짜 스위치와 순찰을 알려요'],
 19:['다래','빗장을 풀면 힘을 모아 문을 미세요'],
 26:['모루','숨은 덫을 찾아 안전한 길을 표시해요']
}
const {sin,cos,tan,PI,max,min,hypot,abs}=Math
const sat=t=>max(0,min(1,t)),smooth=t=>sat(t)**2*(3-2*sat(t))
const sand=0xd7ad64,jade=0x267866,amber=0xffce55,wood=0x633826
export function expedition(K){
 const {T,world,group,mesh,box,oval,stick,batch,glimmer,gem,cone,tube,note,noise,msg,beast,level,seed,length,done,hurt,p,section,garbage}=K
 const team=section.team, count=team.length
 const width=4.18
 const easy=K.difficulty==='explore',hard=K.difficulty==='survival'
 const trio=team.includes(9)&&team.includes(26)&&team.includes(19)
 const rockX=(q,d)=>q.side*1.58*sin(d*PI/3)
 let time=0,n=0,vy=0,callTime=-10,friend=null,shore=.1
 const set=group(world),sites=[]
 set.userData.coarse=true
 let rng=seed
 function random(){rng=rng*16807%2147483647;return rng/2147483647}
 const ringGeo=new T.TorusGeometry(1,.045,5,40)
 garbage.push(ringGeo)
 const light=c=>{const m=new T.MeshBasicMaterial({color:c});garbage.push(m);return m}
 const gold=light(0xffdc6d),blue=light(0x74ffee),red=light(0xff553b)
 function hoop(parent,x,y,s,r,color){
   const o=mesh(parent,ringGeo,color,x,y,s,r,r,r)
   o.rotation.x=PI/2;return o
 }
 const banks=[],steps=[]
 function ground(from,to){banks.push([from,to])}
 // Each trail ends at a partner's marker, leaving the water clear.
 function path(x,s,X,S){
   const d=hypot(X-x,S-s)
   for(let j=.45;j<d;j+=.91){
     const q=j/d
     steps.push([x+(X-x)*q,s+(S-s)*q,Math.atan2(x-X,S-s)+random()*.12,.62+.2*random()])
   }
 }
 function beacon(x,s){
   const o=group(world,x,1.8,s),mark=mesh(o,gem,gold,0,0,0,.48,.8,.48)
   glimmer(o,2.2,0xffc329)
   return {x,s,o,mark,ring:hoop(world,x,.102,s,1.55,gold),lit:false}
 }
 function post(root,x,s,h){
   mesh(root,cone,wood,x,h/2,s,.41,h,.41)
   for(const y of [.25,h-.3,h-.13])mesh(root,tube,sand,x,y,s,.41,.1,.41)
 }
 function chime(i){
   const a=[392,494,587,659,784,988][i%6]
   note(a,a,.16,.48);note(2*a,2*a,.055,.42,.024)
 }
 const exit=beacon(0,length)
 exit.mark.material=blue
 for(const sign of [-1,1]){
   post(set,sign*1.96,length,3.9)
   mesh(set,gem,amber,sign*1.96,4.12,length,.51,.79,.51)
 }
 box(set,wood,0,3.32,length,4.6,.48,.48)
 for(const sign of [-1,1]){
   const a=sign*2.16
   for(let i=0;i<8;i++)box(set,i%2?0x656036:0x817141,a,.21+i*.415,length,.89,.4,.81)
   for(const y of [.22,2.87,3.4])box(set,sand,a,y,length,1.12,.2,1)
   for(let j=0;j<17;j++){
     const k=sign*random()*2.6
     oval(set,j%2?0x415026:0x51783a,k,3.77+random()*.28,length,.48,.46,.71)
     stick(set,0x365127,k,3.92,length-.34,k+.08,3.57-random()*.63,length-.37,.032)
   }
 }
 box(set,0x52442d,0,3.68,length,5.76,.19,1.08)
 for(let i=-2;i<=2;i++)mesh(set,gem,i?amber:jade,i*.6,3.31,length-.24,.42,.54,.32)

 {
   let last=-1
   path(0,-5,0,1)
   for(const [i,id] of team.entries()){
     const s=6+i*13,gap=[0,6,7].includes(id),side=(seed+i)%2?1:-1
     const x=id===7?0:side*2.05
     const q=beacon(x,s)
     Object.assign(q,{id,gap,opened:false,side})
     sites.push(q)
     if(gap){ground(last,s+2);last=s+8}
     path(0,s-5,x,s)
     if(!gap&&id!==26)path(x,s,0,s+7)
     if(id===0&&level>2){
       // A branch above the river anchors the same deformable vine as the rope course.
       q.vine=K.makeVine(s+5)
       q.vine.mesh.visible=false
       q.launch=hoop(world,0,.102,s+.91,1.05,gold)
       q.launch.visible=false
       q.handle=group(world)
       q.handle.visible=false
       glimmer(q.handle,1.5,0xffc13d)
       for(const d of [-1,1]){
         stick(set,wood,d*4.5,0,s+5,d*3.95,9.45,s+5,.76,true)
         stick(set,wood,d*4,8.18,s+5,0,8.88,s+5,.38,true)
         for(let j=0;j<15;j++)oval(set,j%2?0x54903c:0x1b6245,d*(.26*j),8.95+j*.018,s+5+.41*sin(j),.88,1.05,.91)
       }
       q.vine.swing(0,3.6)
     }else if(id===0){
       q.bridge=group(world,0,0,s+8)
       for(let j=0;j<10;j++)box(q.bridge,j%2?wood:0x906043,0,.054,-j*.63-.31,3,.16,.57)
       for(const k of [-1,1]){
         stick(q.bridge,sand,k*1.28,.18,0,k*1.28,.18,-6.25,.085)
         post(set,k*1.64,s+8,6.4)
       }
       batch(q.bridge);q.bridge.rotation.x=-PI/2
       q.rope=ropeBridge(K,q);friend=q.animal=q.rope.animal
     }else if(id===4){
       q.log=group(world,0,.77,s+3)
       stick(q.log,wood,-5,0,0,5,0,0,1.72)
       for(let j=-3;j<=3;j++)stick(q.log,0x54311e,j,0,0,j+.09,0,0,1.78)
       for(let j of [-2.8,2])stick(q.log,wood,j,0,0,j+.61,1.2,-.41,.46,true)
       batch(q.log)
       q.braceX=-side*2.07
       q.support=group(world,q.braceX,0,s+1.94)
       box(q.support,wood,0,.53,0,.38,1.11,.41).rotation.x=.33
       for(const y of [.38,.59,.76])box(q.support,sand,0,y,-.21,.41,.09,.42)
       mesh(q.support,gem,amber,0,.71,-.45,.31,.44,.31)
       batch(q.support)
       q.pad=hoop(world,q.braceX,.1,s+.98,.96,gold)
       q.pad.visible=false
       if(level===30){
         q.ruin=group(world,side*3.8,.05,s+5.47)
         for(let j=0;j<10;j++){
           box(q.ruin,j%2?0x806045:0x6c573c,0,j*.8,0,1.14,.77,1.11)
           if(j%2)mesh(q.ruin,gem,amber,0,j*.8,-.55,.52,.62,.18)
         }
         box(q.ruin,sand,0,7.8,0,1.67,.42,1.44)
         batch(q.ruin)
         q.line=group(world)
         q.links=Array.from({length:14},(_,j)=>stick(q.line,j%4?0x9d762d:sand,0,0,0,0,1,0,j%4?.098:.14))
         q.line.visible=false
         post(set,q.braceX,s+5.11,1.27)
         q.spool=group(world,q.braceX,1.04,s+5.11)
         for(let j=0;j<4;j++)stick(q.spool,wood,0,0,0,.63*cos(j*PI/2),.08,.63*sin(j*PI/2),.12)
         batch(q.spool)
         q.winch=hoop(world,q.braceX,.12,s+4.38,.95,gold)
         q.winch.visible=false
       }
     }else if(id===6){
       q.reach=easy?1.30:hard?.94:1.11
       q.rocks=Array.from({length:7},(_,j)=>{
         const x=rockX(q,j),z=s+2+j
         const r=mesh(world,tube,j%2?0x628a73:0x81a782,x,-2,z,2*q.reach,1.86,2.12)
         return {x,z,r,ring:hoop(world,x,-2,z,.69*q.reach,blue)}
       })
     }else if(id===7){
       q.rider=0;q.steer=0
       q.floats=[3.26,6.79].map((d,j)=>{
         const bank=side*(j?-1:1),timber=group(world,bank*1.63,-.49,s+d)
         stick(timber,wood,-2.02,0,0,2.02,0,0,.74)
         for(const k of [-1,1])stick(timber,sand,k*1.33,0,0,k*1.58,0,0,.78)
         stick(timber,0x684329,-.24,0,0,-.55,.69,.04,.24,true)
         batch(timber)
         const mark=mesh(world,gem,red,bank*1.5,.49,s+d,.43,.69,.43)
         const way=hoop(world,-bank*2,-.38,s+d,1.22,blue)
         return {d,bank,timber,mark,way}
       })
       q.spray=group(world)
       for(const k of [-1,1])for(let j=0;j<10;j++){
         oval(q.spray,0x9ae2ce,k*(.38+j*.078),.05*sin(j*1.44),.55-j*.24,.31,.082,.38)
       }
       batch(q.spray);q.spray.visible=false
     }else if(id===19){
       for(const k of [-1,1])post(set,k*2,s+3,3.62)
       for(const k of [-1,1])box(set,wood,k*3.33,1.5,s+3,2.35,3,.43)
       q.door=group(world,0,0,s+3)
       for(let j=-4;j<=4;j++)box(q.door,wood,j*.44,1.92,0,.34,2.91,.4)
       for(const h of [.61,2.86])box(q.door,sand,0,h,-.22,4,.23,.15)
       mesh(q.door,gem,amber,0,1.54,-.27,.91,1.25,.4)
       batch(q.door)
       q.pads=(trio?[-side*1.26,side*1.26]:[0]).map(x=>{
         const pad=hoop(world,x,.105,s+1.68,.88,gold)
         pad.visible=false
         return pad
       })
       q.seal=mesh(world,gem,gold,0,2.58,s+2.65,.41,.44,.21)
       q.push=0;q.phase=0
     }else if(id===9){
       q.correct=Math.floor(random()*3)
       q.switches=[-2.8,0,2.8].map(x=>{
         mesh(set,tube,wood,x,.23,s+3,.85,.46,.85)
         return hoop(world,x,.55,s+3,.51,gold)
       })
       q.door=group(world,0,0,s+4.9)
       for(let k=0;k<3;k++)box(q.door,wood,0,.36+k*.8,0,9,.58,.31)
       batch(q.door)
       // The wolf's warning is visible even when audio and flashes are muted.
       post(set,side*3.76,s+4.9,4.51)
       q.watch=hoop(world,0,.12,s+3,1.32,red)
       const beamGeo=new T.CylinderGeometry(.11,1.32,1,16,1,true)
       const beamMat=new T.MeshBasicMaterial({color:0xff5422,transparent:true,opacity:.21,depthWrite:false})
       garbage.push(beamGeo,beamMat)
       q.beam=mesh(world,beamGeo,beamMat,0,0,s+3)
       q.lens=mesh(world,gem,red,side*3.76,4.48,s+4.9,.63,.57,.49)
       q.watch.visible=q.beam.visible=false
     }else if(id===26&&level===29){
       q.net=sweep(K,s+.92,0,true)
       q.net.root.visible=false
       q.launch=refuge(K,x,s+.92,1.39)
       q.goal=refuge(K,-side*1.81,s+8.67,1.39)
       q.launch.root.visible=q.goal.root.visible=false
     }else if(id===26){
       q.traps=Array.from({length:4},(_,j)=>{
         const safe=side*(j===1||j===2?-1:1)*1.81
         const z=s+2.55+j*1.87
         const markers=[-3,-1,1,3].map(x=>hoop(world,x,.098,z,.71,abs(x-safe)<1.4?blue:red))
         for(const r of markers)r.visible=false
         return {safe,z,markers}
       })
     }
   }
   ground(last,length+1.8)
 }
 K.terrain(banks,steps,width)
 batch(set)
 function dist(q){return hypot(q.x-p.x,q.s-p.s)}
 function target(){return sites[n]||exit}
 function point(q){
   const a=Math.round(Math.atan2(q.x-p.x,q.s-p.s)*4/PI)
   return ['↑','↗','→','↘','↓','↙','←','↖'][(a+8)%8]+' '+Math.ceil(dist(q))+'m'
 }
 function reach(q){
   q.lit=true;q.ring.material=blue;q.o.visible=false
   // Swimmers and loose vines leave the river when Tom lands.
   if(q.gap&&!q.bridge)shore=q.s+8.1
   n++;chime(n)
 }
 function call(q){
   const id=q.id
   if(!q.rope){
     if(friend&&!trio&&!q.ruin)friend.visible=false
     friend=id===7?K.croc(0,0,true):beast(world,0,0,id)
     friend.rotation.y=PI
     if(id===19)friend.scale.setScalar(.69)
     q.animal=friend
   }
   q.called=true
   q.ring.material=blue;q.o.visible=false
   callTime=time;K.callFriend(id)
   if(q.net){
     q.net.root.visible=q.launch.root.visible=q.goal.root.visible=true
     msg('모루　·　붉은 그물을 넘어 초록 발자국으로!',1.4)
   }else if(!q.rope)msg(skills[id][0]+'　·　'+skills[id][1],2.1)
 }
 function retry(q,reason){
   hurt(reason,()=>{
     p.x=0;p.s=q.s+1;p.y=0;vy=0;p.air=false
     if(q.net){
       p.x=q.launch.x;p.s=q.launch.s
       q.net.reset()
     }
     if(q.floats){q.rider=q.steer=0;p.s=q.s}
   })
 }
 const up=new T.Vector3(0,1,0),vector=new T.Vector3()
 function line(o,x,y,s,X,Y,S){
   vector.set(X-x,Y-y,s-S)
   o.position.set((x+X)/2,(y+Y)/2,-(s+S)/2)
   o.scale.y=vector.length()
   o.quaternion.setFromUnitVectors(up,vector.normalize())
 }
 function swing(q,age,input){
   const {vine,s}=q,period=easy?4:3.25
   const centered=hypot(p.x,p.s-s-.91)<1.17
   const beat=age*PI*2/period
   q.launch.visible=!q.grabbed
   vine.mesh.visible=q.handle.visible=age>.4
   const climb=smooth(age/1.63)
   q.animal.position.set(q.x,4.42*sin(climb*PI),-s-climb*8.98)
   vine.swing(age,period)
   if(input.jump||input.act)q.leap=time+(easy?.6:.31)
   q.ready=cos(beat)<(easy?-.68:hard?-.91:-.81)
   q.launch.material=q.ready?blue:gold
   if(!q.grabbed&&q.ready&&centered&&q.leap>=time){
     q.grabbed=time
     q.fromX=p.x;q.fromS=p.s
     q.angle=.575*cos(beat)
     q.sway=.24*sin(beat)
     noise(780,.22,.47);chime(3)
   }
   const u=q.grabbed?sat((time-q.grabbed)/1.65):0
   // Use the grip itself as the hand target, independent of the render rate.
   const leap=smooth(u*8),land=smooth((u-.82)/.18)
   vine.angle=q.grabbed?q.angle*(1-leap)-.575*cos(PI*u)*leap:.575*cos(beat)
   vine.X=q.grabbed?q.sway*(1-leap)+.24*sin(PI*u)*leap:.24*sin(beat)
   vine.Y=8.85-7.29*cos(vine.angle)
   vine.Z=s+5+7.29*sin(vine.angle)
   vine.grip.set(vine.X,vine.Y,-vine.Z)
   q.handle.position.copy(vine.grip)
   if(!q.grabbed){
     p.hint=!centered?'강가의 원 안으로　'+point({x:0,s:s+.91}):q.ready?'지금!　Space 또는 E로 덩굴 잡기':'원이 청록색일 때 점프'
     return false
   }
   p.x=q.fromX*(1-leap)+vine.X*leap
   p.s=q.fromS*(1-leap)+vine.Z*leap+land*.76
   p.y=max(0,vine.Y-1.83)*leap*(1-land)
   p.yaw=0;p.air=u<1;p.moving=false;vy=0
   q.hanging=u>.11&&u<.84
   p.hint='두리와 건너는 중'
   if(u===1){q.handle.visible=vine.mesh.visible=false;return true}
   return false
 }
 function timber(q,age,dt,input){
   const {s,side,animal,braceX}=q
   const lift=smooth(age/.88)
   const close=dist({x:braceX,s:s+.98})<1.12
   q.pad.visible=!q.opened
   if(!q.opened){
     p.hint=close?'E　콩이가 든 통나무의 받침 빼기':'받침으로 이동　'+point({x:braceX,s:s+.98})
     if(close&&lift===1&&(input.act||input.hold)){q.opened=time;noise(186,.68,1.44)}
   }
   const roll=q.opened?smooth((time-q.opened)/1.28):0
   q.log.position.set(roll*10*side,.77+.33*lift*(1-roll),-s-3)
   q.log.rotation.z=-side*.21*sin(PI*roll)
   q.support.position.y=-roll*2
   animal.position.set(side*(1.74-1.56*roll),0,-s+.4-lift*1.98-roll*(q.ruin?3.89:0))
   animal.rotation.x=-.25*lift*(1-roll)
   if(!q.ruin)return roll===1
   const monkey=sites[0].animal
   if(!roll){
     monkey.position.set(-side*1.4,0,-s+4-4*lift)
     monkey.pose(time,1-lift)
     return false
   }
   // Kong braces the pillar while Duri feeds the rope to Tom at the winch.
   const fall=smooth(roll*1.4)
   q.winch.visible=q.line.visible=true
   const near=dist({x:braceX,s:s+4.38})<1.18
   p.hint=near?'E 길게　두리와 줄 당기기':'콩이가 버티는 사이 줄 잡기　'+point({x:braceX,s:s+4.38})
   q.working=near&&input.hold&&roll===1
   if(q.working)q.pull=min(1,(q.pull||0)+dt*.86)
   const tilt=side*1.07*fall*(1-smooth(q.pull||0))
   q.ruin.rotation.z=tilt
   const x=side*3.8-7.92*sin(tilt),y=7.92*cos(tilt)
   monkey.position.set(-side*1.4*(1-roll)+x*roll,y*roll+2.1*sin(roll*PI),-s-5.47*roll)
   monkey.pose(time,1)
   q.spool.rotation.y=(q.pull||0)*PI*3
   // Slack settles under gravity. The capstan takes it up as Tom pulls.
   let X=x,Y=y,S=s+5.47
   for(let i=0;i<q.links.length;i++){
     const f=(i+1)/q.links.length,slack=sin(f*PI)*(1-(q.pull||0))
     const h=y+f*(1.18-y)-slack*.73
     const a=x+(braceX-x)*f+.11*slack*sin(time*4+f*5)
     const b=s+5.47-f*.36-slack*.42
     line(q.links[i],X,Y,S,a,h,b)
     X=a;Y=h;S=b
   }
   if(q.pull===1){q.winch.visible=q.line.visible=false;return true}
   return false
 }
 function stones(q,age){
   const {s,animal}=q
   const scout=sat(age/1.56)
   const d=max(0,min(6,p.s-s-2)),next=min(6*scout,d+1.56)
   animal.position.set(rockX(q,next),-.44+.32*sin(age*7),-s-2-next)
   for(const [j,{r,ring}] of q.rocks.entries()){
     r.position.y=-2+1.14*smooth((age-.14*j)/.58)
     ring.position.y=r.position.y+1.01
   }
   q.revealed=age>=1.42
   p.hint=q.revealed?'보글을 따라 청록색 돌 위로':'잠긴 돌을 찾는 중'
   if(p.s>=s+2&&p.s<s+8&&abs(p.x-rockX(q,d))>q.reach){
     retry(q,'돌길에서 미끄러졌습니다')
     return false
   }
   return p.s>=s+8.1
 }
 function ferry(q,dt,input){
   const {s,animal}=q
   const swell=sin(time*4+q.rider*.5)
   q.rider=min(9.07,max(0,q.rider+dt*input.dz*(easy?1.76:2.17)))
   q.steer=min(2.84,max(-2.84,q.steer+dt*(input.dx*4.7+swell*(easy?.22:.78))))
   const way=q.floats.find(f=>f.d+.51>=q.rider)
   p.hint=way?(way.bank>0?'↖ 왼쪽':'↗ 오른쪽')+' 청록색 원으로 헤엄치기':'앞으로 헤엄쳐 강가로'
   for(const {d,bank,timber,mark,way} of q.floats){
     timber.position.y=way.position.y=-.69+sin(time*3+d)*.11
     mark.rotation.y=time
     if(abs(d-q.rider)<.48&&q.steer*bank>-(easy?.79:1.04))retry(q,'떠내려오는 통나무와 충돌했습니다')
   }
   const wet=smooth(q.rider/2)*smooth((9.07-q.rider)/1.22)
   p.x=q.steer;p.s=s+q.rider;p.y=.22+(.07*swell-.54)*wet;p.shadow=false
   p.air=false;p.yaw=-input.dx*.24;p.moving=false;vy=0
   animal.position.set(p.x,p.y-.33,-p.s+.78)
   animal.rotation.y=PI+p.yaw
   animal.rotation.z=K.calm?0:swell*.08
   q.spray.position.set(p.x,p.y-.45,-p.s)
   q.spray.visible=input.dz!==0
   if(q.rider>=9.07){p.y=0;p.shadow=true;q.spray.visible=false;return true}
   return false
 }
 function scout(q,u,input){
   const {s,side,animal}=q,X=(q.correct-1)*2.8
   const lightX=3.36*sin(time*(easy?.92:1.31))
   animal.position.set(q.x+(X-q.x)*u,0,-s-u*2.03)
   q.watch.visible=q.beam.visible=!q.clicked
   q.watch.position.x=lightX
   line(q.beam,lightX,.12,s+3,side*3.76,4.48,s+4.9)
   q.safe=u===1&&abs(lightX-X)>1.32
   if(u===1){
     const pad={x:X,s:s+3},near=dist(pad)<1.34
     q.switches[q.correct].material=q.safe||q.clicked?blue:red
     p.hint=!near?'서리가 찾은 스위치　'+point(pad):q.safe?'E　청록색 스위치 누르기':'서리의 경고! 붉은 빛이 지나가면 E'
     if(!q.clicked&&near&&q.safe&&(input.act||input.hold)){
       q.clicked=time;q.lens.material=blue;chime(3)
     }
     if(q.clicked)q.door.position.y=3.5*smooth((time-q.clicked)/.8)
   }
   return !!q.clicked&&time-q.clicked>=.8
 }
 function push(q,u,dt,input){
   const {s,side,animal}=q,pad=q.pads[q.phase]
   const target={x:pad.position.x,s:s+1.68},near=dist(target)<1.13
   let clear=true
   if(trio){
     const [wolf,maru]=sites
     wolf.animal.position.set(2.68*side,0,-s-1.69)
     maru.animal.position.set(-2.68*side,0,-s-1.69)
     wolf.animal.pose(time,0);maru.animal.pose(time,1)
     const sweep=3.36*sin(time*(easy?.92:1.31))
     wolf.watch.visible=wolf.beam.visible=true
     wolf.watch.position.set(sweep,.12,-s-1.68)
     wolf.lens.position.set(side*2,3.64,-s-3)
     wolf.lens.material=red
     line(wolf.beam,sweep,.12,s+1.68,side*2,3.64,s+3)
     clear=abs(sweep-target.x)>1.32
   }
   animal.position.set(q.x*(1-u),0,-s-u*3.62)
   animal.rotation.x=-sin(u*PI)*.58
   pad.visible=true
   q.safe=u===1&&clear
   pad.material=q.seal.material=q.safe?blue:u===1?red:gold
   p.hint=!near?'발판으로 이동　'+point(target):u<1?'다래가 문 안쪽으로 들어가는 중':
     !q.safe?'서리의 경고! 순찰이 지나가면 E':'E 길게　다래와 문 밀기　'+Math.round(100*q.push)+'%'
   q.working=near&&q.safe&&input.hold
   if(q.working)q.push=min(1,q.push+dt*(easy?1.58:1.11))
   q.door.position.y=3.71*(q.push+q.phase)/q.pads.length
   q.seal.position.y=2.58+q.door.position.y
   if(q.push<1)return false
   pad.visible=false
   if(q.phase+1===q.pads.length){
     if(trio){
       const wolf=sites[0]
       wolf.watch.visible=wolf.beam.visible=false
       wolf.lens.material=blue
     }
     return true
   }
   chime(3);q.phase++;q.push=0
   msg('모루가 두 번째 발판을 찾았습니다',1.32)
   return false
 }
 function disarm(q,u,dt,advance){
   const {s,side,animal}=q
   if(trio){
     const wolf=sites[0].animal
     wolf.position.set(side*3.22,0,-s-u*8)
     wolf.pose(time,1)
   }
   if(q.net){
     const {goal,launch,net}=q
     animal.position.set(launch.x+(goal.x-launch.x)*u,1.26*sin(PI*u),-launch.s-8.57*u)
     animal.rotation.y=PI*(1-smooth((u-.8)/.2))
     p.hint='모루의 초록 발자국　'+point(goal)
     if(net.update(dt,advance)){
       retry(q,'그물에 걸렸어요. 금빛 신호에 맞춰 점프하세요.')
       return false
     }
     if(p.air||dist(goal)>goal.r)return false
     p.jumpCue=''
     net.root.visible=false
     return true
   }
   animal.position.set(1.9*side*cos(PI*u*2),0,-s-u*9)
   for(const [j,row] of q.traps.entries()){
     for(const ring of row.markers)ring.visible=u>=j/4
     if(abs(p.s-row.z)<.41&&abs(p.x-row.safe)>1.58&&p.y<.35){
       retry(q,'숨은 올가미에 걸렸습니다')
       return false
     }
   }
   p.hint='모루가 표시한 청록색 길　·　붉은 덫은 점프'
   return p.s>=s+9
 }
 function updateFriend(q,dt,input,advance){
   const age=time-callTime,u=smooth(age/1.56)
   let finish=false
   if(q.rope)finish=age>1.85
   else if(q.vine)finish=swing(q,age,input)
   else if(q.log)finish=timber(q,age,dt,input)
   else if(q.rocks)finish=stones(q,age)
   else if(q.floats)finish=ferry(q,dt,input)
   else if(q.switches)finish=scout(q,u,input)
   else if(q.pads)finish=push(q,u,dt,input)
   else if(q.traps||q.net)finish=disarm(q,u,dt,advance)
   if(!q.rope)q.animal.pose(time,Number(!finish))
   if(finish)reach(q)
 }
 function step(dt,input){
   time+=dt
   const q=target(),oldS=p.s,oldX=p.x
   const onStones=q.rocks&&q.called&&p.s>q.s+.77
   const speed=onStones?3.74:input.sprint?7.25:4.6
   p.x=min(width-.3,max(.3-width,p.x+input.dx*dt*speed))
   const previous=sites[n-1]
   const advance=q.called&&q.net?q.net.forward(input,speed):input.dz*speed*(onStones?.49:1)
   p.s=min(length+.47,max(shore,p.s+advance*dt))
   if(input.jump&&!p.air&&!onStones&&!(q.called&&q.vine)){
     vy=q.net&&q.called?sweepJump:5.4;p.air=true;noise(1200,.09,.18)
   }
   if(p.air){vy-=15*dt;p.y=max(0,p.y+vy*dt);if(!p.y)p.air=false}
   p.moving=hypot(p.x-oldX,p.s-oldS)>.0001
   if(p.moving)p.yaw=Math.atan2(-input.dx,input.dz)
   const here=dist(q)<1.68
   for(const site of [...sites,exit]){
     site.o.visible=!site.lit&&!site.called&&site===q
     site.ring.visible=site.o.visible||site.lit
     site.o.position.y=(site===exit?2:1.93)+.15*sin(time*3+site.x)
     site.mark.rotation.y=time*1.84
   }
   if(q===exit){
     p.hint=here?'E　다음 구간으로':'청록색 문　'+point(q)
     if(here&&(input.act||p.s>=length-.4))done()
   }else{
     const [name]=skills[q.id]
     if(!q.called){
       p.s=min(p.s,q.s+1.24)
       p.hint=here?'J　'+(q.rope?name+'와 함께 다리 내리기':name+' 부르기'):name+'의 표식　'+point(q)
       if(here&&input.call)call(q)
     }
     if(q.called){
       const limit=q.net?8.67:q.revealed||q.traps?9.2:q.switches?4.15:q.ruin&&q.opened?4.86:q.pads?2.36:1.54
       p.s=min(p.s,q.s+limit)
       p.hint=name+'와 길 여는 중'
       updateFriend(q,dt,input,advance)
     }
   }
   const rope=sites[0]?.rope
   if(rope)rope.step(time,sites[0].called?time-callTime:-1,p)
   else if(friend&&!q.called)friend.pose(time,0)
   if(previous?.bridge&&p.s>=previous.s+2&&p.s<=previous.s+8){
     p.hint='나무다리 가운데로 이동'
     if(abs(p.x)>1.62&&p.y<.1)retry(previous,'물에 빠졌습니다')
   }
   p.progress=n/(count+1)+sat(p.s/length)/(count+1)
   p.status='협동　'+n+' / '+count
 }
 function pose(hero){
   const q=target()
   if(!q.called)return
   if(q.rope){
     // Raise the near arm, then bring it down as Duri heaves.
     const age=time-callTime,w=smooth(age/.22)*(1-smooth((age-.42)/.34))
     hero.limbs[2].rotation.x+=(2.5-hero.limbs[2].rotation.x)*w
     hero.limbs[2].rotation.z-=.3*w
     hero.bends[2].rotation.x+=(.34-hero.bends[2].rotation.x)*w
   }else if(q.hanging){
     hero.body.rotation.x=-.21
     for(const j of [0,2]){
       hero.limbs[j].rotation.set(2.74,0,j?-.36:.36)
       hero.bends[j].rotation.x=.37
       hero.limbs[j+1].rotation.x+=j?.35:-.38
     }
     hero.bends[0].localToWorld(vector.set(0,-.376,0))
     hero.position.add(vector.subVectors(q.vine.grip,vector))
   }else if(q.floats){
     hero.body.rotation.x=-.23
     for(const j of [0,2]){
       hero.limbs[j].rotation.z=j?-1.13:1.13
       hero.limbs[j+1].rotation.x=.55
       hero.bends[j+1].rotation.x=-.81
     }
   }else if(q.working){
     hero.body.rotation.x=-.28
     for(const j of [0,2])hero.limbs[j].rotation.x=1.48
   }
 }
 function view(cam,dt){
   const q=target()
   if(q.vine&&q.called)q.vine.shape(dt,q.hanging)
   const widen=max(0,1.28-cam.aspect),first=sites[0]
   // Until the bridge is down the picture holds both Tom and Duri.
   const pair=first?.rope?1-smooth((p.s-first.s-1.4)/2):0
   // A wide screen follows Tom. A narrow one has no room for that and rests between the two.
   const rest=p.x+(.55-p.x)*min(1,widen*1.6)
   let aim=rest,far=0,back,high
   for(let i=0;i<4;i++){
     back=6.85+(widen+far)*4.4;high=5.24+(widen+far)*1.8
     if(!pair)break
     const drop=high-.75,deep=back+2.43,wide=tan(cam.fov*PI/360)*cam.aspect
     // The middles of the view that keep a point in the picture, with room beside it.
     const room=(X,y,ahead,beside)=>{
       const half=wide*((high-y)*drop+(back+ahead)*deep)/hypot(drop,deep)-beside,lean=.84+.1*(back+ahead)/deep
       return [(X-half)/lean,(X+half)/lean]
     }
     const [a,b]=room(p.x,2.2,0,1),[c,d]=room(3.04,1.5,first.s+.52-p.s,1.3)
     // Tom comes first: the view goes with him before he reaches its edge.
     aim=max(a,min(b,max(c,min(d,rest))))
     // Where the two no longer fit side by side, step back as on a narrower screen.
     const short=max(a,c)-min(b,d)
     if(short<=0||i===3)break
     far=min(.8,far+short/(10*wide))
   }
   const x=p.x+(aim-p.x)*pair
   // The step back ends with the picture of the two, as gently as the view returns to Tom.
   far*=pair;back=6.85+(widen+far)*4.4;high=5.24+(widen+far)*1.8
   cam.position.set(x*.84,high,-p.s+back)
   cam.lookAt(x*.94,.75,-p.s-2.43)
 }
 return {step,view,pose,get guide(){const q=target();return {q,n,sites,time}}}
}
