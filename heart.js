// The treasure index is a permanent save bit. Keep these entries in order.
// Stage number, interaction, position on the safe side of the obstacle, clue.
export const sites=[
 [1,'jump', 1.96,2.08,'햇빛이 드는 오른쪽에서 뛰어 보세요.'],
 [4,'mine',-2.5,1.15,'도움닫기 전에 금빛 바위를 살펴보세요.'],
 [7,'leaf',2.43,1.85,'물가의 큰 잎 아래에서 빛이 납니다.'],
 [10,'guide',-2.74,1.58,'첫 둑에서 작은 친구의 시선을 따라가세요.'],
 [12,'chest',2.48,1.56,'상자에 새겨진 세 번의 노크를 기억하세요.'],
 [14,'mine',-2.5,1.52,'절벽 왼편의 바위에 금이 가 있습니다.'],
 [19,'leaf',2.49,1.8,'첫 가지를 밟기 전 잎사귀를 들춰 보세요.'],
 [23,'chest',-2.53,1.2,'번개가 비추는 궤의 자물쇠를 두드려 보세요.'],
 [27,'jump',1.9,1.8,'불길을 피해 달리기 전에 오른쪽에서 뛰어 보세요.']
]
export const titles={
 log:'가시 위로 피는 길',rope:'손을 내미는 덩굴',croc:'악어들의 다리',
 swim:'수달의 호위',cliff:'깨어난 뿌리',fight:'숲의 우두머리',run:'되살아나는 잔교',
 stealth:'늑대의 길',raft:'갈라지는 바위',weight:'균형의 다리',echo:'숲의 대답',bounce:'잎사귀 계단'
}
export const fresh=()=>({count:1,found:0,used:0,medals:0,misses:Array(30).fill(0)})
export function findSite(level,bag){
 const i=sites.findIndex(([n])=>n===level+1)
 return i<0||bag.found&(1<<i)?null:i
}
export function collect(bag,i){
 if(!sites[i]||bag.count>=3||bag.found&(1<<i))return false
 bag.count++;bag.found|=1<<i
 return true
}
export function rememberLoss(bag,level){
 bag.misses[level]=Math.min(5,bag.misses[level]+1)
 if(bag.count||bag.misses[level]<5)return false
 bag.count=1;bag.misses[level]=0
 return true
}
const {PI,sin,cos,min,max}=Math
const clamp=u=>min(1,max(0,u))
const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
export function treasure(kit,id){
 const {world,group,mesh,gem,gold,glimmer,box,stick,coarse,oval,batch,beast,jade}=kit
 const [level,kind,x,s]=sites[id]
 const base=group(world,x,0,s),prop=group(base),crystal=group(base)
 const height=kind==='jump'?(level===1?2.62:2.02):kind==='leaf'?.39:1.34
 mesh(crystal,gem,jade,0,0,0,.52,.8,.52)
 for(let j=0;j<4;j++){
   const a=j*PI*.5
   for(const h of [-1,1])stick(crystal,gold,.28*cos(a),0,.28*sin(a),0,h*.42,0,.021)
 }
 glimmer(crystal,1.7,0x3affcf)
 const runes=[]
 if(kind==='mine'){
   mesh(prop,coarse,0x51483b,0,.33,0,1.57,1.3,1.3).rotation.y=.25
   for(const a of [-1,1]){
     stick(prop,gold,0,.93,-.22,.21*a,.68,-.49,.054)
     stick(prop,gold,.21*a,.68,-.49,.08*a,.45,-.626,.049)
     stick(prop,gold,.08*a,.45,-.626,.34*a,.19,-.55,.038)
   }
 }else if(kind==='chest'){
   box(prop,0x6c3419,0,.34,0,1.36,.67,.79)
   box(prop,0x9f5526,0,.73,0,1.42,.21,.84)
   for(const a of [-1,1])box(prop,0xe7af43,a*.52,.42,0,.097,.87,.88)
   for(let j=-1;j<=1;j++)runes.push(mesh(base,gem,0x573625,j*.26,.49,-.447,.18,.24,.11))
 }else if(kind==='leaf'||kind==='guide'){
   for(let j=0;j<8;j++){
     const a=PI*j/4
     const blade=oval(prop,j%2?0x75a734:0x25623b,.44*cos(a),.36,.44*sin(a),.59,.16,1.48)
     blade.rotation.set(-.52,a-PI/2,0,'YXZ')
   }
   if(kind==='guide'){
     const friend=beast(base,1.63,-.22,0)
     friend.rotation.y=-1.35
     friend.scale.setScalar(.76)
   }
 }
 batch(prop)
 return {id,kind,x,s,base,crystal,runes,hold:0,taps:0,near:false,claimed:false,
   pose(time){
     crystal.position.y=height+.107*sin(3*time)
     crystal.rotation.y=time*1.55
     crystal.rotation.z=.14*sin(time*2)
     for(let i=0;i<runes.length;i++)runes[i].material=i<this.taps?jade:gold
   }}
}

