// Local +Z faces Tom. Each rigid section is merged separately so that the
// coat, fingers and facial features follow the same joints as the silhouette.
export function orangutan({T,world,group,oval,batch,mesh},variant){
 const root=group(world),torso=group(root,0,1),skull=group(torso,0,1.04,-.36)
 const jaw=group(skull,0,-.17,-.32),arms=[],legs=[],eyes=[]
 const {sin,cos,sqrt,PI}=Math
 let seed=2077+variant
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const hide=variant===2?0x421f19:0x542d25,dark=0x281d1e,lip=0x845246
 const coat=[0xbb4a18,0xd35a1b,0x983819][variant],highlight=[0xed7629,0xff9236,0xce5921][variant]
 const patch=(p,c,x,y,z,w,h,d,tilt=0)=>{
   const o=oval(p,c,x,y,-z,w,h,d)
   o.rotation.z=tilt;o.userData.surface=1
   return o
 }
 // Bent ribbons sampled over an ellipsoid. Dark roots and swept tips keep
 // the shape legible both in profile and against the canopy backlight.
 function mane(p,c,x,y,z,w,h,d,len,count){
   patch(p,c,x,y,z,w,h,d).userData.surface=6
   const xyz=[],norm=[],shade=[],index=[]
   for(let i=0;i<count;i++){
     const v=1-2*(i+.5)/count,r=sqrt(1-v*v),a=i*2.39996
     const u=cos(a)*r,b=sin(a)*r,f=.48+.72*rand(),l=len*f
     const width=.008+.023*rand(),tone=.68+.67*rand(),wave=.05*sin(13*u+5*b+3*v)
     const n=new T.Vector3(u/w,v/h,b/d).normalize()
     const j=shade.length
     for(let k=0;k<5;k++){
       const t=k===4?1:k>=2?.49:0
       const e=k===4?0:(k%2?1:-1)*width*(1-.58*t)
       const out=l*(.51*t+.22*sin(PI*t))
       xyz.push(x+u*w*.49+n.x*out-b*e+wave*t,
         y+v*h*.49+out*n.y*.62-l*t*t*.94,
         z+b*d*.49+n.z*out+u*e+wave*t*.61)
       norm.push(n.x,n.y-.25*t,n.z)
       shade.push(tone*(.64+.62*t))
     }
     index.push(j,j+1,j+2,j+1,j+3,j+2,j+2,j+3,j+4)
   }
   const g=new T.BufferGeometry()
   for(const [name,values,size] of [['position',xyz,3],['normal',norm,3],['shade',shade,1]])
     g.setAttribute(name,new T.Float32BufferAttribute(values,size))
   g.setIndex(index)
   mesh(p,g,c,0,0,0).userData.surface=6
   // Consumed by batch before the first draw.
 }
 const body=group(torso),face=group(skull)
 mane(body,coat,0,.29,-.14,1.55,1.88,1.32,.28,2100)
 mane(body,coat,0,.77,-.16,2.01,1.08,1.34,.22,1560)
 patch(body,hide,0,.36,.34,1.25,1.23,.61)
 patch(body,0x693126,0,.08,.46,.94,.68,.41)
 for(const sign of [-1,1]){
   patch(body,hide,sign*.345,.65,.44,.8,.5,.51,sign*.14)
   mane(body,coat,sign*.63,.49,.32,.38,1.16,.37,.24,550)
   const leg=group(root,sign*.43,.86,.11),foot=group(leg,0,-.43,-.19)
   const thigh=group(leg)
   mane(thigh,coat,0,-.18,.08,.64,.87,.8,.16,530)
   patch(foot,hide,0,-.13,-.075,.41,.54,.54)
   patch(foot,dark,0,-.32,.075,.51,.24,.72)
   for(let k=0;k<4;k++)patch(foot,hide,sign*(k*.104-.14),-.34,.38-.033*k,.139,.166,.3)
   batch(thigh);batch(foot);legs.push({leg,foot})
   const shoulder=group(torso,sign*.88,.77,.045),upper=group(shoulder)
   const elbow=group(shoulder,0,-.79,0),fore=group(elbow)
   const hand=group(elbow,0,-.68,-.024)
   mane(upper,highlight,0,-.04,.01,.77,.81,.86,.235,1030)
   mane(upper,coat,0,-.44,.01,.69,1.06,.7,.28,1060)
   mane(fore,coat,0,-.26,0,.608,.885,.645,.184,1200)
   patch(fore,hide,0,-.55,0,.456,.56,.45)
   patch(hand,hide,0,-.076,.02,.51,.409,.46)
   for(let k=0;k<4;k++){
     const a=sign*(k-.5*3)
     patch(hand,dark,a*.104,-.153,.157,.145,.279,.208,-a*.045)
     patch(hand,0x674236,a*.104,-.242,.062,.136,.126,.209)
     patch(hand,0x866658,a*.104,-.224,-.014,.082,.094,.102)
   }
   patch(hand,hide,-sign*.21,-.13,.088,.185,.272,.23,.38*sign)
   batch(upper);batch(fore);batch(hand);arms.push({shoulder,elbow,hand})
 }
 batch(body)
 // Flanged cheeks, supraorbital arches, a projecting muzzle and a throat sac.
 mane(face,coat,0,.116,-.01,1.22,1.16,1.01,.18,1650)
 mane(face,highlight,0,.518,-.079,.87,.35,.63,.155,720)
 patch(face,0x4e302b,0,.045,.33,1.08,.99,.62)
 patch(face,hide,0,-.42,.066,1.05,.84,.684)
 for(const sign of [-1,1]){
   const size=variant===2?1.16:1
   mane(face,coat,sign*.567,.026,.068,.47,1.06,.58,.22,770)
   patch(face,0x432a27,sign*.467,.014,.397,.56*size,.896*size,.303,-sign*.24)
   patch(face,0x58362c,sign*.477,.028,.461,.464*size,.797*size,.246,-sign*.24)
   for(let k=0;k<4;k++)patch(face,0x462920,sign*(.49-.026*k),.211-.101*k,.58,.29,.035,.055,sign*(.23+.069*k))
   patch(face,dark,sign*.18,.136,.56,.34,.267,.198)
   const lid=group(skull,sign*.173,.131,-.642)
   patch(lid,0x180f0e,0,0,0,.196,.139,.093)
   patch(lid,0xdb862d,-sign*.014,0,.038,.098,.105,.053)
   patch(lid,0x1b1110,-sign*.014,0,.058,.067,.078,.036)
   patch(lid,0xfff8ca,-.021,.022,.078,.025,.025,.013).userData.surface=4
   batch(lid);eyes.push(lid)
   patch(face,0x41251e,sign*.204,.259,.543,.468,.168,.265,sign*.22)
   patch(face,dark,sign*.17,.213,.619,.356,.063,.162,sign*.22)
   patch(face,0x734235,sign*.17,.049,.585,.26,.058,.128,sign*.17)
 }
 for(let k=0;k<3;k++)patch(face,0x452520,0,.318+k*.053,.581-k*.041,.501-.049*k,.029,.053)
 patch(face,0x714335,0,-.126,.562,.797,.389,.469)
 patch(face,0x3b2522,0,-.021,.749,.373,.156,.134)
 for(const sign of [-1,1])patch(face,0x130e10,sign*.081,-.028,.805,.098,.054,.044,sign*.32)
 patch(face,0x260e12,0,-.272,.586,.632,.282,.249)
 patch(face,lip,0,-.195,.742,.649,.122,.132)
 for(let k=-3;k<=3;k++)patch(face,0xffde99,k*.075,-.251,.708-.013*Math.abs(k),.086,.081,.083)
 mane(jaw,coat,0,-.233,.104,.699,.316,.434,.232,680)
 patch(jaw,0x713c34,0,-.164,.233,.667,.267,.411)
 patch(jaw,0x35131a,0,-.079,.204,.594,.155,.32)
 patch(jaw,0xb64f4c,0,-.087,.302,.433,.108,.204)
 patch(jaw,lip,0,-.104,.441,.65,.124,.12)
 batch(jaw);batch(face)
 const smooth=a=>a<=0?0:a>=1?1:a*a*(3-2*a)
 // The rescue scene positions the snare, darts and open hands on these joints.
 root.joints={torso,skull,jaw,eyes,arms}
 root.pose=(time,phase,walk,side,kick,retreat)=>{
   torso.position.x=torso.position.z=0
   const stride=sin(time*8.6)*walk,bob=sin(time*3.8)
   const wind=smooth((phase-.56)/.62)*(1-smooth((phase-1.57)/.21))
   const strike=smooth((phase-1.54)/.24)*(1-smooth((phase-1.83)/.61))
   const roar=smooth((phase-.52)/.4)*(1-smooth((phase-1.22)/.42))
   const stagger=kick+retreat*.3
   torso.position.y=1+.032*bob+.047*Math.abs(stride)+.09*wind-.16*strike-.14*stagger
   torso.rotation.set(.071+.23*strike-.15*wind-.32*stagger,side*(.4*wind-.31*strike-.31*kick)+.091*stride,-side*.085*wind)
   skull.rotation.set(-.12*roar+.07*sin(time*3)-.23*kick,-torso.rotation.y*.73,.062*bob+.23*side*kick)
   jaw.rotation.x=-.14+.98*roar+.17*strike+.42*kick+.04*bob
   const blink=Math.pow(Math.max(0,cos(2.32*time+variant)),100)
   eyes.forEach(eye=>eye.scale.y=1-.92*blink-.04*wind)
   arms.forEach(({shoulder,elbow,hand},i)=>{
     const a=i?1:-1,active=a===side?1:0,draw=active*wind,drive=active*strike
     shoulder.rotation.set(-.21+.31*stride*a+.06*bob-1.94*draw-1.12*drive-.44*kick,
       a*(.16*draw-.68*drive),a*(.19+.36*draw+.19*kick+.074*bob),'YXZ')
     elbow.rotation.x=-.27-.54*draw-.19*drive-.08*bob
     hand.rotation.set(.22-.29*drive,0,-a*(.18+.29*draw))
     legs[i].leg.rotation.x=-.06+.39*stride*a+.13*strike
     legs[i].foot.rotation.x=.31*Math.max(0,-stride*a)
   })
 }
 return root
}

