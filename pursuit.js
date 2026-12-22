// Three river crossings. World coordinates +s point toward -Z.
// Sections share a deck and the same free movement. Their clocks and goals
// are independent of the following cage challenge.
const {abs,sin,cos,min,max,PI,hypot}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const honey=0xffc343,ink=0x302724,rail=0x46474a,red=0xde4723,teal=0x3dccbd

export function pursuit(K){
 const {world,p,group,box,mesh,stick,oval,gem,tube,glimmer,groundShadow,batch,beast,note,noise,msg}=K
 const chase=K.variant===0,escape=K.variant===1,escort=K.variant===2
 const length=K.length??(escort?80:112),finish=length-1
 const easy=K.difficulty==='explore',hard=K.difficulty==='survival'
 const salt=Math.abs(Math.floor(K.seed||K.level||1))
 const sign=salt%2?1:-1
 const sites=chase?[.09,.34,.58,.85]:escape?[.225,.49,.745]:[.135,.34,.555,.775]
 const holes=escape?[.113,.361,.654,.866].map(f=>[f*length,f*length+(easy?1.14:hard?1.77:1.49)]):[]
 const hazards=sites.map((f,i)=>({s:length*f,side:sign*(i%2?-1:1)}))
 const locks=[.21,.49,.76].map(f=>f*length)
 const scene=group(world),fixed=group(scene)
 fixed.userData.scenery=true
 const debris=[],panels=[],wheels=[],catches=[]
 let cart,door,animal,halo,spark,shadow,adult
 let started=false,finished=false,failed=false,time=0,clock=0
 let jumpTime=0,checkpoint=1,done=0,boost=0,release=0,cartS=10,front=-7
 let babyS=-.55,babyX=1.08,babyMode=0,greeting=0
 let ready=false
 const state={hazards,holes,locks,checkpoint:1,done:0}
 // Early crossings teach one verb. Later ones add a readable decision in
 // the same footprint, so the pace does not depend on a longer runway.
 const level=K.level||1
 const flood=level>=6&&level<=10,storm=level>=21&&level<=25
 const family=level===17&&escort,burning=level===27
 const forks=chase&&level>=13
 const lanes=forks?[1,level===18?1:-1,level===20?-1:1].map(d=>sign*d*1.87):[]
 // Each siding branches and rejoins before the next cargo pile.
 function siding(s,i){
   const offset=s-locks[i]
   return ease((offset+10)/8)*(1-ease((offset-4)/5.6))
 }
 function cartX(s){return lanes.reduce((x,lane,i)=>x+lane*siding(s,i),0)}
 const escapeHops={
   14:[32.1,63.5],19:[31.9,64.4,90.5],25:[31.9,64.4,90.5],
   27:[31.9,63.7,90.5],28:[19.9,47.9,64.1,90.5]
 }
 const hops=escape?(escapeHops[level]||[]):burning&&chase?[28.8,47,74.6]:[]
 const barriers=[],surges=[]
 let courseTime=0,bolt
 const charged=()=>storm&&courseTime%3.3<1.35
 Object.assign(state,{lanes,hops,level})
 const progress=()=>{state.done=done;state.checkpoint=checkpoint;p.progress=clamp(p.s/finish,0,1)}
 const ping=()=>{note(523,554,.18,.1);note(783,834,.22,.25,.11)}
 const rod=(parent,c,x,y,s,r,len)=>mesh(parent,tube,c,x,y,s,r,len,r)
 const cross=(parent,c,x,y,s,w,d)=>{
   for(const a of [-1,1])stick(parent,c,x+a*w,y,s-d,x,y,s+d,.094)
 }
 const arrow=(x,z)=>{for(const h of [0,.39])cross(fixed,honey,x,.046,z+h,.42,.23)}
 const light=(parent,x,y,s,c,r=.78)=>{
   const bulb=group(parent,x,y,s)
   mesh(bulb,gem,c,0,0,0,.25,.44,.25)
   glimmer(bulb,r,c);return bulb
 }
 function stone(parent,x,z,w,h,c){
   box(parent,c,x,h*.5-.15,z,w,h,w)
   for(const a of [0,1])box(parent,0xb19464,x,.02+(h-.21)*a,z,w*1.23,.21,w*1.23)
   box(parent,0xa99170,x,h*.83,z,w*1.14,.11,w*1.14)
   mesh(parent,gem,honey,x,h*.61,z-w*.495,.24,.48,.057)
 }
 // Segmented stone paving falls by actual distance behind the runner.
 function deck(a,b){
   const n=Math.ceil((b-a)/(escape?2:.83))
   const span=(b-a)/n
   for(let j=0;j<n;j++){
     const z=a+(j+.5)*span
     if(escape){
       const panel=group(scene,0,0,z)
       panel.userData.scenery=true
       for(let i=-2;i<=2;i++)box(panel,[0x80604a,0x8a795d,0x967f60,0x78694e][(i+2+3*j+salt)%4],i*1.51,-.28,0,1.485,.56,span-.032)
       for(const side of [-1,1]){
         box(panel,honey,side*3.34,.01,0,.049,.025,span-.017)
         box(panel,0x465542,side*3.63,.041,0,.19,.13,span-.04)
       }
       batch(panel);panels.push({panel,z})
     }else{
       const color=[0x93582e,0xae7247,0x825431,0xba8351][j%4]
       box(fixed,color,.056*sin(j),-.13,z,7.43+.12*sin(j*3),.25,span-.028)
       for(const d of [-1,1]){
         box(fixed,0x483527,3.38*d,.002,z,.095,.024,.1)
         if(escort)box(fixed,0xddb670,3.45*d,.04,z,.17,.1,span-.04)
       }
     }
   }
 }
 let start=0
 for(const [a,b] of holes){
   deck(start,a)
   for(const x of [-2.39,0,2.39])arrow(x,a-2.4)
   for(const z of [a-.09,b+.09])box(fixed,honey,0,.022,z,7.46,.04,.16)
   start=b
 }
 deck(start,length+.3)
 if(forks){
   for(let z=0;z<length;z++){
     const i=locks.findIndex(stop=>abs(z+.5-stop)<10)
     for(const side of i<0?[0]:[-1,1]){
       const x=s=>side?side*1.87*siding(s,i):0
       const color=side&&side*lanes[i]>0?honey:rail
       for(const d of [-.8,.8])stick(fixed,color,x(z)+d,.06,z,x(z+1)+d,.06,z+1,.13)
     }
   }
   for(const [i,x] of lanes.entries())for(const back of [3,6])arrow(x,locks[i]-back)
 }else if(chase)for(const d of [-1,1]){
   for(const z of [.8,2.63]){
     box(fixed,rail,d*z,.03,length/2,.113,.09,length)
     box(fixed,0x9a9886,d*z,.082,length/2,.13,.022,length)
   }
 }
 for(let j=0;j<length/3.7;j++){
   const z=2+j*3.7
   for(const side of [-1,1]){
     const x=3.71*side
     if(escape){
       if(!(j%2))stone(fixed,x,z,.55,1.12+1.99*abs(cos(j*2+side)),0x6a5948)
       continue
     }
     rod(fixed,ink,x,-.5,z,.24,2.92)
     for(const h of [.66,.77])rod(fixed,0xd3ab62,x,h,z,.278,.082)
     for(const h of [.35,.77])for(const d of [0,1]){
       const mid=z+1.85*d,off=.14*d
       stick(fixed,chase?0x463426:0x965926,x,h-off,mid,x,h-.14+off,mid+1.85,.067)
     }
     if(escort&&j%3===0)light(scene,x,1.12,z,0xa1ffd4,.82)
   }
 }
 for(const side of [-1,1]){
   const x=3.46*side
   stone(fixed,x,finish,.65,3.85,0x6b6249)
   light(scene,x,3.89,finish,honey,1.27)
   for(let i=0;i<3;i++)mesh(fixed,gem,teal,x,1.2+i*.54,finish-.34,.32,.44,.08)
 }
 arrow(0,finish-2.2)
 function crate(parent,x,z,h){
   const w=1.37
   box(parent,0x874921,x,h/2,z,w,h,1.05)
   for(const d of [-1,1]){
     box(parent,0xc88e51,x+d*.59,h/2,z-.545,.14,h,.105)
     box(parent,0xe5a960,x,h/2+d*(h/2-.073),z-.555,w,.14,.108)
     stick(parent,0xb97a45,x+d*.55,.12,z-.532,x-d*.55,h-.12,z-.532,.117)
   }
   box(parent,red,x,h-.16,z-.619,1.3,.12,.022)
 }
 // Each tall barrier leaves a full lane. Warnings are on the approach side.
 for(const [i,h] of hazards.entries()){
   if(escort)continue
   const side=h.side
   if(chase){
     h.load=group(scene,0,0,h.s)
     for(let j=0;j<3;j++)crate(h.load,(j*1.405+.1)*side,0,1.39+.49*((j+i)%2))
     batch(h.load)
   }else{
     const col=group(fixed,1.54*side,.91,h.s)
     col.rotation.z=PI/2
     for(let j=-2;j<=2;j++)rod(col,j%2?0x947352:0xab8c68,0,j*.925,0,1.97,.916)
     for(const d of [-1,1])rod(col,0xd7a04e,0,d*1.8,0,2.047,.095)
     for(let j=0;j<9;j++)mesh(fixed,gem,0x90755a,(side*.19+side*(j%4))*.78,.16,h.s-1.1+.23*sin(j),.47,.4,.54)
   }
   for(let j=0;j<4;j++)box(fixed,red,j*.79*side,.046,h.s-1.62,.56,.045,.17).rotation.y=.48
   arrow(-2.1*side,h.s-2.9)
 }

 if(chase){
   cart=group(scene,0,0,cartS)
   if(storm){
     bolt=group(cart,0,2.93,-1.25)
     for(const d of [-1,1])stick(bolt,0xa1ffff,0,0,0,d*.37,d*.63,0,.14)
     stick(bolt,0xa1ffff,-.37,0,0,.37,0,0,.16)
     batch(bolt)
     glimmer(bolt,2.62,0x66bbff)
   }
   const wagon=group(cart)
   for(const d of [-1,1]){
     for(const j of [-1,1]){
       const axle=group(cart,d*.81,.41,j*.97)
       wheels.push(axle)
       for(const [c,diam,x] of [[ink,.73,0],[rail,.57,.1],[honey,.23,.192]]){
         rod(axle,c,d*x,0,0,diam,.21).rotation.z=PI/2
       }
       box(axle,ink,d*.249,0,0,.059,.065,.42)
       batch(axle)
       box(wagon,0xa27042,d*.993,1.61,j*1.14,.14,1.91,.14)
     }
     for(let i=-3;i<=3;i++)rod(wagon,rail,d*.99,1.61,i*.29,.064,1.91)
     for(const y of [.65,2.57])box(wagon,0xdb8f38,0,y,d*1.17,2.21,.135,.16)
     box(wagon,red,d*.85,.69,-1.32,.34,.18,.084)
   }
   box(wagon,0x532e20,0,.59,0,2.26,.32,2.65)
   box(wagon,0x386955,0,2.65,0,2.31,.195,2.65)
   box(wagon,0x64533b,0,1.03,1.54,1.8,.71,.85)
   rod(wagon,rail,.62,1.89,1.75,.26,1.27)
   rod(wagon,ink,.62,2.51,1.75,.4,.22)
   for(let i=-3;i<=3;i++)rod(wagon,ink,i*.265,1.6,1.14,.063,1.9)
   batch(wagon)
   groundShadow(cart,0,0,4.27,4.28)
   door=group(cart,0,0,-1.18)
   for(let i=-3;i<=3;i++)rod(door,rail,i*.263,1.6,0,.056,1.82)
   box(door,rail,0,1.23,0,1.95,.128,.104)
   batch(door)
   for(let i=-1;i<=1;i++){
     const key=group(cart,i*.56,1.23,-1.27)
     box(key,honey,0,0,0,.383,.385,.13)
     box(key,ink,0,0,-.068,.065,.16,.029)
     for(const d of [-1,1])rod(key,honey,d*.11,.23,0,.065,.17)
     box(key,honey,0,.32,0,.26,.059,.059)
     batch(key)
     catches.push(key)
   }
   halo=light(cart,0,3.37,0,honey,1.51)
   animal=beast(scene,0,cartS,[3,8,26][salt%3])
   animal.scale.setScalar(.73)
   for(let i=0;i<7;i++)debris.push(oval(cart,0xbab89c,0,0,0,.5,.5,.5))
 }else if(escape){
   // High lintels leave the chase camera clear, including portrait jumps.
   // The carved sun over each arch echoes the gold stripes marking the gaps.
   for(const [i,f] of [.17,.57,.933].entries()){
     const z=length*f
     const h=6.81+.58*(i%2)
     for(const side of [-1,1]){
       const x=side*4.08
       stone(fixed,x,z,1.07,h,0x6d6851)
       for(let j=0;j<3;j++){
         const y=h-.32-j*.54
         box(fixed,0x978363,x-side*(.66-.16*j),y,z,.91,.48,1.05)
         mesh(fixed,gem,honey,x,y,z-.565,.34,.412,.13)
       }
       for(let j=0;j<4;j++)box(fixed,0x3f7464,x,1.55+j*.45,z-.55,.52,.19,.09).rotation.z=PI*.23
       light(scene,x,2.31,z-.86,0xff914b,1.37)
     }
     box(fixed,0x736348,0,h+.12,z,9.92,.58,1.53)
     box(fixed,0x475a34,0,h+.51,z,10.12,.21,1.83)
     for(let j=-6;j<=6;j++)box(fixed,0xb49d6a,.64*j,h+.12,z-.78,.45,.3,.14)
     rod(fixed,ink,0,h+.08,z-.91,1.412,.23).rotation.x=PI/2
     rod(fixed,honey,0,h+.08,z-1.04,1.15,.22).rotation.x=PI/2
     mesh(fixed,gem,0x51543c,0,h+.08,z-1.19,.66,.93,.16)
   }
   // A pair of golden lips bordering each opening make its exact width readable.
   for(const [a,b] of holes){
     for(const side of [-1,1]){
       for(const z of [a-.36,b+.36]){
         box(fixed,ink,side*3.38,.31,z,.31,.63,.45)
         light(scene,side*3.38,.73,z,honey,1.14)
       }
     }
   }
   for(let i=0;i<18;i++)debris.push(mesh(scene,gem,i%2?0xb49c78:0x68503a,0,0,0))
 }else{
   for(const h of hazards){
     const x=h.side*2.4
     h.switchX=x
     h.switchS=h.s-2.18
     h.open=0
     h.lever=group(scene,x,.88,h.switchS)
     rod(fixed,ink,x,.34,h.switchS,.51,.73)
     rod(fixed,honey,x,.69,h.switchS,.62,.135)
     box(h.lever,0xab541e,0,0,0,.182,.694,.189)
     box(h.lever,honey,0,.397,0,.73,.153,.223)
     h.light=light(scene,x,1.96,h.switchS,honey,1.46)
     h.net=group(scene,0,0,h.s)
     for(const d of [-1,1]){
       rod(fixed,ink,d*3.51,1.07,h.s,.24,2.16)
       rod(fixed,honey,d*3.51,2.1,h.s,.304,.18)
       for(let j=0;j<9;j++)stick(h.net,0xe4c690,-3.548+j*.79,.93-.84*d,0,-2.758+j*.79,.93+.84*d,0,.049)
     }
     for(const y of [.094,.93,1.77])box(h.net,red,0,y,0,7.13,.079,.071)
     mesh(h.net,gem,red,0,1.04,0,.68,.78,.27)
     batch(h.net)
     arrow(x,h.switchS-2.59)
   }
   const kind=K.level?K.level-1:[6,4,26,8][salt%4]
   animal=beast(scene,babyX,babyS,kind)
   animal.scale.setScalar(.62)
   animal.rotation.y=PI
   adult=beast(scene,1.84,finish+.97,kind)
   adult.scale.setScalar(1.12)
   groundShadow(scene,1.84,finish+.97,2.51,2.13)
   spark=light(scene,0,1.55,0,teal,1.13)
   shadow=group(scene)
   groundShadow(shadow,0,0,1.66,1.43)
 }
 // Each short obstacle is one moving batch. Its warning stays on the
 // deck, even while a rock is descending or a live wire is grounded.
 const hurdle=burning?'불길':storm?'전선':level===19?'통나무':'낙석'
 for(const z of hops){
   const g=group(scene,0,0,z)
   for(const side of [-1,1]){
     arrow(side*1.6,z-2.2)
     box(fixed,honey,side*3.18,.12,z,.29,.29,1.06)
   }
   if(storm){
     for(let j=-8;j<8;j++){
       const y=i=>.42+.16*sin(i*4)
       stick(g,0x9fffff,j*.46,y(j),0,(j+1)*.46,y(j+1),0,.115)
     }
     for(const d of [-1,1])rod(fixed,ink,d*3.55,.47,z,.26,.95)
   }else if(burning||level===19){
     stick(g,burning?0x472a23:0x74432b,-3.7,.29,0,3.7,.29,0,.55)
     for(let j=-9;j<=9;j++){
       const h=.97+.48*sin(j*17)
       if(burning){
         mesh(g,gem,0xff6223,j*.4,.59,0,.67,h,.51).rotation.z=.25*sin(j*3)
         mesh(g,gem,0xffce49,j*.4,.43,-.23,.42,h*.67,.28)
         mesh(g,gem,0xff9b31,j*.4,.49+h*.7,0,.063,.14,.061)
       }else{
         stick(g,0x593324,j*.4,.19,0,j*.4+.24,.41+h*.32,.13,.11)
         oval(g,0x788639,j*.4+.24,.4+h*.32,.13,.46,.19,.31)
       }
     }
   }else for(let j=-5;j<=5;j++)mesh(g,gem,0xbd8864,j*.7,.27,.1*sin(j),1.09,.87+.26*sin(j*3),.88)
   batch(g)
   if(burning||storm)for(const x of [-3,-1.5,0,1.5,3]){
     glimmer(group(g,x,.54,-.26),burning?3.21:1.87,burning?0xff741c:0x63ccff)
   }
   barriers.push({g,z})
 }
 if(flood){
   // A shallow crest crosses the boards, without covering the gap markers.
   for(const d of [-1,1]){
     const g=group(scene)
     for(let i=-8;i<=8;i++){
       const x=i*.46
       oval(g,0x269d9f,x,-.07,.21*sin(i),.97,.44,1.43)
       oval(g,0xd2ffff,x,.1,.28+.21*sin(i),.73,.16,.32)
       mesh(g,gem,0xafffee,x,.35+.19*sin(47*i),.26,.075,.15,.085)
     }
     batch(g)
     surges.push({g,d})
   }
 }
 if(family||storm&&escort)for(const h of hazards){
   const guard=group(scene,h.switchX,0,h.switchS)
   if(family){
     // Lower the fronds over the waiting calf when the player calls it in.
     for(let i=-3;i<=3;i++){
       const leaf=oval(guard,i%2?0x239164:0x81bf59,h.side*(1+i*.19),1.03+i*.22,-1.36,.57,.18,2.39)
       leaf.rotation.z=h.side*.84
       leaf.rotation.x=.18
     }
   }else{
     for(let i=0;i<6;i++){
       const x=j=>j===0||j===6?0:.22*(j%2?-1:1)
       stick(guard,0x8fdcff,x(i),1+i*.36,0,x(i+1),1.36+i*.36,0,.102)
     }
   }
   batch(guard)
   h.guard=guard
 }
 batch(fixed)

 const near=(s,back,ahead)=>s-p.s>=-back&&s-p.s<ahead
 const direction=side=>side<0?'A 왼쪽':'D 오른쪽'
 const walk=escort?3.34:escape?3.76:3.98
 const run=escort?4.71:escape?4.47:5.35
 const duration=.858,arcHeight=5.92,clearance=.51,halfWidth=.42,lip=.16
 // Solve y = arcHeight * u * (1-u) at the top edge of a solid obstacle.
 // The runner must already be above it at entry and still clear it at exit.
 const rise=duration*(1-Math.sqrt(1-4*clearance/arcHeight))/2
 const inputGrace=hard?0:.12
 const cartPace=easy?2.6:hard?3.44:3.04,cartBoost=7.66,cartGap=4.31
 function jumpSpeed(forward){
   if(!chase||done===3)return forward
   // The cart caps our travel even at a sprint. Account for any remaining
   // boost and room to catch up before we descend past the fire.
   const span=duration-rise-.04
   const distance=cartS-cartGap-p.s+cartPace*span+(cartBoost-cartPace)*min(span,boost)
   return min(forward,distance/span)
 }
 let takeoff=0
 function jumpHint(distance,forward,width=0){
   const obstacle=width?'발판 틈':hurdle
   const climb=width?0:rise
   const farEdge=width?width-lip:halfWidth
   const nearEdge=width?0:halfWidth
   // A small margin at each edge covers simulation steps and frame rounding.
   const earliest=forward*(duration-climb-.04)-farEdge
   const latest=nearEdge+forward*(climb+.018)
   if(forward<=0||earliest-latest<forward*.1){
     p.hint=obstacle+' · 정면으로 달리세요'
   }else if(distance>earliest+forward*inputGrace){
     p.jumpCue='prepare'
     p.hint=obstacle+' · 점프 준비'
   }else if(distance>=latest){
     p.jumpLead=max(0,(distance-earliest)/forward)
     p.jumpCue='now'
     p.hint=obstacle+' · 지금 Space!'
   }else{
     p.hint=obstacle+' · 발밑 주의'
   }
 }
 const point=s=>{checkpoint=max(checkpoint,s)}
 function reset(){
   Object.assign(p,{x:0,s:checkpoint,y:0,yaw:0,moving:false,air:false,hint:'',jumpCue:'',jumpLead:0,queued:0})
   started=false;failed=false;courseTime=clock=boost=jumpTime=takeoff=0
   if(family&&hazards[done])hazards[done].cover=false
   cartS=checkpoint+9
   front=checkpoint-7
   babyS=checkpoint-1.55
   babyX=1.08
   if(chase&&done===3)release=5
   progress()
   draw()
 }
 function hit(reason){
   p.jumpCue=''
   p.queued=p.jumpLead=0
   failed=true
   K.hurt(reason,reset)
 }
 function chaseStep(dt,input){
   if(started){
     const prev=cartS
     cartS+=dt*(done===3?7.2:boost>0?cartBoost:cartPace)
     // Brake under the tram wire. A timed stop cannot skip a lock.
     if(charged()&&done<3&&cartS>=locks[done])cartS=max(prev,locks[done])
     boost=max(0,boost-dt)
     if(done===3)release+=dt
     if((clock+=dt)>(boost>0?.14:.286)&&cartS-p.s<11){
       noise(560,.091,.089);note(114,53,.061,.133);clock=0
     }
   }
   if(done===3){p.hint='수레의 동물을 구했어요!  금빛 기둥까지 달리세요';return}
   p.s=min(p.s,cartS-cartGap)
   const gap=cartS-p.s
   if(gap>(easy?22:hard?16:18.5)||cartS>length+1)return hit('수레가 너무 멀어졌어요. Shift로 바짝 따라붙으세요.')
   if(forks&&cartS>locks[done]+7.2)return hit('수레가 갈림길을 지났어요. 금빛 선로에서 E로 자물쇠를 푸세요.')
   const close=gap<(easy?6.37:hard?4.88:5.51)
   const align=forks?abs(p.x-lanes[done])<(easy?1.51:hard?.99:1.26):abs(p.x)<1.73
   const reachable=cartS>=locks[done]&&boost===0
   ready=reachable&&close&&align&&!charged()
   if(ready&&(input.act||input.hold)){
     done++
     point(locks[done-1]-3)
     ping()
     noise(1490,.18,.21)
     msg(done===3?'철창이 열렸어요!':'철창 잠금 해제  '+done+' / 3',1.32)
     boost=1.65
     ready=false
     p.hint=done===3?'금빛 기둥까지 달리세요':'다음 잠금장치를 쫓으세요'
     return
   }
   p.hint=ready?'E 자물쇠 풀기':!close?'W + Shift  수레를 쫓으세요':!align?(forks?direction(lanes[done])+' 금빛 선로로 이동':'가운데로 이동해 수레에 붙으세요'):charged()?'번개가 멎으면 E로 자물쇠 풀기':'E를 누른 채 철창을 따라가세요'
 }
 function escapeStep(dt){
   if(started)front=max(front+(easy?2.39:hard?3.76:3.11)*dt,p.s-(easy?9:hard?4.57:6.13))
   if(front>p.s-.32)return hit('다리가 무너졌어요. Shift로 달리면 시간을 벌 수 있어요.')
   p.hint=front>p.s-3?'Shift  뒤가 무너져요!':'W + Shift  금빛 기둥까지 탈출하세요'
   for(const [a,b] of holes){
     if(p.s>a+lip&&p.s<b-lip&&!p.air)return hit('틈에 빠졌어요. 금빛 신호에 맞춰 앞으로 달리며 뛰세요.')
     if(p.s>b+1.21&&!p.air)point(b+1.21)
   }
 }
 function escortStep(dt,input){
   for(let i=0;i<done;i++)hazards[i].open=min(1,hazards[i].open+dt*4)
   const h=hazards[done],gap=p.s-babyS
   p.s=min(p.s,babyS+4.1)
   const target=family&&h?.cover?h.switchX:clamp(p.x*.6+1.07,-2.61,2.61)
   babyX+=clamp(target-babyX,-3.14*dt,3.14*dt)
   const follow=clamp((gap-1.26)*3.24,-2.76,hard?2.78:easy?3.43:3.05)
   babyS+=follow*dt
   babyMode=abs(follow)/3.25
   const instruction=family?'금빛 손잡이에서 잎으로 아기를 지켜요':'빛나는 손잡이로 그물을 내리세요'
   p.hint=gap>3.72?'아기가 따라오고 있어요':h?instruction:'아기와 함께 금빛 기둥까지 가세요'
   if(!h)return
   const radius=easy?2.12:hard?1.53:1.87
   const close=hypot(p.x-h.switchX,p.s-h.switchS)<radius
   if(near(h.s,0,10)){
     if(family)p.hint=direction(h.side)+' 손잡이로 이동 · 잎으로 아기 보호'
     else p.hint=close?'E  그물 내리기':direction(h.side)+' 손잡이로 이동'
   }
   // Safe pockets beside the lever let the player shield the calf, or
   // wait out a discharge. Neither interaction requires holding a key.
   if(family&&close){
     p.s=min(p.s,h.switchS+.21)
     if(input.hold||input.act)h.cover=true
     p.hint=h.cover?'아기가 잎 아래로 올 때까지 기다려요':'E  잎으로 아기 지키기'
     if(!h.cover||gap>1.51||abs(babyX-h.switchX)>.49)return
   }else if(family)h.cover=false
   if(storm&&close&&charged()){
     p.s=min(p.s,h.switchS+.1)
     p.hint='번개가 멎으면 금빛 손잡이를 당기세요'
     return
   }
   if(close&&(input.hold||input.act||h.cover)){
     done++
     point(h.switchS)
     ping();noise(850,.16,.32)
     msg((family?'아기가 안전해요  ':'그물이 내려갔어요  ')+done+' / '+hazards.length,1.18)
   }else if(p.s>=h.s-.43)return hit(family?'금빛 손잡이에서 잎을 펼쳐 아기를 지켜 주세요.':'그물이 길을 막아요. 빛나는 손잡이 옆에서 E를 누르세요.')
 }
 function complete(){
   finished=true
   p.progress=1
   K.done()
 }
 function greet(dt){
   greeting+=dt
   const mix=ease(greeting/.94)
   babyS+=(finish+.44-babyS)*min(1,dt*4)
   babyX+=(1.05-babyX)*min(1,dt*4)
   babyMode=1-mix
   p.moving=false
   p.hint='가족이 다시 만났어요!'
   if(greeting>=1.44)complete()
 }
 function step(dt,input){
   if(finished||failed)return
   time+=dt
   if(greeting>0)return greet(dt)
   const wave=flood&&started&&abs(courseTime%2.15-1.075)<.17
   // Retain a single early tap only at the start of a gold prompt. Once
   // takeoff is safe, respond immediately. Never jump on an unprompted timer.
   if(input.dz<=0)p.queued=0
   else if(input.jump&&p.jumpLead>dt&&!p.air)p.queued=inputGrace
   const launch=(input.jump||p.queued>0)&&(!p.queued||p.jumpLead<=dt||p.queued<=dt)
   p.queued=max(0,(p.queued||0)-dt)
   p.jumpCue='';p.jumpLead=0
   // The wave affects ground speed only. Carry forward momentum through
   // sideways steering in midair, but release it when the player lets go.
   const forward=input.dz*(input.sprint?run:walk)
   if(!p.air||input.dz<=.25)takeoff=0
   const speed=takeoff>0?max(takeoff,forward):forward*(wave&&!p.air?.79:1)
   const oldX=p.x,oldS=p.s
   p.x=clamp(p.x+input.dx*5.07*dt,-3.12,3.12)
   p.s=clamp(p.s+speed*dt,max(1,checkpoint-1.21),finish)
   if(launch&&!p.air){
     p.queued=0
     if(escape||hops.length)takeoff=max(0,forward)
     jumpTime=duration
     note(163,297,.093,.19)
   }
   jumpTime=max(0,jumpTime-dt)
   p.air=jumpTime>0
   const arc=jumpTime/duration
   p.y=arcHeight*arc*(1-arc)
   if(p.s>checkpoint+.16)started=true
   if(started){
     const live=charged()
     courseTime+=dt
     if(storm&&live!==charged()){
       if(live)noise(91,.27,.36)
       else note(735,879,.13,.18)
     }
     if(wave&&abs(courseTime%2.15-1.075)>=.17)noise(690,.087,.38)
   }
   if(chase)chaseStep(dt,input)
   if(escape)escapeStep(dt)
   if(escort)escortStep(dt,input)
   if(failed)return
   let nextTurn=Infinity
   if(!escort)for(const h of hazards){
     if(near(h.s,1.03,9.1)){
       if(near(h.s,1.03,1.02)&&h.side*p.x>-1.135){
         return hit((escape?'쓰러진 기둥':'화물 상자')+'과 부딪쳤어요. '+direction(-h.side)+'으로 피하세요.')
       }
       nextTurn=h.s
       p.hint=direction(-h.side)+(escape?'으로 기둥 피하기':'으로 화물 피하기')
     }
     if(escape&&p.s>h.s+2.27)point(h.s+2.27)
   }
   // A farther pillar must not hide the jump signal for a nearer gap.
   for(const [a,b] of holes){
     if(!p.air&&a<nextTurn&&near(a,0,8)){
       jumpHint(a-p.s,forward,b-a)
       nextTurn=a
     }
   }
   for(const barrier of barriers){
     const z=barrier.z
     // Give runners who enter on a dark wire time to clear it.
     if(storm){
       if(abs(p.s-z)>1.68)barrier.safe=false
       else if(!charged())barrier.safe=true
     }
     if(abs(p.s-z)<halfWidth&&p.y<clearance&&(!storm||charged()&&!barrier.safe)){
       return hit(hurdle+'에 걸렸어요. 금빛 신호가 뜨면 점프하세요.')
     }
     if(escape&&p.s>z+1.21&&!p.air)point(z+1.21)
     if(z<nextTurn&&near(z,0,6.4)&&!p.air){
       if(storm&&(!charged()||barrier.safe))p.hint=barrier.safe?'전선이 내려갔어요 · 통과':'전선이 올라오면 점프 준비'
       else jumpHint(z-p.s,jumpSpeed(forward))
     }
   }
   if(p.queued>0)p.hint='도약!'
   const vx=p.x-oldX,vz=p.s-oldS
   p.moving=abs(vx)+abs(vz)>dt*.04
   const yaw=Math.atan2(-vx,vz)
   if(p.moving)p.yaw+=Math.atan2(sin(yaw-p.yaw),cos(yaw-p.yaw))*min(1,dt*13)
   progress()
   p.status=chase?'자물쇠  '+done+' / 3'+(done<3?'  ·  '+Math.ceil(cartS-p.s)+'m':''):escort?(family?'아기 보호  ':'그물  ')+done+' / '+hazards.length:'남은 거리  '+Math.ceil(finish-p.s)+'m'
   if(escape&&!started&&checkpoint>1)p.status='안전 지점 · '+p.status
   if(wave)p.status+='  ·  급류'
   if(storm)p.status+=charged()?'  ·  ⚡ 감전 위험':'  ·  안전'
   if(escape&&started&&(clock+=dt)>.46){
     clock=0
     noise(84,.17,.54)
   }
   if(p.s>=finish-.035&&(escape||chase&&done===3||escort&&done===4&&babyS>finish-2.17)){
     if(escort){
       if(p.air)return
       ping()
       note(990,1046,.12,.37,.31)
       greet(dt)
     }else complete()
   }
 }

 function draw(){
   for(const {g,z,safe} of barriers){
     g.visible=z>p.s-4&&z<p.s+58
     if(burning)g.scale.y=K.calm?1:1+.12*sin(time*11+z)
     else if(storm){
       const live=charged()&&!safe
       g.position.y=live?0:-.43
       g.scale.y=live?1:.73
       if(live&&K.lightning!==false&&!K.calm)g.position.z=-z+.057*sin(time*24)
     }else if(level===19)g.rotation.z=.45*(1-ease((p.s-z+12)/6))
     else g.position.y=6*(1-ease((p.s-z+13)/7))
   }
   for(const {g,d} of surges){
     const t=(courseTime/4.3+(d>0?.75:.25))%1
     g.position.set(0,-1.3*(1-ease((.5-abs(t-.5))*6)),-p.s+24*(t-.5))
   }
   if(chase){
     cart.position.z=-cartS
     cart.position.x=cartX(cartS)
     cart.rotation.y=-Math.atan((cartX(cartS+.1)-cartX(cartS-.1))*5)
     cart.position.y=.014*sin(cartS*8)
     cart.visible=cartS<length-.3
     for(const axle of wheels)axle.rotation.x=-cartS/.365
     door.position.y=1.89*ease(release/.43)
     halo.visible=done<3&&!charged()
     if(bolt)bolt.visible=done<3&&charged()
     halo.position.y=3.14+.12*sin(time*4)
     halo.scale.setScalar(ready?1.53:1.03)
     for(let i=0;i<catches.length;i++)catches[i].visible=i>=done
     for(let i=0;i<debris.length;i++){
       const t=(time*.59+i/debris.length)%1
       const puff=debris[i]
       puff.position.set(.62+.21*sin(8*t),2.67+t*1.54,-1.75+1.61*t)
       puff.scale.setScalar(.57*sin(t*PI))
     }
     for(const h of hazards){
       // The load falls from the side after the wagon has passed it.
       const t=ease((cartS-h.s-1.47)/1.63)
       h.load.visible=t>0
       h.load.position.x=(1-t)*h.side*3.8
       h.load.position.y=(1-t)*2.43
       h.load.rotation.z=(1-t)*h.side*.47
     }
     const jump=clamp((release-.17)/.78,0,1)
     const runOut=max(0,release-.95)
     animal.position.set(cart.position.x*(1-jump)+2.02*sign*ease(jump),.77*(1-jump)+.93*sin(jump*PI)+.04,-cartS+4.86*jump+5*runOut)
     animal.rotation.y=sign*PI*ease(runOut/.62)
     animal.visible=release<4
     animal.pose(time,release>0?1:.24)
   }else if(escape){
     for(const {panel,z} of panels){
       const t=clamp((front-z+.89)/3.24,0,1)
       const shake=K.calm?0:clamp((front-z+6)/6,0,1)*.078*sin(time*14+z)
       panel.visible=t<1
       panel.position.y=-5*t*t-abs(shake)
       panel.rotation.x=t*1.15
       panel.rotation.z=.55*t*sin(z)+.42*shake
     }
     for(let i=0;i<debris.length;i++){
       const t=(time*1.24+.079*i)%1
       const chip=debris[i]
       chip.position.set(3.45*sin(32*i),4.51*t-5.14*t*t,-front+2.44*t-4.13)
       chip.rotation.x=4*t+i
       chip.scale.setScalar(.32*sin(PI*t))
     }
   }else{
     for(let i=0;i<hazards.length;i++){
       const h=hazards[i]
       h.lever.rotation.x=.57-1.67*h.open
       h.net.scale.y=max(.03,1-h.open)
       h.light.visible=i>=done&&!charged()
       if(h.guard){
         h.guard.visible=family?!!h.cover&&i===done:i>=done&&charged()
         if(family)h.guard.position.z=-p.s
         if(storm&&K.lightning!==false&&!K.calm)h.guard.rotation.y=.33*sin(17*time)
       }
       h.light.position.y=1.96+.114*sin(time*5+h.s)
     }
     const reunion=ease((p.s-finish+4)/3)
     animal.position.set(babyX,.031,-babyS)
     animal.rotation.y=PI+.15*sin(time*7)*babyMode-.6*reunion
     animal.pose(time,babyMode)
     adult.pose(time,.03)
     adult.rotation.y=-.26-.61*reunion
     adult.rotation.x=-.145*sin(PI*ease(greeting/1.41))
     shadow.position.copy(animal.position)
     spark.position.set(babyX,1.43+.09*sin(time*4),-babyS)
     spark.visible=p.s-babyS>2.68
   }
 }
 function view(cam){
   draw()
   const portrait=clamp((1.03-cam.aspect)*1.54,0,1)
   const shake=escape&&!K.calm?clamp((front-p.s+5)*.007,0,.03):0
   const sway=K.calm?0:sin(time*35)*shake
   const focus=ease(greeting/1.25)
   const along=escort?7.18-2.25*focus:5.89
   cam.position.set(p.x*.51+sway+3.19*focus,4.48+(escort?.76:0)-2.54*focus+p.y*.26+1.16*portrait+sway,-p.s+along+portrait*1.39)
   cam.lookAt(p.x*.44*(1-focus)+1.34*focus,.74+p.y*.187,-p.s-(escort?2.66-2*focus:3.57))
 }
 draw()
 return {step,view,state}
}
