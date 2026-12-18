// The title, companion signal and final lock share a short-short-long rhythm.
// Advance from the game clock so skipping never leaves a pending callback.
export const knocks=[0,.33,.81]
export function knock(note,noise,volume=1,pan=0){
 noise(580,.56*volume,.15,0,1.5,pan)
 note(270,132,.32*volume,.16,0,'sine',pan)
}
export function createChorus(K){
 const {T,world,end,hero,captive,shadow,group,mesh,beast,groundShadow,gem,glimmer,garbage,voice,note,noise,calm,croc}=K
 const {sin,cos,PI,min,max,abs}=Math
 const ease=q=>{const p=min(1,max(0,q));return p*p*(3-2*p)}
 const layer=group(world,0,0,end)
 const light=new T.PointLight(0xffca72,0,4.8)
 light.position.set(.91,1.39,-2.57);layer.add(light)
 const gold=0xffdf6c,jade=0x76ffcc
 const lock=group(layer,.97,1.28,2.976)
 const halo=glimmer(lock,1.43,0xffbd44)
 const ring=new T.TorusGeometry(1,.013,6,68)
 garbage.push(ring)
 function wave(parent,c){
   const ink=new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
   garbage.push(ink)
   return mesh(parent,ring,ink,0,0,0)
 }
 const strikes=knocks.map((offset,i)=>{
   const jewel=mesh(lock,gem,new T.MeshBasicMaterial({color:gold}),(i-1)*.124,-.324,0,.074,.117,.074)
   garbage.push(jewel.material)
   const outward=wave(lock,gold),reply=wave(layer,jade)
   reply.rotation.x=PI/2;reply.position.set(0,.133,-2.45)
   return {jewel,outward,reply,at:.58+offset}
 })
 // The seven friends come in from both banks. Each carries a light to the lock.
 const helpers=[
   [0,-1.61,2.12,1.08],[4,2.66,2.92,1],[9,-2.74,3.23,1.12],
   [6,.82,.65,1.04],[7,-2.78,.99,.72],[19,2.21,1.12,1.13],[26,-.85,.65,1.08]
 ].map(([id,x,z,size],i)=>{
   const pivot=group(layer)
   const actor=id===7?croc(0,0,true):beast(pivot,0,0,id)
   if(id===7)pivot.add(actor)
   actor.scale.setScalar(size)
   groundShadow(pivot,0,0,id===4?2.32:1.47,1.42)
   const spark=group(layer)
   const core=mesh(spark,gem,new T.MeshBasicMaterial({color:i%2?jade:gold}),0,0,0,.08,.13,.08)
   garbage.push(core.material);glimmer(spark,.64,i%2?jade:gold)
   return {id,x,z,pivot,actor,spark,start:1.58+i*.22}
 })
 let elapsed=0
 const duration=6.92
 function update(dt,cam,clock){
   const old=elapsed,u=elapsed+=dt
   const cross=at=>old<at&&u>=at
   let beat=0,count=0
   for(const {jewel,outward,reply,at} of strikes){
     if(cross(at))knock(note,noise,.93,.18)
     if(cross(at+4.48))knock(note,noise,.72,-.28)
     const age=u-at,phase=ease(age/.71),echo=ease((age-4.48)/1.12)
     beat=max(beat,1-ease(abs(age)/.157))
     jewel.visible=age>=0
     if(jewel.visible)count++
     jewel.rotation.y=u*2.6
     outward.visible=!calm&&age>0&&phase<1
     outward.scale.setScalar(.088+phase*.93)
     outward.material.opacity=.92*(1-phase)
     reply.visible=!calm&&echo>0&&echo<1
     reply.scale.setScalar(.2+echo*5)
     reply.material.opacity=.83*(1-echo)
   }
   const turn=ease((u-1.68)/1.07)*(1-ease((u-4.67)/1.02))
   const answer=ease((u-4.7)/.92)
   const wide=calm?1:ease((u-1.55)/2.11)
   const step=ease((u-1.73)/1.5)
   light.intensity=calm?1.4:1+beat*1.85+answer*2
   halo.material.uniforms.tint.value.setHex(u>4.85?jade:gold).multiplyScalar(calm?.21:.125+.71*beat+.59*answer)
   hero.position.set(.71+.43*step,0,-end-2.3+.4*step)
   shadow.position.set(hero.position.x,.083,hero.position.z)
   hero.rotation.y=turn*1.68+.19*answer
   hero.neck.rotation.y=.62*turn+.19*answer
   hero.limbs[2].rotation.set(.56+.45*beat-.5*turn,0,.108,'ZXY')
   hero.bends[2].rotation.x=1.88-1.32*beat-.92*turn
   hero.finish(clock,.84-.62*turn,.44*answer,.16,0)
   captive.neck.rotation.set(-.084+.13*sin(u*3)*answer,-.27+.43*turn,0)
   captive.position.set(-.52+.356*wide,0,.44*answer)
   captive.limbs[0].rotation.x=answer*1.54
   for(const [i,h] of helpers.entries()){
     const age=u-h.start,q=ease(age/1.32),flow=ease((age-1.09)/1.08)
     h.pivot.visible=age>=0
     h.pivot.position.set(h.x+(calm?0:Math.sign(h.x)*2.75*(1-q)),0,-h.z)
     h.actor.rotation.y=-Math.sign(h.x)*(1.48-q*.46)
     h.actor.pose(clock+i*.38,calm?0:sin(q*PI))
     if(cross(h.start+.83)){
       if([0,4,9,26].includes(h.id))voice(h.id)
       const pitch=[196,246.94,293.66,392,493.88,587.33,784][i]
       note(pitch,pitch,.078,1.85,0,'sine',h.x*.24,'music')
     }
     h.spark.visible=!calm&&flow>0&&flow<1
     h.spark.position.set(h.x+(.97-h.x)*flow,1.28+sin(flow*PI)*(1.43+.24*cos(i*3)), -h.z+(h.z-2.96)*flow)
     h.spark.rotation.y=u*6
   }
   const narrow=max(0,1.54-cam.aspect)
   cam.position.set(2.19*(1-wide),1.5+1.39*wide,-end+.27+wide*3.48+narrow*(1.67+wide*3.26))
   cam.lookAt(.64*(1-wide),1.41-wide*.28,-end-2.92+wide*.64)
   return {done:u>=duration,progress:min(1,u/duration),focus:wide>.15?0:3.1,
     caption:u<.58?'“Julia, 나야.”':u<2.04?['','똑.','똑, 똑…','똑, 똑… 똑.'][count]:
       u<4.87?'수풀 너머에서 익숙한 발소리가 들렸다.':'“Tom… 다들 내 신호를 기억하고 있었구나.”'}
 }
 function close(){
   world.remove(layer)
   captive.position.set(-.164,0,0);captive.limbs[0].rotation.x=0;captive.neck.rotation.set(0,0,0)
 }
 return {update,close}
}
