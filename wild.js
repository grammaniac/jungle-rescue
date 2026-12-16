// V8 coordinate convention: x is across the course, s is forward (-world Z).
// Accumulate pressure at a fixed 60 Hz. Courant number sqrt(.23) is below
// the stability limit for a two-dimensional five-point wave stencil.
export function waterField(T,end,garbage){
 const width=112,height=Math.ceil((end+8)*8),n=width*height,dt=1/60
 let current=new Float32Array(n),old=new Float32Array(n),acc=0
 const foam=new Float32Array(n),pixels=new Uint8Array(n*4)
 for(let i=0;i<n;i++)pixels.fill(128,i*4,i*4+3)
 const map=new T.DataTexture(pixels,width,height,T.RGBAFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 garbage.push(map)
 const coord=new T.Vector4(1/14,8/height,.5,24/height)
 function disturb(x,s,strength,air=0,r=2.6){
   const cx=width/2+x*8-.5,cy=(s+3)*8-.5
   for(let j=Math.max(1,Math.ceil(cy-r));j<=Math.min(height-2,cy+r);j++){
     for(let i=Math.max(1,Math.ceil(cx-r));i<=Math.min(width-2,cx+r);i++){
       const weight=1-((cx-i)**2+(cy-j)**2)/(r*r)
       if(weight<=0)continue
       const k=j*width+i
       old[k]-=strength*weight*weight
       foam[k]=Math.min(1,foam[k]+air*weight)
     }
   }
 }
 function advance(elapsed,force){
   acc+=Math.min(.1,Math.max(0,elapsed))
   while(acc+1e-10>=dt){
     acc-=dt
     if(force)force(disturb)
     for(let j=1;j<height-1;j++){
       for(let i=1,k=j*width+1;i<width-1;i++,k++){
         const a=current[k]
         const lap=current[k-1]+current[k+1]+current[k-width]+current[k+width]-4*a
         const damping=i<5||i>width-6||j<5||j>height-6?.75:.964
         const next=a+(a-old[k])*damping+.23*lap
         old[k]=Math.max(-.2,Math.min(.2,next*.996))
         foam[k]=Math.min(1,foam[k]*.943+Math.max(0,Math.abs(lap)-.021)*.85)
       }
     }
     const tmp=old;old=current;current=tmp
   }
 }
 function upload(){
   for(let i=width+1;i<n-width-1;i++){
     if(i%width===0||i%width===width-1)continue
     const k=i*4
     pixels[k]=128+Math.round(current[i]*620)
     pixels[k+1]=128+Math.round((current[i-1]-current[i+1])*300)
     pixels[k+2]=128+Math.round((current[i+width]-current[i-width])*300)
     pixels[k+3]=Math.round(255*foam[i])
   }
   map.needsUpdate=true
 }
 function at(x,s){
   return current[Math.floor((s+3)*8)*width+Math.floor(x*8+width/2)]||0
 }
 upload()
 return {map,coord,disturb,advance,upload,at}
}

// Damped buoyancy, irregular forward and lateral strokes, independent jaws.
// Opposite jaws are half a cycle apart so the next pair has a viable route.
export function swimPath(o,time,out){
 const u=time*o.rate+o.offset
 const a=.81*Math.sin(u)+.34*Math.sin(1.73*u)+.16*Math.cos(.57*u+o.z)
 out.x=(o.i?1:-1)*(1.47+a*.64)
 out.s=o.z-.34*Math.sin(u*.68)-.07*Math.sin(2.1*u)
 out.y=-.7+.036*Math.sin(u*2.02)+.021*Math.sin(3*u+o.z)
 out.yaw=.19*Math.sin(u*.71)+.092*Math.sin(u*1.82)
 out.stroke=Math.sin(u*2.65)
 return out
}
export function mouth(o,time,rate){
 const phase=(time*rate+o.offset)%3.2
 return phase>2.35?2:phase>Math.min(1.83,2.35-.7*rate)?1:0
}
export function buoy(o,dt,loaded){
 const force=-(loaded?.105:0)-o.bob
 o.speed+=(force*138-o.speed*13)*dt
 o.bob+=o.speed*dt
}

// One dynamic draw for droplets, grit and falling chips. Each particle has a
// ballistic trajectory in world space. The vertex shader stretches spray
// along its projected velocity and tumbles stone fragments independently.
export function makeBursts(T,scene,trash,clock){
 const count=224,src=[],speed=[],life=[],uv=[],indices=[]
 for(let i=0;i<count;i++){
   for(let j=0;j<4;j++){
     src.push(0,0,0);speed.push(0,0,0);life.push(-20,0,0,0)
     uv.push(j===1||j===2?1:-1,j>=2?1:-1)
   }
   const k=i*4
   indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 const g=new T.BufferGeometry()
 for(const [name,a,size] of [['position',src,3],['velocity',speed,3],['birth',life,4],['uv',uv,2]])
   g.setAttribute(name,new T.Float32BufferAttribute(a,size).setUsage(T.DynamicDrawUsage))
 g.setIndex(indices)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:clock},
 vertexShader:`attribute vec3 velocity;attribute vec4 birth;uniform float time;
 varying vec2 q;varying float rock,alpha;
 void main(){
   q=uv;float age=time-birth.x;rock=birth.z;
   if(age<0.||age>birth.y){gl_Position=vec4(2.,2.,2.,1.);alpha=0.;return;}
   vec3 p=position+velocity*age-vec3(0.,7.2*age*age,0.);
   vec4 eye=viewMatrix*vec4(p,1.);
   vec2 v=(viewMatrix*vec4(velocity-vec3(0.,14.4*age,0.),0.)).xy;
   vec2 dir=normalize(v+vec2(.0001));
   if(rock>.5){float a=age*8.+birth.w*348.;dir=vec2(cos(a),sin(a));}
   alpha=1.-smoothstep(.55,1.,age/birth.y);
   if(rock<.5)alpha*=smoothstep(-.32,-.08,p.y-position.y);
   eye.xy+=birth.w*(vec2(-dir.y,dir.x)*uv.x+dir*uv.y*(1.23+(1.-rock)*length(v)*.37));
   gl_Position=projectionMatrix*eye;
 }`,
 fragmentShader:`varying vec2 q;varying float rock,alpha;
 void main(){
   float d=dot(q,q);
   if(rock>.5){
     if(abs(q.x)+.58*abs(q.y)>.99)discard;
     gl_FragColor=vec4(vec3(.47,.355,.21)*(q.x+q.y*.47<0.?.58:1.37),alpha);
   }else{
     gl_FragColor=vec4(mix(vec3(.28,.76,.72),vec3(.97,1.,.91),.6+.4*q.x),alpha*.88*(1.-smoothstep(.55,1.,d)));
   }
 }`})
 const obj=new T.Mesh(g,m);obj.frustumCulled=false;obj.visible=false;scene.add(obj);trash.push(g,m)
 let cursor=0,last=-1,seed=139
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 function emit(time,x,y,s,n,stone=false,intensity=1){
   const {position,velocity,birth}=g.attributes
   for(let i=0;i<n;i++){
     const a=random()*6.283,r=(.42+random()*2.21)*intensity
     const dx=Math.cos(a),dz=Math.sin(a),vy=(stone?.28:1.3)+random()*(stone?1.6:4.85)*intensity
     const w=(stone?.025:.011)+random()*(stone?.044:.027)
     for(let j=0;j<4;j++){
       const k=cursor*4+j
       position.setXYZ(k,x+.21*dx,y,-s+.21*dz)
       velocity.setXYZ(k,dx*r,vy,stone?.28+Math.abs(dz*r):dz*r)
       birth.setXYZW(k,time,stone?1.43:.92,+stone,w)
     }
     cursor=(cursor+1)%count
   }
   position.needsUpdate=velocity.needsUpdate=birth.needsUpdate=true
   last=time+1.5;obj.visible=true
 }
 return {emit,update:t=>{obj.visible=t<=last}}
}
