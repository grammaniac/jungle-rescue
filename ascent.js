// Vertical routes. +s is forward in the course, -Z in the scene.
// Grip positions, Tom's palms and the indicator use the same rail coordinates.
export function ascent(K){
 const {T,world,group,mesh,box,stick,batch,gem,garbage,glimmer,groundShadow,note,noise,msg,p,variant,difficulty}=K
 const {sin,cos,abs,min,max,PI}=Math
 const tree=variant===0,temple=variant===1,falls=variant===2,bridge=variant===3
 const explore=difficulty==='explore',hard=difficulty==='survival'
 const chapter=Math.ceil(K.level/5)
 const quarry=chapter===3,storm=chapter===5
 const friend=chapter===4?0:chapter===6?19:null
 const levels=bridge?14:tree?13:12,H=3.15,D=1.87,S=12
 const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t
 const ease=t=>(t=clamp(t),t*t*(3-2*t))
 let seed=K.seed>>>0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=colors=>colors[Math.floor(rand()*colors.length)]
 const stone=[0x37564b,0x556652,0x6b795d,0x3c6557,0x465b49]
 const bark=[0x493325,0x543e24,0x755136,0x49311e,0x68432a]
 const leaves=[0x296745,0x198056,0x75a531,0x98b536,0x3f892f,0x15543f]
 const jade=0x38caad,brass=0xe29c39,rope=0xa77741
 const own=obj=>(garbage.push(obj),obj)
 const gold=own(new T.MeshBasicMaterial({color:0xffdf58}))
 const mint=own(new T.MeshBasicMaterial({color:0x61ffb8}))
 const white=own(new T.MeshBasicMaterial({color:0xfff8c1}))
 const barkGeo=own(new T.DodecahedronGeometry(.5))
 const leaf=own(new T.BufferGeometry())
 leaf.setAttribute('position',new T.Float32BufferAttribute([
   0,0,0,-.32,.39,.42,0,.51,.48,.32,.39,.42,-.19,.35,.83,0,.41,.83,.19,.35,.83,0,.18,1.16
 ],3))
 leaf.setIndex([0,2,1,0,3,2,1,2,4,4,2,5,2,3,6,5,2,6,4,5,7,5,6,7])
 leaf.computeVertexNormals()
 const stage=group(world)
 const scenery=(a,x,y,s)=>{const g=group(a,x,y,s);g.userData.scenery=true;return g}
 const wall=scenery(stage,0,0,S)
 function bromeliad(g,x,y,s,r,flower=false){
   for(let i=0;i<10;i++){
     const l=mesh(g,leaf,pick(leaves),x,y,s,r*.52,r,r*(.5+rand()*.61))
     l.rotation.order='YXZ';l.rotation.y=i*2.4;l.rotation.x=.94*rand()-.7
   }
   if(flower)for(let j=0;j<6;j++){
     const l=mesh(g,gem,j>3?0xffca39:0xed4c28,x+(j%2-.5)*.15*r,y+(.4+j*.12)*r,s,.22*r,.55*r,.18*r)
     l.rotation.z=j%2?-.57:.57
   }
 }
 function vine(g,x,y,s,len){
   let X=x,Y=y,Z=s
   for(let i=1;i<=10;i++){
     const u=i/10,a=x+sin(u*7+y)*.22*u,b=y-len*u,c=s+cos(u*8+x)*.27*u
     stick(g,0x46542b,X,Y,Z,a,b,c,.095)
     const l=mesh(g,leaf,pick(leaves),a,b,c,.47,.51,.5)
     l.rotation.order='YXZ';l.rotation.x=1.02;l.rotation.y=i%2?1.14:-1.14
     X=a;Y=b;Z=c
   }
 }
 function mosaic(g,x,y,s,r){
   for(const [c,f,z] of [[0x243a34,1,0],[brass,.82,.06],[0x1b5148,.66,.1],[jade,.36,.14]]){
     box(g,c,x,y,s-z,r*f,r*f,.11).rotation.z=PI/4
   }
 }
 function dial(g,y,i){
   for(let j=0;j<24;j++){
     const a=j*PI/12
     box(g,j%2?0x355348:brass,sin(a)*.81,y+cos(a)*.81,-1.53,.112,j%2?.12:.24,.09).rotation.z=-a
   }
   const a=i*.67
   stick(g,brass,0,y,-1.58,.64*sin(a),y+.64*cos(a),-1.58,.075,true)
   stick(g,jade,0,y,-1.59,.48*sin(12*a),y+.48*cos(12*a),-1.59,.11,true)
   mesh(g,gem,brass,0,y,-1.59,.23,.23,.21)
 }
 function hive(g,x,y,s){
   for(let j=0;j<5;j++){
     const r=[.58,.78,.81,.64,.4][j]
     mesh(g,barkGeo,j%2?0xb75f13:brass,x,y-j*.18,s,r,.4,r)
   }
   mesh(g,barkGeo,0x362112,x,y-.41,s-.36,.2,.2,.12)
 }
 // The view between suspended boards opens onto a second ridge.
 if(bridge)for(let j=-5;j<=5;j++){
   const x=j*7,s=40+rand()*14,h=24+rand()*29
   stick(wall,0x3e645c,x,-1,s,x-1,h,s,11,true)
   for(let k=0;k<9;k++){
     const a=k*2.4
     mesh(wall,barkGeo,pick(leaves),x-1+cos(a)*2,h+rand(),s+sin(a)*2,5,2,5)
   }
 }
 // Stepped buttresses rise behind the route. The high crowns keep depth
 // and a distant silhouette even when the player is above the forest.
 for(const side of [-1,1])for(let j=0;j<9;j++){
   let x=side*(8+rand()*10),z=j*4+5,y=8+j*H*1.5+rand()*5
   stick(wall,pick(bark),x*.9,0,z,x,y,z+1,3.4,true)
   for(let i=0;i<7;i++){
     const a=i*2.4,X=x+cos(a)*3,Y=y+sin(a*3)*3,Z=z+sin(a)*4
     stick(wall,pick(bark),x,y-5,z+1,X,Y,Z,.76,true)
     mesh(wall,barkGeo,pick(leaves),X,Y,Z,7,2.6,6)
     if(i%2===1)vine(wall,X,Y,Z,6)
   }
 }
 if(tree){
   // Twisted bark ribs share a leaning centre line. Roots fan out at the base.
   for(let i=0;i<=levels;i++){
     const y=i*H,s=i*D+5
     stick(wall,0x3f2d1d,0,y-H-.3,s-D,0,y+.3,s,6.24)
     for(let n=0;n<21;n++){
       const a=n*.16+i*.22,b=a+.22,r=3.12+sin(n*2.7)*.21
       stick(wall,pick(bark),cos(a)*r,y-H-.46,s-D-r*sin(a),cos(b)*r,y+.55,s-r*sin(b),.94,true)
     }
     for(const side of [-1,1]){
       stick(wall,pick(bark),side*1.4,y-2,s-1,side*6.7,y+.82,s-3,1.6,true)
       bromeliad(wall,side*5.3,y+.8,s-3,2.6,true)
       vine(wall,side*(4.2+rand()),y+.6,s-3,3.2+rand()*2)
       mesh(wall,barkGeo,0x23653a,side*6.8,y+.9,s-3,4,1.4,4)
     }
     if(K.level===19)hive(wall,i%2?-2.94:2.94,y-.85,s-3)
     if(K.level===26){
       for(const side of [-1,1])vine(wall,side*1.6,y+1,s-4,3.7)
     }
   }
 }
 if(bridge)for(const side of [-1,1]){
   for(const shift of [-1.2,.67]){
     stick(wall,0x48311f,side*3.41,-H,shift-D,side*3.41,(levels+1)*H,shift+D*(levels+1),.28)
     for(let j=0;j<3;j++){
       let u=0
       for(let k=0;k<=levels*6;k++){
         const v=k*PI/3+j*2*PI/3
         stick(wall,rope,side*3.41+.12*cos(u),H*(k-1)/6,shift+D*(k-1)/6+.11*sin(u),
            side*3.41+.12*cos(v),H*k/6,shift+D*k/6+.11*sin(v),.09)
         u=v
       }
     }
   }
 }
 const clock={value:0}
 if(falls){
   // Two long sheets behind the play area. Streamlines share phase in
   // world height, including where the camera crosses a floor boundary.
   const curtain=own(new T.PlaneGeometry(4.25,(levels+2)*Math.hypot(H,D)))
   const water=own(new T.ShaderMaterial({
     uniforms:{time:clock},transparent:true,depthWrite:false,side:T.DoubleSide,
     vertexShader:`varying vec2 q;void main(){
       vec4 w=modelMatrix*vec4(position,1.);q=w.xy;
       gl_Position=projectionMatrix*viewMatrix*w;
     }`,
     fragmentShader:`varying vec2 q;uniform float time;
       float hash(vec2 p){return fract(sin(dot(p,vec2(117.1,311.7)))*4231.51);}
       float flow(vec2 p){
         vec2 f=fract(p),a=floor(p);f=f*f*(3.-2.*f);
         return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),
                    mix(hash(a+vec2(0.,1.)),hash(a+1.),f.x),f.y);
       }
       void main(){
         vec2 p=vec2(q.x+.033*sin(2.*q.y+11.*time),q.y+7.*time);
         float f=.54*flow(p*vec2(8.,.6))+.31*flow(p*vec2(27.,1.25))+.15*flow(p*vec2(70.,4.));
         float rim=smoothstep(3.2,4.,abs(q.x))*(1.-smoothstep(6.1,7.1,abs(q.x)));
         gl_FragColor=vec4(mix(vec3(.015,.35,.41),vec3(.9,1.,1.),smoothstep(.14,.88,f)),rim*(.54+f*.5));
       }`
   }))
   for(const side of [-1,1]){
     const sheet=mesh(stage,curtain,water,side*5.15,H*levels/2,S+D*levels/2+1)
     sheet.rotation.x=-Math.atan2(D,H)
   }
 }
 const floors=[],grips=[]
 const checkpoint=i=>i%4===0
 for(let i=0;i<=levels;i++){
   const y=i*H,s=i*D
   const floating=bridge&&!checkpoint(i)&&i!==levels
   const landing=floating?scenery(stage,0,y,S+s):group(wall,0,y,s)
   floors.push({landing,floating})
   if(tree||bridge){
     for(let j=0;j<5;j++)box(landing,pick([0x845136,0x9e6946,0x885836,0xac7748]),0,-.115,-1.53+j*.38,6.9,.23,.36)
     for(const side of [-1,1]){
       stick(landing,0x432718,side*3.16,-.37,.25,side*3.16,-.37,-1.9,.35)
       for(let j=0;j<5;j++){
         box(landing,0x35271a,side*3.12,.01,-1.53+j*.38,.073,.025,.073)
         stick(landing,rope,side*(2.83+j*.091),.04,-1.63,side*(2.83+j*.091),-.44,-1.85,.064)
       }
       if(tree){
         stick(landing,pick(bark),side*1.5,-1.96,1.1,side*3.22,-.28,-1.53,.53,true)
         bromeliad(landing,side*3.3,0,-.16,1.23,i%2===0)
       }
       if(floating){
         const paint=K.level===29?0x284b71:K.level===10?0x92511d:0xaa3225
         box(landing,paint,side*2.68,.01,-.77,.17,.022,1.82)
         for(let j=0;j<3;j++)box(landing,0xeaba65,side*2.68,.022,-1.41+j*.55,.18,.014,.13)
       }
     }
     stick(landing,0x452e22,-3.45,-.27,-1.68,3.45,-.27,-1.68,.28)
     if(floating)batch(landing)
   }else{
     box(landing,0x20332e,0,-1.64,.72,7.06,3.12,4.05)
     for(let j=0;j<3;j++)for(let k=0;k<4;k++){
       const c=pick(stone)
       box(landing,c,-2.64+k*1.76,-.62-j*1.03,.93+rand()*.08,1.74,1,4.68)
     }
     box(landing,0x798570,0,-.18,-.72,7.28,.36,2.1)
     box(landing,0x34594e,0,-.46,-.97,7.19,.18,1.46)
     box(landing,0x937342,0,-.43,-1.718,6.74,.062,.065)
     for(const side of [-1,1]){
       box(landing,0x647460,side*3.5,-1.5,-1.32,.55,3,.94)
       mosaic(landing,side*3.47,-1.46,-1.87,.55)
       box(landing,0x475a47,side*3.5,-.52,-1.46,.87,.56,1.12)
       bromeliad(landing,side*3.48,-.27,-1.54,1+rand()*.72,i%3!==1)
       if(rand()<.48)vine(landing,side*3.41,-.48,-1.9,2.35)
       if(temple)box(landing,0x3b5649,side*4.7,-1.55,1.54,1.76,H+.4,3.72)
     }
     if(i>0){
       if(K.level===28)dial(landing,-1.76,i)
       else mosaic(landing,0,-1.76,-1.51,i%4===0?1.24:.84)
     }
     if(temple&&K.level===3)vine(landing,i%2?-2.77:2.77,-.34,-1.84,1.42)
     if(temple&&K.level===14){
       for(let j=0;j<3;j++){
         const x=(i%2?-1:1)*(1.38+j*.46)
         mesh(landing,gem,j===1?0xba4976:0x8b4a84,x,-2.68,-1.48,.42,.88,.44).rotation.z=j*.55-.55
       }
     }
   }
   if(checkpoint(i)||i===levels){
     for(const side of [-1,1]){
       const x=side*3.09
       stick(landing,brass,x,0,-1,x,1.02,-1,.076)
       box(landing,0x18413a,x,.8,-1,.37,.37,.37)
       mesh(landing,gem,jade,x,1.25,-1,.49,.82,.49)
     }
   }
   if(i===0)continue
   const side=(i%2?1:-1)*(K.seed%2?1:-1)*((i+K.seed)%7===0?-1:1)
   const fork=tree&&i%4===3
   const set=[]
   for(const sign of fork?[side,-side]:[side]){
     const traverse=temple&&i>1&&i%2===0
     const relay=friend!==null&&(i===5||i===9)
     const slides=!traverse&&i>1&&!checkpoint(i)&&(relay||falls||tree||bridge||i%3===0)
     const base=sign*(slides?1.51:1.77+rand()*.52)
     const mount=scenery(stage,base,y-.215,S+s-1.973)
     const span=.83
     stick(mount,0x73502e,-span,0,0,span,0,0,.155)
     for(const dir of [-1,1]){
       box(mount,0x4a3221,dir*.72,0,.12,.23,.31,.37)
       for(let n=0;n<3;n++)stick(mount,0xffc04b,dir*(.62+n*.07),0,0,dir*(.68+n*.07),0,0,.28)
     }
     if(traverse){
       stick(mount,0x936637,0,0,0,-base-sign*.56,0,0,.15)
       box(mount,0x235549,-base,0,.135,.93,.39,.28)
       for(const dir of [-1,1])box(mount,brass,-base+dir*.51,0,.07,.09,.38,.36)
     }
     batch(mount)
     const bright=group(mount)
     const bar=stick(bright,gold,-.61,0,0,.61,0,0,.174)
     const slide=group(bright)
     if(traverse){
       for(let j=.48;j<abs(base)-.26;j+=.43){
         for(const dir of [-1,1])stick(slide,white,-j*sign,.48+dir*.14,0,-(j+.15)*sign,.48,0,.061)
       }
       stick(slide,mint,-base-.47,0,-.072,-base+.47,0,-.072,.17)
     }
     const arrow=group(bright,0,.44,0)
     for(const dir of [-1,1])stick(arrow,white,0,.15,0,dir*.24,-.09,0,.071)
     const light=glimmer(bright,1.48,0xffc636)
     light.position.z=.16
     set.push({mount,bright,arrow,bar,slide,light,traverse,base,amp:relay?1.04:slides?(falls?.93:.7):0,phase:rand()*6,relay})
   }
   grips.push(set)
 }
 const shrine=group(wall,0,H*levels,D*levels)
 for(const side of [-1,1]){
   box(shrine,0x344c42,side*2.5,1.98,1.4,.52,4,.73)
   for(let j=0;j<3;j++)box(shrine,brass,side*2.5,.54+j*1.34,1.4,.67,.14,.84)
   bromeliad(shrine,side*2.71,0,.05,1.45,true)
 }
 box(shrine,0x21403a,0,4,1.4,6.34,.57,.92)
 mosaic(shrine,0,2.37,1.23,2.41)
 batch(wall)
 const shade=groundShadow(stage,0,0,1.6,.94)
 const guides=[0,1].map(()=>{
   const a=group(stage)
   for(const side of [-1,1]){
     box(a,gold,side*.81,0,0,.058,.016,1.32)
     box(a,gold,side*.69,0,-.66,.29,.016,.062)
   }
   return a
 })
 const reach=explore?1.15:hard?.67:.88
 const gripTime=explore?Infinity:hard?2.45:4.4
 const crackTime=explore?Infinity:hard?2.7:4.1
 const takeoff=.61,climb=.95
 let floor=0,mode='walk',time=0,age=0,fromX=0,fromS=0,fromY=0,rail=null,buffer=0,ready=false,nearest
 let sliding=0,shuffle=0,miss=0
 const groundS=i=>S+i*D-1.04
 const railS=i=>S+(i+1)*D-1.973
 const broken=i=>floors[i].floating&&!explore
 const yGrip=H-.215
 const railX=g=>g.mount.position.x
 const crossing=()=>mode==='hang'&&rail.traverse&&abs(p.x)>.01
 const gripLimit=()=>gripTime+(rail?.traverse?1.52:0)
 // A single set of effects follows the active landing. Both the warning
 // circle and the hit test use the point where Tom actually touched down.
 const radius=.98, impact=explore?2.35:hard?1.28:1.78
 let rockX=0,rockAge=Infinity,gust=0,wind=0
 const danger=()=>rockAge<impact
 const inside=()=>abs(p.x-rockX)<=radius
 const dodge=()=>rockX+(rockX>0?-1:1)*1.52
 const ring=(parent,material,r,y)=>{
   const o=mesh(parent,own(new T.TorusGeometry(r,.047,6,36)),material,0,y,0)
   o.rotation.x=-PI/2
   return o
 }
 let rubble,warning,countdown,boulder,chips,leavesInWind
 if(quarry){
   rubble=group(stage)
   warning=group(rubble)
   const red=own(new T.MeshBasicMaterial({color:0xff4626}))
   ring(warning,red,radius,.076)
   countdown=ring(warning,gold,radius,.084)
   for(const d of [-1,1])box(warning,red,0,.085,0,.11,.05,1.47).rotation.y=d*PI/4
   boulder=mesh(rubble,barkGeo,0x684a35,0,0,0,1.63,1.55,1.42)
   for(let i=0;i<7;i++){
     const a=i*2.4
     mesh(boulder,barkGeo,i%2?0xa28161:0x896347,.36*cos(a),.18*sin(a*2),.36*sin(a),.52,.49,.4).rotation.z=a
   }
   chips=Array.from({length:12},(_,i)=>mesh(rubble,gem,stone[i%5],0,0,0))
 }
 if(quarry||storm){
   leavesInWind=Array.from({length:18},(_,i)=>mesh(stage,leaf,leaves[i%5],0,0,0,.39,.32,.33))
 }
 function weather(dt){
   if(leavesInWind){
     // The exposed lighthouse gets a second, reversing crosswind.
     const strength=gust&&mode==='walk'?sin(clamp((age-.16)/1.48)*PI):0
     wind=gust*strength*(storm?2.26:1.75)*(explore?.35:1)
     for(const [i,l] of leavesInWind.entries()){
       l.visible=!!gust&&strength>.015
       if(!l.visible)continue
       const u=(age*(K.calm?.58:1)+i*.381)%1
       l.position.set((u-.5)*12*gust,H*floor+.46+i%6*.43+.16*sin(u*7),-groundS(floor)+.28+i%3*.44)
       l.rotation.set(u*7+i,u*5,i+u*6)
     }
   }
   if(!quarry||!rubble.visible)return false
   const falling=danger()
   rockAge+=dt
   const u=clamp(rockAge/impact),v=clamp((rockAge-impact)/.54)
   warning.visible=danger()
   countdown.scale.setScalar(1-u)
   boulder.visible=danger()
   boulder.position.y=.63+6.5*(1-u*u)
   boulder.rotation.set(u*4,u*3,u*2)
   for(const [i,c] of chips.entries()){
     const a=i*2.4,r=danger()?.62:1.68*v
     c.position.set(r*cos(a),danger()?4.7*(1-(u*2+i/12)%1):v*(1-v)*(3+i%4),r*sin(a))
     c.rotation.set(a+u*6,v*7,a)
     c.scale.setScalar(danger()?.14:(.26+i%4*.086)*(1-v))
   }
   if(v===1)rubble.visible=false
   if(falling&&!danger()){
     note(96,34,.24,.37);noise(240,.51,.37)
     if(inside()&&!explore)return true
   }
   return false
 }

 // On a rest ledge, Duri jumps onto the brake. Darae's heavier winch
 // also needs Tom on the lower pedal. Once caught it stays latched,
 // including on a return to this checkpoint.
 const paired=friend===19
 let winch,animal,brake,pedal,pedalRing,socket,cable,pawl,relay,calledAt
 const locked=()=>relay&&!relay.fixed
 const plateX=()=>-Math.sign(relay.base)*1.82
 const onPlate=()=>abs(p.x-plateX())<=.71
 if(friend!==null){
   winch=group(stage)
   animal=K.beast(winch,0,0,friend)
   animal.scale.setScalar(.87)
   brake=group(winch)
   box(brake,0x75432b,0,-.1,0,1.39,.19,1.32)
   socket=ring(brake,gold,.6,.022)
   // A hanging latch makes the connection visible even when the top
   // of the upper pedal is hidden by the front edge of the platform.
   box(brake,0x174233,0,-.24,-1.11,.42,.53,.15)
   pawl=mesh(brake,gem,gold,0,-.26,-1.22,.31,.37,.14)
   cable=box(winch,rope,0,H-.29,D-1.12,1,.063,.075)
   if(paired){
     pedal=group(winch)
     box(pedal,0x166253,0,.044,0,1.52,.088,1.33)
     pedalRing=ring(pedal,gold,.71,.105)
     for(const side of [-1,1])box(pedal,gold,.29*side,.105,0,.13,.026,.4)
   }
 }
 function turnBrake(input){
   if(!relay)return
   if(locked()&&calledAt===null&&(input.call||explore)){
     if(input.call)K.callFriend?.(friend)
     calledAt=time
   }
   const u=calledAt===null?0:clamp((time-calledAt)/.74)
   const press=ease((u-.84)/.16),x=plateX()
   brake.position.set(x,H+.18-.17*press,-D)
   animal.position.set(x*(1.6-.6*ease(u)),H+.025+sin(PI*u)*.91+.17*(u-press),-D)
   animal.rotation.y=-Math.sign(x)*(1.2-.86*u)
   animal.pose(time,sin(PI*u))
   socket.material=u===1?mint:gold
   if(paired){
     pedal.position.x=x
     pedalRing.material=onPlate()?mint:gold
   }
   if(locked()&&u===1&&(!paired||onPlate())){
     relay.fixed=true
     note(523,660,.13,.22);note(784,988,.13,.25,.12)
   }
   pawl.material=locked()?gold:mint
   cable.position.x=(x+railX(relay))/2
   cable.scale.x=abs(x-railX(relay))
 }
 const target=()=>crossing()?0:danger()?dodge():locked()?(paired?plateX():p.x):railX(nearest)
 function restore(){
   floor-=floor%4
   mode='walk';age=0;buffer=0;ready=false;rail=null;sliding=shuffle=miss=0
   Object.assign(p,{x:0,y:floor*H,s:groundS(floor),yaw:0,moving:false,air:false,shadow:false,progress:floor/levels})
   saveIndicators()
 }
 function saveIndicators(){
   if(rubble){
     rubble.visible=floor%4===2&&floor<levels
     rockAge=rubble.visible?0:Infinity
     rockX=p.x
     rubble.position.set(rockX,H*floor,-groundS(floor))
     if(rubble.visible){weather(0);noise(610,.35,.84)}
   }
   gust=0
   if(quarry&&floor%4===1)gust=floor%8===1?1:-1
   if(storm&&floor%2===1)gust=floor%4===1?1:-1
   if(gust)noise(1330,.17,1.51)
   const next=grips[floor]?.[0]
   relay=next?.relay?next:null
   if(winch){
     winch.visible=!!relay
     winch.position.set(0,H*floor,-groundS(floor))
     calledAt=relay?.fixed?time-1:null
     if(relay)turnBrake({})
   }
   for(let i=0;i<grips.length;i++)for(const g of grips[i])g.bright.visible=i===floor
   for(let i=0;i<guides.length;i++)guides[i].visible=false
   for(const [i,f] of floors.entries())if(f.floating){
     f.landing.position.y=H*i;f.landing.rotation.z=0
   }
   if(floor<levels)align()
 }
 function align(){
   let d=Infinity
   const blocked=danger()||locked()
   for(let i=0;i<grips[floor].length;i++){
     const g=grips[floor][i],dx=abs(p.x-railX(g))
     if(dx<d){nearest=g;d=dx}
     const line=guides[i]
     g.bar.material=dx<=reach?mint:gold
     for(const stripe of line.children)stripe.material=g.bar.material
     g.bright.visible=!blocked&&(!rail||rail===g)
     g.slide.visible=!!rail
     g.light.visible=!rail
     line.visible=mode==='walk'&&!blocked
     line.position.set(railX(g),H*floor+.043,-groundS(floor))
     line.scale.x=reach/.81
     g.arrow.position.set(0,.41+sin(time*5)*.048,0)
     g.arrow.visible=mode==='walk'
   }
   ready=!blocked&&d<=reach
 }
 let struck=false
 function tumble(byRock=false){
   struck=byRock
   mode='drop';age=0
   for(const line of guides)line.visible=false
   noise(850,.45,.43)
   note(360,76,.19,.64)
 }
 function step(dt,input){
   if(mode==='end'||mode==='lost')return
   time+=dt;age+=dt;clock.value=time
   for(let i=floor;i<min(floor+3,levels);i++)for(const g of grips[i]){
     if(g!==rail&&!g.fixed)g.mount.position.x=g.base+g.amp*sin(time*(falls?1.67:1.15)+g.phase)
   }
   p.moving=false
   if(weather(dt))tumble(true)
   if(relay)turnBrake(input)
   if(mode==='walk'){
     const dx=input.dx||0
     const speed=input.sprint?5.55:3.93
     const prev=p.x
     // Wet stone preserves momentum briefly after release. Reversing input
     // brakes harder so the player can still recover near a passing grip.
     const slip=falls&&floor>0&&!checkpoint(floor)&&!explore
     sliding=slip?mix(sliding,dx*speed,1-Math.exp(-dt*(dx?12:6))):dx*speed
     p.x=clamp(p.x+(sliding+wind)*dt,-2.74,2.74)
     p.moving=abs(p.x-prev)>.001
     p.yaw=mix(p.yaw,p.moving?-dx*1.47:0,1-Math.exp(-dt*18))
     align()
     const blocked=danger()||locked()
     if(!blocked&&(input.jump||input.act))buffer=.28
     if(!blocked&&input.jump&&!ready&&!miss){miss=.45;noise(820,.12,.13)}
     if(miss>0){
       miss=max(0,miss-dt)
       p.air=miss>0
       p.y=H*floor+.54*sin(PI*miss/.45)
     }
     if(ready&&buffer>0){
       buffer=0;mode='leap';age=0;rail=nearest;fromX=p.x;fromS=p.s;fromY=p.y
       sliding=shuffle=miss=0
       p.air=true;p.moving=false
       noise(850,.22,.17);note(123,297,.095,.21)
       align()
     }else if(buffer>0){
       buffer-=dt
       if(buffer<=0)msg('금빛 손잡이 아래로 이동하세요',1.1)
     }
     if(broken(floor)&&mode==='walk'){
       const f=floors[floor].landing
       const damage=ease((age/crackTime-.45)/.55)
       const shake=K.calm?0:sin(age*30)
       f.rotation.z=damage*(shake*.009-.021)
       f.position.y=H*floor-damage*(.07+shake*.025)
       for(const line of guides)line.position.y=f.position.y+.09
       if(age>=crackTime*.63&&age-dt<crackTime*.63)noise(420,.51,.31)
       if(age>crackTime)tumble()
     }
   }else if(mode==='leap'){
     const u=clamp(age/takeoff)
     p.x=mix(fromX,railX(rail),ease(u))
     p.y=mix(fromY,H*floor+yGrip-2.19,u)+2.86*u*(1-u)
     p.s=mix(fromS,railS(floor)-.32,ease(u))
     p.yaw*=Math.exp(-dt*12)
     if(input.act||input.jump||input.dz>.5)buffer=.32
     else buffer=max(0,buffer-dt)
     if(u===1){
       age=0;mode='hang';p.yaw=0
       noise(470,.41,.18);note(439,288,.15,.16)
     }
   }else if(mode==='hang'){
     if(crossing()){
       const wanted=-Math.sign(rail.base)
       const dx=clamp((input.dx||0)*wanted,-1,1)
       p.x=-wanted*clamp(abs(p.x)-dx*dt*2.36,0,abs(rail.base))
       shuffle=mix(shuffle,dx,1-Math.exp(-dt*14))
       if(!crossing()){
         p.x=0;shuffle=0
         rail.slide.visible=false
         rail.arrow.visible=true;rail.arrow.position.x=-rail.base
         note(550,720,.12,.19)
       }
     }
     if(input.act||input.jump)buffer=.31
     else buffer=max(0,buffer-dt)
     if(!crossing()&&age>=.13&&(input.dz>.5||input.hold||buffer>0)){
       mode='up';age=0;buffer=0
       rail.arrow.visible=false
       noise(1260,.15,.23)
     }else if(age>gripLimit())tumble()
   }else if(mode==='up'){
     const u=clamp(age/climb)
     p.y=floor*H+yGrip-2.19+(H-yGrip+2.19)*ease(u/.85)
     p.s=mix(railS(floor)-.32,groundS(floor+1),ease((u-.45)/.55))
     if(u===1){
       mode='walk';floor++;rail=null;age=0;p.air=false
       p.y=floor*H;p.s=groundS(floor)
       noise(168,.34,.21);note(112,67,.16,.19)
       saveIndicators()
       if(floor===levels){
         mode='end';p.progress=1
         note(523,523,.17,.52);note(784,784,.12,.66,.14)
         K.done()
         return
       }
       if(checkpoint(floor)){
         msg('쉼터 도착 · 추락하면 여기서 다시 시작',1.7)
         note(659,659,.15,.42);note(988,988,.11,.44,.11)
       }
     }
   }else if(mode==='drop'){
     p.air=true
     p.s-=dt*2;p.y-=dt*age*21
     if(!rail&&!struck)floors[floor].landing.position.y-=dt*age*31
     if(age>.63){
       mode='lost'
       K.hurt(struck?'낙석에 맞았어요. 붉은 원 밖으로 피하세요.':rail?'손에 힘이 풀렸어요. 매달리면 바로 위로 올라가세요.':'발판이 무너졌어요. 금빛 손잡이를 향해 서둘러 점프하세요.',restore)
       return
     }
   }
   const moving=mode==='leap'||mode==='hang'
   p.progress=(floor+(mode==='up'?.48+.52*clamp(age/climb):mode==='leap'?.48*clamp(age/takeoff):moving?.48:0))/levels
   const dx=target()-p.x
   const warn=mode==='walk'&&broken(floor)
   const timer=danger()?impact-rockAge:warn?crackTime-age:mode==='hang'?gripLimit()-age:Infinity
   const side=dx<0?'◀ 왼쪽':'오른쪽 ▶'
   p.hint=crossing()?side+' · 매달려서 중앙으로 이동':moving?'↑ 또는 E · 끌어올리기':
     mode==='up'?'다음 손잡이를 찾으세요':mode==='drop'?'추락':
     danger()?(inside()?side+' · 붉은 원 피하기':'안전해요 · 낙석이 지나갈 때까지 대기'):
     locked()?(calledAt===null?(paired?'J · 다래에게 신호 보내기':'J · 두리에게 신호 보내기'):
       paired&&!onPlate()?side+' · 다래와 발판 함께 밟기':'친구가 손잡이를 고정하고 있어요'):ready?
     'Space 또는 E · 손잡이에 매달리기':side+' · 금빛 손잡이 아래로'
   p.status=(floor+1)+' / '+levels+'  ·  '+(isFinite(timer)?(danger()?'낙석 ':warn?'붕괴 ':'악력 ')+max(0,timer).toFixed(1)+'초':
     mode==='walk'&&gust&&age<1.64?(gust>0?'돌풍 ▶':'◀ 돌풍'):Math.round(p.y)+' m')
   shade.visible=mode==='walk'||mode==='leap'
   shade.position.set(p.x,H*floor+.044,-p.s)
   shade.scale.setScalar(mode==='leap'?1+min(.4,p.y-H*floor):1)
 }
 const left=new T.Vector3(),right=new T.Vector3()
 function pose(h){
   if(!['up','leap','hang'].includes(mode))return
   const jumping=mode==='leap',u=mode==='up'?clamp(age/climb):0
   const t=jumping?clamp(age/takeoff):1
   const sway=sin(6*time)*.068,lift=ease(u/.72),weight=ease((t-.5)/.5)*(1-ease((u-.53)/.34))
   const blend=ease(t/.68)*(1-ease((u-.66)/.34))
   const bend=sin(PI*u)
   h.rotation.y=p.yaw;h.body.rotation.x=h.body.rotation.z=0
   h.spine.rotation.y*=1-blend
   h.spine.rotation.x=mix(h.spine.rotation.x,-.12-.63*bend,blend)
   h.neck.rotation.x=mix(h.neck.rotation.x,.33,blend)
   for(let j=0;j<2;j++){
     const arm=h.limbs[2*j],elbow=h.bends[2*j],leg=h.limbs[2*j+1],knee=h.bends[2*j+1]
     arm.rotation.x=mix(arm.rotation.x,2.76-2.32*lift-.13*sway,blend)
     arm.rotation.y*=1-blend
     arm.rotation.z=mix(arm.rotation.z,(j?1:-1)*shuffle*.32*sin(12*time),blend)
     elbow.rotation.x=mix(elbow.rotation.x,.28+1.09*bend,blend)
     leg.rotation.x=mix(leg.rotation.x,(j?.67:.18)+sway+(j?1.26:.58)*bend,blend)
     knee.rotation.x=mix(knee.rotation.x,(j?-1.06:-.46)-.69*bend,blend)
   }
   h.bends[0].localToWorld(left.set(0,-.376,0))
   h.bends[2].localToWorld(right.set(0,-.376,0))
   left.lerp(right,.5)
   h.position.y+=(H*floor+yGrip-left.y)*weight
   h.position.z+=(-railS(floor)-left.z)*weight
 }
 let focus=0,high=0,depth=groundS(0),seen=false
 function view(cam,dt){
   const f=seen?1-Math.exp(-max(dt,0)*8):1
   seen=true
   const height=H*floor+(mode==='up'?ease(age/climb)*H:0)
   high=mix(high,height,f)
   depth=mix(depth,groundS(0)+height*D/H,f)
   focus=mix(focus,p.x*(cam.aspect<1?.12:.38),f)
   const dist=max(6.15,3.4/(Math.tan(cam.fov*PI/360)*cam.aspect))
   cam.position.set(focus*1.28,high+2.46,-depth+dist)
   cam.lookAt(focus,high+1.83,-depth-.7)
 }
 restore()
 step(0,{})
 return {step,pose,view,get guide(){return {floor,levels,mode,ready,x:target(),dx:Math.sign(target()-p.x),crossing:crossing(),call:!!locked()&&calledAt===null}}}
}
