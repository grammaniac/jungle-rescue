import {waterField,makeBursts} from './wild.js?v=18.0'
import {makeOptics,lighting} from './optics.js?v=18.0'
// Procedural scenery. World coordinates use negative Z down the course.
// Materials share one repeatable noise field and the game clock.
export function createForest(T, scene, level, end, low, garbage, type, preset='high', pipeline) {
 const night=level>=20 && level<25
 const cliff=type==='cliff'
 const wideBank=type==='delta',trail=wideBank||type==='trek'||type==='partner'
 const gorge=cliff||!trail&&[10,12].includes(level)
 const swamp=!gorge&&(type==='croc'||type==='swim'||type==='raft'||type==='rope'||level>=5&&level<10)
 const surface=gorge?-11:-.91
 const arena=type==='fight'
 const ch=Math.floor(level/5)
 const falls=gorge||level===0 || [14,18,25].includes(level)
 const depth=gorge?16:2.1
 const palette=level===5?'.16,.42,.38':level===7?'.26,.52,.44':level===8?'.56,.45,.19':level===9?'.17,.32,.4':gorge?'.29,.55,.67':['.24,.67,.63','.11,.37,.35','.55,.49,.27','.39,.61,.76','.89,.49,.23'][level]||['.22,.61,.61','.22,.53,.48','.54,.72,.78','.84,.54,.29','.12,.29,.43','.74,.63,.4'][ch]
 const tintRGB=level===5?'.88,1.04,.92':level===8?'1.18,.82,.61':level===9?'.73,.92,1.':gorge?'1.04,.98,.95':['1.,1.,1.','.70,.91,.88','1.06,.94,.77','.93,.97,1.08','1.14,.86,.68'][level]||['1.,1.,1.','.84,.98,.92','.91,.97,1.','1.11,.85,.63','.41,.62,.88','1.08,1.,.84'][ch]
 const clock={value:0}
 const rain=[6,8,9,11,20,21,22,23,24,27].includes(level)
 const storm=[9,21,22,24,27].includes(level)
 const foggy=[1,5,6,8,10,13,20,21,23].includes(level)
 const flash={value:0}
 const rainRate=storm?1:rain?.54:0
 let seed=9281+level*731
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const {sin,cos,PI,max,min,pow}=Math
 const pick=a=>a[Math.floor(random()*a.length)]
 const noise=new T.DataTexture(Uint8Array.from({length:65536},()=>random()*256),256,256,T.RedFormat)
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 noise.magFilter=T.LinearFilter
 noise.minFilter=T.LinearMipmapLinearFilter
 noise.generateMipmaps=true
 noise.needsUpdate=true
 garbage.push(noise)
 const optics=makeOptics(T,scene,low,garbage,clock,flash,rainRate,night,surface,preset,pipeline)
 const common=lighting+`
 uniform float time;
 uniform sampler2D field;
 uniform float lightning;
 const float wetness=${rainRate.toFixed(2)};
 vec3 litSky(vec3 rgb){return rgb+lightning*(.29+rgb*.55)*vec3(.62,.81,1.);}
 varying vec3 worldPos;
 float fieldNoise(vec2 p){return texture2D(field,p/256.).r;}
 float leaves(vec3 p){
   vec2 q=p.xz+vec2(-.62,.32)*p.y;
   float n=fieldNoise(q*.63+time*.012)+.46*fieldNoise(q*2.+time*.03)+.21*fieldNoise(q*5.);
   return smoothstep(.68,.98,n);
 }
 vec3 haze(vec3 rgb,vec3 p){
   float d=length(cameraPosition-p);
   float mist=1.-exp(-${foggy?".00236":".00157"}*max(0.,d-5.)*max(0.,d-5.));
   float lobe=pow(max(0.,dot(normalize(p-cameraPosition),normalize(vec3(-.36,.29,-1.)))),6.);
   vec3 fog=mix(vec3(${palette}),vec3(${night?'.31,.53,.81':'1.,.93,.71'}),lobe*.68);
   vec2 drift=p.xz*.094+time*vec2(.029,-.01);
   float cloud=fieldNoise(drift)+.43*fieldNoise(drift*3.4)+.24*fieldNoise(drift*7.9);
   fog+=vec3(.16,.125,.084)*(cloud-.83);
   fog*=mix(vec3(1.05,.79,.62),vec3(1.),day);
   return mix(rgb,mix(fog,vec3(.29,.48,.59),wetness*.46),mist);
 }`
 function shader(vs,fs,options={}){
   const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...optics.uniforms,time:clock,lightning:flash,field:{value:noise}},
     vertexShader:`uniform float time; varying vec3 worldPos; `+vs,
     fragmentShader:common+fs,...options})
   garbage.push(m)
   return m
 }
 function add(g,mat){
   const o=new T.Mesh(g,mat)
   scene.add(o);garbage.push(g)
   return o
 }
 const planeVS=`
 varying vec2 tex;
 void main(){
   tex=uv;
   vec4 p=modelMatrix*vec4(position,1.);
   worldPos=p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`
 // Water samples a reflected camera on desktop. The lighter path reflects
 // an animated canopy field and refracts a textured river bed.
 const flow=swamp?waterField(T,end,garbage):null
 const river=shader(flow?`
 uniform sampler2D waves;
 uniform vec4 region;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   vec2 v=vec2(p.x,-p.z)*region.xy+region.zw;
   p.y+=(texture2D(waves,v).r-0.50196)*.4113;
   p.y+=.019*sin(p.x*3.45+time*1.65+p.z)+.016*sin(p.z*4.5-time*2.);
   worldPos=p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`:planeVS,`
 uniform sampler2D waves;
 uniform vec4 region;
 const float marsh=${swamp?'1.':'0.'};
 uniform mat4 mirrorMatrix;
 uniform sampler2D mirrorMap;
 uniform float mirrorReady;
 uniform vec3 wake;
 const float ambient=${night?'0.60':'1.0'};
 const float cascades=${falls&&!gorge?'1.0':'0.0'};
 void main(){
   vec3 p=worldPos;
   vec2 q=p.xz*vec2(2.65,10.);
   float sw=fieldNoise(q*.18+vec2(.35,-.85)*time);
   float ripple=fieldNoise(q+vec2(.4,-3.1)*time+sw*2.8)
               +.48*fieldNoise(q*2.3-vec2(.75,5.3)*time);
   vec3 eye=normalize(cameraPosition-p);
   vec3 n=normalize(vec3(.16*(sw-.5),1.,.25*(ripple-.72)));
   vec4 wave=texture2D(waves,vec2(p.x,-p.z)*region.xy+region.zw);
   vec2 slope=wave.gb-.50196;
   if(marsh>.5){
     float run=fieldNoise(p.xz*1.8+vec2(.29,-.25)*time);
     vec2 tilt=n.xz+vec2(.061*cos(3.45*p.x+p.z+time*1.65),.049*cos(4.5*p.z-time*2.))
       +slope*2.58+vec2(run-.5)*.066;
     n=normalize(vec3(tilt.x,1.,tilt.y));
   }
   float f=pow(1.-clamp(dot(n,eye),0.,1.),3.);
   float gap=fieldNoise(vec2(p.x*.37+sw*.49,p.z*.14+ripple*.24)+time*.016);
   float light=leaves(p+vec3(0.,0.,sw));
   vec3 rgb=mix(vec3(.01,.15,.17),vec3(.03,.68,.60),.24*sw+.6*light+.08*ripple);
   rgb=mix(rgb,mix(vec3(.02,.22,.19),vec3(.68,.93,.79),smoothstep(.36,.7,gap)),f*.85);
   float shadow=exposureAt(p);
   vec3 ray=refract(-eye,n,.75);
   vec2 bed=p.xz+ray.xz/max(.2,-ray.y)*1.6;
   vec3 rock=terrain(bed*.29,vec2(1.,0.));
   float shoal=.32+.18*sin(bed.x*1.9+bed.y*.37);
   rgb=mix(rgb,rock*vec3(.24,.96,.91),detailed*shoal);
   if(marsh>.5){
     float edgeMud=smoothstep(2.55,5.3,abs(p.x)+sw*.67);
     float scatter=fieldNoise(bed*1.7+time*.09);
     float caustic=pow(max(0.,1.-abs(scatter-fieldNoise(bed*2.06-time*.22))*6.),3.);
     vec3 jade=mix(vec3(.012,.085,.081),vec3(.028,.48,.364),light*.64+sw*.34);
     jade+=rock*vec3(.19,.34,.145)*(.24+.54*light)+vec3(.19,.25,.12)*caustic*light*.39;
     rgb=mix(mix(jade,rgb,.23),vec3(.16,.21,.076)*(.67+sw*.84),edgeMud*.84);
   }
   rgb*=.56+.41*shadow;
   vec4 r=mirrorMatrix*vec4(p,1.);
   vec2 hit=r.xy/max(.01,r.w)*.5+.5+n.xz*vec2(.093,.146);
   float edge=min(min(hit.x,1.-hit.x),min(hit.y,1.-hit.y));
   vec3 refl=texture2D(mirrorMap,hit).rgb;
   rgb=mix(rgb,refl,mirrorReady*smoothstep(0.,.045,edge)*(.23+.73*f));
   rgb+=pow(max(0.,dot(reflect(-solar,n),eye)),86.)*vec3(.97,.86,.56)*shadow;
   float flash=smoothstep(1.04,1.36,ripple);
   rgb+=flash*(.14+.7*light)*vec3(1.,.97,.68);
   float d=min(length((p.xz-vec2(5.87,-${(end-1).toFixed(2)}))*vec2(.62,1.)),length((p.xz-vec2(-5.75,-${(end+4).toFixed(2)}))*vec2(.7,1.)));
   float foam=1.-smoothstep(.45,2.1,d+sw*.52);
   float rim=1.-smoothstep(.0,.075,abs(fract(d*.68-time*.52+sw*.16)-.45));
   rgb=mix(rgb,vec3(.88,1.,.97),cascades*min(1.,foam*(ripple+.36)+rim*.34*(1.-smoothstep(1.,3.,d))));
   rgb+=.16*smoothstep(.9,1.2,ripple);
   if(cascades>.5)rgb=haze(rgb,p);
   if(wetness>0.){
     vec2 cell=p.xz*1.3;
     float phase=fract(fieldNoise(floor(cell)*7.)*9.+time*1.84);
     float ring=length(fract(cell)-.5+vec2(.14,.22)*sin(4.*floor(cell.yx)));
     rgb+=wetness*(1.-smoothstep(.0,.038,abs(ring-phase*.47)))*(1.-phase)*.38;
   }
   vec2 tail=p.xz-wake.xy;
   float ringDist=length(tail*vec2(1.,.53));
   float ring=abs(fract(ringDist*1.53-time*1.67+sw*.26)-.5);
   float spray=(1.-smoothstep(.015,.137,ring))*(1.-smoothstep(.31,2.12,ringDist));
   rgb+=vec3(.42,.51,.49)*wake.z*spray;
   if(marsh>.5){
     float bubbles=fieldNoise(p.xz*28.+sw+time*.71);
     float white=smoothstep(.09,.83,wave.a*(.47+1.21*bubbles)+length(slope)*.62);
     rgb=mix(rgb,vec3(.79,.95,.86),white);
     rgb+=vec3(.9,.96,.93)*pow(max(0.,dot(reflect(-solar,n),eye)),34.)*.43;
     rgb=haze(rgb,p);
   }
   gl_FragColor=vec4(litSky(rgb*ambient),1.);
 }`)
 river.uniforms.waves={value:flow?.map||noise}
 river.uniforms.region={value:flow?.coord||new T.Vector4()}
 // Concentrate vertices in the channel and stretch the outer skirt to the horizon.
 const riverGrid=flow?new T.PlaneGeometry(16,end+10,128,8*(end+10)):new T.PlaneGeometry(90,100)
 if(flow){
   const points=riverGrid.attributes.position
   for(let i=0;i<points.count;i++){
     if(Math.abs(points.getX(i))>=8)points.setX(i,points.getX(i)*6)
     if(Math.abs(points.getY(i))>=(end+10)/2)points.setY(i,points.getY(i)*4)
   }
 }
 const water=add(riverGrid,river)
 water.rotation.x=-PI*.5
 water.position.set(0,surface,-end*.5)
 const update={gorge,swamp,flow,bursts:(gorge||swamp)?makeBursts(T,scene,garbage,clock):null,lite:low,optics,water,clock,flash,falls,storm,rainRate}
 // Rain streaks drift through a volume in world space, independent of the frame rate.
 // A single indexed mesh keeps the number of draws constant on tablets.
 if(rain){
   const pts=[],corners=[],order=[]
   const count=Math.round((low?630:1900)*rainRate*(end+20)/36)
   for(let j=0;j<count;j++){
     const x=random()*23-11.5,y=random()*14,z=7-random()*(end+19)
     for(let k=0;k<4;k++)pts.push(x,y,z)
     corners.push(-1,0,1,0,1,1,-1,1)
     const i=j*4;order.push(i,i+1,i+2,i,i+2,i+3)
   }
   const mesh=new T.BufferGeometry()
   mesh.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   mesh.setAttribute('uv',new T.Float32BufferAttribute(corners,2))
   mesh.setIndex(order)
   const drops=shader(`
     varying float opacity;
     void main(){
       float speed=11.+fract(position.z*41.1)*5.;
       vec3 p=position;
       p.y=mod(p.y-speed*time,14.)-1.+uv.y*${storm?'.54':'.33'};
       p.x+=uv.x*.012-p.y*.14+.36*sin(time+p.z*.2);
       float d=length(cameraPosition-p);
       opacity=(.09+.18*uv.y)*smoothstep(1.8,4.,d)*(1.-smoothstep(11.,23.,d));
       worldPos=p;
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     }`,`
     varying float opacity;
     void main(){gl_FragColor=vec4(.69,.89,1.,opacity);}`,{transparent:true,depthWrite:false})
   add(mesh,drops).frustumCulled=false
 }
 if(foggy||storm){
   const veil=shader(planeVS,`
     varying vec2 tex;
     void main(){
       vec2 p=tex*2.-1.;
       float f=fieldNoise(p*vec2(4.,1.7)-time*vec2(.36,.043)+worldPos.z);
       float r=max(0.,1.-dot(p,p));
       float a=r*r*f*.36*smoothstep(2.,7.,length(worldPos-cameraPosition));
       gl_FragColor=vec4(litSky(vec3(${night?'.39,.62,.8':'.74,.87,.83'})),a);
     }`,{transparent:true,depthWrite:false})
   for(let i=0;i<(low?3:7);i++){
     const sheet=add(new T.PlaneGeometry(24,3.7),veil)
     sheet.position.set(i%2?4:-4,.44+i%3*.35,-end*(i+1)/(low?3:7))
     sheet.rotation.y=(i%2?1:-1)*.24
   }
 }
 // Integrate multiple layers through the canopy above the river. Distance
 // from the eye controls parallax as the camera moves below the cloud bank.
 if(!low){
   const air=shader(planeVS,`
     void main(){
       vec3 ray=normalize(worldPos-cameraPosition);
       float density=0.;
       float light=0.;
       for(int i=0;i<7;i++){
         float t=(float(i)+.5)/7.;
         vec3 sampleP=cameraPosition+ray*(8.+t*23.);
         vec2 uv=sampleP.xz*.157+sampleP.y*vec2(.22,-.14)+time*vec2(.038,-.024);
         float f=fieldNoise(uv)+.4*fieldNoise(uv*2.71)+.18*fieldNoise(uv*6.9);
         float d=smoothstep(.52,1.04,f)*smoothstep(2.,6.,sampleP.y)*.206;
         light+=d*(1.-density)*(1.-.43*f);
         density+=d*(1.-density);
       }
       vec3 color=mix(vec3(.94,.91,.76),vec3(.24,.39,.57),wetness*.71+${night?'.28':'.0'});
       gl_FragColor=vec4(litSky(color*(.55+light)),density*.77);
     }`,{transparent:true,depthWrite:false})
   const sky=add(new T.PlaneGeometry(105,102),air)
   sky.rotation.x=-PI/2;sky.position.set(0,11,-end*.5)
 }
 // Animated beams share a single shader. Narrow bright filaments sit inside
 // broader shafts. Their opacity falls to zero near the camera.
 if(!night&&!storm){
   const beam=shader(planeVS,`
    varying vec2 tex;
    void main(){
     vec2 p=tex;
     float edge=sin(p.x*3.14159);
     float r=pow(max(edge,0.),2.)*sin(p.y*3.14159);
     float line=fieldNoise(vec2(p.x*12.,time*.09));
     float a=smoothstep(2.,6.,length(cameraPosition-worldPos));
     gl_FragColor=vec4(1.,.83,.46,r*(.056+line*line*.2)*a);
    }`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
   for(const [x,z,size] of [[-2,-6,2.8],[-.7,-6,.28],[.9,-9,1.3],[3,-13,.51],[-3,-17,4],[1,-23,3]]){
     let o=add(new T.PlaneGeometry(size,21),beam)
     o.position.set(x,5,z);o.rotation.z=.56
   }
 }

 // Batch the whole grove into one vertex buffer, including foliage. Surface
 // information packs albedo, wind weight and the texture class per vertex.
 const veins=[],vertices=[],paint=[],info=[],indices=[]
 const stone=1,bark=2,leaf=3,path=4,petal=5
 const tint=(hex,k=1)=>[((hex>>16)&255)*k/255,((hex>>8)&255)*k/255,(hex&255)*k/255]
 const point=(x,y,z,w=0,b=1)=>[x,y,z,w,b]
 function vertex(v,rgb,kind){
   const k=v[4]??1
   vertices.push(v[0],v[1],v[2])
   paint.push(rgb[0]*k,rgb[1]*k,rgb[2]*k)
   info.push(v[3]||0,kind);veins.push(v[5]||0,v[6]||0)
 }
 function tri(a,b,c,rgb,kind){
   const n=vertices.length/3
   vertex(a,rgb,kind);vertex(b,rgb,kind);vertex(c,rgb,kind)
   indices.push(n,n+1,n+2)
 }
 function quad(a,b,c,d,rgb,kind){
   const n=vertices.length/3
   vertex(a,rgb,kind);vertex(b,rgb,kind);vertex(c,rgb,kind);vertex(d,rgb,kind)
   indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 // Rings for bent trunks, chipped flagstones and moss-covered boulders.
 function rings(x,z,levels,colors,n=8,kind=stone,rough=.13,angle=0){
   let prev
   const offsets=Array.from({length:n},()=>1+rough*(random()-.5))
   for(let j=0;j<levels.length;j++){
     const [y,w,d,shift=0,tilt=0,shade=1]=levels[j],row=[]
     for(let i=0;i<n;i++){
       const a=angle+i*2*PI/n,r=offsets[i]
       row.push(point(x+shift+cos(a)*w*r,y+rough*random(),z+tilt+sin(a)*d*r,0,shade))
     }
     if(prev)for(let i=0;i<n;i++){
       let k=(i+1)%n
       quad(prev[i],prev[k],row[k],row[i],tint(colors[j-1],.91+random()*.16),kind)
     }
     prev=row
   }
   for(let i=1;i<n-1;i++)tri(prev[0],prev[i],prev[i+1],tint(colors.at(-1)),kind)
 }
 function rock(x,y,z,w,h,d=w*.82){
   const top=pick([0x789638,0x6a8b2f,0x4c812e,0x548236])
   const dx=w*(random()-.5)*.24
   rings(x,z,[[y-h,w*.72,d*.88,0,0,.41],[y-h*.58,w,d,dx,0,.79],
     [y-h*.13,w*.84,d*.82,dx],[y,w*.65,d*.69,dx]],
     [0x384642,0x596057,0x425943,top],7,stone,min(.29,h*.13),random())
 }
 function block(x,y,z,w,h,d,hex,kind=stone){
   let r=min(.09,w*.12,h*.16,d*.12)
   const outline=[[-1,-1,0,r],[-1,-1,r,0],[1,-1,-r,0],[1,-1,0,r],[1,1,0,-r],[1,1,-r,0],[-1,1,r,0],[-1,1,0,-r]]
   let last
   for(const [a,b,bright] of [[0,0,.5],[h-r,0,.95],[h,r*.52,1.13]]){
     const row=outline.map(([u,v,dx,dz])=>point(x+u*(w*.5-b)+dx,y+a,z+v*(d*.5-b)+dz,0,bright))
     if(last)for(let i=0;i<8;i++)quad(last[i],last[(i+1)%8],row[(i+1)%8],row[i],tint(hex),kind)
     last=row
   }
   for(let i=1;i<7;i++)tri(last[0],last[i],last[i+1],tint(hex),kind)
 }
 function twig(a,b,r,hex,kind=bark){
   const c=tint(hex)
   for(let i=0;i<2;i++){
     let u=i?r:0,v=i?0:r
     quad([a[0]-u,a[1],a[2]-v],[a[0]+u,a[1],a[2]+v],[b[0]+u*.63,b[1],b[2]+v*.63],[b[0]-u*.63,b[1],b[2]-v*.63],c,kind)
   }
 }
 const greens=ch===3?[0x8d5a27,0xb9661e,0x678323,0x8a952f,0x2e8036,0x907e18]:[0x136944,0x379642,0x78b636,0x2d8c32,0x287e45,0x59aa41,0x9bbd35]
 function blade(x,y,z,a,len,width,lift,drop,color,kind=leaf,segments=5){
   const u=cos(a),v=sin(a)
   const shade=tint(color),pale=tint(color,1.15)
   let last
   for(let j=0;j<=segments;j++){
     const f=j/segments,b=sin(f*PI),w=width*pow(max(0,b),.73)
     const side=(i)=>point(x+u*len*f+i*v*w,y+lift*f-drop*f*f+(i?-.33*w:0),z+v*len*f-i*u*w,f*min(1,len),.41+f*.63+.19*b)
     let row=[side(-1),side(0),side(1)]
     row.forEach((v,i)=>v.push(i-1,f))
     if(last){
       quad(last[0],last[1],row[1],row[0],pale,kind)
       quad(last[1],last[2],row[2],row[1],shade,kind)
     }
     last=row
   }
 }
 // Duri waits beside the first bridge. Plants that would hide the rope from the
 // camera grow as usual and are then removed, so the rest of the grove is unchanged.
 const stand=level===1&&type==='partner'
 function thin(first){
   if(!stand)return
   let hidden=false
   for(let i=first;i<vertices.length/3&&!hidden;i++){
     const x=vertices[i*3],y=vertices[i*3+1],z=vertices[i*3+2]
     // Distance from the line between Duri and the approaching camera.
     const f=max(0,min(1,((x-2.9)*-.42+(y-.7)*.42+(z+6.5)*.81)/3.4))
     hidden=y>.24&&Math.hypot(x-2.9+1.43*f,y-.7-1.43*f,z+6.5-2.75*f)<1.12
   }
   if(!hidden)return
   while(indices.length&&indices.at(-1)>=first)indices.pop()
   vertices.length=paint.length=first*3
   info.length=veins.length=first*2
 }
 function rosette(x,y,z,size,count=8){
   const first=vertices.length/3
   let offset=random()*6
   for(let j=0;j<count;j++){
     let a=j*2.4+offset,k=j/count,r=size*(.72+random()*.37)
     blade(x,y,z,a,r*(.95-k*.58),r*(.09+random()*.115),r*(.85+k*.72),r*(.79-k*.43),pick(greens),leaf,low?3:5)
   }
   thin(first)
 }
 function palm(x,y,z,a,len){
   const u=cos(a),v=sin(a),n=low?8:13,first=vertices.length/3
   const hue=pick([0x4ea63b,0x86b82e,0x31983c])
   let prev
   for(let j=0;j<=n;j++){
     let f=j/n,k=len*f,base=[x+u*k,y+len*f*(1.7-f*1.41),z+v*k]
     if(prev)twig(prev,base,.022,0x86aa43)
     prev=base
     let r=len*(.06+.29*pow(sin(PI*f),.55))
     for(let side of [-1,1]){
       let px=u*.42+v*side,pz=v*.42-u*side
       const tip=point(base[0]+px*r,base[1]-r*(.14+f*.55),base[2]+pz*r,.72,1.13)
       tri([base[0]-u*.05,base[1],base[2]-v*.05],[base[0]+u*len/n,base[1],base[2]+v*len/n],tip,tint(hue,.8+.3*random()),leaf)
     }
   }
   thin(first)
 }
 function flowers(x,y,z,r){
   const first=vertices.length/3
   twig([x,y,z],[x,y+r,z+.06],.017*r,0x759438)
   for(let i=0;i<7;i++){
     let w=r*(1.15-i*.09)
     blade(x,y+r*(.48+i*.079),z,i*3.14+.27,w*.22,w*.084,w*.13,-w*.13,i<4?0xff3619:i<6?0xff7a08:0xffcf17,petal,3)
   }
   thin(first)
 }
 function liana(x,y,z,h,w){
   let prev=[x,y,z],phase=random()*6
   for(let j=1;j<=Math.ceil(h*3);j++){
     let f=j/Math.ceil(h*3),a=f*5+phase
     const p=[x+w*sin(a),y-f*h,z+w*cos(a)]
     twig(prev,p,.033,0x596334)
     if(random()<.61)blade(...p,j*2.6,.29,.115,.1,.32,pick(greens),leaf,3)
     prev=p
   }
 }
 function kapok(x,z,h,r){
   let k=(random()-.5)*1.9
   rings(x,z,[[-1.35,r*2,r*1.9,0,0,.32],[1.2,r*1.3,r*1.35,0,0,.68],[3.7,r,r,k*.4],
     [h*.75,r*.84,r*.8,k],[h,r*.54,r*.61,k*1.9]],
     [0x44321e,0x62442a,0x583b25,0x422c1d,0x33231a],10,bark,.16)
   for(let i=0;i<7;i++){
     let a=i*PI*2/7,dx=cos(a),dz=sin(a)
     let tip=[x+dx*r*2.55,-.84,z+dz*r*2.55],up=[x+dx*r*.81,4+random(),z+dz*r*.81]
     for(let j of [-1,1])tri(up,[x+dx*r-dz*j*r,-.9,z+dz*r+dx*j*r],tip,tint(j===1?0x563c21:0x40291a),bark)
     const X=x+dx*3.2+k,Z=z+dz*3
     twig([x+k,h*.58,z],[X,h*.85,Z],r*.45,0x48301d)
     if(i%2===0)liana(X,h*.85,Z,2+random()*h*.6,.14)
     rings(X,Z,[[h*.75,1.7,2,0,0,.48],[h*.83,3.6,3.1],[h*.97,2.2,2.3]],
       [0x124a30,0x266e36,0x3f8537],7,stone,.62)
     if(i%2 && !low)rosette(x+dx*r,2+random()*3,z+dz*r,1.25,5)
   }
 }
 // Two irregular banks leave the full playable footprint unobstructed.
 if(arena){
   block(0,-1,-(end+4)*.5,11,.976,end-4,0x49372b,stone)
   for(let i=-4;i<=4;i++)for(let j=0;j<10;j++){
     block(i*1.22,-.28,-4.6-j*1.2,1.216,.284,1.196,pick([0x725649,0x786051,0x60554a]),stone)
   }
   // Worn brass sun inlay between the rescue path and the arena.
   for(let k=0;k<80;k++){
     const a=k*PI/40,b=a+PI/40-.007
     const at=(r,ang)=>[cos(ang)*r,.012,-8+sin(ang)*r]
     for(const r of [2.98,3.08,3.59])quad(at(r,a),at(r,b),at(r+.048,b),at(r+.048,a),tint(0xdba262),stone)
     tri(at(3.2,a),at(3.2,b),at(k%2?3.33:3.54,(a+b)/2),tint(0xd0964c),stone)
   }
   for(const sign of [-1,1])for(let j=0;j<12;j++){
     const a=sign*(5.34+.28*random()),z=-4-j
     rock(a,.3,z,.46,.83)
     rosette(a,.21,z,1.19)
     if(j%3===1)flowers(a,.25,z,1.06)
   }
 }
 for(let [a,b] of [[-8,4],[end,end+10]]){
   block(0,-depth,-(a+b)/2,10.25,depth-.04,b-a,0x4c6735)
   for(let i=a;i<b&&!wideBank&&type!=='partner';i+=.89){
     let split=random()*.72-.36
     for(let j of [-1,1]){
       let radius=1.12+random()*.36
       block(split+j*radius*.5,-.26,-i-.42,radius-.014,.28+random()*.018,.87,pick([0xac895c,0xc39b60,0xab8856,0xb59666]),path)
     }
   }
   for(let i=0;i<(low?43:65);i++){
     let x=(i%2?1:-1)*(1.6+random()*3.5),z=-a-random()*(b-a)
     if(trail||level!==0&&Math.abs(x)<(a<0?3.85:2.5))continue
     if(i%3===0)rock(x,.1+random()*.22,z,.58+random()*.42,1)
     rosette(x,0,z,.28+random()*.87,low?4:7)
     if(i%9===0)flowers(x,.02,z,.72+random()*.78)
     if(i%8===0)palm(x,.05,z,random()*PI*2,1.3)
   }
   for(let side of [-1,1]){
     let s=a<0?b:a
     if(trail||level!==0)continue
     for(let i=0;i<5;i++){
       rock(side*(1+i*.92),.03+random()*.17,-s,.86,1.6)
       rosette(side*(1.2+i*.92),.1,-s,1.06)
     }
     for(let j=0;j<3;j++){
       let x=side*(2.4+random()*.95),z=-s+(a<0?1:-1)*j*1.5
       rosette(x,0,z,2.02);flowers(x,.32,z,1.4)
       palm(x,0,z,-side*1.65,2)
     }
   }
 }
 // The bridge has a worn walking surface and moss along its two edges.
 if(!trail&&level===0)for(let i=0;i<26;i++){
   const z=-4-i*.423
   for(let side of [-1,1]){
     let x=side*(.43+random()*.081)
     if(random()<.62)rosette(x,-.19,z,.24,5)
     if(i%6===1)flowers(x,-.22,z,.37)
   }
 }
 for(let side of [-1,1]){
   for(let j=0;j<(end+19)/2.5;j++){
     let z=4-j*2.5,x=side*(5.5+random()*2.8)
     let wide=trail||level!==0
     if(wideBank)x+=side*3.4
     if(wide)x+=side*(type==='rope'||arena?2.9:1.66)
     const fallGap=falls&&(side>0&&Math.abs(z+end-1)<3||side<0&&Math.abs(z+end+4)<3)
     if(!fallGap){
       rock(x,.4+random()*1.1,z,2.64,3)
       if(j%2===0)kapok(side*(wideBank?11.8:wide?9.5:j===6||j===8?9.25:6.9),z,10+random()*5,1+random()*.52)
       for(let i=0;i<(low?2:3);i++){
         const X=x-side*(1+random()),Z=z+random()*2
         rosette(X,.3,Z,1.42+random())
         palm(X,.22,Z,random()*6,1.4+random()*1.2)
         if(i===0)flowers(X,.57,Z,1.12+random()*.72)
       }
     }
     rock(side*13,6+random()*7,z,5.25,16)
     if(!low&&j%3===1)kapok(side*11,z-4,15,.94)
     if(cliff){
       rock(side*10,random()*6-1,z,4.3,20)
       continue
     }
     let d=side*((wideBank?9.46:wide?5.79:3.3)+random()*.98)
     rock(d,-.5+random()*.32,z,1.03,1.38)
     rosette(d,-.45,z,1)
     if(j%2)liana(d,9,z,5+random()*2,.27)
   }
   for(let i=0;i<11;i++){
     const x=side*(3+random()*21)
     rock(x,8+random()*19,-end-19-random()*20,5,27)
   }
   // The ruins frame the rescue site without obscuring the cage.
   const x=side*3.25
   for(let j=0;j<8;j++){
     let w=j===0||j===7?2.25:1.56
     block(x,j*.665,-end-7,w,.65,w,0x9a8156)
     if(j%2)block(x,j*.665+.05,-end-6.18,.43,.43,.14,0xe2ac49)
   }
   for(let j=0;j<9;j++)liana(x+random()*2-1,6.6,-end-5.9,random()*3.6+.66,.12)
 }
 block(0,5.32,-end-7,9,.86,2.28,0xb08b53)
 block(0,6.18,-end-7,9.75,.36,2.58,0x746b37)
 for(let i=-7;i<=7;i++){
   block(i*.54,5.61,-end-5.8,.34,.33,.2,0x4c5034)
   rosette(i*.55,6.47,-end-6.54,1+random())
 }
 // Deep layers of canopy and ferns along the skyline.
 for(let j=0;j<(low?6:10);j++){
   let x=random()*25-12.5,z=-end-12-random()*6
   rock(x,3+random()*4,z,3,9)
   kapok(x,z,13+random()*6,.7)
 }
 // Fine fern pinnae, understory grass and small flowers outside the route.
 for(let side of [-1,1]){
   for(let j=0;j<(low?34:84);j++){
     const x=side*((wideBank?8.7:trail?4.76:level===0?1.47:3.58)+random()*1.52)
     const z=random()<.5?random()*9.8-3.9:-end-random()*7
     const scale=.25+random()*.72
     for(let k=0;k<7;k++){
       const a=k*2.399+j,r=(.2+random()*.6)*scale
       const u=cos(a),v=sin(a)
       const tip=point(x+u*r*.48,.1+r,z+v*r*.48,.68,1.18)
       tri([x-v*.025,-.04,z+u*.025],[x+v*.025,-.04,z-u*.025],tip,tint(pick(greens)),leaf)
     }
     if(j%5===0)flowers(x,0,z,scale*.65)
     if(j%3===0){
       const a=j*1.77,u=cos(a),v=sin(a),r=.53+scale
       for(let k=1;k<12;k++){
         const f=k/12,bx=x+f*u*r*.56,bz=z+f*v*r*.56,by=r*(1.68*f-.98*f*f)
         const w=r*.184*sin(f*PI)
         for(const m of [-1,1]){
           const tip=point(bx+(m*v+u*.39)*w,by+.06,bz+(v*.39-m*u)*w,.53,1.18)
           tri([bx,by,bz],[bx+u*.04,by+.042,bz+v*.04],tip,tint(k%2?0x528827:0x649a21),leaf)
         }
       }
     }
   }
 }
 // Stilt-root mangroves. Curved root sections widen into the mud, with
 // separate knees, reeds and colonies of notched floating lily leaves.
 if(swamp){
   function root(x,z,angle,rise,reach){
     const u=cos(angle),v=sin(angle),layers=[]
     for(let j=0;j<=10;j++){
       const f=j/10,k=reach*(.09+.91*sin(f*1.47)),r=.042+.107*(1-f)+.054*f**6
       layers.push([rise-(rise+1.39)*f**1.42,r,r,u*k+.11*v*sin(f*6),v*k,.56+.39*(1-f)])
     }
     rings(x,z,layers,Array(11).fill(0x6d4830),6,bark,.043)
   }
   for(const side of [-1,1]){
     for(let i=0;i<(end-3)/4;i++){
       const z=-5-i*4.07,x=side*(5.28+.88*random())
       rings(x,z,[[-1.6,.74,.68],[.56,.5,.45],[2.3,.35,.4,.24],[4.9,.31,.35,.55],[10,.24,.3,-.22]],
          [0x402a23,0x69462f,0x76503b,0x533524,0x425f28],10,bark,.17)
       for(let j=0;j<9;j++)root(x,z,j*2.4,1.1+1.85*random(),1.1+1.13*random())
       for(let j=0;j<13;j++){
         const xx=side*(3.58+random()*1.52),zz=z+random()*4-2
         rings(xx,zz,[[-1.28,.12,.11],[-.79,.111,.11,.08],[-.81+random()*.51,.031,.03,.14]],[0x493626,0x68452d,0x819637],5,bark,.03)
         if(j%3===0){
           for(let k=0;k<8;k++)blade(xx,-.96,zz,k*2.4,.16+random()*.63,.029,.83+random()*.53,.23,pick(greens),leaf,4)
           twig([xx,-1,zz],[xx+.1,.52,zz],.015,0x798633)
           twig([xx+.08,.23,zz],[xx+.11,.52,zz],.061,0xa65522)
         }
       }
     }
     for(let i=0;i<Math.floor(end*1.3);i++){
       const x=side*((type==='croc'?2.98:1.77)+random()*1.39),z=-4.23-random()*(end-4.62)
       const size=.14+.27*random(),a=random()*6.28,y=-.84+random()*.024
       const hue=pick([0x5f9735,0x8cba36,0x327453,0x609254])
       const middle=point(x,y,z,0,.76)
       for(let j=0;j<13;j++){
         const edge=k=>point(x+cos(a+k*.456)*size,y+.028+.023*sin(k*4.2),z+sin(a+k*.456)*size,0,1.13)
         tri(middle,edge(j),edge(j+1),tint(hue,.88+.12*random()),stone)
       }
       if(i%5===0){
         for(let j=0;j<11;j++)blade(x,y+.03,z,j*2.4,.132,.05,.15+j*.009,.081,j%3?0xff8a96:0xffebcc,petal,4)
         twig([x,y,z],[x,y+.167,z],.04,0xffce32,petal)
       }
     }
   }
 }
 if(gorge){
   // Jointed basalt seams, strata, shelves and exposed roots face the chasm.
   for(const bank of [1,-1]){
     const lip=bank>0?-end:-4
     for(let i=-10;i<=10;i++){
       const x=i*.49,offset=Math.abs(x)>2.32?.27+random()*.65:.072
       const z=lip+bank*(offset-.29)
       const h=-.09-random()*.34
       const w=.35+random()*.22
       const levels=[]
       for(let j=0;j<11;j++){
         const f=j/10
         levels.push([h-(1-f)*15,w+random()*.09,.37+random()*.14,.14*sin(f*6+i),-.32*bank*(1-f),.55+.45*f])
       }
       rings(x,z,levels,Array.from({length:11},(_,k)=>k===10?0x769849:pick([0x5b5545,0x494e48,0x907051,0x736651])),7,stone,.075)
       if(Math.abs(x)>2.38){
         rosette(x,h+.18,z,.65+random()*.5)
         liana(x,h+.17,z+bank*.42,1.82+4.3*random(),.13)
       }
       if(i%3===0)rock(x,-3-random()*4,z+bank*.54,.89+random()*.71,6,.59)
     }
   }
   for(const side of [-1,1])for(let j=0;j<13;j++){
     const z=-4-j*(end-4)/13
     const x=side*(5.68+1.85*random())
     const h=-3+random()*6.8
     rock(x,h,z,1.03+random()*.94,h+16)
     rosette(x,h+.18,z,.93+random()*.81)
     if(j%2===0)liana(x,h+.13,z,2+random()*6,.17)
   }
   const vapor=shader(planeVS,`
     varying vec2 tex;
     void main(){
       vec2 p=worldPos.xz*vec2(.23,.43)+vec2(.29,.14)*time;
       float f=fieldNoise(p)+.43*fieldNoise(p*3.51-time*.47)+.22*fieldNoise(p*8.);
       float a=smoothstep(.14,1.36,f)*smoothstep(.0,.31,tex.y)*smoothstep(.0,.27,1.-tex.y);
       gl_FragColor=vec4(mix(vec3(.11,.29,.34),vec3(.69,.9,.94),clamp((worldPos.y+10.)*.095,.0,1.)),a*.74);
     }`,{transparent:true,depthWrite:false})
   for(let i=0;i<4;i++){
     const m=add(new T.PlaneGeometry(26,end-2),vapor)
     m.rotation.x=-PI/2;m.position.set(0,-8.7+i*1.74,-(end+4)/2)
   }
 }

 // Flecks of falling water follow short ballistic arcs through the spray.
 if(falls&&!low&&!gorge){
   const src=[],uv=[],idx=[]
   for(let i=0;i<500;i++){
     const x=(i%2?5.87:-5.75)+random()*2-1,z=(i%2?1-end:-end-4)+random()*.83,age=random()
     for(let k=0;k<4;k++)src.push(x,age,z)
     uv.push(-1,-1,1,-1,1,1,-1,1)
     const a=i*4;idx.push(a,a+1,a+2,a,a+2,a+3)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(src,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
   const mist=shader(`
     varying vec2 q;
     varying float opacity;
     void main(){
       q=uv;
       float a=fract(time*(.78+.44*position.y)+position.y*15.);
       vec3 p=position;
       p.y=-.76+4.*a*(1.-a)*(.42+2.17*position.y);
       p.x-=sign(p.x)*a*(.57+1.2*position.y);p.z+=.93*a;
       worldPos=p;
       vec4 eye=viewMatrix*vec4(p,1.);
       eye.xy+=uv*(.022+.038*position.y);
       opacity=sin(a*3.14159)*.72;
       gl_Position=projectionMatrix*eye;
     }`,`
     varying vec2 q;
     varying float opacity;
     void main(){gl_FragColor=vec4(.79,.97,1.,opacity*max(0.,1.-dot(q,q)));}
   `,{transparent:true,depthWrite:false})
   add(geo,mist).frustumCulled=false
 }
 // Glassy, moving sheets of water. UV noise controls stream separation and spray.
 if(falls){
 const cascade=shader(planeVS,`
 varying vec2 tex;
 void main(){
   float y=tex.y;
   float x=tex.x+.025*(fieldNoise(vec2(y*5.-time,3.))-.5)*(1.-y);
   float streak=fieldNoise(vec2(x*49.,y*3.+time*3.5));
   float hair=fieldNoise(vec2(x*154.,y*13.+time*8.));
   float wide=fieldNoise(vec2(x*11.,0.));
   float fade=smoothstep(0.,.1,x)*smoothstep(0.,.1,1.-x);
   if(fade*wide<.11+hair*.07)discard;
   vec3 color=mix(vec3(.12,.57,.61),vec3(.94,1.,.93),.4*wide+.42*streak+.24*hair);
   color+=.22*(1.-smoothstep(.02,.25,y));
   gl_FragColor=vec4(haze(color,worldPos),1.);
 }`)
 const spray=shader(planeVS,`
 varying vec2 tex;
 void main(){
   vec2 q=tex*2.-1.;
   float a=max(0.,1.-dot(q,q));
   float f=fieldNoise(tex*vec2(8.,3.)-time*vec2(.3,1.4));
   gl_FragColor=vec4(.68,.98,1.,a*a*(.19+.61*f));
 }`,{transparent:true,depthWrite:false})
 for(let [x,z,h,w] of [[5.87,1-end,10,4.6],[-5.75,-end-4,7,3.3],[-4.2,-end-14,15,5]]){
   const face=x>0?-1:1
   rock(x-face*3.4,h-.83,z-3.9,w,18,w*.64)
   const floor=gorge?-10.75:-.78
   const o=add(new T.PlaneGeometry(w,h-floor),cascade)
   o.position.set(x,(h+floor)*.5,z);o.rotation.y=face*.69
   for(let j=0;j<5;j++){
     let p=add(new T.PlaneGeometry(w*1.2,1.9+j*.41),spray)
     p.position.set(x+face*(.32+j*.34),floor+.23+random()*.44,z+.41+j*.26)
   }
 }
 }
 const g=new T.BufferGeometry()
 g.setIndex(indices)
 for(const [name,arr,size] of [['position',vertices,3],['albedo',paint,3],['surface',info,2],['vein',veins,2]]){
   g.setAttribute(name,new T.Float32BufferAttribute(arr,size))
 }
 const grove=shader(`
   attribute vec3 albedo;
   attribute vec2 surface;attribute vec2 vein;
   varying vec3 base;varying vec2 bladeUV;
   varying float kind;
   void main(){
     base=albedo;bladeUV=vein;
     kind=surface.y;
     vec3 p=position;
     float gust=sin(time*1.4+p.z*.66)+.33*sin(time*2.4+p.x);
     p.x+=surface.x*${storm?".214":".064"}*gust;
     p.y+=surface.x*.044*sin(2.*time+p.z+p.x);
     worldPos=p;
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,`
   varying vec3 base;varying vec2 bladeUV;
   varying float kind;
   void main(){
     vec3 p=worldPos;
     vec3 norm=normalize(cross(dFdx(p),dFdy(p)));
     if(reflected>.5&&p.y<surfaceY)discard;
     float key=dot(norm,solar);
     float shade=exposureAt(p);
     float windLight=leaves(p);
     float foliage=step(2.5,kind)*(1.-step(3.5,kind));
     float ground=step(3.5,kind)*(1.-step(4.5,kind));
     float wood=step(1.5,kind)*(1.-step(2.5,kind));
     vec2 uv=p.xz+p.y*vec2(-.36,1.3);
     vec2 grain=mix(uv*6.,vec2((p.x+p.z)*17.,p.y*1.14),wood);
     float detail=(fieldNoise(grain)-.5)*.27+(fieldNoise(grain*3.9)-.5)*.19;
     vec3 rgb=base*(1.+detail);
     vec3 axis=abs(norm);axis*=axis;axis*=axis;axis/=max(.001,axis.x+axis.y+axis.z);
     vec2 tile=wood>.5?vec2(0.):ground>.5?vec2(1.,1.):base.g>base.r*1.22?vec2(0.,1.):vec2(1.,0.);
     vec3 vp=p*mix(.34,.31,wood);
     vec3 sampleA=terrain(vec2(vp.z,-vp.y),tile)*axis.x+terrain(vp.xz,tile)*axis.y+terrain(vec2(vp.x,-vp.y),tile)*axis.z;
     float relief=dot(sampleA,vec3(.3,.6,.1));
     vec3 grad=dFdx(relief)*normalize(dFdx(p))+dFdy(relief)*normalize(dFdy(p));
     if(foliage<.5&&kind<4.5){
       vec3 textured=sampleA*mix(vec3(.54)+base,vec3(1.12,.99,.81),ground);
       float moss=step(1.18*base.r,base.g)*(1.-ground);
       textured=mix(textured,textured*vec3(.73,1.33,.62),moss);
       rgb=mix(rgb,textured*.86+rgb*.27,detailed);
       norm=normalize(norm-grad*detailed*1.56);
       key=dot(norm,solar);
     }
     float damp=1.-smoothstep(-.92,-.06,p.y);
     float lit=(.25+.75*windLight)*shade;
     vec3 ambient=vec3(.39,.49,.58)+norm.y*.075;
     float glow=max(0.,key)+foliage*(.29+.23*abs(key));
     vec3 sun=vec3(1.06,.89,.52)*glow*lit;
     rgb*=ambient+sun*vec3(1.07,.99,.93)*(.81+.23*day);
     vec3 eyeDir=normalize(cameraPosition-p);
     float spec=pow(max(0.,dot(norm,normalize(eyeDir+solar))),32.);
     rgb+=lit*spec*(.09+wetness*.55+foliage*.19);
     float border=smoothstep(1.6,6.,abs(p.x));
     if(foliage>.5){
       float mid=abs(bladeUV.x);
       float stripes=abs(fract((bladeUV.y-mid*.139)*17.+.08*sin(bladeUV.y*30.))-.5);
       float fine=.075*(1.-smoothstep(.018,.10,stripes));
       rgb*=.88+.115*sin(mid*4.)+.053*sin(194.*bladeUV.y-30.*mid);
       rgb+=vec3(.61,.76,.19)*(.26*(1.-smoothstep(.01,.048,mid))+fine)*(.4+.6*lit);
       rgb+=vec3(.24,.31,.036)*max(0.,-key)*lit;
       rgb*=mix(vec3(.93,.96,1.),vec3(.65,.72,.88),border);
       rgb=mix(rgb,vec3(.007,.15,.145),.28*(1.-windLight));
       rgb=rgb/(1.+max(0.,rgb.g-.7)*.72);
     }
     rgb+=foliage*pow(1.-abs(dot(norm,normalize(cameraPosition-p))),3.)*vec3(.23,.19,.045)*windLight;
     rgb*=1.-.43*damp;
     if(${gorge?'true':'false'}&&kind<1.5&&p.y<.12){
       float seam=abs(sin((p.y+.11*p.x+.13*fieldNoise(uv*.86))*5.));
       rgb*=.66+.4*smoothstep(.0,.32,seam);
       rgb+=vec3(.09,.16,.17)*spec;
       rgb=mix(rgb,vec3(.084,.21,.24),.91*smoothstep(1.2,10.,-p.y));
     }
     if(kind>4.5)rgb=base*vec3(1.04,.94,.9)*(.61+.39*lit);
     rgb*=mix(1.,.76+.24*smoothstep(.1,1.75,abs(p.z+${(end+4.4).toFixed(2)})),ground);
     // Keep lateral cameras clear of foreground leaves.
     if(abs(p.x)>3.65&&distance(cameraPosition,p)<3.75)discard;
     rgb*=mix(vec3(1.),vec3(.65,.82,.92),wetness);
     rgb+=wetness*.14*max(norm.y,0.)*max(0.,detail+.24);
     gl_FragColor=vec4(litSky(haze(rgb*vec3(${tintRGB}),p)),1.);
   }`)
 add(g,grove).layers.enable(1)
 // Build the walking banks after the route generator has placed its crossings.
 // Reuse the grove's world-space moss and stone shader on the additional mesh.
 if(wideBank||type==='partner')update.trail=(banks,steps,width)=>{
   vertices.length=paint.length=veins.length=info.length=indices.length=0
   for(let [start,stop] of banks){
     if(start<0)start=-6
     const len=stop-start
     block(0,-1.55,-(start+stop)/2,width*2+.14,1.54,len,0x49662b)
     for(const sign of [-1,1])for(let i=start+.24;i<stop;i+=.72+random()*.46){
       const x=sign*(width+.19+random()*.49),d=1.05+random()
       rock(x,.14+random()*.27,-i,.69+random()*.55,d)
       rosette(x,.13,-i,d*.98)
       if(random()<.49)flowers(x,.36,-i,d*.77)
       if(random()<.16)palm(x,.15,-i,random()*PI*2,2.65)
       if(random()<.15)liana(x-sign*.65,10,-i,3+random()*4.7,.27)
     }
     for(let i=0;i<width*len*1.89;i++){
       const x=(random()-.5)*width*2,z=-(start+random()*len)
       if(Math.abs(x)<1.28&&-z<3)continue
       const r=random()**2*.52+.08
       if(i%7===0)rock(x,.044+random()*.079,z,r*.6,r*.35)
       else if(i%4===0)rosette(x,.011,z,r,5)
       else for(let j=0;j<3;j++){
         const a=random()*PI*2
         blade(x,.001,z,a,r*.7,r*.07,r*.61,r*.22,pick(greens),leaf,2)
       }
     }
   }
   for(const [x,s,a,w] of steps){
     // Irregular chamfers prevent a repeated straight seam down the path.
     const u=cos(a),v=sin(a),z=-s
     const color=pick([0x9a8851,0xbc9b62,0xb19265,0xa48b6c])
     const r=.38+random()*.04
     const outline=[[-w,-r+.12],[-w+.08,-r],[w-.1,-r],[w,-r+.11],[w,r-.12],[w-.1,r],[-w+.11,r],[-w,r-.09]]
     const ring=outline.map(([b,c])=>point(x+u*b+v*c,.044,z-v*b+u*c))
     for(let j=0;j<8;j++){
       const P=ring[j],Q=ring[(j+1)%8]
       tri(P,Q,point(x,.051,z),tint(color),path)
       quad(P,Q,point(Q[0],-.04,Q[2]),point(P[0],-.04,P[2]),tint(color,.62),stone)
     }
     if(random()<.67)rosette(x+u*w,.02,z-v*w,.18+random()*.21,5)
   }
   const data=new T.BufferGeometry()
   data.setIndex(indices)
   for(const [name,arr,size] of [['position',vertices,3],['albedo',paint,3],['surface',info,2],['vein',veins,2]]){
     data.setAttribute(name,new T.Float32BufferAttribute(arr,size))
   }
   add(data,grove).layers.enable(1)
   delete update.trail
 }
 return update
}
