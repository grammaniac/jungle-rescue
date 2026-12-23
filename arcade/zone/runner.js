// Hero faces local -Z. One 2π gait cycle travels 2.65 metres.
// Position, facing, and the jump's ballistic height belong to the controller.
function poseRunner(hero,t,phase,speed,air,hurt,win){
  const {sin,cos,PI,abs,min,max,sqrt,acos,exp}=Math
  const unit=x=>min(1,max(0,x))
  function ease(x){x=unit(x);return x*x*(3-2*x)}
  const mix=(a,b,k)=>a+(b-a)*k
  const h=hero
  const rig=h.runnerRig??={
    axis:h.position.clone(),pole:h.position.clone(),x:h.position.clone(),
    y:h.position.clone(),z:h.position.clone(),matrix:h.matrix.clone(),
    targets:[{},{}],last:t,jump:-1,landed:-10,pace:speed,cheer:+!!win
  }
  const dt=t-rig.last
  if(dt<0||dt>.25){
    rig.landed=-10;rig.pace=speed;rig.cheer=+!!win
  }else{
    if(air<0&&rig.jump>.65)rig.landed=t
    rig.pace+=(speed-rig.pace)*(1-exp(-dt*21))
    rig.cheer+=(+!!win-rig.cheer)*(1-exp(-dt*13))
  }
  rig.last=t;rig.jump=air
  const joy=rig.cheer,impact=unit(hurt)
  const run=ease(rig.pace*1.35)*(1-joy)
  const u=unit(air)
  const jump=ease(u/.20)*ease((1-u)/.23)
  const since=t-rig.landed
  const landing=air<0?sin(PI*unit(since/.29))*exp(-since*5.6):0
  const ground=1-jump, stride=sin(phase), step=cos(phase)
  const beat=t*PI*1.82, rock=sin(beat), bounce=.5+.5*cos(beat*2-.34)
  const hop=4*unit((t*1.82%1-.12)/.71)*(1-unit((t*1.82%1-.12)/.71))*joy
  const sway=mix(rock*.009,step*.032,run)*ground
  let hipY=mix(-.026-.011*bounce,-.065-.053*cos(2*phase-.35),run)
  hipY=mix(hipY,-.019-.051*sin(u*PI),jump)-.156*landing-.13*impact+.168*hop
  const hipZ=(.041+.038*bounce)*(1-run)*ground+.04*impact+.048*landing

  // The planted sole travels exactly opposite the root. A short Hermite
  // recovery after toe-off brings the heel up, drives the knee forward,
  // then brushes the floor with matching velocity on the next stride.
  function arc(x,start,end,a,b,v0=0,v1=0){
    const w=end-start,r=unit((x-start)/w)
    return mix(a,b,r*r*(3-2*r))+w*r*(r-1)*((r-1)*v0+r*v1)
  }
  for(let j=0;j<2;j++){
    const a=2*j-1,f=rig.targets[j]
    let p=phase/(2*PI)+j*.5
    p-=Math.floor(p+.14)
    let z,lift,pitch
    if(p<.14){
      z=2.65*p;lift=0
      pitch=.13*(1-ease((p+.14)/.095))-.48*ease((p-.015)/.125)
    }else if(p<.305){
      z=arc(p,.14,.305,.371,.56,2.65,-1.32)
      lift=arc(p,.14,.305,0,.194)
      pitch=arc(p,.14,.305,-.48,-1.18)
    }else if(p<.62){
      z=arc(p,.305,.62,.56,-.319,-1.32,-2.11)
      lift=arc(p,.305,.62,.194,.063,0,-.21)
      pitch=arc(p,.305,.62,-1.18,-.145,0,2.27)
    }else{
      z=arc(p,.62,.86,-.319,-.371,-2.11,2.65)
      lift=arc(p,.62,.86,.063,0,-.21,0)
      pitch=arc(p,.62,.86,-.145,.13,2.27,0)
    }
    const tap=max(0,-a*rock)**2
    const ankle=mix(-.14*tap,pitch,run)
    const roll=ankle>0?.054:-.209
    const sole=.094*cos(ankle)+roll*sin(ankle)
    const footZ=mix(.034*a-.06*tap,z,run)+.094*sin(ankle)+roll*(1-cos(ankle))
    const footY=sole+mix(.022*tap,lift,run)+.217*hop
    const forward=a<0
    f.x=a*mix(mix(.244+.029*tap,.118,run),.196,jump)
    f.z=mix(footZ,forward?-.305+.105*u:.481-.176*u,jump)
    f.y=mix(footY,forward?.524-.131*u:.375+.133*u,jump)
    f.pitch=mix(ankle,forward?-.43:-1.04,jump)-.35*hop
    const thigh=h.limbs[j*2+1]
    f.x-=sway+thigh.position.x;f.z-=hipZ
    // Shorten the hip height before solving either knee if a foot would
    // otherwise skate on the extreme ends of the support interval.
    hipY=min(hipY,f.y+sqrt(max(0,.875**2-f.x**2-f.z**2))-thigh.position.y)
  }
  h.body.position.set(sway,hipY,hipZ)
  h.body.rotation.set(0,0,0)
  const turn=mix(.091*cos(beat+.35),-.18*stride,run)*ground+.224*jump-.28*impact
  const lean=mix(.086*rock,.057*step,run)*ground+.12*jump*cos(u*PI)+.19*impact
  const tilt=mix(-.044-.053*bounce,-.248+.038*cos(2*phase),run)*ground
    -jump*(.165+.152*u)-.325*landing-.32*impact+.144*hop
  h.spine.rotation.set(tilt,turn,-lean,'YXZ')
  h.neck.rotation.set(-.65*tilt+.041*cos(beat*2-.85)-.04-.15*impact,
    -.82*turn+.125*joy*rock,.62*lean,'YXZ')
  h.hair.rotation.x=-.068-.12*run+.066*sin(phase*2-.21)*run-.18*jump+.24*landing
  h.sash.rotation.set(-.194*run-.28*jump+.31*landing,0,.13*sin(beat-.46)*(1-run)+.124*stride*run)
  for(let j=0;j<2;j++){
    const a=2*j-1,i=2*j,f=rig.targets[j]
    const thigh=h.limbs[i+1],knee=h.bends[i+1],foot=h.feet[j]
    const {axis,pole,x,y,z,matrix}=rig
    const A=-knee.position.y,B=-foot.position.y
    const d=min(A+B-.0001,max(abs(A-B)+.001,axis.set(f.x,f.y-hipY-thigh.position.y,f.z).length()))
    axis.normalize()
    pole.set(a*(.44-.34*run+.17*jump),0,-1)
    pole.addScaledVector(axis,-axis.dot(pole)).normalize()
    const c=(A*A+d*d-B*B)/(2*A*d)
    y.copy(axis).multiplyScalar(-c).addScaledVector(pole,-sqrt(max(0,1-c*c)))
    x.crossVectors(axis,pole).normalize()
    z.crossVectors(x,y)
    thigh.quaternion.setFromRotationMatrix(matrix.makeBasis(x,y,z))
    knee.rotation.set(-acos((d*d-A*A-B*B)/(2*A*B)),0,0)
    foot.quaternion.copy(thigh.quaternion).multiply(knee.quaternion).invert()
    foot.rotateY(-a*(.34-.25*run))
    foot.rotateX(f.pitch)

    // Pump opposite the planted leg. On takeoff the leading arm clears the
    // head while its partner counters the knee drive and catches the landing.
    const drive=-a*sin(phase+.17)
    let pitch=mix(-.27+.22*a*sin(beat+.25),-.275+.884*drive,run)
    let spread=mix(.38+.17*sin(2*beat-.12),.20+.052*drive,run)
    let curl=mix(1+.28*a*rock,1.45+.32*drive,run)
    pitch=mix(pitch,.136+.38*cos(PI*u)+.167*a,jump)
    spread=mix(spread,1.16+.38*sin(PI*u)+a*.34,jump)
    curl=mix(curl,.246+.32*abs(2*u-1),jump)
    spread+=.55*landing+.74*impact
    pitch+=.45*impact-.33*landing
    pitch=mix(pitch,.18+.135*a*rock,joy)
    spread=mix(spread,2.1+.34*hop+.33*a*rock,joy)
    curl=mix(curl,.45+.34*bounce,joy)
    h.limbs[i].rotation.set(pitch,a*.18*run*ground,a*spread,'ZXY')
    h.bends[i].rotation.set(curl,0,0)
    h.palms[j].rotation.set(.062*sin(phase+a*.45),a*(.24+.22*run),.034*a)
  }
  h.finish(t,.41+.35*run-.29*jump-.24*joy,.22+.75*joy,.17+.61*run+.18*jump,.26+.59*run+.36*jump)
}
