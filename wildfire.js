// Tom's wet-moss crossings (27-4). The poachers' moving net (29-3) uses
// the same sweep, take-off cues and collision bounds on a smaller course.
const {abs,sin,cos,max,min,hypot,PI}=Math
const clamp=(v,a,b)=>min(b,max(a,v))
const gravity=15
export const sweepJump=6.45

// Ground coordinates are (x,s) with positive s toward the end of the trail.
export function refuge(K,x,s,r){
 const {T,world,group,mesh,oval,garbage,glimmer}=K
 const root=group(world,x,0,s)
 const rim=new T.TorusGeometry(r,.043,6,48),disk=new T.CircleGeometry(r,48)
 const jade=new T.MeshBasicMaterial({color:0x42ffad})
 const moss=new T.MeshBasicMaterial({color:0x08bd72,transparent:true,depthWrite:false,opacity:.58})
 const dew=new T.MeshBasicMaterial({color:0xdaffb6})
 garbage.push(rim,disk,jade,moss,dew)
 mesh(root,disk,moss,0,.071,0).rotation.x=-PI/2
 mesh(root,rim,jade,0,.093,0).rotation.x=PI/2
 // A paw print is legible even without colour.
 oval(root,dew,0,.116,-.18,.79,.04,.55)
 for(let i=0;i<4;i++){
   const a=(i-1.5)*.73
   oval(root,dew,.59*sin(a),.116,.68*cos(a)-.15,.21,.04,.28).rotation.y=-a
 }
 const halo=glimmer(root,3.35,0x34fca2)
 halo.position.y=.24
 return {x,s,r,root,jade}
}

