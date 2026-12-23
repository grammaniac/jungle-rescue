// Stage 17-2. A call and response between the rescued animals and Tom.
// All cues follow the game clock. No external transport runs while paused.
const {sin,cos,PI,max,min,abs}=Math
const phrases=[[0,3,2,1],[2,1,0,3]]
const arrows=['←','↑','→','↓'],keys=['A','W','D','S'],moves=['left','up','right','down']
const directions=[[-1,0],[0,1],[1,0],[0,-1]]
const notes=[293.66,493.88,440,329.63]
const center=8,floor=.34
const wood=0x653722,brass=0xeaa952,jade=0x0c5047

// Four rope-suspended frame drums form the score. Their faces and arrows
// are unlit geometry so the same cues work in deep shade and without sound.
function bandstand(K){
 const {T,world,group,mesh,box,stick,batch,garbage,glimmer,gem,groundShadow}=K
 K.terrain([[-1,K.length+2]],[],5.5)
 const set=group(world,0,0,center)
 set.userData.scenery=true
 const add=g=>{garbage.push(g);return g}
 const disc=add(new T.CylinderGeometry(.5,.5,1,64))
 const ink=c=>add(new T.MeshBasicMaterial({color:c}))
 const gold=ink(0xffda67),mint=ink(0x66ffdf),dark=ink(0x0a2727)
 const muted=ink(0x85a799),white=ink(0xfff9cc),coral=ink(0xff9675)
 const shell=(parent,c,y,w,h)=>mesh(parent,disc,c,0,y,0,w,h,w)
 shell(set,wood,.12,7.12,.36)
 shell(set,brass,.205,7.16,.042)
 shell(set,jade,.30,7.16,.068)
 shell(set,brass,.319,6.37,.038)
 shell(set,0x9d5d36,.327,6.24,.026)
 for(let i=0;i<56;i++){
   const a=i*PI/28,x=sin(a),s=cos(a)
   const tip=mesh(set,gem,i%2?0x58b294:brass,x*3.36,.335,s*3.36,.135,.033,.27)
   tip.rotation.y=-a
   if(i%2===0)stick(set,wood,x*.24,.34,s*.24,x*3.12,.34,s*3.12,.011)
 }
 for(const side of [-1,1]){
   const x=side*2.88
   stick(set,wood,x,0,1.26,x,4.7,1.26,.24)
   stick(set,wood,x,3.2,1.26,side*1.9,4.25,1.26,.14)
   for(const y of [.48,.59,2.97,4.11,4.36,4.55])mesh(set,K.tube,brass,x,y,1.26,.315,.068,.315)
   for(let i=0;i<5;i++){
     const flag=box(set,i%2?0xcc572b:jade,x+side*(i-2)*.105,3.82,1.08,.095,.49-.09*abs(i-2),.055)
     flag.rotation.z=(i-2)*.16
   }
   mesh(set,gem,brass,x,4.8,1.26,.29,.48,.29)
 }
 stick(set,wood,-3.23,4.24,1.26,3.23,4.24,1.26,.19)
 // Lanterns curve around the back of the deck.
 for(let i=-8;i<=8;i++){
   const x=3.34*sin(i*.22),s=3.34*cos(i*.22)
   const h=.52+.15*cos(i*2.6)
   mesh(set,K.tube,wood,x,h-.23,s,.17,.45,.17)
   mesh(set,K.tube,brass,x,h,s,.214,.06,.214)
   mesh(set,gem,0xffda6a,x,h+.12,s,.16,.29,.16)
   glimmer(group(world,x,h+.12,center+s),.77,0xffaf46)
 }
 const drums=[]
 for(let i=0;i<4;i++){
   const x=(i-1.5)*1.18
   for(let side of [-1,1])stick(set,brass,x+.27*side,3.79,1.26,x+.4*side,4.29,1.26,.032)
   const frame=group(world,x,3.51,center+1.26)
   const skin=group(frame)
   skin.rotation.x=PI/2
   shell(skin,wood,0,1.015,.27)
   const rim=shell(skin,gold,.142,1,.06)
   const face=shell(skin,dark,.18,.898,.044)
   const glyph=group(frame,0,0,-.22)
   const shaft=box(glyph,gold,0,-.018,0,.108,.55,.045)
   const wings=[-1,1].map(side=>{
     const bar=box(glyph,gold,side*.113,.166,0,.11,.366,.045)
     bar.rotation.z=side*PI/4
     return bar
   })
   const flash=glimmer(frame,1.87,0xffc047)
   const seed=mesh(frame,gem,gold,0,-.633,0,.125,.171,.095)
   drums.push({frame,face,rim,flash,glyph,marks:[shaft,...wings],seed})
 }
 batch(set)
 const cast=[K.beast(world,-1.64,center+.18,0),K.beast(world,1.64,center+.36,4)]
 const shadows=cast.map((a,i)=>groundShadow(world,a.position.x,-a.position.z,i?1.67:1.39,1.12))
 const tomShadow=groundShadow(world,0,center,1.47,.89)
 for(const o of [...shadows,tomShadow])o.position.y=floor+.02
 // The lit inlay moves from the animal giving the cue to Tom, then all three.
 const ring=add(new T.TorusGeometry(.69,.024,6,56))
 const woodInlay=ink(0xac753b)
 const circles=[...cast,K.hero].map((a,i)=>{
   const x=i===2?0:a.position.x,s=i===2?center:-a.position.z
   const o=mesh(world,ring,gold,x,floor+.024,s)
   o.rotation.x=PI/2
   return o
 })

 return function draw(time,beat,phase,phrase,index,hit,miss,dir,age){
   const win=phase==='clear',show=phase==='show',play=phase==='play',retry=phase==='retry'
   const pop=K.calm?0:(1-beat%1)**3
   for(const [i,o] of circles.entries()){
     const lead=show&&i===phrase||play&&i===2
     o.material=win||lead&&hit?mint:lead?gold:woodInlay
     o.scale.setScalar(lead||win?1+.09*pop:.94)
   }
   for(const [i,d] of drums.entries()){
     const active=(show||play||retry)&&i===index
     const lit=win||play&&(i<index||i===index&&hit)
     const warn=active&&(retry||miss)
     const c=lit?mint:warn?coral:active?gold:muted
     d.rim.material=d.seed.material=c
     d.face.material=active||lit?c:dark
     d.flash.visible=active||win
     d.flash.scale.setScalar(.94+.31*pop)
     for(const bar of d.marks)bar.material=active||lit?dark:show&&i>index?muted:white
     d.glyph.rotation.z=(1-phrases[phrase][i])*PI/2
     d.frame.scale.setScalar(active?1.048+.073*pop:.956)
     d.seed.visible=lit||active
   }
   for(const [i,a] of cast.entries()){
     const side=i*2-1,sway=sin(beat*PI-.33+i*.21)
     const strength=show&&i===phrase?1:play&&hit?.68:0
     const move=strength*sin(PI*min(1,age/.55))
     const lean=move*(dir===0?-1:dir===2?1:0),crouch=dir===3?move:0
     const jump=win?abs(sway):dir===1?move:0
     a.pose(time+i*.6,.14+.18*move)
     const scale=i?.73:.93
     a.scale.set(scale,scale*(1-.19*crouch-.025*pop),scale)
     a.position.set(side*1.64+.041*sway+.14*lean,floor+.032*abs(sway)+.071*abs(lean)+jump*(i?.15:.27),-center-(i?.36:.18))
     a.rotation.set(.12*crouch-.09*jump,-side*.18+.133*sway,-.28*lean+.046*sway,'YXZ')
     for(const arm of a.arms||[]){
       const k=Math.sign(arm.position.x)
       arm.rotation.z=k*(.34+.14*sway*k+1.52*jump+(lean*k>0?1.91:.38)*abs(lean))
       arm.rotation.x=-.29+.44*crouch-.37*jump
     }
     if(a.trunk){a.trunk.rotation.z=.4*sway+.84*lean;a.trunk.rotation.x-=.19+.97*jump+.37*crouch}
     shadows[i].position.x=a.position.x
   }
 }
}