// A single world-space spray of dust and sunlit flecks with a short contact
// core. It stays at the collision point when either actor recoils.
export function contactCloud(T,scene,trash,clock){
 const g=new T.BufferGeometry(),centers=[],corners=[],indices=[]
 for(let i=0;i<74;i++){
   for(let j=0;j<4;j++){
     centers.push(i,Math.sin(64.82*i),Math.cos(i*3.87))
     corners.push(j===0||j===3?-1:1,j<2?-1:1)
   }
   const n=i*4
   indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 g.setIndex(indices)
 g.setAttribute('position',new T.Float32BufferAttribute(centers,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(corners,2))
 const uniforms={time:clock,birth:{value:-10},power:{value:0},side:{value:0},hurt:{value:0}}
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,uniforms,
 vertexShader:`uniform float time,birth,power,side;
 varying float alpha,kind;varying vec2 q;
 void main(){
   q=uv;
   float t=max(0.,time-birth);
   float id=position.x;
   kind=id<.5?0.:id<27.?1.:2.;
   float a=id*2.4;
   vec2 dir=vec2(cos(a),sin(a));
   vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);

   float u=t/(kind<.5?.12:kind<1.5?.28:.47);
   alpha=1.-smoothstep(.07,1.,u);
   float r=.155+.066*position.z+(.65+.35*position.y)*u;
   vec2 offset=dir*r+vec2(.24*side*t,-2.7*t*t);
   if(kind<.5)p.xy+=uv*.38*power;
   else if(kind<1.5)p.xy+=power*(offset*1.56+dir*uv.y*(.125+.061*position.y)*(1.-u)+vec2(-dir.y,dir.x)*uv.x*.014);
   else p.xy+=power*(offset+uv*(.063+.035*position.z+.19*t));
   gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`varying float alpha,kind;varying vec2 q;uniform float hurt;
 void main(){
   float f=max(0.,1.-dot(q,q));
   vec3 key=mix(vec3(1.,.91,.52),vec3(1.,.42,.23),hurt);
   if(kind<.5)gl_FragColor=vec4(key,alpha*f*f);
   else if(kind<1.5)gl_FragColor=vec4(key,alpha*f);
   else gl_FragColor=vec4(mix(vec3(.87,.62,.41),key,.19),alpha*f*f*.39);
 }`})
 const effect=new T.Mesh(g,mat)
 effect.visible=false;effect.frustumCulled=false;effect.renderOrder=9
 scene.add(effect);trash.push(g,mat)
 return {
   emit(time,x,y,s,side,power,hurt){
     uniforms.birth.value=time;uniforms.power.value=power
     uniforms.side.value=side;uniforms.hurt.value=+hurt
     effect.position.set(x,y,-s);effect.visible=true
   },
   anchor(point){effect.position.copy(point)},
   update(time){effect.visible=time-uniforms.birth.value<.48}
 }
}
