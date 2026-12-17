// Facial landmarks and strand curves are authored in millimetres relative to
// the neck. The third axis is forward, the same convention as mesh() and pos().
const {sin,cos,sqrt,exp,PI,abs,max,min}=Math
const bell=(x,w)=>exp(-x*x/(w*w))
const sat=x=>max(0,min(1,x))
const lerp=(a,b,f)=>a+(b-a)*f
const cubic=(a,b,c,d,t)=>b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
function profile(rows,y,k){
 let i=0
 while(i<rows.length-2&&y>rows[i+1][0])i++
 return cubic(rows[max(0,i-1)][k],rows[i][k],rows[i+1][k],rows[min(i+2,rows.length-1)][k],sat((y-rows[i][0])/(rows[i+1][0]-rows[i][0])))
}
// Height, half-width, facial plane, occiput. A separate depth field sculpts
// the bridge, nasal wings, brow shelf, orbital cavity and cheekbones.
const skull=[
 [1,4,97,89],[5,30,120,49],[14,47,131,6],[26,64,134,-24],
 [36,73,129,-40],[52,84,129,-63],[72,91,128,-88],
 [92,93,126,-105],[116,101,125,-121],[132,105,123,-128],
 [144,105,123,-132],[161,105,129,-137],[172,106,130,-136],
 [190,106,125,-131],[211,104,118,-120],[231,96,107,-107],
 [251,79,88,-91],[267,55,61,-68],[278,30,38,-43],[281,2,1,-6]
]
const bridge=[
 [78,0,12],[84,2,11],[87,12,10],[94,25,13],[102,33,14],[108,32,14],
 [118,26,13],[136,15,14],[152,8,14],[166,3,17],[181,0,18]
]
function depth(x,y,q){
 const a=abs(x)
 let z=lerp(profile(skull,y,3),profile(skull,y,2),.5+.5*q+.113*(1-q*q))
 if(q<0)return z
 const nose=profile(bridge,y,1)*bell(x,profile(bridge,y,2))
 const wing=11*bell(a-16,7)*bell(y-96,8)-2.4*bell(a-23,3)*bell(y-94,9)
 const orbital=-12*bell(a-44,25)*bell(y-144,14)+5*bell(a-41,27)*bell(y-163,9)
 const cheek=7*bell(a-63,23)*bell(y-118,16)-6*bell(a-75,16)*bell(y-78,25)
 const upper=1.8*bell(a-5,3)*bell(y-75,7)-2*bell(a-26-.43*(94-y),4)*bell(y-78,17)
 const chin=1.4*bell(a,26)*bell(y-20,9)-2.5*bell(a,16)*bell(y-40,5)
 return z+sat(q*2.4)*(nose+wing+orbital+cheek+upper+chin)
}
function surface(x,y){
 const r=profile(skull,y,1)
 return depth(x,y,sqrt(max(0,1-(x/r)**2)))
}
function beard(x,y){
 return sat((63+.59*abs(x)-y)/17)*sat((abs(x)-24+max(0,48-y)*2)/22)+.35*bell(y-70,6)*bell(x,31)
}
// Cache only a CPU stencil. Render meshes, materials and moving joints
// are bound anew on every stage so teardown never invalidates another rig.
let stencil
export function makeHead({T,neck,group,mesh,oval,batch,skin=0xb9673d,skinMaterial,garbage}){
 const face=group(neck),lips=group(neck,0,.059),eyes=group(neck,0,.14),brows=group(neck,0,.166)
 const hair=group(neck,0,.158,-.078)
 const curls=[group(hair),group(hair),group(hair)]
 const eyesMoving=group(eyes)
 const layers=[face,lips,brows,eyes,eyesMoving,...curls]
 const cached=skinMaterial&&garbage
 if(cached&&stencil?.skin===skin){
   for(let i=0;i<layers.length;i++){
     const g=stencil.parts[i].clone()
     mesh(layers[i],g,skinMaterial,0,0,0)
     garbage.push(g)
   }
   return {hair,pose}
 }
 const brown=0x271510
 // These are mesh assembly layers. Each is merged once into a single draw.
 let seed=21971
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function local(p,x,y,s){
   if(p===lips)y-=59
   if(p===eyes||p===eyesMoving)y-=140
   if(p===brows)y-=166
   if(p.parent===hair){y-=158;s+=78}
   return [x/1000,y/1000,-s/1000]
 }
 function dot(p,c,x,y,s,a,b,d,finish){
   const [X,Y,Z]=local(p,x,y,s)
   const o=oval(p,c,X,Y,-Z,a*.001,b*.001,d*.001)
   o.userData.surface=finish
   return o
 }
 // All surfaces use shared normals around a closed cross-section to keep
 // highlights continuous at the join. Open patches use the same assembler.
 function patch(p,c,finish,cols,rows,at,closed=true,flip=false){
   const pos=[],tint=[],tri=[]
   for(let i=0;i<=rows;i++)for(let j=0;j<cols;j++){
     const [x,y,z,shade=1]=at(i/rows,j/(closed?cols:cols-1),i,j)
     pos.push(...local(p,x,y,z));tint.push(shade)
     if(!i||(!closed&&j===cols-1))continue
     const a=(i-1)*cols+j,b=(i-1)*cols+(j+1)%cols
     if(flip)tri.push(a,b,a+cols,b,b+cols,a+cols)
     else tri.push(a,a+cols,b,b,a+cols,b+cols)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('shade',new T.Float32BufferAttribute(tint,1))
   g.setIndex(tri);g.computeVertexNormals()
   mesh(p,g,c,0,0,0).userData.surface=finish
 }
 const vec=(a,b,c)=>new T.Vector3(a,b,c)
 function sweep(p,c,finish,path,w,thick,rows=14,cols=7,grain=0){
   // Parallel transport the broad face of a lock along the curl.
   let u=vec(0,0,1),v,mid,r
   const spline=new T.CatmullRomCurve3(path.map(a=>vec(...a)))
   patch(p,c,finish,cols,rows,(f,g,i,j)=>{
     if(j===0){
       mid=spline.getPoint(f)
       const tangent=spline.getTangent(f)
       v=vec(0,0,0).crossVectors(tangent,u)
       if(v.lengthSq()<.00001)v.crossVectors(tangent,vec(0,1,0))
       v.normalize();u.crossVectors(v,tangent)
       r=typeof w==='function'?w(f):w
     }
     const a=2*PI*g,du=thick*r*cos(a),dv=r*sin(a)
     return [mid.x+du*u.x+dv*v.x,mid.y+du*u.y+dv*v.y,mid.z+du*u.z+dv*v.z,1+grain*(.5*cos(3*a)+.21*sin(9*f+a)-.45)]
   })
 }
 patch(face,skin,7,92,73,(u,v)=>{
   const y=1+280*(u+.07*sin(2*PI*u)),angle=v*PI*2
   const x=profile(skull,y,1)*sin(angle),q=cos(angle)
   const z=depth(x,y,q)
   const beardShade=beard(x,y)*sat(2*q)
   const shadow=bell(y-140,18)*bell(abs(x)-42,25)*sat(q*2)
   return [x,y,z,1-(.26+.13*rand())*beardShade-.16*shadow+.021*(rand()-.5)]
 })
 for(const sign of [-1,1]){
   // Raised outer helix, recessed concha and rolled antihelix.
   const ear=dot(face,skin,sign*103,119,2,37,77,34,7)
   ear.rotation.z=-.21*sign
   dot(face,0x843622,sign*111,122,13,19,47,14,7).rotation.z=-.19*sign
   sweep(face,skin,7,[[99,95,8],[111,103,11],[120,134,12],[114,152,12],[103,151,14],[103,138,16]].map(([x,y,z])=>[x*sign,y,z]),f=>3.3+sin(PI*f),1,11)
   sweep(face,0xb26139,7,[[114,143,16],[111,131,17],[117,119,15],[107,110,19]].map(([x,y,z])=>[x*sign,y,z]),2.6,1,8)
   const nostril=dot(face,0x4a221a,sign*13,91,surface(13,91),10,5.2,4,7)
   nostril.rotation.z=.28*sign
   // Almond eye opening follows the curvature of the eye socket. The
   // upper lid cuts the iris; the whole group closes around the lash line.
   const eye=(t,h,d=0)=>{
     const x=43+19*t,y=140+1.97*t+h*(1-t*t)
     return [x*sign,y,surface(x,y)+1.5+5.6*(1-t*t)+d]
   }
   patch(eyes,0x9b8873,1,19,7,(u,v)=>eye(2*v-1,lerp(-5.9,6.6,u)),false,sign<0)
   const outline=(h,d)=>Array.from({length:7},(_,i)=>eye(i/3-1,h,d))
   sweep(eyes,brown,8,outline(6.6,.42),f=>.28+1.25*sin(PI*f),1.3,14)
   sweep(eyes,0x73331f,7,outline(-5.9,.32),f=>.18+.67*sin(PI*f),1.2)
   sweep(face,0x80412c,7,outline(10.95,.64),f=>.13+1.05*sin(PI*f),.81)
   const at=eye(-.05,0,1.9)
   for(const [c,r,d] of [[0x1b1009,14.6,0],[0x875020,11.77,.55],[0x110c09,8.7,1.32]]){
     dot(eyesMoving,c,at[0],at[1],at[2]+d,r,r,2.8,1).rotation.y=.33*sign
   }
   dot(eyesMoving,0xffdbb9,at[0]-2,at[1]+2.2,at[2]+2.84,2.31,2.31,1.47,4)
   const brow=[[16,159],[33,162],[51,166],[63,165],[80,157]]
   for(let j=0;j<2;j++){
     const path=brow.map(([x,y])=>[x*sign,y+j*2.6,surface(x,y)+2])
     sweep(brows,j?0x3c2014:brown,8,path,f=>.16+(1-f)**.46*(4.24+2.16*sin(PI*f)),.64,12,7)
   }
 }
 for(const top of [true,false]){
   patch(lips,top?0x883822:0xa35132,7,25,6,(u,v)=>{
     const a=v*2-1,x=a*39,b=1-a*a
     const y=58+1.9*a*a+(top?u*(6.1+2.36*bell(abs(x)-9,6)):(u-1)*8.0)*b
     return [x,y,surface(x,y)+.2+b*(2.5+(top?2.8:3.4)*sin(PI*u)),.85+.13*abs(u-.5)]
   },false)
 }
 sweep(lips,0x48231b,7,[-1,-.72,-.3,0,.3,.72,1].map(a=>{
   const x=a*39,y=58+1.9*a*a
   return [x,y,surface(x,y)+3.2*(1-a*a)+.38]
 }),u=>.22+1.19*sin(PI*u),1,17)
 // Sparse whiskers have a short lit tip and follow the chin and jaw.
 for(let i=0;i<260;i++){
   const y=8+rand()*96,x=(rand()*2-1)*profile(skull,y,1)*.96
   if(rand()>.91*beard(x,y))continue
   const s=surface(x,y)
   sweep(face,0x553420,1,[[x,y,s-.7],[x-.7,y-1.4,s+.35],[x-.95,y-2.4,s+.65]],u=>.74*(1-u)+.17,1,2,3)
 }

 // A fitted scalp forms the dark base below the larger ribbons. Hairline
 // rises over the temples and drops behind the ears at the nape.
 patch(face,0x231612,8,40,15,(f,g)=>{
   const a=PI*2*g,q=cos(a)
   const h=q>0?95+125*sqrt(q):95+96*q
   const y=lerp(h,301,f)
   const r=sqrt(max(.0001,1-((y-153)/148)**2))
   const side=q>0?1:1.1
   return [122*sin(a)*r*side,y,-7+145*q*r,.91+.1*sin(a*11)]
 })
 const dark=[0x231713,0x301c15,0x291916,0x342219,0x281916]
 const strand=(p,path,size,i,highlight=false)=>{
   const width=u=>size*(.64+.52*sin(PI*u))*max(.011,1-u**2.5)
   sweep(p,dark[i%dark.length],8,path,width,.88,24,6,.33)
   if(highlight){
     const shine=path.map(([x,y,z],j)=>[x+width(j/(path.length-1))*.16,y+2,z+Math.sign(z)*width(j/(path.length-1))*.79])
     sweep(p,i%2?0x4e3224:0x523828,8,shine,u=>.28+1.37*sin(PI*u),.9,19,4)
   }
 }
 // On the crown comb the part off centre, then over the ears. Short
 // locks have fixed roots, leaving the longer tips free to move.
 for(const a of [-1,1]){
   for(let j=0;j<6;j++){
     const h=j/5,ripple=sin(j*1.65)*16,tilt=cos(j*1.57)*21
     const p=[[-25+20*h,220+46*h,115-123*h],
       [a*21,258+37*h,118-112*h],
       [a*(77+8*h)+.35*tilt,250+25*h+tilt*.46,115-152*h],
       [a*(111+6*h),204+21*h+ripple,57-149*h],
       [a*(116+12*h)+.52*tilt,190+13*h,-12-120*h],
       [a*(120-17*h)+23,190-24*h-ripple,-76-106*h],
       [a*(94-13*h)+58,123+tilt,-95-66*h]]
     strand(face,p,20+10*rand(),j+(a>0?1:0),j%2===0)
   }
   // Face-framing locks, with asymmetrical forehead wisps and sideburns.
   strand(face,[[a*17-25,236,124],[a*68,242,119],[a*105,208,89],[a*113,184,57],[a*99,147,60],[a*107,97,49]],16,1,true)
   strand(face,[[a*98,219,76],[a*113,177,43],[a*99,130,42],[a*106,108,35],[a*113,77,31]],11,4)
   const d=a>0?47:8
   strand(face,[[a*113,175,-24],[a*132,141,-4],[a*121,111,-29],[a*131,103,-44],[a*148,69+d,-89],[a*153,48,-137]],17,2)
   strand(face,[[a*82,193,-61],[a*108,136,-47],[a*113,80,-13],[a*111,43,-19],[a*123,38,-50],[a*135,-15,-98]],18,0)
 }
 strand(face,[[-20,232,106],[-18,269,136],[18,282,152],[53,250,141],[72,228,137],[94,218,117],[118,203,78]],20,1,true)
 strand(face,[[-18,249,125],[-65,246,154],[-77,207,135],[-66,174,133],[-79,147,133],[-89,138,137]],10,3,true)
 strand(face,[[-21,248,137],[-52,224,157],[-49,196,163],[-36,178,154],[-46,157,148]],6,0)
 strand(face,[[-11,259,122],[32,251,154],[75,216,136],[89,175,112],[109,152,109]],6,1)
 // Deep hair mass at the nape. Side locks are offset to avoid a
 // symmetrical curtain and are pulled back and right by the wind.
 dot(face,0x241713,17,108,-89,219,314,143,8)
 for(let i=0;i<18;i++){
   const t=i/8.5-1,a=t*1.47,wave=9+rand()*25
   const rx=sin(a),rz=cos(a),d=rand()*39
   const u=116*rx,off=22*cos(i*2.433),slope=15*sin(i*1.8)
   const end=-23-50*rz-78*rand()+16*sin(4*i)
   const tail=50+rand()*67
   const p=[[16+49*rx,254-44*t*t,-28-39*rz],
     [94*rx+off,249-61*t*t,-26-91*rz],
     [128*rx+off,198-42*t*t,-26-118*rz],
     [u-8*rx+off,148-27*t*t+slope,-41-121*rz-d*.51],
     [u-wave,114+off,-37-130*rz+slope],
     [u+11,87+off,-29-129*rz],
     [u+off+24,38+slope,-66-107*rz-d*.53],
     [u+tail*.40+off*.58,end+36,-64-101*rz],
     [u+tail*.71,end+11,-73-113*rz+off*.94],
     [u+tail,end+20+slope*1.6,-69-99*rz+off*.63]]
   strand(curls[i%3],p,22+rand()*14,5+i,i%3===0)
 }
 for(let i=0;i<5;i++){
   const x=17*i-51
   strand(face,[[x,286,-24],[x+6,283+11*cos(i),-78],[x-14,249+8*sin(i),-148],[x-19,211+9*sin(i),-163],[x+28,171+11*cos(i),-179],[x+94,151-13*i,-178],[x+117,98-9*i,-136]],18+i*1.8,i,i%3===1)
 }
 // Broader overlapping loops carry the line of the fringe around
 // the side of the head and lead into the loose hair behind it.
 for(let i=0;i<5;i++){
   const a=i%2?1:-1,h=i/4
   strand(face,[[a*48,277,78],[a*103,241,52],[a*(130-24*h),219-60*h,-21],
     [a*136,203-80*h,-71],[a*128+17,171-53*h,-107],
     [a*104+48,187-44*h,-154],[a*72+88,126-63*h,-185]],14+5*h,i,true)
 }
 // Gaps of daylight at the tips break up the shape against the canopy.
 for(let i=0;i<12;i++){
   const a=i%4?1:-1,root=103*a,y=73+rand()*98
   const offset=11+32*rand(),z=-64-rand()*87
   const tip=a>0?181+rand()*53:-122-rand()*31
   const d=57+rand()*94
   const p=[[root,y,z*.48],[root+a*27,y-29,z],[root+26,y-63,z-21],
     [tip-45*a,y-d+offset*.33,z-33],[tip-21*a,y-d+offset*.61,z-26],
     [tip-7*a,y-d+offset*.75+7*sin(i),z-13],[tip+5*a,y-d+offset*.74+22*sin(i),z-12]]
   sweep(curls[i%3],i%3===0?0x53321d:brown,8,p,u=>.29+(4.2+1.2*sin(i))*(1-u),1,24,4)
 }
 batch(face);batch(lips);batch(brows)
 eyes.remove(eyesMoving);batch(eyes);batch(eyesMoving);eyes.add(eyesMoving)
 for(const lock of curls)batch(lock)
 if(cached)stencil={skin,parts:layers.map(layer=>layer.children[0].geometry.clone())}
 function pose(time,effort=0,wet=0,smile=0){
   const t=time
   const close=cos(t*1.87+.54*sin(1.17*t)-1.94)
   const blink=1-.96*max(0,close)**254
   eyes.scale.y=blink*(1-.21*effort-.14*smile)
   eyesMoving.position.x=.00165*sin(t*1.71)*cos(t*2.4)
   eyesMoving.position.y=.00091*cos(t*2)-.0011*smile
   brows.position.y=.166-.005*effort+.003*smile+.0011*sin(2*t)
   brows.scale.y=1+.54*effort-.27*smile
   lips.scale.x=1+.054*smile
   lips.scale.y=1+.43*smile+.17*effort
   for(let j=0;j<3;j++){
     const a=curls[j],q=t*(3.2+j*.53)+j*2.39
     a.rotation.set((.033+.106*effort)*sin(q)-.055*effort,.036*cos(q*.72),
       (.075+.065*effort)*cos(q)+.108*sin(1.71*t)+.16*effort-.052*wet)
     a.scale.x=1-.053*wet
   }
 }
 return {hair,pose}
}
