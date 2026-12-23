// Root faces +Z on stage. At this yaw, the actor's +X is the audience's left.
// The clock drives the groove and a separate shot clock accents the last input.
export function danceTom(h,t,b,move,age,finish=true){
  const {min,max,cos,sin,PI,sqrt,acos}=Math
  const clamp=x=>max(0,min(1,x))
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
  const swell=(a,c,d,e)=>smooth((age-a)/(c-a))*smooth((e-age)/(e-d))
  const arc=x=>{x=clamp(x);return 4*x*(1-x)}
  const r=b*PI, bounce=(1+cos(2*r-.38))*.5, sway=sin(r-.48)
  const hit=swell(-.008,.142,.213,.54)
  const follow=swell(.026,.20,.252,.55)
  const dir=move==='left'?1:move==='right'?-1:0
  const side=dir*hit, low=move==='down'?hit:0
  const up=move==='up'?swell(.02,.18,.28,.51):0
  const miss=move==='miss'?swell(0,.117,.22,.55):0
  const win=move==='win'?smooth(age/.18):0
  const wobble=miss*sin(16*age-.35)
  const jump=move==='up'?arc((age-.083)/.34):0
  const preload=move==='up'?swell(0,.052,.063,.13)+swell(.32,.446,.452,.54):0
  const leap=win*arc(((b%1+1)%1-.09)/.77)
  const air=.142*jump+.186*leap
  const groove=1-.77*max(hit,win)
  const hip=.09*sway*groove+.15*side-.113*miss+.07*wobble+.074*win*cos(r)
  const lean=.083*sin(r-.12)*groove+.20*side+.36*wobble+.16*win*sin(r)
  const turn=.164*cos(r+.19)*groove-.245*side-.21*wobble+.22*win*cos(r)
  const dip=.06+.063*bounce+.033*hit+.231*low+.066*preload+.035*miss
  const depth=.025+.043*bounce+.121*low
  h.body.position.set(hip,air-dip,depth)
  h.body.rotation.set(0,0,0)
  h.spine.rotation.set(-.078-.073*bounce-.40*low+.14*up+.16*miss+.16*leap,turn,-lean,'YZX')
  h.neck.rotation.set(.012+.078*cos(2*r-1.1)+.215*low+.115*up-.22*miss,
    -.78*turn-.36*dir*follow,.51*lean-.09*sin(r-.85)-.18*wobble,'YXZ')
  h.hair.rotation.x=-.055+.056*sin(2*r-1.7)-.14*(jump+leap)-.145*miss
  h.sash.rotation.z=.13*sin(r-1.13)+.18*side-.21*wobble
  h.sash.rotation.x=-.17+.12*cos(2*r-1.73)-.34*(jump+leap)

  // Two rigid links with a freely chosen bend plane. The local +Y axis of
  // the upper link points back at the hip/shoulder. Knees bend about -X.
  const q=h.danceRig??=( {
    axis:h.position.clone(),pole:h.position.clone(),x:h.position.clone(),
    y:h.position.clone(),z:h.position.clone(),basis:h.matrix.clone()
  } )
  function reach(i,dx,dy,dz,px,py,pz){
    const {axis,pole,x,y,z,basis}=q, limb=h.limbs[i], bend=h.bends[i]
    const sign=i%2?-1:1
    const a=-bend.position.y, c=sign<0?-h.feet[i>>1].position.y:-h.palms[i>>1].position.y
    const d=max(Math.abs(a-c)+.002,min(a+c-.001,axis.set(dx,dy,dz).length()))
    axis.normalize()
    pole.set(px,py,pz).addScaledVector(axis,-axis.dot(pole)).normalize()
    const ca=(a*a+d*d-c*c)/(2*a*d), sa=sqrt(max(0,1-ca*ca))
    y.copy(axis).multiplyScalar(-ca).addScaledVector(pole,-sa)
    x.crossVectors(pole,axis).normalize().multiplyScalar(sign)
    z.crossVectors(x,y)
    limb.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z))
    bend.rotation.set(sign*acos((d*d-a*a-c*c)/(2*a*c)),0,0)
  }
  for(let j=0;j<2;j++){
    const a=j*2-1,i=2*j
    // Plant the stance foot, pick up the other shoe on the offbeat, and
    // tuck the free knee on the way up. Both feet land before the next hit.
    const tap=max(0,-a*sway)**2*groove
    const tuck=jump*(a<0?.094:.041)+leap*(.085+.075*a*cos(r))
    const slip=a>0?miss:0
    const footY=.094+air+.046*tap+tuck+.198*slip
    const footX=a*(.265+.037*tap+.055*jump+.08*slip)
    const footZ=.038*a-.072*tap+.096*jump-.24*slip-.094*leap*a*sin(r)
    const thigh=h.limbs[i+1],knee=h.bends[i+1]
    reach(i+1,footX-hip-thigh.position.x,footY-h.body.position.y-thigh.position.y,footZ-depth,
      a*(.5+.30*low),0,-1)
    const foot=h.feet[j]
    foot.quaternion.copy(thigh.quaternion).multiply(knee.quaternion).invert()
    foot.rotateY(-a*.37)
    foot.rotateX(-.15*tap-.37*tuck/.16+.26*slip)

    // A loose alternating arm pump, then a diagonal point, high V, low
    // double punch, or comical windmill. Targets are relative to shoulders.
    const pump=.5+.5*a*cos(r-.42)
    let x=.118+.095*(1-pump),y=-.431+.425*pump,z=-.329-.098*pump
    let w=0,tx=x,ty=y,tz=z
    if(move===(a<0?'offerRight':'offerLeft')){
      w=smooth((-b-1.1)/.99);tx=.36;ty=-.265;tz=-.528
    }else if(dir){
      const lead=dir===a
      w=lead?hit:follow
      tx=lead?.569:-.152
      ty=lead?.235+.095*sin(10*age):-.156
      tz=lead?-.113:-.351
    }else if(move==='up'){
      w=up;tx=.326;ty=.555;tz=-.076
    }else if(move==='down'){
      w=low;tx=.392;ty=-.421;tz=-.322
    }else if(move==='miss'){
      w=miss
      const f=17*age+a*PI/2
      tx=.39+.151*cos(f);ty=.088+.441*sin(f);tz=-.257+.097*cos(f)
    }else if(move==='win'){
      w=win;tx=.262+.132*leap;ty=.29+.247*pump;tz=-.287+.193*pump
    }
    x+=(tx-x)*w;y+=(ty-y)*w;z+=(tz-z)*w
    // Bias the elbow outside the ribs; when hands rise above the head,
    // sweep the elbows wide rather than turning the forearms inside out.
    reach(i,a*x,y,z,a*(.89+.25*w),-.97,.17)
    h.palms[j].rotation.set(.115*sin(2*r+.26*a),a*(.37+.24*pump),-.084*a)
  }
  if(finish)h.finish(t,.66+.16*low-.5*(miss+win)-.28*up, .62+.36*win-.51*miss,.32+.29*hit,.47+.33*hit+.34*win)
}
