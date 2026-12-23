// The room and player share a perspective camera. The simulation also supplies
// the exact illuminated cell IDs sampled by the floor fragment shader.
function makeRoom(){
 const canvas=$('view'),hw=document.createElement('canvas').getContext('webgl2')
 const ext=hw?.getExtension('WEBGL_debug_renderer_info')
 software=!!(ext&&/SwiftShader|llvmpipe/.test(hw.getParameter(ext.UNMASKED_RENDERER_WEBGL)))
 hw?.getExtension('WEBGL_lose_context')?.loseContext()
 renderer=new T.WebGLRenderer({canvas,antialias:!software,powerPreference:'high-performance'})
 const gl=renderer.getContext()
 cam=new T.PerspectiveCamera(40,1,.04,85)
 world=new T.Scene()
 world.background=new T.Color(0x060821)
 world.add(new T.HemisphereLight(0xeafaff,0x828cde,1.8))
 const key=new T.DirectionalLight(0xffdfda,2.3);key.position.set(3,6,5);world.add(key)
 const half=W*unit/2,dep=D*unit/2
 const basic=color=>new T.MeshBasicMaterial({color})
 const planeGeo=new T.PlaneGeometry()
 function panel(x,y,z,w,h,m,rx=0,ry=0){
   const o=new T.Mesh(planeGeo,m)
   o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.set(rx,ry,0)
   world.add(o);return o
 }
 function block(x,y,z,w,h,d,color){
    return mesh(world,cube,color,x,y,-z,w,h,d)
 }
 const mk=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function texture(c){
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
 }
 function texMat(c){return new T.MeshBasicMaterial({map:texture(c)})}
 const lamp=mk(96,96),lc=lamp.getContext('2d'),rg=lc.createRadialGradient(48,48,0,48,48,48)
 for(let [s,k] of [[0,1],[.12,.65],[.38,.19],[1,0]])rg.addColorStop(s,'rgba(255,255,255,'+k+')')
 lc.fillStyle=rg;lc.fillRect(0,0,96,96)
 const flare=texture(lamp)
 function neon(x,y,z,color,w,h,intensity=.5){
   let o=new T.Sprite(new T.SpriteMaterial({map:flare,color,blending:T.AdditiveBlending,transparent:true,opacity:intensity,depthWrite:false}))
   world.add(o);o.scale.set(w,h,1);o.position.set(x,y,z);return o
 }
 const clock={value:0},hit={value:0},under={value:new T.Vector3()},posi={value:new T.Vector2()},endpos={value:new T.Vector2()},areaData={value:new T.Vector4()}
 const ink=new T.ShaderMaterial({uniforms:{light:under,hit},
 vertexShader:`attribute vec3 dye;attribute float finish;varying vec3 shade,N,V,P;varying float kind;
 void main(){vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;V=cameraPosition-P;N=mat3(modelMatrix)*normal;shade=dye;kind=finish;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 shade,N,V,P;varying float kind;uniform vec3 light;uniform float hit;
 void main(){
   vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),v=normalize(V),l=normalize(vec3(.35,.8,.58));
   float dif=max(0.,dot(n,l)),f=pow(1.-abs(dot(n,v)),2.6);
   float spec=pow(max(0.,dot(normalize(l+v),n)),kind>6.?26.:38.);
   vec3 c=shade*(vec3(.55,.52,.66)+dif*vec3(.79,.73,.65));
   c+=vec3(1.,.9,.82)*spec*(kind==4.?.49:.19);
   c+=f*(vec3(.16,.39,.63)*max(0.,-n.x)+vec3(.61,.13,.43)*max(0.,n.x)+.10);
   c+=max(0.,dot(n,normalize(vec3(.3,.5,-1.))))*vec3(.17,.35,.68)*.55;
   c+=light*(.09+max(0.,-n.y)*.3)/(1.+P.y*P.y);
   c=mix(c,vec3(1.,.23,.32),hit*.57);
   gl_FragColor=vec4(c,1.);
 }`,side:T.DoubleSide})
 forest={optics:{cloth:ink},lite:false}
 hero=explorer()
 const sh=groundShadow(world,0,0,1.58,1.17)
 sh.position.y=.012
 // Status texture channels represent danger, goal and the advancing warning.
 const levels=new Uint8Array(W*D*4),state=new T.DataTexture(levels,W,D)
 state.needsUpdate=true
 const floorMat=new T.ShaderMaterial({uniforms:{clock,state:{value:state},p:posi,goal:endpos,area:areaData},
 vertexShader:`varying vec2 q;void main(){q=vec2(uv.x,1.-uv.y)*vec2(14.,16.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 q;uniform sampler2D state;uniform float clock;uniform vec4 area;uniform vec2 p,goal;
 vec3 grid(vec2 a){return texture2D(state,(floor(a)+.5)/vec2(14.,16.)).rgb;}
 float sq(vec2 p){return max(abs(p.x),abs(p.y));}
 void main(){
   vec2 f=fract(q)-.5;float side=sq(f),d=length(max(abs(f)-.386,0.))-.066;
   vec3 st=grid(q);
   float beat=pow(.5+.5*cos(clock*12.56637),3.);
   float rnd=fract(sin(dot(floor(q),vec2(12.013,19.7)))*378.21);
   vec3 cold=mix(vec3(.27,.45,.59),vec3(.62,.80,.86),(.65+.26*abs(sin(q.y*.53+q.x*.21))))*(.91+rnd*.09);
   cold+=vec3(.13,.05,.19)*exp(-.3*min(q.x,14.-q.x));
   float line=exp(-6.*abs(q.y-2.8-.042*pow(q.x-7.,2.)));
   cold+=vec3(.15,.22,.25)*line;
   float fade=1.-.29*smoothstep(11.,17.,q.y);
   vec3 red=vec3(1.,.025,.105)+vec3(.04,.038,.054)*beat;
   vec3 green=vec3(.035,1.,.21)+vec3(.04,.1,.13)*beat;
   vec3 lit=mix(cold*fade,red,st.r);
   lit=mix(lit,st.g>.8?green:vec3(.04,.75,.46),step(.22,st.g));
   lit+=.065*(1.-dot(f,f)*3.);
   float line2=1.-smoothstep(.02,.05,abs(side-.398));
   lit+=st.r*line2*vec3(.035,.061,.043);
   // A single moving red patch with double chevrons showing travel direction.
   lit=mix(lit,vec3(1.,.46,.31),st.b*(.11+line2*.8));
   vec2 rel=q-area.xy;
   float fw=dot(rel,area.zw);
   float across=abs(dot(rel,vec2(area.w,-area.z)));
   float arrow=abs(abs(fw+.66*across-.36)-.43);
   float chevron=(1.-smoothstep(.10,.155,arrow))*(1.-smoothstep(1.19,1.25,across));
   lit+=st.r*vec3(.1,.46,.35)*chevron;
   vec3 base=vec3(.021,.035,.095)+vec3(.035,.062,.08)*(1.-smoothstep(.452,.49,side));
   base+=st.r*vec3(.41,.005,.026)+st.g*vec3(.0,.26,.10);
   vec3 c=mix(base,lit,1.-smoothstep(-.008,.008,d));
   vec3 leak=grid(q+vec2(.72,0.))+grid(q-vec2(.72,0.))+grid(q+vec2(0.,.72))+grid(q-vec2(0.,.72));
   c+=vec3(.125,.012,.017)*leak.r+vec3(.0,.10,.012)*leak.g;
   float edges=min(min(q.x,14.-q.x),min(q.y,16.-q.y));
   c+=exp(-edges*2.)*vec3(.015,.078,.18);
   float aura=exp(-.6*length(q-goal));
   c+=aura*vec3(.02,.37,.043);
   float ring=1.-smoothstep(.011,.048,abs(length(q-goal)-.72-.085*beat));
   c=mix(c,vec3(.9,1.,.98),ring);
   float foot=abs(length(q-p)-.64);
   c=mix(c,vec3(.9,1.,1.),1.-smoothstep(.012,.052,foot));
   gl_FragColor=vec4(c,1.);
 }`})
 panel(0,0,0,half*2,dep*2,floorMat,-PI/2)
 const navy=basic(0x12132c),purple=basic(0x8857ff),ice=basic(0x91f7ff),pink=basic(0xff38ae),graphite=basic(0x060825)
 block(0,-.18,0,half*2+.6,.34,dep*2+.56,graphite)
 for(let side of [-1,1]){
   block(side*(half+.085),.018,0,.046,.06,dep*2+.3,ice)
   block(0,.012,side*(dep+.085),half*2+.22,.056,.045,purple)
 }
 // An animated, individually masked LED mural and its five heart lamps.
 const dotCanvas=mk(32,16),dotCtx=dotCanvas.getContext('2d')
 const frames=[]
 for(let frame=0;frame<4;frame++){
   drawJaguar(dotCtx,frame)
   const dot=texture(dotCanvas.cloneNode())
   dot.image.getContext('2d').drawImage(dotCanvas,0,0)
   dot.magFilter=dot.minFilter=T.NearestFilter;dot.generateMipmaps=false
   dot.colorSpace=T.NoColorSpace;frames.push(dot)
 }
 const board=new T.ShaderMaterial({uniforms:{sheet:{value:frames[0]},clock},
    vertexShader:`varying vec2 uvv;void main(){uvv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 uvv;uniform sampler2D sheet;uniform float clock;void main(){
       vec2 uv=uvv*vec2(32.,16.),f=abs(fract(uv)-.5);
       float cell=1.-smoothstep(.411,.46,max(f.x,f.y));
       vec4 cat=texture2D(sheet,uvv);
       vec3 bg=vec3(.062,.079,.21)+vec3(.077,.068,.284)*(.5+.5*sin(floor(uv.x)*.41+floor(uv.y)*.24-clock*3.));
       vec3 color=mix(bg,cat.rgb,cat.a);
       gl_FragColor=vec4(color*(.17+.83*cell)+vec3(.015,.012,.04),1.);
    }`})
 block(0,2.18,-dep-.43,14,5.8,.42,navy)
 block(0,1.91,-dep-.23,7.69,3.87,.25,graphite)
 panel(0,1.93,-dep-.082,7.46,3.73,board)
 block(0,3.87,-dep-.11,7.54,.038,.06,ice)
 neon(0,3.83,-dep+.03,0x00caff,10,.76)
 const hearts=[]
 const heart=mk(80,70),hctx=heart.getContext('2d')
 const rows=['01100110','11111111','11111111','11111111','01111110','00111100','00011000']
 rows.forEach((row,i)=>[...row].forEach((n,j)=>{if(n==='1'){hctx.fillStyle=i===1&&j===1?'#ffdddb':i<2?'#ff627a':i<5?'#ff154b':'#d50745';hctx.fillRect(10*j,10*i,10,10)}}))
 const heartMat=texMat(heart);heartMat.transparent=true
 block(0,4.24,-dep-.13,3.8,.69,.26,graphite)
 for(let i=0;i<5;i++){
   const x=(i-2)*.68
   const heartObj=panel(x,4.23,-dep+.021,.52,.45,heartMat)
   hearts.push([heartObj,neon(x,4.2,-dep+.052,0xff0035,1.72,1.51,.53)])
 }
 // Padded acoustic panels, side gates and arrays of lit chevrons.
 const back=mk(1024,768),b=back.getContext('2d')
 const wash=b.createLinearGradient(0,0,0,768)
 ;[[0,'#101023'],[.42,'#272446'],[.70,'#181836'],[1,'#100f2c']].forEach(([i,color])=>wash.addColorStop(i,color))
 b.fillStyle=wash;b.fillRect(0,0,1024,768)
 for(let i=0;i<7;i++){
   let x=i*170
   b.fillStyle='#0c1026';b.fillRect(x,0,7,768)
   b.fillStyle='#343056';b.fillRect(x+7,0,3,768)
   for(let y of [51,475,696]){
     b.fillStyle='#0c1129';b.fillRect(x+18,y,138,68)
     for(let j=0;j<4;j++){b.fillStyle='#1d2142';b.fillRect(x+24,y+10+j*14,126,7)}
   }
   b.fillStyle='#080b1f';b.fillRect(x+20,605,130,21)
   b.fillStyle=i%2?'#47edff':'#a893ff';b.fillRect(x+24,608,122,12)
 }
 for(let i=0;i<16;i++){
   b.fillStyle=i%2?'#30305a':'#383568'
   let x=60*i+55;b.beginPath();b.moveTo(x,275);b.lineTo(x+11,275);b.lineTo(x-17,321);b.lineTo(x-28,321);b.fill()
 }
 const wallMat=texMat(back)
 for(let side of [-1,1]){
   let x=side*(half+.32)
   panel(x,2.5,0,9.6,5,wallMat,0,-side*PI/2)
   block(x+side*2.52,2.4,0,5,5,11,navy)
   for(let j=0;j<7;j++){
     const z=j*1.55-4.55
     block(x-side*.087,1.18,z,.16,2.44,.166,graphite)
     block(x-side*.18,1.28,z,.036,1.76,.059,j%2?purple:pink)
     neon(x-side*.25,1.36,z,j%2?0x863cff:0xef138b,.97,3.3,.5)
     block(x-side*.08,.27,z+.74,.16,.07,1.29,j%2?ice:purple)
     neon(x-side*.15,.36,z+.72,0x2257ff,.97,.64,.48)
   }
   block(side*3.86,2.28,-dep-.06,.27,4.73,.3,graphite)
   block(side*3.84,2.18,-dep+.104,.066,4.33,.03,pink)
   neon(side*3.84,2.2,-dep+.15,0xf51988,1.66,6.7,.44)
 }
 const flag=mk(128,128),fc=flag.getContext('2d')
 fc.lineJoin='round';fc.lineWidth=24;fc.strokeStyle='#003e38'
 for(let i=0;i<2;i++){
   fc.beginPath();fc.moveTo(18,21+i*40);fc.lineTo(64,54+i*40);fc.lineTo(110,21+i*40)
   fc.stroke();fc.strokeStyle='#e9ffed';fc.lineWidth=15;fc.stroke();fc.strokeStyle='#003e38';fc.lineWidth=24
 }
 const flagMat=new T.SpriteMaterial({map:texture(flag),depthTest:false,depthWrite:false,transparent:true})
 const beacon=new T.Sprite(flagMat)
 beacon.scale.setScalar(.57);beacon.renderOrder=8;world.add(beacon)
 const dash=mk(128,128),dc=dash.getContext('2d')
 dc.lineWidth=15;dc.strokeStyle='#0a274f';dc.strokeRect(10,10,108,108)
 dc.strokeStyle='#cdfbff';dc.lineWidth=8;dc.setLineDash([18,9]);dc.strokeRect(10,10,108,108)
 const previewMat=texMat(dash);previewMat.transparent=true;previewMat.depthWrite=false
 const preview=panel(0,.024,0,unit*2,unit*2,previewMat,-PI/2)
 const aura=neon(0,.13,0,0x00ff50,3.2,1.9,.39)
 const beaconMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   vertexShader:`varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying float h;void main(){gl_FragColor=vec4(.0,.98,.13,.27*(1.-h)*(1.-h));}`})
 const lightwell=new T.Mesh(new T.CylinderGeometry(.63,.52,.94,28,1,true),beaconMat);world.add(lightwell)
 const dust=[]
 for(let j=0;j<55;j++){
   const o=block(0,0,0,.049,.049,.049,j%3===0?ice:j%3===1?pink:basic(0xffdf3d))
   o.visible=false;dust.push({o,dx:rand()*4-2,dz:rand()*4-2,dy:rand()*3+2})
 }
 let burstAt=-5,bx,bz
 function burst(p,now){bx=(p.x-W/2)*unit;bz=(p.z-D/2)*unit;burstAt=now}
 let ar,w,h,menu,lastView='',fence
 function resize(){
   w=innerWidth;h=innerHeight;ar=w/h
   renderer.setPixelRatio(min(devicePixelRatio,(software?1280:2200)/w,(software?950:1720)/h))
   renderer.setSize(w,h,false);lastView=''
 }
 addEventListener('resize',resize);resize()
 function camera(home){
   const portrait=ar<=.9
   cam.aspect=ar;cam.zoom=1
   cam.fov=home?(portrait?47:38):36
   cam.updateProjectionMatrix()
   if(home){
     cam.position.set(portrait?-.39:-2.69,portrait?5.17:4.41,portrait?12.2:8.94)
     cam.lookAt(.16,portrait?1.12:1,.57)
     cam.projectionMatrix.elements[8]=portrait?0:-.328
     cam.projectionMatrix.elements[9]=portrait?.10:0
   }else{
     const elev=(portrait?59:45)*PI/180,r=17.4
     cam.position.set(0,r*sin(elev),r*cos(elev))
     cam.lookAt(0,0,0)
     cam.updateMatrixWorld()
     const lo=new T.Vector3(half+.18,0,dep+.16).project(cam)
     const hi=new T.Vector3(0,4.52,-dep).project(cam)
     const reserve=portrait?.195:('ontouchstart'in window?.13:.067),top=portrait?.13:.10
     cam.zoom=min((portrait?.965:.89)/lo.x,2*(1-top-reserve)/(hi.y-lo.y))
     cam.updateProjectionMatrix()
     cam.projectionMatrix.elements[9]=(hi.y+lo.y)*cam.zoom*.5+top-reserve
   }
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
   cam.updateMatrixWorld()
 }
 const ray=new T.Raycaster(),face=new T.Plane(new T.Vector3(0,1,0),0)
 function pickFloor(x,y){
   ray.setFromCamera(new T.Vector2(2*x/w-1,1-2*y/h),cam)
   const pt=ray.ray.intersectPlane(face,new T.Vector3())
   if(!pt)return null
   return [clamp(pt.x/unit+W/2,.34,W-.34),clamp(pt.z/unit+D/2,.34,D-.34)]
 }
 function project(x,z,y=0){
   let v=new T.Vector3((x-W/2)*unit,y,(z-D/2)*unit).project(cam)
   return [(1+v.x)*w*.5,(1-v.y)*h*.5]
 }
 function draw(p,now,home){
   let view=home?'hero':'play'
   if(lastView!==view){
     camera(home);lastView=view;burstAt=-5
   }
   if(fence){
     if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return
     gl.deleteSync(fence);fence=null
   }
   const beat=.5+.5*cos(4*PI*now)
   clock.value=now
   board.uniforms.sheet.value=frames[Math.floor(now*8)%4]
   hearts.forEach(([o,light],i)=>{o.visible=light.visible=i<p.hearts;light.material.opacity=.32+.15*beat})
   let dest=home?[ar>.9&&ar<1.27?9:10,13]:stops[p.n+1]
   const front=home?{x:6.92+1.45*sin(now*1.19),z:9.4+.6*sin(now*1.7),halfX:4,halfZ:2.5,u:0,v:1}:zoneAt(p.n,p.s,p.rush)
   const ahead=zoneAt(p.n,p.s+.14,p.rush)
   areaData.value.set(front.x,front.z,front.u,front.v)
   for(let j=0;j<D;j++)for(let i=0;i<W;i++){
     const k=4*(j*W+i)
     const kind=home?(inside(i+.5,j+.5,dest)?3:covers(front,i+.5,j+.5)?2:0):tileAt(p.n,p.s,i,j,p.rush,front,ahead)
     levels[k]=kind===2?255:0;levels[k+1]=kind===3?255:kind===4?125:0;levels[k+2]=kind===1?255:0;levels[k+3]=255
   }
   state.needsUpdate=true
   endpos.value.set(...dest)
   const dx=(dest[0]-W/2)*unit,dz=(dest[1]-D/2)*unit
   aura.position.set(dx,.08,dz);lightwell.position.set(dx,.47,dz)
   preview.visible=p.caught&&p.n+1<p.total&&!home
   if(preview.visible){
     const next=stops[p.n+2]
     preview.position.set((next[0]-W/2)*unit,.024,(next[1]-D/2)*unit)
     previewMat.opacity=.73+.25*beat
   }
   beacon.visible=!p.caught&&(home||dist([p.x,p.z],dest)>5.36);beacon.position.set(dx,.84+.16*beat,dz)
   const x=home?6.88:p.x,z=home?10.28:p.z
   posi.value.set(x,z)
   const ht=home?.63+.048*beat:p.y
   const at=(Math.floor(z)*W+Math.floor(x))*4
   under.value.set(levels[at]?1:.12,levels[at+1]?1:.12,.22)
   hit.value=p.hit*2.38
   hero.position.set((x-W/2)*unit,ht+.015,(z-D/2)*unit)
   const faceForward=p.won
   const turn=faceForward?PI:p.heading
   const angle=hero.rotation.y
   const change=clamp((now-(hero.prevTime??now))*18,0,1)
   hero.rotation.y=home?PI+.26+.1*sin(now*1.7):p.s<0?0:angle+Math.atan2(sin(turn-angle),cos(turn-angle))*change
   hero.prevTime=now
   hero.scale.setScalar(home?1.19:1)
   poseRunner(hero,now,home?1.26:p.gait,home?.93:p.speed,home?.42+.072*sin(PI*now):p.air,p.hit*2.38,faceForward)
   sh.position.x=hero.position.x;sh.position.z=hero.position.z
   sh.scale.setScalar(1+.39*ht)
   for(const {o,dx,dz,dy} of dust){
     let s=now-burstAt;o.visible=!home&&s>=0&&s<.83
     if(o.visible){o.position.set(bx+s*dx,.16+s*(dy-5*s),bz+s*dz);o.rotation.set(s*dy*2,s*dz*5,s*7)}
   }
   renderer.render(world,cam)
   if(software){fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}
 }
 return {draw,pickFloor,project,burst}
}
