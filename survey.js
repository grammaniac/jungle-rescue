import {beckon} from './duri.js?v=18.0'
// Clues share the forest's stone path, but each chapter has its own rules.
// Always provide a non-audio route, including in reduced-motion mode.
const {sin,cos,PI,max,min,hypot,abs}=Math
const sat=t=>max(0,min(1,t))
const sand=0xd7ad64,jade=0x267866,amber=0xffce55,wood=0x633826
export function survey(K){
 const {T,world,group,mesh,box,oval,stick,batch,glimmer,gem,cone,tube,note,noise,msg,beast,level,seed,variant,length,done,hurt,p,section,garbage}=K
 const {count}=section,width=7.8
 const explore=K.difficulty==='explore',assist=explore||level<=5
 const chimes=variant===2,lockers=variant===1,river=level===7||level===9||level===21
 const night=level>=21&&level<26,reverse=level===15,fire=level===27
 const lightning=night&&K.lightning&&!K.calm,manifest=level===29
 const family=level===16||level===17||level===20||level===26
 let time=0,n=0,vy=0,alert=0,lastProgress=0,finished=false
 const set=group(world),sites=[],sweeps=[]
 set.userData.coarse=set.userData.scenery=true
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
 // Raked paths and paw prints supply direction without an overlay.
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
   return {x,s,o,mark,ring:hoop(world,x,.102,s,1.55,gold),lit:false,baseX:x}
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
   const spot=hoop(world,0,.14,s,1.56,red)
   const beamMat=new T.MeshBasicMaterial({color:0xff853d,transparent:true,opacity:.17,depthWrite:false})
   const beamGeo=new T.CylinderGeometry(.06,1.56,1,32,1,true)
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

 ground(-1,length+1.8)
 path(0,-5,0,1)
 const quiet=level===16||level===24||level===29
 const tasks={
   1:'발자국 살피기',3:'저울추 찾기',7:'공기풀 따기',9:'장부 찾기',
   13:'광차 부품 꺼내기',16:'진정초 건네기',20:'서리가 찾은 열쇠 줍기',
   24:'암호표 읽기',27:'불씨 끄기',29:'명부 복원하기'
 }
 function tracks(x,s,X,S){
   const d=hypot(X-x,S-s)
   for(let j=.7;j<d-.9;j+=.78){
     const k=Math.round((j-.7)/.78)%2?.22:-.22
     const paw=group(set,x+((X-x)*j+k*(S-s))/d,.116,s+((S-s)*j-k*(X-x))/d)
     paw.rotation.y=Math.atan2(x-X,S-s)
     oval(paw,wood,0,0,0,.33,.04,.24)
     for(let a=-1;a<=1;a++)oval(paw,wood,.145*a,0,.18-.06*a*a,.105,.05,.13)
   }
 }
 function water(x,s){
   oval(set,0x226869,x,.045,s,4.98,.055,3.24)
   for(let j=0;j<14;j++){
     const a=j*2.39
     const X=x+sin(a)*2.16,S=s+cos(a)*1.48
     if(j%3)oval(set,0x479253,X,.11,S,.63,.07,.53)
     else stick(set,0x587b34,X,0,S,X+.15,.67+random()*.62,S,.06,true)
   }
 }
 function bell(root,i){
   for(const k of [-1,1])post(root,k*.91,0,2.18)
   box(root,wood,0,2.1,0,2.27,.22,.33)
   mesh(root,cone,level===17?0x9c562f:0xb99050,0,1.31,0,1.05,1.31,1.05)
   mesh(root,tube,sand,0,.72,0,1.05,.1,1.05)
   oval(root,wood,0,.58,0,.31,.41,.31)
   box(root,jade,0,2.1,-.18,1.58,.48,.13)
   for(let j=0;j<=i;j++)oval(root,0xffefac,(j-i/2)*.26,2.1,-.27,.18,.22,.14)
   if(level===21)mesh(root,tube,0xba5228,0,.15,0,2.38,.26,1.94)
   if(level===23){
     stick(root,wood,0,2.29,0,0,3.29,0,.085)
     for(let j=1;j<4;j++)stick(root,sand,-j*.18,3.36-j*.26,0,j*.18,3.36-j*.26,0,.056)
   }
 }
 function chest(root){
   box(root,wood,0,.42,0,1.34,.84,1.03)
   for(const a of [-1,1])box(root,sand,a*.5,.42,0,.095,.92,1.1)
   mesh(root,gem,amber,0,.49,-.52,.31,.43,.21)
   if(level===13){
     for(const a of [-1,1])mesh(root,tube,0x43392e,a*.43,.11,-.55,.4,.16,.4).rotation.x=PI/2
   }else if(level===9||level===24||level===29){
     box(root,0xfce5ab,0,.89,0,.76,.065,.84)
     for(let j=-1;j<=1;j++)box(root,wood,0,.935,j*.18,.51,.033,.043)
   }
 }
 function herb(root){
   for(let j=0;j<9;j++){
     const a=j*2.4
     oval(root,j%2?0x357031:0x68a839,sin(a)*.41,.48,cos(a)*.41,.29,.96,.24).rotation.z=-.75*sin(a)
   }
   for(let j=-1;j<=1;j++)mesh(root,gem,river||fire?0x68f3f8:0xff8439,j*.23,.99-j*j*.09,0,.39,.68,.33)
 }
 let x=0,s=1
 for(let i=0;i<count;i++){
   const sign=i%2?1:-1
   const X=chimes?(i-(count-1)/2)*3.12:sign*(level===1?2.4:3.25+random()*1.56)
   const S=chimes?10-abs(X)*.33:6+i*8+random()*2.5
   const q=beacon(X,S),root=q.prop=group(world,X,0,S)
   q.index=i;sites.push(q)
   if(chimes){
     path(0,5,X,S)
     bell(root,i)
   }else{
     path(x,s,X,S)
     if(level===1)tracks(x,s,X,S)
     if(lockers)chest(root)
     else herb(root)
     if(lockers&&level!==13&&level!==20)scan(-sign*7.61,S,5.62,i)
     if(level===13){
       for(const k of [-1,1])box(set,0x534542,X,.11,S+k*.34,4.87,.09,.095)
       for(let j=-3;j<=3;j++)box(set,wood,X+j*.69,.064,S,.21,.08,1.14)
     }
     x=X;s=S
   }
   if(river)water(X,S)
   if(fire){
     const flame=q.flame=group(world,-sign*(.41+i*.15),0,S)
     for(let k=-1;k<=1;k++)mesh(flame,gem,k?0xf85419:0xffce46,k*.23,.83,0,.62,k?1.36:1.93,.52)
     glimmer(flame,2.1,0xff771c).position.y=.87
   }
   if(night||manifest){
     q.trace=mesh(world,gem,blue,X,1.24,S,.17,.35,.17)
     if(lockers){
       const shade=q.shade=group(world,X,0,S)
       box(shade,0x0b1922,0,.42,0,1.34,.84,1.03)
       for(const a of [-1,1])box(shade,0x244241,a*.5,.42,0,.095,.92,1.1)
       batch(shade)
     }
   }
   batch(root)
 }
 const spark=level===23&&lightning?group(world):null
 if(spark){
   const bolt=[[0,3.25],[.57,4.42],[-.22,4.41],[.56,6.2],[.21,6.14],[.48,8.48]]
   for(let j=1;j<bolt.length;j++){
     const [x,y]=bolt[j-1],[X,Y]=bolt[j]
     stick(spark,blue,x,y,0,X,Y,0,.05)
   }
 }
 if(chimes)path(0,1,0,length)
 else path(x,s,0,length)
 K.terrain(banks,steps,width)
 batch(set)
 const hand=level===1?beckon(K,sites[0]):null
 const friendId=level===26?4:level===20?9:0
 const friend=family?beast(world,0,chimes?13:3,friendId):null
 if(friend)friend.scale.setScalar(friendId===4?.88:1.11)

 // Pitch rises from left to right. Replays omit solved bells.
 const melody={11:[0,2,1],15:[1,3,0,2],17:[2,0,1,3],21:[3,0,2,1],23:[0,3,1,4,2],26:[2,0,4,1,3]}
 const notes=chimes?melody[level].map(i=>sites[i]):[]
 const order=reverse?[...notes].reverse():notes
 const beat=explore?1.12:.87
 let cue=[],cueStart=0,played=-1,highlight=null,misses=0
 function replay(){
   cue=notes.filter(q=>!q.lit);cueStart=time;played=-1;highlight=null
 }
 if(chimes)replay()
 function listen(){
   if(!cue.length)return
   const index=Math.floor((time-cueStart)/beat)
   if(index>=cue.length){
     cue=[];highlight=null;lastProgress=time
   }else if(index!==played){
     played=index;highlight=cue[index]
     chime(highlight.index)
     if(level===17)note(164,80,.17,.12,.22,'triangle')
   }
 }
 function dist(q){return hypot(q.x-p.x,q.s-p.s)}
 function target(){
   if(n>=count)return exit
   if(chimes)return order[n]
   if(manifest||level===20)return sites[n]
   return sites.filter(q=>!q.lit).sort((a,b)=>dist(a)-dist(b))[0]
 }
 function point(q){
   const a=Math.round(Math.atan2(q.x-p.x,q.s-p.s)*4/PI)
   return ['↑','↗','→','↘','↓','↙','←','↖'][(a+8)%8]+' '+Math.ceil(dist(q))+'m'
 }
 function reach(q){
   q.lit=true;q.ring.material=blue;q.o.visible=false
   if(q.flame)q.flame.visible=false
   if(!chimes&&!lockers)q.prop.visible=false
   n++;chime(chimes?q.index:n)
   lastProgress=time;misses=0
   if(level===1||level===26&&n===count){
     for(let j=0;j<3;j++)note(220,94,.25,.13,.39+j*.19,'triangle')
     msg(level===1?'톡, 톡, 톡… 숲에서 답이 왔다.':'세 번의 노크에 어미가 답한다.',1.6)
   }
   if(friend&&(!chimes||n===count))K.voice(friendId)
 }

 function moveFriend(q,dt){
   if(!friend)return
   const focus=highlight||q
   const x=chimes?focus.x*.54:q.x-Math.sign(q.x)*1.13
   const s=chimes?13:q.s+1.04
   const dx=x-friend.position.x,ds=s+friend.position.z
   const d=hypot(dx,ds),u=min(1,dt*6.11/max(.001,d))
   friend.position.x+=dx*u;friend.position.z-=ds*u
   friend.rotation.y=d>.08?Math.atan2(dx,-ds):Math.atan2(focus.x-x,s-focus.s)
   friend.pose(time,d>.08?1:0)
 }
 function moveSites(){
   for(const site of sites){
     if(site.lit)continue
     const j=site.index,t=time*1.61+j*2.37
     if(level===13||level===7||level===21){
       site.x=site.baseX+sin(t)*(level===13?1.54:chimes?.28:1.11)
       site.prop.position.x=site.ring.position.x=site.o.position.x=site.x
       if(river)site.prop.position.y=.09+.08*cos(t*2)
     }
     if(site.trace)site.trace.position.x=site.x
     if(site.flame)site.flame.scale.y=1+.15*sin(t*6)
   }
 }
 function signal(q,help){
   if(spark){
     spark.visible=!!highlight&&time-cueStart-played*beat<.33
     if(spark.visible)spark.position.set(highlight.x,0,-highlight.s)
   }
   for(const site of [...sites,exit]){
     const show=cue.length?site===highlight:site===q&&(help||site===exit)
     site.o.visible=show
     site.ring.visible=show||site.lit||site!==exit&&dist(site)<(chimes?1.44:1.68)&&(!manifest||site===q)
     site.o.position.y=(chimes?3.12:1.93)+.15*sin(time*3+site.x)
     site.mark.rotation.y=time*1.84
     if(site.trace){
       // A phosphorescent trace stays visible without lightning.
       const flash=lightning&&sin(time*2.14)>.73
       site.trace.visible=!site.lit&&(!manifest||site===q)
       site.trace.scale.y=flash?1.07:.44
       if(site.shade){
         site.prop.visible=site.lit||flash||show||site.trace.visible&&dist(site)<3.4
         site.shade.visible=!site.prop.visible
       }
     }
   }
 }
 function guard(dt){
   let danger=false
   for(const {spot,beam,x,s,span,i} of sweeps){
     const X=span*sin(time*(.77+level*.013)+i*3.8)
     spot.position.x=X;beam.position.set((X+x)/2,1.96,-s)
     beam.rotation.z=Math.atan2(X-x,3.69);beam.scale.y=hypot(X-x,3.69)
     if(hypot(p.x-X,p.s-s)<1.74&&p.y<.54)danger=true
   }
   if(fire)danger=sites.some(q=>!q.lit&&hypot(q.flame.position.x-p.x,q.s-p.s)<1.02&&p.y<.48)
   alert=sat(alert+(danger?1:-1.7)*dt*(explore?.59:.86))
   if(alert>=1){
     alert=0
     hurt(fire?'불씨에 데었습니다':'등불에 발각됐습니다',()=>{p.s=max(.5,p.s-2.6);alert=0})
   }
   if(danger&&alert>.19)p.hint=(fire?'불씨':'붉은 빛')+'에서 벗어나세요　'+Math.ceil(alert*100)+'%'
 }
 const clues={
   7:'갈대 사이로 흔들리는 푸른 꽃',9:'붉은 빛을 피해 종이를 찾아요',
   13:'레일 위를 움직이는 광차 부품',16:'진정초 앞에서는 천천히 걸어요',
   20:'서리를 따라가 열쇠를 찾아요',24:'푸른 점을 따라 조용히 다가가요',
   27:'푸른 잎을 따면 옆의 불씨가 꺼져요',29:'푸른 점 순서대로 조용히 명부를 모아요'
 }
 function play(q,help,input){
   const near=sites.find(site=>!site.lit&&dist(site)<1.44)
   if(highlight){
     const rule=reverse?'거꾸로 따라 하기':level===26?'어미의 노래':level===23?'송신 순서':'순서를 기억해요'
     p.hint=rule+'　'+cue.slice(0,played+1).map(site=>site.index+1).join(' → ')
   }else if(near){
     p.hint='E　'+(near.index+1)+'번 종 울리기'+(help?' · 다음은 '+(q.index+1)+'번':'')
     if(input.act){
       if(near===q)reach(q)
       else{
         misses++;replay()
         msg('맞힌 종은 그대로 두고 다시 들어 봐요.',1.32)
       }
     }
   }else{
     p.hint=help?'다음은 '+(q.index+1)+'번 종　'+point(q):(reverse?'거꾸로':'순서대로')+' · 왼쪽부터 1번　E 다시 듣기'
     if(input.act)replay()
   }
 }
 function step(dt,input){
   if(finished)return
   time+=dt
   const oldS=p.s,oldX=p.x
   const speed=input.sprint?7.25:4.6
   p.x=min(width-.3,max(.3-width,p.x+input.dx*dt*speed))
   p.s=min(length+.47,max(.1,p.s+input.dz*dt*speed))
   if(input.jump&&!p.air){vy=5.4;p.air=true;noise(1200,.09,.18)}
   if(p.air){vy-=15*dt;p.y=max(0,p.y+vy*dt);if(!p.y)p.air=false}
   p.moving=hypot(p.x-oldX,p.s-oldS)>.0001
   if(p.moving)p.yaw=Math.atan2(-input.dx,input.dz)
   moveSites();listen()
   const q=target(),here=dist(q)<1.68
   const help=assist||time-lastProgress>8||misses>=2
   moveFriend(q,dt);signal(q,help);hand?.(time,p)
   if(q===exit){
     p.hint=here?'E　다음 구간으로':'청록색 문　'+point(q)
     if(here&&(input.act||p.s>=length-.4)){finished=true;done();return}
   }else if(chimes)play(q,help,input)
   else if(here){
     const running=quiet&&p.moving&&input.sprint
     p.hint=running?'질주를 멈추고 E':'E　'+tasks[level]
     if(input.act&&!running)reach(q)
   }else{
     p.hint=help?(level===1?'W A S D　이동 · ':level===3?'붉은 빛 피하기 · ':'')+tasks[level]+'　'+point(q):clues[level]
   }
   guard(dt)
   p.progress=n/(count+1)+sat(p.s/length)/(count+1)
   p.status=['흔적','증거','공명'][variant]+'　'+n+' / '+count
 }
 function view(cam){
   const widen=max(0,1.28-cam.aspect)
   if(chimes){
     // Keep Tom and the outer bells in the same frame, even in portrait.
     const away=sat((p.s-11)/5)
     const fit=8.65/(Math.tan(cam.fov*PI/360)*cam.aspect)
     const back=max(9.3,fit)*(1-away)+away*(7.2+widen*4.4)
     const center=p.x*away*.84,S=(9+p.s)/2*(1-away)+p.s*away
     cam.position.set(center,8.15-away*2,-S+back)
     cam.lookAt(center,.83,-S-.67)
   }else{
     const back=6.85+widen*4.4
     cam.position.set(p.x*.84,5.24+widen*1.8,-p.s+back)
     cam.lookAt(p.x*.94,.75,-p.s-2.43)
   }
 }
 return {step,view,get guide(){return {q:target(),n,sites,time,quiet,showing:cue.length>0,highlight}}}
}