// Reuse the active forest, including the depth pass, and dispose on scene change.
export function awakening(kit,type,end,level,hero,calm){
 const {T,world,group,mesh,box,stick,oval,gem,glimmer,gold,jade,batch,garbage,beast,leader}=kit
 const center=group(world),aura=group(hero.spine,0,.41,.19)
 const waveGeom=new T.RingGeometry(.963,1,76)
 const waveMat=new T.MeshBasicMaterial({color:0xffdb73,transparent:true,depthWrite:false,side:T.DoubleSide})
 garbage.push(waveGeom,waveMat)
 const wave=mesh(center,waveGeom,waveMat,0,.14,0);wave.rotation.x=-PI/2
 const sheen=glimmer(aura,1.32,0x31ffcc)
 const halo=group(hero.spine,.116,.483,-.194)
 mesh(halo,gem,jade,0,0,0,.15,.25,.13)
 glimmer(halo,.79,0x39ffcc)
 // Keep luminous pollen readable in direct sun and deep shade.
 const dustGeo=new T.BufferGeometry(),points=[]
 for(let i=0;i<120;i++){
   const r=.52+(i%17)*.084,a=i*2.398
   points.push(r*cos(a),.04+i%19*.118,r*sin(a))
 }
 dustGeo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const dustMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{clock:{value:0}},
   vertexShader:`uniform float clock;varying float v;
     void main(){
       vec3 p=position;
       v=.47+.46*sin(5.*clock+p.x*17.+p.y);
       p.y=mod(p.y+clock*.79,2.6);
       vec4 eye=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*eye;
       gl_PointSize=(12.+v*53.)/max(2.,-eye.z);
     }`,
   fragmentShader:`varying float v;
     void main(){
       float d=length(gl_PointCoord-.5)*2.;
       gl_FragColor=vec4(mix(vec3(.12,1.,.74),vec3(1.,.85,.35),v),v*pow(max(0.,1.-d),2.));
     }`})
 garbage.push(dustGeo,dustMat)
 const dust=new T.Points(dustGeo,dustMat)
 center.add(dust)
 mesh(aura,gem,jade,0,0,.096,.15,.24,.15)
 for(const a of [-1,1])glimmer(group(hero.neck,a*.048,.14,.132),.117,0x61ffde)
 const wisps=group(center)
 for(let j=0;j<52;j++){
   const a=j*2.399,r=.83+(j%7)*.29
   mesh(wisps,gem,j%3?jade:gold,r*cos(a),j%13*.24,r*sin(a),.044,.13,.05).rotation.z=a
   if(j%6===0)oval(wisps,j%4?0xdad359:0x9cd45c,r*cos(a),j%13*.24,r*sin(a),.22,.048,.12).rotation.z=a
 }
 batch(wisps)
 const arches=[],steps=[],animals=[]
 if(type==='cliff'){
   // Interwoven roots grow continuously across the gorge from both banks.
   for(let j=-3;j<=3;j++){
     const points=[]
     for(let k=0;k<=24;k++){
       const f=k/24,angle=j*1.29+f*PI*4
       points.push(new T.Vector3(j*.325+.083*cos(angle),-.225+.046*cos(angle)+.26*sin(PI*f),-(3.45+f*(end-2.89))))
     }
     const g=new T.TubeGeometry(new T.CatmullRomCurve3(points),56,.225,8,false)
     garbage.push(g)
     const root=mesh(world,g,j%2?0x78461d:0x98612a,0,0,0)
     arches.push(root)
   }
 }
 if(['cliff','log','run','stealth','bounce'].includes(type)){
   const count=Math.ceil((end-3.4)/.72)
   for(let j=0;j<count;j++){
     const z=3.8+j*.72,b=group(world,0,0,z)
     if(type==='bounce'){
       for(let k=-2;k<=2;k++){
         const leaf=oval(b,k%2?0x59a03b:0x8ec746,k*.34,-.036,0,.97,.22,1.18)
         leaf.rotation.y=k*.32
       }
       stick(b,0xa6b94d,0,-.18,0,0,-3.28,.81,.16)
     }else if(type!=='cliff'){
       box(b,j%2?0x996037:0xa56836,0,-.113,0,2.36,.213,.71)
       for(const side of [-1,1])box(b,0x553719,side*.83,-.23,0,.17,.22,.76)
     }
     for(const side of [-1,1]){
       const x=side*1.08
       for(let k=0;k<3;k++)oval(b,k===0?0x99bc38:0x397630,x+k*.099*side,.05+k*.045,.09*k,.36,.13,.55).rotation.y=j+k
       mesh(b,gem,j%4?jade:gold,x,.18,0,.094,.21,.094)
     }
     batch(b);steps.push(b)
   }
 }
 if(type==='swim'||type==='stealth'){
   for(const a of [-1,1]){
     const pet=beast(world,0,0,type==='swim'?6:9)
     pet.rotation.y=type==='swim'?PI:-a*1.13
     animals.push(pet)
   }
 }
 const chief=type==='fight'?leader():null
 if(chief){chief.scale.setScalar(1.26);chief.rotation.y=-.62}
 let rain
 if(level===26){
   rain=group(center)
   for(let i=0;i<320;i++){
     const a=i*2.399,r=.7+i%12*.435
     stick(rain,0xb9f4ff,r*cos(a),i%37*.26,r*sin(a),r*cos(a)+.06,i%37*.26+.45,r*sin(a),.016)
   }
   batch(rain)
 }
 return (elapsed,x,y,s,start)=>{
   const u=ease(elapsed/.94)
   center.position.set(x,type==='swim'?max(y,-.78):y,-s)
   dust.visible=!calm&&s<end+.1
   dustMat.uniforms.clock.value=elapsed
   halo.visible=s<end
   aura.visible=s<end+.6
   sheen.scale.setScalar(.72+.17*sin(elapsed*6))
   wave.visible=elapsed<1.35&&!calm
   wave.scale.setScalar(.4+ease(elapsed/1.35)*8.4)
   waveMat.opacity=.85*(1-ease(elapsed/1.35))
   wisps.visible=!calm&&s<end+.3
   wisps.rotation.y=elapsed*1.52
   wisps.position.y=.15*sin(elapsed*3.2)
   if(rain){rain.visible=elapsed<3.6;rain.position.y=-1-(elapsed*8%2.6)}
   arches.forEach(({geometry:g},j)=>{
     const fraction=clamp(elapsed*1.34-j*.041)
     const length=Math.floor(fraction*56)*48
     g.setDrawRange(j%2?g.index.count-length:0,length)
   })
   steps.forEach((b,j)=>{
     const z=-b.position.z
     const grow=ease((elapsed-.027*j)/.52)
     b.position.y=(type==='log'?1.04*ease((z-3)/1.2)*(1-ease((z-end+.93)/1.03)):type==='cliff'?.26*sin(PI*clamp((z-3.45)/(end-2.89))):.092)-2.35*(1-grow)
     b.scale.x=.02+.98*grow
   })
   if(chief){
     chief.position.set(6.1-3.18*u,0,-max(7,start+2))
     chief.pose(elapsed,min(1,elapsed),1-u,1,0,0)
   }
   animals.forEach((p,i)=>{
     const a=i?1:-1
     if(type==='swim'){
       p.position.set(x+a*(.74+.07*sin(elapsed*5)), -.74+.06*sin(elapsed*7+i),-s-.08-.08*sin(elapsed*6+i))
       p.rotation.x=.28;p.visible=s>2.8&&s<end+.18
     }else p.position.set(a*(1.61+1.16*u),0,-10-5*i)
   })
 }
}

