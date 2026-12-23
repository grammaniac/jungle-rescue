function makeStage(){
 const canvas=$('view')
 const probe=document.createElement('canvas').getContext('webgl2')
 const ext=probe?.getExtension('WEBGL_debug_renderer_info')
 software=!!(ext&&/SwiftShader|llvmpipe/i.test(probe.getParameter(ext.UNMASKED_RENDERER_WEBGL)))
 probe?.getExtension('WEBGL_lose_context')?.loseContext()
 renderer=new T.WebGLRenderer({canvas,antialias:!software,powerPreference:'high-performance',alpha:software})
 const gl=renderer.getContext()
 cam=new T.PerspectiveCamera(43,1,.08,110)
 world=new T.Scene()
 world.background=new T.Color(0x0f534f)
 world.fog=new T.FogExp2(0x278780,.04)
 world.add(new T.HemisphereLight(0xffedce,0x427c89,1.7))
 const key=new T.DirectionalLight(0xffdea9,1.94);key.position.set(-1,6,4);world.add(key)
 forest=createForest(T,world,0,15,software,garbage,'log','auto',pipeline)
 hero=explorer();hero.rotation.y=PI
 const band=group(world),dancers=new Map()
 // Build each rig once. Guests use their rescue-stage IDs. Mom shares
 // Darae’s armature but has a longer reach and a different step delay.
 function guest(id){
   if(!dancers.has(id)){
     const a=id===29?guide(band,0,0):beast(band,0,0,id===30?19:id,false,id===9)
     if(id===19||id===30)a.arms=a.children[0].children.filter(part=>Math.abs(part.position.x)>.2&&part.position.y>.8)
     if(id===30){
       // Darker auburn guard hairs differentiate the adult from her baby.
       a.traverse(o=>{
         const dye=o.geometry?.getAttribute('dye')
         if(!dye)return
         for(let i=0;i<dye.count;i++)if(dye.getX(i)>.48&&dye.getY(i)<.36)
           dye.setXYZ(i,dye.getX(i)*.75,dye.getY(i)*.66,dye.getZ(i)*.66)
       })
     }
     a.visible=false
     dancers.set(id,a)
   }
   return dancers.get(id)
 }
 let pair=[0,4],finale=false,wave=-1
 const groups=Array.from({length:8},(_,i)=>Array.from({length:4},(_,k)=>(4*i+k)%29))
 function setCast(ids,all=false){
   pair=ids.slice();finale=all;wave=-1
   if(!all)pair.forEach(guest)
 }
 const ground=.275
 const matsign=color=>new T.MeshBasicMaterial({color})
 const trim=matsign(0xffd477), glow=matsign(0xfff4bd),mint=matsign(0x6fffe1)
 const disc=(r,h,y,col)=>mesh(world,new T.CylinderGeometry(r,r,h,96),col,0,y,0)
 disc(3.35,.22,ground-.148,0x5a291a)
 disc(3.38,.022,ground-.119,trim)
 // Carved sunburst dance floor with brass inlay and a painted green border.
 const deck=document.createElement('canvas')
 deck.width=deck.height=1536
 const c=deck.getContext('2d')
 c.translate(768,768)
 for(let i=-12;i<12;i++){
   c.fillStyle=['#8e4d2c','#9f6034','#a96232','#a96139','#87472b'][Math.floor(rand()*5)]
   c.fillRect(-770,i*66,1540,64)
   for(let j=0;j<42;j++){
     let x=rand()*1540-770,y=rand()*61+i*66
     c.strokeStyle=rand()<.5?'#ffce7721':'#3a161728'
     c.lineWidth=rand()*2+.4
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+rand()*115,y-6+12*rand(),x+rand()*300,y);c.stroke()
   }
 }
 function border(r,width,col){
    c.lineWidth=width;c.strokeStyle=col;c.beginPath();c.arc(0,0,r,0,2*PI);c.stroke()
 }
 border(672,136,'#153e37ed');border(603,10,'#edb75f');border(744,9,'#fecd6e');border(554,3,'#f6cd7f')
 for(let i=0;i<72;i++){
   c.rotate(PI/36);c.fillStyle=i%2?'#edba69':'#60b997'
   c.beginPath();c.moveTo(-25,-672);c.lineTo(0,-715);c.lineTo(25,-672);c.lineTo(0,-627);c.closePath();c.fill()
   c.fillStyle='#ffdb7980';c.fillRect(0,-550,3,30)
 }
 for(let i=-1;i<=1;i++){
   c.save();c.translate(i*344,i?-45:0);const r=i?137:170
   border(r,6,'#ffda83');border(r-10,2,'#fbdc8e');border(r-30,34,'#ffe9a319')
   for(let j=0;j<16;j++){
     c.rotate(PI/8);c.fillStyle='#ffd68755';c.beginPath();c.moveTo(0,-r+32);c.lineTo(18,-45);c.lineTo(0,-24);c.lineTo(-18,-45);c.closePath();c.fill()
   }
   c.restore()
 }
 const map=new T.CanvasTexture(deck);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 let floor=mesh(world,new T.CircleGeometry(3.36,128),new T.MeshStandardMaterial({map,roughness:.85}),0,ground,0)
 floor.rotation.x=-PI/2
 const sh=Array.from({length:6},(_,i)=>{const o=groundShadow(world,0,0,i?1.45:1.63,i?1.06:.9);o.position.y=ground+.011;return o})
 // Warm, suspended bulbs. The additive glow is intentionally depth-tested.
 const halo=document.createElement('canvas')
 halo.width=halo.height=96
 const hc=halo.getContext('2d'),grad=hc.createRadialGradient(48,48,0,48,48,48)
 ;[[0,1],[.12,.65],[.32,.22],[1,0]].forEach(([at,k])=>grad.addColorStop(at,'rgba(255,255,255,'+k+')'))
 hc.fillStyle=grad;hc.fillRect(0,0,96,96)
 const bloom=new T.CanvasTexture(halo)
 function aura(x,y,z,size,color){
   const o=new T.Sprite(new T.SpriteMaterial({map:bloom,color,transparent:true,opacity:.86,depthWrite:false,blending:T.AdditiveBlending}))
   world.add(o);o.position.set(x,y,z);o.scale.setScalar(size);return o
 }
 const bulbs=[]
 for(let j=0;j<2;j++){
   const rope=[]
   for(let k=-18;k<=18;k++){
     const x=k*(j?.71:.54),z=j?-6:-2.87
     const y=(j?3.5:2.52)+.022*x*x+.37*cos(x*(j?.86:1.05)+j)
     rope.push(new T.Vector3(x,y,z))
     if(j&&k%2===0)continue
     const q=rand()*.14+.048
     stick(world,0x32241b,x,y,-z,x,y-q,-z,.014)
     oval(world,glow,x,y-q,-z,.10,.14,.1)
     bulbs.push(aura(x,y-q,z,.76,k%3?0xff9339:0xffd47d))
   }
   mesh(world,new T.TubeGeometry(new T.CatmullRomCurve3(rope),86,.013,6),0x42271d,0,0,0)
 }
 for(const side of [-1,1]){
   for(let i=0;i<3;i++){
     const x=side*(2.65+i*.7),s=1.2+.58*i,h=1.08+i*.17
     stick(world,0x54291a,x,-.5,s,x,h,s,.18)
     for(const y of [.1,.16,.5,.79,.87])mesh(world,tube,trim,x,h*y,s,.197,.04,.197)
     mesh(world,tube,0x1b5047,x,h,s,.34,.27,.34)
     mesh(world,tube,trim,x,h+.13,s,.35,.06,.35)
     const fire=oval(world,glow,x,h+.27,s,.22,.38,.22)
     bulbs.push(aura(x,h+.3,-s,1.24,0xff8521))
   }
 }
 const particles=[]
 for(let i=0;i<94;i++){
   const o=mesh(world,gem,[trim,mint,glow][i%3],0,0,0)
   o.scale.setScalar(.014+rand()*.029)
   particles.push({o,x:(rand()-.5)*11,y:rand()*5,z:rand()*6-4.4,p:rand()*10})
 }
 const confetti=[]
 for(let i=0;i<52;i++){
   const o=mesh(world,cube,[mint,trim,matsign(0xfd8261)][i%3],0,0,0,.052,.102,.009);o.visible=false
   confetti.push({o,vx:rand()*5.6-2.8,vy:rand()*3.1+2,x:rand()*4-2,z:rand()-.1})
 }
 const risers=group(band);risers.visible=false
 for(const [x,y,z,width] of [[0,1.38,1.04,5.29],[1.84,.63,-.19,2],[-1.84,.63,-.19,2]]){
   box(risers,0x195540,x,(ground+y)/2,z,width,y-ground,.64)
   box(risers,0x9d5530,x,y-.06,z,width+.045,.12,.77)
   box(risers,trim,x,y-.094,z,width+.05,.026,.78)
 }
 const aqua=matsign(0x83edff)
 const spray=Array.from({length:18},(_,i)=>mesh(band,gem,i%4?aqua:glow,0,0,0,.033,.061,.033))
 // When Chrome has no GPU, keep the camera fixed and cache the static set.
 // The dancers, their shadows, lights and confetti remain live meshes.
 const cast=new Set([hero,band,...sh,...bulbs,...particles.map(p=>p.o),...confetti.map(p=>p.o)])
 const scenery=world.children.filter(o=>!o.isLight&&!cast.has(o)&&o.visible)
 const sky=world.background
 let ar,range,plate,fence
 const backdrop=document.createElement('canvas')
 if(software){backdrop.id='backdrop';canvas.before(backdrop)}
 function fit(){
   ar=innerWidth/innerHeight
   cam.aspect=ar
   const height=Math.max(4.64,5.41/ar)
   range=height/(2*Math.tan(PI*cam.fov/360))
   cam.updateProjectionMatrix()
   renderer.setPixelRatio(min(devicePixelRatio, (software?1100:1950)/innerWidth,(software?860:1420)/innerHeight))
   renderer.setSize(innerWidth,innerHeight,false)
   plate=false
 }
 fit();addEventListener('resize',fit)
 let blast=-8
 function draw(time,beat,act,age,steps,solo){
   if(fence){
     if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return
     gl.deleteSync(fence);fence=null
   }
   t=fieldTime=time
   forest.clock.value=t
   const m=PI*beat,u=.5+.5*cos(2*m)
   hero.position.set(finale?-.63:0,ground+.008,0)
   const intro=solo&&!finale&&beat<0&&pair.includes(4)
   danceTom(hero,t,beat,intro?(pair[0]===4?'offerLeft':'offerRight'):act,age)
   sh[0].position.x=hero.position.x-hero.body.position.x*.6
   for(const a of dancers.values())a.visible=false
   for(const shadow of sh.slice(1))shadow.visible=false
   for(const drop of spray)drop.visible=false
   let shake=0
   wave=finale?(solo?clamp(Math.floor(beat/5),0,7):Math.floor(time/3)%8):-1
   const guests=finale?[...groups[wave],29]:pair
   guests.forEach((id,i)=>{
     const a=guest(id),j=i%2,side=j?1:-1
     a.visible=true
     const [dir,dt]=steps[id===30&&pair.includes(19)?pair.indexOf(19):j]
     const sec=dt-(id===30?.155:0)
     const shy=id===14&&solo?ease((beat-4)/2):1
     const move=ease(sec/.11)*ease((.545-sec)/.24)*shy
     const lean=move*(dir==='left'?-1:dir==='right'?1:0)
     const jump=move*(dir==='up'?1:0),squat=move*(dir==='down'?1:0)
     const slip=move*(dir==='miss'&&id!==29?1:0),sw=sin(m-.12*i)*shy
     const bounce=abs(sin(m+.14))*.044*shy
     const z=finale?(id===29?0:i<2?-.85:1.13):-(i?.52:.3)
     const x=finale?(id===29?.63:side*(i<2?1.98:1.59)):side*(ar<.86?1.43:1.67)
     const size=(id===30?1.31:id===19?.92:id===29?.94:id===20?.69:clamp(.87/sizes[id],.64,1.17))*(finale&&id!==29?.73:1)
     const pop=bounce+jump*(id===21?.56:id===4?.14:.23)
     if(id===21&&dir==='up'&&sec>.4&&sec<.72)shake=sin(89*sec)*(.72-sec)*.17
     a.position.set(x+.048*sw+.14*lean,ground+pop+.07*abs(lean)+.135*slip,z)
     a.scale.set(size,size*(1-.185*squat-.018*u),size)
     a.rotation.set(.08*squat-.06*jump,-side*.19+.13*sw+side*(1-shy)*1.34,-lean*.29+.055*sw+slip*side*.41,'YXZ')
     if(id===29){
       // Julia mirrors the lead with her own alternating high kicks.
       a.rotation.y+=PI
       a.neck.rotation.z=.11*sw+.18*lean
       a.limbs.forEach((limb,k)=>{
         const sign=k<2?-1:1,accent=max(0,sw*sign)
         limb.rotation.x=k%2?.55*accent+.41*jump:.53*accent+.51*squat
         limb.rotation.z=k%2?.12*sign:sign*(.58+1.62*max(jump,accent,-lean*sign))
       })
     }else{
       if(id===9)a.howl=ease((beat%8-3.4)*2)*ease((6.16-beat%8)*2)
       a.pose(t*.92+i*.61,.18+.16*move)
       if(a.arms)a.arms.forEach(arm=>{
         const k=Math.sign(arm.position.x)
         const reply=solo&&id===0&&beat<0?ease(beat+2)*abs(sin(m*2.1)):0
         arm.rotation.z=k*(.3+.14*sw*k+.86*jump+(lean*k>0?1.79:.44)*abs(lean)+.65*slip+1.6*reply)
         arm.rotation.x=-.3+.42*squat-.4*jump
       })
       if(a.trunk){
         const tapping=intro&&id===4
         const knock=tapping?max(...[-4,-3.5,-2.5].map(n=>max(0,1-abs(beat-n)*4))):0
         a.trunk.rotation.z=.45*sw+.72*lean
         a.trunk.rotation.x-=.2+.74*jump+.43*squat
         a.trunk.scale.setScalar(1)
         if(tapping){
           // Three taps on Tom’s outstretched palm, matching the count-in.
           const weight=ease(-beat-1)
           a.position.x-=side*.085*weight
           const target=hero.palms[1-j].getWorldPosition(new T.Vector3())
           target.y+=.05+.31*(1-knock)
           const ray=a.trunk.parent.worldToLocal(target).sub(a.trunk.position)
           const tip=new T.Vector3(0,-.72,.47)
           a.trunk.scale.setScalar(1+weight*(clamp(ray.length()/tip.length(),.68,1.34)-1))
           a.trunk.quaternion.slerp(new T.Quaternion().setFromUnitVectors(tip.normalize(),ray.normalize()),weight)
         }
       }
       if(id===6)spray.forEach((drop,k)=>{
         const h=(beat*.5+k/18+1)%1
         drop.visible=h>0&&h<.91
         drop.position.set(a.position.x+(k%2?1:-1)*(.14+.61*h),ground+h*(1-h)*(1.41+.29*(k%7)),z+.21+.29*sin(k*7))
         drop.rotation.z=cos(k+h*7)
       })
     }
     const foot=sh[i+1]
     foot.visible=true;foot.position.x=a.position.x;foot.position.z=z
   })
   bulbs.forEach((o,i)=>{o.material.opacity=.71+.15*sin(time+i)+.13*u})
   particles.forEach(({o,x,y,z,p})=>{o.position.set(x+.19*sin(.8*t+p),(y+.094*t)%5,z+.08*cos(t+p));o.rotation.y=p+t;o.visible=abs(o.position.x)>1.92||z<-.6})
   confetti.forEach(({o,vx,vy,x,z})=>{
     const s=t-blast;o.visible=s>=0&&s<1.57
     if(o.visible){o.position.set(x+vx*s,1.15+s*(vy-3.36*s),z);o.rotation.set(s*vx*6,s*vy*4,s*11)}
   })
   const height=(ar<.85?1.31:1.24)+(solo?-.056:.01)
   cam.position.set(.11*sin(time*.42),1.86+.028*cos(m)+shake,range+(solo?0:.11)+.036*sin(m))
   cam.lookAt(0,height,0)
   if(software){
     cam.position.set(0,1.86,range+.03)
     cam.lookAt(0,ar<.85?1.31:1.215,0)
     if(!plate){
       world.background=sky
       for(const node of scenery)node.visible=true
       const visible=[...cast].filter(node=>node.visible)
       for(const node of visible)node.visible=false
       forest.optics.draw(renderer,cam,forest.water,cam.position.z,0)
       backdrop.width=canvas.width;backdrop.height=canvas.height
       backdrop.getContext('2d',{alpha:false}).drawImage(canvas,0,0)
       plate=true
       world.background=null
       renderer.setClearColor(0,0)
       for(const node of scenery)node.visible=false
       for(const node of visible)node.visible=true
     }
   }
   forest.optics.draw(renderer,cam,forest.water,cam.position.z,0)
   if(software){
     fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
     gl.flush()
   }
 }
 // Render without HUD or the viewport crop. Read the framebuffer in the
 // same task so iOS can save the still even with preserveDrawingBuffer off.
 function snapshot(portrait,all){
   const backup=[...dancers.values(),hero,...sh].map(o=>[o,o.position.clone(),o.rotation.clone(),o.scale.clone(),o.visible])
   const width=portrait?1080:1920,height=portrait?1920:1080
   try{
     if(all){
       risers.visible=true
       // Tiered choir portrait. The front row is full of little guests.
       for(const a of dancers.values())a.visible=false
       for(const o of sh)o.visible=false
       const people=[hero,guest(29)]
       people.forEach((a,i)=>{
         a.visible=true;a.position.set(i?.52:-.52,ground,-.18)
         a.rotation.set(0,PI,0);a.scale.setScalar(.83)
       })
       const rows=[[11,25,28,24,20,4,15,8,3,10],[12,27,5,14,22,9,17,21],[2,6,13,18,16,0,19,26,1,7,23]]
       rows.forEach((row,j)=>row.forEach((id,k)=>{
         const a=guest(id)
         a.visible=true
         const x=j===1?(k<4?-1:1)*(1.12+.49*(k%4)):(k-(row.length-1)*.5)*(j===0?.51:.44)
         a.position.set(x,[1.38,.63,ground][j],[-1.04,.19,1.14][j])
         a.rotation.set(0,-x*.11,0)
         a.scale.setScalar((id===20?.36:clamp(.452/sizes[id],.29,.68)))
       }))
     }
     renderer.setPixelRatio(1);renderer.setSize(width,height,false)
     cam.aspect=width/height
     const centerY=all?1.34:1.29
     const span=all?6.84:5.68
     cam.position.set(0,2.1,max(3.88,span/cam.aspect)/(2*Math.tan(PI*cam.fov/360)))
     cam.lookAt(0,centerY,0);cam.updateProjectionMatrix()
     world.background=sky
     if(software)for(const node of scenery)node.visible=true
     forest.optics.draw(renderer,cam,forest.water,cam.position.z,0)
     const print=document.createElement('canvas')
     print.width=width;print.height=height
     print.getContext('2d').drawImage(canvas,0,0)
     return print.toDataURL('image/png')
   }finally{
     risers.visible=false
     for(const a of dancers.values())a.visible=false
     for(const [o,pos,rot,scale,visible] of backup){
       o.position.copy(pos);o.rotation.copy(rot);o.scale.copy(scale);o.visible=visible
     }
     fit()
   }
 }
 return {draw,setCast,snapshot,groups,celebrate(time){blast=time}}
}