const vertex=`
 varying vec2 v;
 void main(){
   v=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
// Wind-sheared sheets of flame share their noise field with the hot coals.
// The leading and trailing edges stay straight to show the exact unsafe area.
const flames=`
 varying vec2 v;
 uniform float t;
 uniform float breeze;
 uniform bool upright;
 float hash(vec2 a){
   vec3 p=fract(vec3(a.xyx)*.1031);
   p+=dot(p,p.yzx+33.33);
   return fract((p.x+p.y)*p.z);
 }
 float noiseAt(vec2 u){
   vec2 i=floor(u),f=fract(u); f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
              mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
   float h=v.y;
   vec2 p=vec2((v.x-.078*h*h*breeze)*14.,h*3.-t*2.);
   float n=noiseAt(p)+.47*noiseAt(2.61*p+t*.7)+.17*noiseAt(p*6.1);
   float heat=smoothstep(.38,1.56,n);
   vec3 tint=mix(vec3(.84,.033,.012),vec3(1.,.46,.028),heat);
   float alpha=.91;
   if(upright){
     float a=n-1.44*h;
     alpha=smoothstep(.09,.44,a)*(1.-smoothstep(.57,.96,h));
     tint=mix(vec3(1.,.092,.015),vec3(1.,.91,.24),smoothstep(.1,1.2,a));
   }else{
     float edge=1.-smoothstep(.014,.036,min(h,1.-h));
     tint=mix(tint,vec3(1.,.83,.33),edge);
   }
   gl_FragColor=vec4(tint,alpha);
 }`
function flameSheet(K,root,clock,wind,standing,width,depth){
 const {T,mesh,garbage}=K
 const geo=new T.PlaneGeometry(width,depth)
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{t:clock,breeze:wind,upright:{value:standing}},vertexShader:vertex,fragmentShader:flames})
 garbage.push(geo,mat)
 const face=mesh(root,geo,mat,0,standing?.08+depth/2:.08,0)
 if(!standing)face.rotation.x=-PI/2
 return face
}
function sparks(K,root,count,width,depth,clock,wind){
 const {T,garbage}=K,positions=[]
 for(let j=0;j<count;j++)positions.push((j*.618034%1-.5)*width,j*.353553%1,(j*.769231%1-.5)*depth)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 const material=new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{t:clock,breeze:wind},
   vertexShader:`
     varying float age;
     uniform float t,breeze;
     void main(){
       age=fract(position.y+t*(.52+.24*sin(position.x)));
       vec3 pos=position;
       pos.x+=age*age*1.86*breeze+.14*sin(12.*age+position.z);
       pos.y=.1+age*(2.84+sin(position.x*8.));
       pos.z+=.46*age;
       vec4 mv=modelViewMatrix*vec4(pos,1.);
       gl_Position=projectionMatrix*mv;
       gl_PointSize=clamp(35./max(1.,-mv.z),1.,8.);
     }`,
   fragmentShader:`
     varying float age;
     void main(){
       float r=length(gl_PointCoord-.5);
       gl_FragColor=vec4(1.,.83-.54*age,.16,(1.-smoothstep(.1,.5,r))*(1.-age));
     }`})
 garbage.push(geo,material)
 const swarm=new T.Points(geo,material)
 swarm.frustumCulled=false
 root.add(swarm)
}
function snare(K,root,half){
 const {T,garbage,mesh,box,stick,gem,group,batch}=K
 const red=new T.MeshBasicMaterial({color:0xff3828})
 const veil=new T.MeshBasicMaterial({color:0xe82112,transparent:true,opacity:.49,depthWrite:false})
 garbage.push(red,veil)
 box(root,veil,0,.099,0,8.23,.012,half*2)
 const ropes=group(root)
 for(const d of [-1,1]){
   box(root,red,0,.22,d*half,8.25,.06,.045)
   box(ropes,0x513329,4.09*d,.4,0,.19,.82,.19)
   mesh(root,gem,red,d*4.09,.91,0,.36,.49,.36)
   for(let i=-7;i<=7;i++){
     const x=i*.5
     stick(ropes,0xff6931,x-.4*d,.21,-half,x+.4*d,.21,half,.046)
   }
 }
 batch(ropes)
}

// The sweep starts when Tom leaves the refuge. If he hesitates, it rolls
// gently at the near edge. It never vanishes or respawns on top of him.
export function sweep(K,start,index,net=false){
 const {p,group,world,difficulty}=K
 const root=group(world),clock={value:0},wind={value:index%2?-1:1}
 const hard=difficulty==='survival',easy=difficulty==='explore'
 const half=(net?.59:.73+.049*index)+(easy?-.1:hard?.085:0)
 const rate=(easy?1.31:hard?2.06:1.68)+.21*index
 let time=0,active=false,momentum=0
 const from=start+5.41,stop=start+2.72
 let launch=from,endTime
 const center=t=>t<=endTime?launch-t*rate:stop+.21*(1-cos((t-endTime)*3))
 const wave={root,half,start,front:from,update,reset,forward}
 if(net)snare(K,root,half)
 else{
   flameSheet(K,root,clock,wind,false,8.26,half*2)
   flameSheet(K,root,clock,wind,true,8.26,.74+index*.08)
   sparks(K,root,92,8,half*1.7,clock,wind)
 }
 reset()
 function reset(){
   active=false;momentum=time=clock.value=0
   root.position.z=-(wave.front=from)
   p.jumpCue=''
 }
 // A player may let go of sprint to tap jump, or steer diagonally in the air.
 // Preserve the approach speed for this jump until they stop or reverse.
 function forward(input,speed){
   const dz=input.dz*speed
   if(input.dz<=.2)momentum=0
   else if(!p.air&&(!input.jump||p.jumpCue!=='now'))momentum=dz
   return max(dz,momentum||dz)
 }
 function update(dt,speed){
   clock.value+=dt*(K.calm?.52:1)
   if(!active){
     launch=from-.21*sin(clock.value*2.6)
     endTime=(launch-stop)/rate
     if(p.s>start+.12){
       active=true
       if(net)K.note(431,173,.16,.39)
       else K.noise(610,.53,.31)
     }
   }
   if(active)time+=dt
   const front=wave.front=center(time)
   root.position.z=-front
   p.jumpCue=''
   if(p.s>front+half)return false
   if(p.s>=front-half&&p.y<.21)return true
   if(p.air)return false
   const name=net?'붉은 그물':'불길'
   // Launch only if a complete arc clears BOTH edges, including movement
   // of the hazard. The margin covers fixed-step and display rounding.
   const landing=2*sweepJump/gravity-.088
   if(active&&speed>0&&p.s+speed*landing>=center(time+landing)+half&&
      p.s+speed*.056<center(time+.056)-half){
     p.jumpCue='now'
     p.hint=name+'　·　지금 Space!'
   }else if(speed>0){
     p.jumpCue='prepare'
     p.hint=name+'　·　점프 준비'
   }else p.hint=name+'을 넘어 초록 발자국으로　·　W A S D　이동'
   return false
 }
 return wave
}

export function wildfire(K){
 const {world,group,mesh,box,stick,oval,beast,gem,groundShadow,glimmer,batch,p,length,note}=K
 const route=[0,-1.58,1.69,-1.79,0]
 const count=route.length-1,width=4.17
 K.terrain([[-1,length+3]],[],width)
 const radius=K.difficulty==='explore'?1.65:K.difficulty==='survival'?1.19:1.4
 const pads=route.map((x,i)=>refuge(K,x,1+(length-1)*i/count,radius))
 const waves=pads.slice(0,-1).map((pad,i)=>sweep(K,pad.s,i))
 const state={pads,waves,done:0,checkpoint:1}
 const fixed=group(world)
 fixed.userData.scenery=fixed.userData.coarse=true
 const clock={value:0},wind={value:1}
 let seed=K.seed
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 // Charred trunks split into still-glowing stumps along the windward bank.
 for(const d of [-1,1])for(let i=0;i<8;i++){
   const z=1.8+i*4.24+.8*random(),x=d*(3.96+random()*.24)
   const h=1.25+random()*2.3
   stick(fixed,0x38251e,x,0,z,x+.44*d,h,z,.64,true)
   stick(fixed,0x392626,x+.22*d,h*.42,z,x+.68*d,h*.89,z+.96,.34,true)
   for(let j=0;j<6;j++){
     const a=random()*PI*2
     stick(fixed,j%3?0x33261e:0xee5823,x,.38,z,x+.46*cos(a),.041,z+.82*sin(a),.19,true)
   }
   const coal=group(world,x,0,z)
   flameSheet(K,coal,clock,wind,true,1.12,h*.63)
   glimmer(coal,2.78,0xff6b24).position.y=.61
 }
 for(const pad of pads){
   for(let i=0;i<20;i++){
     const a=PI*i*.1
     const x=pad.x+radius*sin(a),s=pad.s+radius*cos(a)
     oval(fixed,i%2?0x44a85e:0x276648,x,.007,s,.51,.12,.36)
     if(i%4===0)mesh(fixed,gem,0xa5f8cf,x,.16,s,.13,.25,.13)
   }
 }
 // A stone arch on the far side frames the final refuge.
 for(const d of [-1,1]){
   for(let i=0;i<7;i++)box(fixed,i%2?0x5d6448:0x87865a,d*2.41,.33+.67*i,length+.87,1,.64,1.21)
   mesh(fixed,gem,0xffcf6e,d*2.41,3.43,length+.23,.61,.89,.27)
   for(let i=0;i<9;i++)oval(fixed,0x2a7b43,d*.31*i,4.86+random()*.3,length+.87,.94,.56,1.06)
 }
 box(fixed,0x6a7057,0,4.61,length+.87,6.22,.57,1.58)
 batch(fixed)
 const haze=group(world,0,0,length/2)
 sparks(K,haze,204,8.8,length,clock,wind)
 const guide=beast(world,0,0,26)
 const shade=groundShadow(world,0,1,1.07,.85)
 let vy=0,age=0
 function restore(){
   const pad=pads[state.done]
   Object.assign(p,{x:pad.x,s:pad.s,y:0,yaw:0,moving:false,air:false,jumpCue:''})
   vy=age=0
   waves[state.done].reset()
 }
 function step(dt,input){
   const i=state.done,from=pads[i],goal=pads[i+1],wave=waves[i]
   age+=dt;clock.value+=dt*(K.calm?.52:1)
   wind.value=i%2?-1:1
   const oldX=p.x,oldS=p.s,speed=input.sprint?7.25:4.6
   const advance=wave.forward(input,speed)
   p.x=clamp(p.x+dt*input.dx*speed,-3.48,3.48)
   p.s=clamp(p.s+dt*advance,from.s-radius,goal.s)
   p.moving=hypot(p.x-oldX,p.s-oldS)>.0001
   if(p.moving)p.yaw=Math.atan2(oldX-p.x,p.s-oldS)
   if(input.jump&&!p.air){
     p.air=true;vy=sweepJump
     note(164,297,.093,.19)
   }
   if(p.air){
     vy-=gravity*dt;p.y=max(0,p.y+vy*dt)
     p.air=p.y>0
   }
   const u=clamp(age/1.03,0,1)
   const gx=from.x+(goal.x-from.x)*u,gs=from.s+1+(goal.s-from.s)*u
   guide.position.set(gx,1.52*sin(PI*u),-gs)
   guide.rotation.y=PI*(1-clamp((u-.82)/.18,0,1))
   guide.pose(clock.value,Number(u<1))
   shade.position.set(gx,.089,-gs)
   goal.jade.color.setRGB(.21+.19*sin(clock.value*3.6),1,.49)
   p.status='이끼 쉼터　'+i+' / '+count
   p.progress=clamp((p.s-1)/(length-1),0,1)
   const offset=goal.x-p.x
   const arrow=abs(offset)<goal.r*.78?'↑':offset<0?'←':'→'
   p.hint='모루의 초록 발자국　'+arrow+'　'+Math.ceil(hypot(offset,goal.s-p.s))+'m'
   if(wave.update(dt,advance)){
     return K.hurt('불길에 닿았어요. 금빛 신호에 맞춰 점프하세요.',restore)
   }
   if(!p.air&&hypot(offset,goal.s-p.s)<=goal.r){
     wave.root.visible=false
     state.done++;state.checkpoint=goal.s
     p.jumpCue='';age=0
     note(587,659,.13,.24);note(880,988,.081,.39,.09)
     if(state.done===count){p.progress=1;p.status='이끼 쉼터　'+count+' / '+count;K.done()}
   }
 }
 function view(cam){
   const wide=max(0,1.24-cam.aspect)
   cam.position.set(p.x*.63,6.43+2.41*wide,-p.s+6.64+3.83*wide)
   cam.lookAt(p.x*.57,.51,-p.s-2.43)
 }
 return {step,view,state}
}
