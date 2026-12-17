// Ordered routes. An integer is the original obstacle at that gate.
// Objects are independent playable sections, sharing one rescue and one score.
const a=(name,variant=0)=>({name,kind:'ascent',variant,length:46})
const p=(name,variant=0)=>({name,kind:'pursuit',variant,length:variant===2?80:112})
const f=(name,variant=0,count=3)=>({name,kind:'survey',variant,count,length:count*8+6})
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
 [a('벌목장의 비계',3),f('부서진 북채',2,4),0,p('숲 그늘까지 호위',2)],
 [b('붉은 깃을 따라',9,6),p('마취총을 실은 수레'),0],
 [a('벌집 곁의 가지'),b('달콤한 향기',0,9),0,p('쓰러지는 나무',1)],
 [f('밀렵단의 열쇠',1,5),p('우두머리의 뒷길'),a('마지막 목책',3),0],
 [b('작은 문 너머',19,6,9),f('어둠 속의 부표',2,4),0],
 [p('떠내려간 밧줄'),b('달빛 나룻배',7,4,19),0,p('가족이 있는 곳',2)],
 [a('빗속의 등대',2),f('송신탑의 신호',2,5),b('번개가 멎는 틈',0,19),0],
 [f('두 번째 암호표',1,5),b('수문의 톱니',19,6,4),a('옛 관제탑',1),0],
 [b('흐름을 읽는 눈',9,7,6),0,p('터진 둑',1),p('마른 언덕을 향해',2)],
 [f('어미의 기억',2,5),a('거목의 심장'),b('짓밟힌 길',4,9,19),0],
 [p('화약을 실은 수레'),f('불씨를 끌 푸른 잎',0,5),0,p('산불의 경계',1)],
 [b('모루의 꼬리 신호',26,0,4),a('시계탑 외벽',1),0,p('부서지는 회랑',1)],
 [f('출항 명부',1,5),a('감시탑의 사각',3),b('조용한 침입',9,26,19),p('선착장의 마지막 차'),0],
 [b('두리와 콩이의 길',0,4),0,b('물의 약속',6,7),1,a('탑이 흔들린다',3),2,b('돌아온 친구들',9,26,19),3]
]
export const skills={
 0:['두리','매듭을 풀어 사다리 다리를 내려요'],
 4:['콩이','길을 막은 통나무를 밀어요'],
 6:['보글','물속에 잠긴 돌다리를 찾아내요'],
 7:['뚝','등에 태워 건너편까지 헤엄쳐요'],
 9:['서리','냄새를 따라 진짜 스위치를 찾아요'],
 19:['다래','좁은 틈으로 들어가 빗장을 열어요'],
 26:['모루','숨은 덫을 찾아 안전한 길을 표시해요']
}
const {sin,cos,PI,max,min,hypot,abs}=Math
const sat=t=>max(0,min(1,t)),smooth=t=>sat(t)**2*(3-2*sat(t))
const sand=0xd7ad64,jade=0x267866,amber=0xffce55,wood=0x633826
export function expedition(K){
 const {T,world,group,mesh,box,oval,stick,batch,glimmer,gem,cone,tube,note,noise,msg,groundShadow,beast,level,seed,variant,length,done,hurt,p,section,garbage}=K
 const team=section.team, count=team?.length||section.count
 const width=team?4.18:7.8
 let time=0,n=0,vy=0,alert=0,callTime=-10,friend=null
 const set=group(world),sites=[],sweeps=[]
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
 // Raked paths connect locations without fixing the order of exploration.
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
 function scan(x,s,span,i){
   post(set,x,s,3.9)
   box(set,wood,x,4,s,1,.18,1)
   const lamp=mesh(world,gem,gold,x,3.79,s,.6,.74,.6)
   const spot=hoop(world,0,.14,s,1.96,red)
   const beamMat=new T.MeshBasicMaterial({color:0xff853d,transparent:true,opacity:.17,depthWrite:false})
   const beamGeo=new T.CylinderGeometry(.06,1.92,1,32,1,true)
   garbage.push(beamMat,beamGeo)
   const beam=mesh(world,beamGeo,beamMat,0,0,0)
   sweeps.push({x,s,span,i,spot,beam,lamp})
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

 if(team){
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
     if(id===0){
       q.bridge=group(world,0,0,s+8)
       for(let j=0;j<10;j++)box(q.bridge,j%2?wood:0x906043,0,.054,-j*.63-.31,3,.16,.57)
       for(const k of [-1,1]){
         stick(q.bridge,sand,k*1.28,.18,0,k*1.28,.18,-6.25,.085)
         post(set,k*1.64,s+8,6.4)
       }
       batch(q.bridge);q.bridge.rotation.x=-PI/2
     }else if(id===4){
       q.log=group(world,0,.77,s+3)
       stick(q.log,wood,-5,0,0,5,0,0,1.72)
       for(let j=-3;j<=3;j++)stick(q.log,0x54311e,j,0,0,j+.09,0,0,1.78)
       for(let j of [-2.8,2])stick(q.log,wood,j,0,0,j+.61,1.2,-.41,.46,true)
       batch(q.log)
     }else if(id===6){
       q.rocks=Array.from({length:6},(_,j)=>{
         const x=sin(j*1.03)*1.56,z=s+2.5+j
         const r=mesh(world,cone,0x80aa83,x,-2,z,3.1,1.86,3.2)
         return {x,z,r,ring:hoop(world,x,-2,z,.59,blue)}
       })
     }else if(id===19){
       for(const k of [-1,1])post(set,k*2,s+3,3.62)
       for(const k of [-1,1])box(set,wood,k*3.33,1.5,s+3,2.35,3,.43)
       q.door=group(world,0,0,s+3)
       for(let j=-4;j<=4;j++)box(q.door,wood,j*.44,1.92,0,.34,2.91,.4)
       for(const h of [.61,2.86])box(q.door,sand,0,h,-.22,4,.23,.15)
       mesh(q.door,gem,amber,0,1.54,-.27,.91,1.25,.4)
       batch(q.door)
     }else if(id===9){
       q.correct=Math.floor(random()*3)
       q.switches=[-2.8,0,2.8].map(x=>{
         mesh(set,tube,wood,x,.23,s+3,.85,.46,.85)
         return hoop(world,x,.55,s+3,.51,gold)
       })
       q.door=group(world,0,0,s+4.9)
       for(let k=0;k<3;k++)box(q.door,wood,0,.36+k*.8,0,9,.58,.31)
       batch(q.door)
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
 }else{
   ground(-1,length+1.8)
   let x=0,s=1
   path(0,-5,x,s)
   for(let i=0;i<count;i++){
     const X=(i%2?1:-1)*(level%2?1:-1)*(level===1?2.4:3.5+random()*2.43)
     const S=6+i*8+random()*2.5,q=beacon(X,S)
     sites.push(q);path(x,s,X,S);x=X;s=S
     if(variant===0){
       for(let j=0;j<9;j++){
         const a=j*2.4
         oval(set,j%2?0x357031:0x68a839,x+sin(a)*.41,.48,s+cos(a)*.41,.29,.96,.24).rotation.z=-.75*sin(a)
       }
       for(let j=-1;j<=1;j++)mesh(set,gem,0xff8439,x+j*.23,.99-j*j*.09,s,.39,.68,.33)
     }else if(variant===1){
       box(set,wood,x,.42,s,1.34,.84,1.03)
       for(let j of [-1,1])box(set,sand,x+j*.5,.42,s,.095,.92,1.1)
       mesh(set,gem,amber,x,.49,s-.52,.31,.43,.21)
       scan(-Math.sign(x)*7.74,s,5.72,i)
     }else{
       for(const k of [-1,1])post(set,x+k*.9,s,1.85)
       stick(set,wood,x-1.14,1.76,s,x+1.14,1.76,s,.16)
       mesh(set,cone,0xd89132,x,1.13,s,.97,1.14,.97)
       oval(set,wood,x,.61,s,.26,.36,.26)
       if(i>0)scan(Math.sign(x)*7.78,s-3.9,4.91,i)
     }
   }
   path(x,s,0,length)
   if(variant===2){
     // Visit chimes by their light, doubling back across the clearing.
     for(let j=1;j<count-1;j+=2)[sites[j],sites[j+1]]=[sites[j+1],sites[j]]
   }
 }
 K.terrain(banks,steps,width)
 batch(set)
 function dist(q){return hypot(q.x-p.x,q.s-p.s)}
 function target(){
   if(n>=count)return exit
   if(team||variant===2)return sites[n]
   return sites.filter(q=>!q.lit).sort((a,b)=>dist(a)-dist(b))[0]
 }
 function point(q){
   const a=Math.round(Math.atan2(q.x-p.x,q.s-p.s)*4/PI)
   return ['↑','↗','→','↘','↓','↙','←','↖'][(a+8)%8]+' '+Math.ceil(dist(q))+'m'
 }
 function reach(q){
   q.lit=true;q.ring.material=blue;q.o.visible=false
   n++;chime(n)
   if(!team&&n===count)msg('청록색 문으로 이동하세요')
 }
 function call(q){
   const id=q.id
   if(friend)friend.visible=false
   friend=id===7?K.croc(0,0,true):beast(world,0,0,id)
   friend.rotation.y=PI
   if(id===19)friend.scale.setScalar(.69)
   q.animal=friend;q.called=true
   q.ring.material=blue;q.o.visible=false
   callTime=time;chime(0);if(id!==7)K.voice(id)
   msg(skills[id][0]+'　·　'+skills[id][1],2.1)
 }
 function updateFriend(q,dt,input){
   const {id,s,side,animal}=q,age=time-callTime,u=smooth(age/1.72)
   const start=q.x-side*1.08
   let x=start,z=s-1+u*3.05,y=0,finish=u>=1
   if(id===0){
     x=start+(1.41-start)*u;z=s+u*8;y=sin(PI*u)*4.9
     q.bridge.rotation.x=-PI/2*(1-smooth((age-.74)/1.11));finish=age>1.85
   }else if(id===4){
     const roll=smooth((age-.62)/1.64)
     x=start+side*roll*1.52;z=s-1+min(1,age)*2.63
     q.log.position.x=roll*9.8*side
     q.log.rotation.z=-side*.27*sin(PI*roll);finish=age>=2.26
     if(roll>0&&age-dt<=.62)noise(186,.68,1.44)
   }else if(id===6){
     z=s+1+u*7;x=sin(u*5.2)*1.55;y=-.61+.45*sin(age*7)
     q.rocks.forEach(({r,ring},j)=>{
       r.position.y=-2+1.14*smooth((age-.2*j)/.63)
       ring.position.y=r.position.y+1.01
     })
   }else if(id===7){
     x=0;z=s+u*9.07;y=-.75+.053*sin(age*5)
     p.x=x;p.s=z;p.y=.31+sin(age*5)*.048;p.air=false;p.yaw=0;p.moving=false
     vy=0
   }else if(id===9){
     const X=(q.correct-1)*2.8
     x=start+(X-start)*u;z=s+u*2.33
     if(finish){
       q.switches[q.correct].material=blue
       const near=hypot(p.x-X,p.s-s-3)<1.55
       p.hint=near?'E　서리가 찾은 스위치 누르기':'서리 옆 청록색 스위치　'+point({x:X,s:s+3})
       if(!q.clicked&&near&&input.act){q.clicked=time;chime(3)}
       if(q.clicked)q.door.position.y=3.5*smooth((time-q.clicked)/.8)
       finish=!!q.clicked&&time-q.clicked>.8
     }
   }else if(id===19){
     x=start*(1-u);z=s+u*4.29
     animal.rotation.x=-sin(u*PI)*.58
     q.door.position.y=3.71*smooth((age-1)/.92)
     finish=age>=1.92
   }else if(id===26){
     z=s+u*9;x=1.9*side*cos(PI*u*2)
     for(const [j,row] of q.traps.entries())for(const ring of row.markers)ring.visible=u>=j/4
   }
   animal.position.set(x,y,-z)
   animal.pose(time,Number(!finish))
   if(finish){
     if(id===7)p.y=0
     reach(q)
   }
 }
 function step(dt,input){
   time+=dt
   const oldS=p.s,oldX=p.x
   const speed=input.sprint?7.25:4.6
   p.x=min(width-.3,max(.3-width,p.x+input.dx*dt*speed))
   p.s=min(length+.47,max(.1,p.s+input.dz*dt*speed))
   if(input.jump&&!p.air){vy=5.4;p.air=true;noise(1200,.09,.18)}
   if(p.air){vy-=15*dt;p.y=max(0,p.y+vy*dt);if(!p.y)p.air=false}
   p.moving=hypot(p.x-oldX,p.s-oldS)>.0001
   if(p.moving)p.yaw=Math.atan2(-input.dx,input.dz)
   const q=target(),here=dist(q)<1.68
   for(const site of [...sites,exit]){
     site.o.visible=!site.lit&&!site.called&&(site===q||(!team&&variant!==2&&site!==exit))
     site.ring.visible=site.o.visible||site.lit
     site.o.position.y=(site===exit?2:1.93)+.15*sin(time*3+site.x)
     site.mark.rotation.y=time*1.84
   }
   if(q===exit){
     p.hint=here?'E　다음 구간으로':'청록색 문　'+point(q)
     if(here&&(input.act||p.s>=length-.4))done()
   }else if(team){
     const [name]=skills[q.id]
     if(!q.called){
       p.s=min(p.s,q.s+1.24)
       p.hint=here?'J　'+name+' 부르기':name+'의 표식　'+point(q)
       if(here&&input.call)call(q)
     }
     if(q.called){
       p.s=min(p.s,q.s+(q.id===9?4.15:1.54))
       p.hint=name+'에게 길을 맡기세요'
       updateFriend(q,dt,input)
     }
   }else{
     const task=['표식 조사','상자 조사','빛나는 종 울리기'][variant]
     p.hint=here?'E　'+task:(level===1?'W A S D　이동 · ':variant===1?'붉은 빛 피하기 · ':'')+task+'　'+point(q)
     if(here&&input.act)reach(q)
   }
   if(friend&&(!q.called||q===exit))friend.pose(time,0)
   for(const a of sites){
     if(!a.lit||!team)continue
     if(a.gap&&p.s>=a.s+2&&p.s<=a.s+8){
       if(a.id===7){
         if(p.s<a.s+5)p.s=a.s+1.8
         else p.s=a.s+8.15
       }else{
         const X=a.id===6?sin((p.s-a.s-2.5)*1.03)*1.56:0
         p.hint=a.id===6?'청록색 돌을 따라 이동':'나무다리 가운데로 이동'
         if(abs(p.x-X)>1.62&&p.y<.1)hurt('물에 빠졌습니다',()=>{p.x=0;p.s=a.s+1;p.y=0;vy=0;p.air=false})
       }
     }
     if(a.traps)for(const row of a.traps)if(abs(p.s-row.z)<.41){
       p.hint='청록색 원으로 이동하거나 Space 점프'
       if(abs(p.x-row.safe)>1.58&&p.y<.35)hurt('숨은 올가미에 걸렸습니다',()=>{p.s=a.s+1;p.x=0;p.y=0;vy=0;p.air=false})
     }
   }
   let danger=false
   for(const {spot,beam,x,s,span,i} of sweeps){
     const X=span*sin(time*(.77+level*.013)+i*3.8)
     spot.position.x=X;beam.position.set((X+x)/2,1.96,-s)
     beam.rotation.z=Math.atan2(X-x,3.69);beam.scale.y=hypot(X-x,3.69)
     if(hypot(p.x-X,p.s-s)<1.92)danger=true
   }
   alert=sat(alert+(danger?1:-1.7)*dt*(K.difficulty==='explore'?.69:1.15))
   if(alert>=1){alert=0;hurt('등불에 발각됐습니다',()=>{p.s=max(.5,p.s-2.6);alert=0})}
   if(danger)p.hint='빛에서 벗어나세요　'+Math.ceil(alert*100)+'%'
   p.progress=n/(count+1)+sat(p.s/length)/(count+1)
   p.status=(team?'협동':['흔적','증거','공명'][variant])+'　'+n+' / '+count
 }
 function view(cam){
   const widen=max(0,1.28-cam.aspect)
   const back=6.85+widen*4.4
   cam.position.set(p.x*.84,5.24+widen*1.8,-p.s+back)
   cam.lookAt(p.x*.94,.75,-p.s-2.43)
 }
 return {step,view,get guide(){const q=target();return {q,n,sites,time}}}
}