export function drums(K){
 const {p,note,noise,done,danceTom}=K,draw=bandstand(K)
 Object.assign(p,{y:floor+.008,s:center,yaw:PI,shadow:false})
 const tempo=K.difficulty==='explore'?.9:.72
 let phase='intro',phrase=0,index=0,time=0,elapsed=0,beats=0,retries=0
 let held=-1,early=false,hit=false,miss=false,move='',lastMove=-2,finished=false
 const dir=()=>phrases[phrase][index]
 const duration=()=>tempo+min(retries,2)*.13
 const guided=()=>retries>=2
 const count=()=>phase==='play'||phase==='show'?4:2
 function strike(lead){
   const pan=lead?(phrase?.45:-.45):0
   const n=notes[dir()]
   note(n,n,.215,.45,0,'triangle',pan)
   note(n*2,n*2,.078,.32,0,'sine',pan)
   noise(1760,.18,.074,0,1.8,pan)
 }
 function pulse(){
   // A pitched wooden drum on the downbeat and a softer slap on the upbeat.
   const bass=index%2===0
   note(bass?178:273,bass?64:131,.33,bass?.4:.23)
   noise(bass?470:1080,.24,.105)
   if(phase==='show')strike(true)
   if(phase==='clear'){
     move='win';lastMove=time
     if(!index){
       for(const n of [293.66,369.99,440,587.33])note(n,n,.15,.94)
     }else K.voice(16)
   }
 }
 function answer(){
   hit=true;miss=false;move=moves[dir()];lastMove=time
   strike(false)
 }
 function advance(){
   elapsed-=duration()
   beats++
   if(phase==='play'&&!hit){
     phase='retry';retries++;index=0
   }else if(++index===count()){
     index=0
     if(phase==='clear'){finished=true;done();return}
     if(phase==='play'){
       if(phrase===phrases.length-1)phase='clear'
       else{phrase++;retries=0;phase='show'}
     }else phase=phase==='show'?'play':'show'
   }
   hit=miss=false
   pulse()
   if(early&&phase==='play')answer()
   early=false
 }
 function step(dt,{dx=0,dz=0,tap=-1}={}){
   if(finished)return
   time+=dt
   // Use the dominant stick axis. A held direction cannot solve later beats.
   // Preserve rapid press/release edges and let players correct a wrong hit.
   const x=abs(dx),z=abs(dz)
   const next=max(x,z)<.26?-1:x>z?(dx<0?0:2):(dz>0?1:3)
   const input=tap>=0?tap:next!==held?next:-1
   held=next
   const len=duration()
   if(phase==='play'&&input>=0&&!hit){
     if(input===dir())answer()
     else{miss=true;lastMove=time;move='miss';noise(340,.13,.119)}
   }else if(input>=0&&elapsed>len-.17){
     // Allow anticipating the next downbeat, including the hand-off to Tom.
     if(phase==='show'&&index===3&&input===phrases[phrase][0])early=true
     if(phase==='play'&&hit&&index<3&&input===phrases[phrase][index+1])early=true
   }
   const before=elapsed
   elapsed+=dt
   if(before<len*.5&&elapsed>=len*.5)noise(6100,.16,.088)
   // First replay slows the same phrase. After two misses each drum waits
   // for a correct direction, even if audio is muted or controls are delayed.
   if(phase==='play'&&guided()&&!hit)elapsed=min(elapsed,len*.69)
   if(elapsed>=len)advance()
   const animal=phrase?'콩이':'두리'
   p.status=phase==='clear'?'두 장단 완성':animal+'　'+(phrase+1)+' / 2'
   p.progress=phase==='clear'?1:(phrase*4+(phase==='play'?index+Number(hit):0))/8
   const cue=arrows[dir()]
   if(phase==='intro')p.hint='친구들의 춤으로 북을 깨워요'
   if(phase==='show')p.hint=animal+' 시범　'+cue+(index===3?'　곧 Tom 차례':'')
   if(phase==='play')p.hint=hit?'좋아요!　'+(index===3?'네 박자 완성':'다음　'+arrows[phrases[phrase][index+1]]):
     (guided()?'천천히':miss?'다시':'Tom 차례')+'　'+cue+'　'+keys[dir()]+' 누르기'
   if(phase==='retry')p.hint=guided()?'이제 북이 기다려 줘요':'같은 장단을 더 천천히!'
   if(phase==='clear')p.hint='안경원숭이가 북소리에 답했어요!'
 }
 function pose(hero){
   const beat=beats+elapsed/duration()
   danceTom(hero,time,beat,move,time-lastMove,false)
   draw(time,beat,phase,phrase,index,hit,miss,dir(),phase==='show'?elapsed:time-lastMove)
 }
 function view(camera){
   const d=max(2.56,3.07/camera.aspect)/Math.tan(camera.fov*PI/360)
   camera.position.set(0,2.64,d-center)
   camera.lookAt(0,1.99,-center)
 }
 pulse()
 return {step,pose,view,get guide(){
   const [dx,dz]=phase==='play'&&!hit?directions[dir()]:[0,0]
   return {phase,phrase,index,dir:dir(),dx,dz,hit,retries,elapsed,finished}
 }}
}
