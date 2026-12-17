// The last three knocks. All cues run on the scene clock so pause, reduced
// motion and a skipped ending never leave an animation or a timer running.
export function epilogue(K){
 const {T,p,world,group,mesh,box,stick,batch,glimmer,groundShadow,gem,tube,note,noise,calm}=K
 const {PI,sin,cos,min,max}=Math
 const clamp=x=>min(1,max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x))
 const mix=(a,b,u)=>a+(b-a)*u
 let seed=K.seed>>>0
 const rng=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 const own=o=>(K.garbage.push(o),o)
 const brass=0xeab253,red=0xbe3021,moss=0x65903c
 const warm=own(new T.MeshBasicMaterial({color:0xffed98}))
 const rock=own(new T.DodecahedronGeometry(.5))
 const circle=own(new T.CylinderGeometry(.5,.5,1,64))
 const land=group(world)
 land.userData.scenery=true
 // A little island above the river, reached by a woven footbridge.
 mesh(land,circle,0x5b4329,0,-.71,12.45,9.6,1.31,10.4)
 mesh(land,circle,moss,0,-.11,12.45,9.55,.21,10.36)
 mesh(land,circle,0xab864e,0,-.046,12,5.84,.1,6.8)
 mesh(land,circle,0xc59b60,0,-.038,12,5.36,.1,6.3)
 for(let j=0;j<31;j++){
   const a=j*PI*2/31
   box(land,brass,2.77*sin(a),.01,12+3.27*cos(a),.13,.022,.13).rotation.y=PI/4-a
 }
 for(let j=0;j<15;j++){
   const s=3.65+j*.355,w=2.99+rng()*.26
   box(land,[0x764327,0x975a34,0xa36a3f,0x855633][j%4],0,-.068,s,w,.17,.331).rotation.y=.015*(rng()-.5)
   for(const side of [-1,1])mesh(land,tube,brass,side*1.19,.021,s,.059,.018,.059)
 }
 for(const side of [-1,1]){
   const x=side*1.41
   stick(land,0x4d321e,x,-.2,3,x,-.2,9,.25)
   for(let i=0;i<3;i++){
     const s=3.6+i*2.43
     stick(land,0x5e3625,x,-.55,s,x,.74,s,.15)
     mesh(land,tube,0xdbac72,x,.55,s,.19,.18,.19)
     mesh(land,gem,brass,x,.8,s,.22,.29,.22)
     if(i)for(let j=0;j<6;j++){
       const h=n=>.58-.25*sin(n*PI/6)
       stick(land,0xc79650,x,h(j),s-j*.405,x,h(j+1),s-(j+1)*.405,.058)
     }
   }
 }
 // River stones, broad foliage and orange flowers framing the group portrait.
 for(let i=0;i<60;i++){
   const a=i*PI/30,x=4.68*sin(a),s=12.45+5.07*cos(a)
   if(s<10&&Math.abs(x)<1.9)continue
   mesh(land,rock,0x586244,x,-.34,s,.78+rng()*.58,.73+rng()*.63,.95)
   const size=.43+rng()*.72
   for(let j=0;j<7;j++){
     const leaf=mesh(land,gem,[0x37853f,0x195738,0x9cbc36][j%3],x,.16,s,.3*size,.87*size,.13*size)
     leaf.rotation.set(.41+rng()*.69,a+2.4*j,0,'YXZ')
   }
   if(i%3===0)for(let j=0;j<5;j++){
     const flower=mesh(land,gem,j>2?0xffb515:0xf14523,x+.055*(j%2),.39+j*.071,s,.13,.23,.16)
     flower.rotation.z=.65*(j%2?1:-1)
   }
 }
 // A hollow tree stump with a scarlet cord like the thread in chapter two.
 const stump=group(land,0,0,12)
 mesh(stump,tube,0x653722,0,.46,0,.96,.92,.96)
 for(let j=0;j<22;j++){
   const a=2*PI*j/22,x=.44*sin(a),s=.44*cos(a)
   stick(stump,j%2?0x814629:0x9b5a32,x*1.22,0,s*1.22,x,.95,s,.13,true)
 }
 for(const [y,w,c] of [[.87,1.08,red],[.95,1.08,brass],[1.035,1.03,0x9d6037],[1.05,.86,0xeab579],[1.057,.58,0xc38a56],[1.064,.52,0xeab579]]){
   mesh(stump,circle,c,0,y,0,w,.084,w)
 }
 const signs=[]
 for(let i=0;i<3;i++){
   const x=(i-1)*.275,s=11.46+.055*Math.abs(i-1)
   mesh(land,gem,brass,x,.69,s,.294,.396,.144)
   const sign=group(world,x,.69,s-.061)
   mesh(sign,gem,warm,0,0,0,.197,.287,.139)
   glimmer(sign,.62,0xffbf28)
   signs.push(sign)
 }
 batch(land)
 const julia=K.human(world,.62,12.67,true)
 julia.rotation.y=PI-.52
 mesh(julia.limbs[2],tube,red,0,-.566,.05,.15,.062,.16)
 groundShadow(julia,0,0,1.45,1)
 const shade=groundShadow(world,0,1,1.4,1)
 const friends=[
   [0,-2.54,10.46],[19,2.54,10.46],
   [4,-2.32,13.21],[9,2.38,12.94],
   [6,-1.22,9.48],[26,1.22,9.48]
 ].map(([id,x,s],i)=>{
   const animal=K.beast(world,x,s,id)
   groundShadow(animal,0,0,id===4?2.9:1.79,id===4?2.42:1.64)
   return {animal,x,s,id,side:Math.sign(x),delay:.12+i*.097}
 })
 const halo=group(world,0,1.09,12)
 glimmer(halo,1.25,0xffc554)
 // A wave of fireflies leaves the drum on the last reply.
 const moteGeo=own(new T.BufferGeometry()),xyz=new Float32Array(3*96)
 const points=new T.Float32BufferAttribute(xyz,3)
 moteGeo.setAttribute('position',points)
 const motes=new T.Points(moteGeo,own(new T.PointsMaterial({color:0xffe992,size:.062,transparent:true,depthWrite:false})))
 motes.frustumCulled=false
 world.add(motes)
 let time=0,auto=false,arrived=false,taps=0,signal=0,hit=-10,call=-10,finish=Infinity,ended=false
 const cue=[.5,.85,1.54]
 function knock(reply,index){
   note(318,108,.28,.23,0,'sine',reply?-.26:.26)
   noise(1390,.095,.07,0,2)
   const f=[392,494,587.33][index]
   note(f,f,.13,.69,.07,'triangle')
 }
 function step(dt,input={}){
   if(ended)return
   time+=dt
   while(signal<3&&time>=cue[signal]){
     call=time;knock(false,signal++)
   }
   if(!arrived){
     if(input.act)auto=true
     const speed=auto?4.5:input.sprint?5.8:3.65
     const travel=auto?1:max(0,input.dz||0)
     p.s=min(11.3,p.s+dt*speed*travel)
     arrived=p.s>=11.3
     const approach=ease((p.s-8)/3.3)
     p.x=-.59*approach
     p.yaw=-.39*approach
     p.moving=!arrived&&travel>0
   }else if(input.act&&taps<3){
     hit=time;knock(true,taps++)
     if(taps===3)finish=time
   }
   const age=time-finish
   if(age>=0){
     p.yaw=mix(-.39,-PI+.22,ease((age-.44)/1.02))
     p.x=-.59-.19*ease((age-.4)/.8)
     if(age-dt<.48&&age>=.48)K.voice(0)
     if(age-dt<1.16&&age>=1.16)K.voice(9)
     if(age-dt<1.75&&age>=1.75){
       for(const [i,f] of [196,293.66,392,494,587.33,784].entries())note(f,f,.13,1.6,.13*i)
     }
   }
   p.progress=arrived?.4+.2*taps:.4*clamp((p.s-1)/10.3)
   p.status=taps===3?'숲의 답장':arrived?'노크 '+taps+' / 3':'친구들의 섬'
   p.hint=taps===3?'“잘 들려, Tom. 이번엔 모두의 목소리가.”':arrived?
     'E · 나무를 세 번 두드리세요　'+'●'.repeat(taps)+'○'.repeat(3-taps):auto?'Julia에게 다가가는 중':'↑ 또는 E · Julia에게 다가가기'
   if(age>=5.1){ended=true;K.done()}
 }
 function pose(h){
   const age=time-finish,reveal=ease((age-.55)/1.24)
   const reply=ease((p.s-9)/2.3)*(1-ease((age-.27)/.39))
   const strike=clamp(1-(time-hit)/.28)**2
   const lift=ease((age-1.08)/.53)*(1-ease((age-2.7)/.82))
   h.rotation.y=p.yaw
   h.neck.rotation.y=mix(h.neck.rotation.y,-.29,reply)+.13*lift
   h.limbs[2].rotation.x=mix(h.limbs[2].rotation.x,1.18-.55*strike,reply)+2.48*lift
   h.limbs[2].rotation.z=mix(h.limbs[2].rotation.z,.025,reply)+lift*(.54+.17*sin(9*time))
   h.bends[2].rotation.x=mix(h.bends[2].rotation.x,.89-.32*strike,reply)+.19*lift
   shade.position.set(p.x,.055,-p.s)
   const ask=clamp(1-(time-call)/.27)**2
   julia.position.set(.62+.21*reveal+.12*sin(PI*reveal),.022*Math.abs(sin(PI*4*reveal)),-12.67+1.31*reveal)
   julia.rotation.y=PI-.52+.4*reveal
   julia.neck.rotation.y=.15*sin(time*1.76)+.3*(1-reveal)
   julia.neck.rotation.x=-.11*ask+.05*sin(time*2.76)
   julia.limbs[2].rotation.x=mix(1.61-.4*ask,.13,reveal)
   julia.limbs[2].rotation.z=.057+.15*reveal
   julia.limbs[0].rotation.z=-.21-lift*(2.21+.19*sin(8*time))
   julia.limbs[1].rotation.x=.28*sin(PI*4*reveal)
   julia.limbs[3].rotation.x=-julia.limbs[1].rotation.x
   for(const {animal,x,s,side,delay} of friends){
     const ageIn=age-delay,u=ease(ageIn/1.35)
     animal.position.set(x+side*.89*(1-u),0,-s-1.56*(1-u))
     animal.rotation.y=-side*(.51-.32*u)
     if(ageIn>.98&&animal.greetedAt===undefined)animal.greetedAt=time
     animal.pose(time,4*u*(1-u))
   }
   signs.forEach((sign,i)=>{sign.visible=i<taps})
   halo.visible=!calm&&max(strike,ask)>.01
   halo.scale.setScalar(.6*max(strike,ask)+.35)
   motes.visible=!calm&&age>0
   if(motes.visible){
     for(let i=0;i<points.count;i++){
       const a=2.4*i+.45*age,u=clamp((age-i*.012)/3.68)
       const r=(3+1.4*sin(i))*ease(2*u)
       points.setXYZ(i,sin(a)*r,1.16+u*(3.8+2*cos(3*i))+.12*sin(a*5),-12+cos(a)*r)
     }
     points.needsUpdate=true
     motes.material.opacity=1-ease((age-2.7)/1.8)
   }
 }
 function view(cam){
   const age=time-finish,u=ease((age-.24)/2.15)
   const close=ease((p.s-6)/5.3),half=Math.tan(cam.fov*PI/360)*cam.aspect
   const distance=mix(max(5.1,2.2/half),max(4.19,1.76/half),close)
   // Look a little further down on narrow screens to separate the three rows.
   const narrow=clamp((1-cam.aspect)*2)
   const pull=max(6.1,3.69/half+1.38)
   const focus=mix(p.s+1.24,11.69,close)
   cam.position.set((calm?0:.66*close)*(1-u),mix(2.31,3.06+2.74*narrow,u),mix(-focus+distance,-11.52+pull,u))
   cam.lookAt(0,mix(1.24,1.14,u),-mix(focus,11.52,u))
 }
 step(0)
 return {step,pose,view}
}
