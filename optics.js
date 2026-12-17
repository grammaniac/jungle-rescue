// All scene shaders operate on display-referred colours. Keep auxiliary
// textures linear, including the untagged colour atlas and camera targets.
const maps=new Map()
function loadAtlas(T,small){
 if(typeof Image==='undefined')return null
 const url=small?'assets/jungle-lite.webp':'assets/jungle-4k.webp'
 if(!maps.has(url)){
   const result={ready:false}
   result.texture=new T.TextureLoader().load(url,tex=>{
     tex.anisotropy=small?1:4;result.ready=true
   },undefined,()=>{result.failed=true})
   maps.set(url,result)
 }
 return maps.get(url)
}

export const lighting=`
 uniform sampler2D atlas;
 uniform float detailed;
 uniform float day;
 uniform vec3 solar;
 uniform mat4 shadeMatrix;
 uniform highp sampler2D shadeDepth;
 uniform float texel;
 uniform float reflected;
 uniform float surfaceY;
 // Use explicit gradients to avoid mip seams when world coordinates repeat.
 vec3 terrain(vec2 q,vec2 tile){
   vec2 tex=(tile+.004+.992*fract(q))*.5;
   return textureGrad(atlas,tex,dFdx(q)*.496,dFdy(q)*.496).rgb;
 }
 float exposureAt(vec3 p){
   if(texel==0.)return 1.;
   vec4 q=shadeMatrix*vec4(p,1.);
   vec3 u=q.xyz*.5+.5;
   float f=max(abs(q.x),abs(q.y));
   if(f>=1.||u.z>=1.||u.z<=0.)return 1.;
   float lit=0.;
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
     float z=texture2D(shadeDepth,u.xy+texel*vec2(float(i),float(j))).x;
     lit+=smoothstep(-.001,.0003,z-u.z+.00145);
   }
   return mix(.39+.61*lit/9.,1.,smoothstep(.81,.99,f));
 }
`

const actorVS=`
 attribute vec3 dye;
 attribute float finish;
 varying float fabric;
 varying vec3 pigment,normalW,pt,local;
 void main(){
   local=position;
   vec4 p=modelMatrix*vec4(position,1.);
   pt=p.xyz;
   pigment=dye;
   fabric=finish;
   normalW=normalize(vec3(vec4(normalMatrix*normal,0.)*viewMatrix));
   gl_Position=projectionMatrix*viewMatrix*p;
 }`
const actorFS=lighting+`
 uniform float rain,night,lightning,damp;
 varying float fabric;
 varying vec3 pigment,normalW,pt,local;
 float grain(vec2 v){
   vec3 q=fract(v.xyx*vec3(.1031,.11369,.13787));
   q+=dot(q,q.yzx+19.19);
   return fract((q.x+q.y)*q.z);
 }
 void main(){
   if(reflected>.5&&pt.y<surfaceY)discard;
   vec3 n=normalize(normalW);
   if(fabric>8.5&&!gl_FrontFacing)n=-n;
   vec3 view=normalize(cameraPosition-pt);
   vec3 h=normalize(view+solar);
   float facing=max(0.,dot(n,view));
   float edge=pow(1.-facing,3.);
   float shine=0.;
   vec3 c=pigment;
   vec2 q=local.xy+local.z*vec2(.53,.61);
   if(fabric>10.5){
     // Broken twill catches the light at grazing angles.
     float weave=.55*sin(q.x*1037.-q.y*816.)+.45*sin(q.y*593.+q.x*680.);
     c*=.98+.04*weave+.06*(grain(floor(q*391.))-.5);
     shine=.065;
   }else if(fabric>9.5){
     float fleck=grain(floor(q*159.));
     c*=.96+.084*fleck+.033*sin(q.x*488.+q.y*247.);
     shine=.039;
   }else if(fabric>8.5){
     float fleck=grain(floor(q*275.));
     c*=.91+.19*fleck;
     c+=edge*vec3(.093,.047,.021);
     shine=.12+.12*fleck;
   }else if(fabric>7.5){
     float thread=grain(floor(q*vec2(625.,33.)));
     c*=.87+.26*thread;
     c+=vec3(.26,.109,.042)*edge;
     shine=.115+.15*damp;
   }else if(fabric>6.5){
     // Warm skin scatter and a broad satin lobe, with a tighter layer on
     // wet surfaces. Use object-local pores so the texture follows the joint.
     float pore=grain(floor(q*428.));
     c*=.97+.055*pore;
     c+=vec3(.047,.011,.005)*max(0.,-dot(n,solar));
     shine=.153+.043*pore;
   }else if(fabric>5.5){
     // Copper guard hairs catch the rim while the undercoat remains dark.
     float stroke=grain(floor(vec2(q.x*261.+3.*sin(q.y*21.),q.y*21.)));
     c*=.81+.32*stroke;
     c+=vec3(.42,.19,.048)*edge;
     shine=.075;
   }else if(fabric>4.5){
     // Staggered rows of wet scutes with dark seams and bright raised crowns.
     vec2 tile=vec2(local.x+local.y*.57,local.z)*vec2(14.,15.);
     tile.x+=mod(floor(tile.y),2.)*.5;
     vec2 uv=fract(tile)-.5;
     float crown=1.-smoothstep(.29,.52,length(uv));
     c*=.73+.34*crown+.14*grain(floor(tile));
     c+=vec3(.045,.071,.038)*crown;
     shine=.57+.41*crown;
   }else if(fabric>3.5){
     // Ornamental metals, eye highlights and wet noses.
     shine=.87;
   }else if(fabric>2.5){
     vec2 cut=q*vec2(71.,18.);
     float a=grain(floor(cut+vec2(sin(q.y*22.),0.)));
     float hairs=sin(q.x*490.+q.y*67.+sin(q.y*27.)*2.7);
     c*=.88+.23*a+.065*hairs;
     c+=edge*vec3(.23,.19,.115);
     shine=.14;
   }else if(fabric>1.5){
     c*=.94+.09*grain(floor(q*203.));
     c.r+=.057*(1.-max(0.,dot(n,solar)));
     shine=.24;
   }else if(fabric>.5){
     c*=.91+.091*grain(floor(q*143.))+.062*sin(q.x*312.-q.y*270.);
     shine=.09;
   }else if(detailed>.5){
     vec2 uv=vec2(pt.x+pt.y*.85,pt.z+pt.y*.31);
     vec3 wood=terrain(uv*vec2(.54,.22),vec2(0.));
     vec3 stone=terrain(uv*.41,vec2(1.,0.));
     c*=mix(wood,stone,step(c.r,c.g)) * 1.29+.55;
   }
   float vis=exposureAt(pt);
   float dl=max(0.,dot(n,solar));
   float back=max(0.,dot(n,normalize(vec3(.8,.39,-.77))));
   vec3 sky=mix(vec3(.54,.59,.62),vec3(.41,.52,.73),night);
   vec3 key=mix(vec3(1.02,.84,.59),vec3(.53,.77,.98),night);
   float direct=vis*(.77+.23*day);
   vec3 diffuse=sky*(.97+.23*n.y)+key*direct*dl;
   // Broad skylight behind the camera keeps eyes and gestures readable.
   diffuse+=vec3(.17,.135,.11)*max(0.,dot(n,normalize(view+vec3(.1,.34,0.))));
   float gloss=pow(max(0.,dot(n,h)),mix(17.,58.,rain))*(shine+.29*rain);
   float drops=smoothstep(.88,.985,grain(floor(local.xy*91.+local.z*41.)));
   vec3 rgb=c*diffuse*(1.-.18*rain)+key*direct*gloss;
   rgb+=rain*drops*shine*.31*sky;
   rgb+=edge*(.053+back*.35)*key+night*vec3(.033,.053,.09);
   // Cool silhouette light for moonlit fur and clothing, softer fill on the deck.
   rgb+=night*(vec3(.057,.066,.075)*(.5+.5*n.y)+step(.5,fabric)*edge*vec3(.21,.29,.35));
   rgb+=lightning*vec3(.32,.41,.55);
   if(fabric>6.5){
     vec3 rim=normalize(vec3(-.82,.48,-.58));
     float grazing=max(0.,dot(n,rim))*pow(1.-facing,1.75);
     float soft=max(0.,dot(n,normalize(vec3(.56,.71,.47))));
     vec3 bounce=mix(vec3(1.,.74,.48),vec3(.47,.72,.97),night);
     float gloss2=max(0.,dot(n,normalize(view+vec3(.72,.92,.19))));
     if(fabric<7.5){
       rgb*=.925+.171*n.y;
       rgb+=c*(.205*soft+.18*max(0.,dot(n,rim)))*bounce;
       rgb+=vec3(1.,.84,.61)*pow(gloss2,33.)*.166;
       rgb*=1.-.075*damp;
       rgb+=damp*(.35*pow(gloss2,71.)+.25*drops*soft)*bounce;
     }else if(fabric<8.5){
       rgb+=bounce*(.115+.145*damp)*pow(gloss2,21.);
     }else if(fabric>10.5){
       rgb+=c*vec3(.11,.09,.015);
     }
     rgb+=bounce*(.63*grazing+.082*edge);
   }
   float d=length(cameraPosition-pt);
   vec3 haze=mix(vec3(.54,.74,.66),vec3(.19,.38,.56),night);
   gl_FragColor=vec4(mix(rgb,haze,1.-exp(-.00106*d*d)),1.);
 }`

// Depth-aware lens pass. Blur is limited to the background in close-ups.
const lensFS=`
 uniform highp sampler2D imageMap,depthMap;
 uniform vec2 pixel;
 uniform float focus,night,rain,day;
 varying vec2 q;
 void main(){
   float depth=texture2D(depthMap,q).r;
   float distanceM=9.2/(115.-depth*114.92);
   float blur=focus>0.?smoothstep(focus+1.,focus+8.,distanceM):0.;
   vec3 c=texture2D(imageMap,q).rgb;
   vec3 avg=vec3(0.),glow=vec3(0.);
   float ao=0.;
   for(int i=0;i<8;i++){
     float theta=float(i)*2.39996;
     vec2 dir=vec2(cos(theta),sin(theta));
     vec2 r=dir*pixel;
     vec3 sampleC=texture2D(imageMap,q+r*(1.+blur*(2.+float(i)*.68))).rgb;
     avg+=sampleC;
     vec3 bright=texture2D(imageMap,q+r*(5.+float(i)*2.2)).rgb;
     glow+=bright*smoothstep(.65,1.,max(bright.g,bright.r));
     float z=texture2D(depthMap,q+r*(2.+float(i)*.68)).r;
     float delta=(depth-z)*distanceM*distanceM;
     ao+=smoothstep(.004,.026,delta)*(1.-smoothstep(.04,.16,delta));
   }
   c=mix(c,avg*.125,.13+.67*blur);
   c=c*(1.-ao*.039)+glow*.017;
   float y=dot(c,vec3(.26,.66,.08));
   c=mix(vec3(y),c,.97);
   c=(c-.41)*1.088+.41;
   c+=vec3(-.026,.007,.027)*(1.-y)+vec3(.06,.027,-.017)*y*day;
   c*=mix(vec3(1.02,1.,.98),vec3(.83,.97,1.09),max(night*.8,rain*.52));
   vec2 uv=q-.5;
   c*=1.-.24*smoothstep(.08,.54,dot(uv,uv));
   gl_FragColor=vec4(c,1.);
 }`

export function makeOptics(T,scene,low,trash,clock,lightning,rain,night,waterY,preset,pipeline){
 const high=!low&&preset==='high'
 const atlasRequest=loadAtlas(T,!high)
 // One live scene per game. Retain only the current tier's GPU resources.
 const cache=pipeline||{owned:trash}
 const tier=low?'low':preset
 if(pipeline&&cache.tier!==tier){
   cache.owned?.forEach(o=>o.dispose())
   Object.assign(cache,{tier,owned:[],cloth:null,passes:null})
 }
 const {owned}=cache
 const u=value=>({value})
 const uniforms={
   atlas:u(null),detailed:u(0),solar:u(new T.Vector3(-.54,.82,-.34).normalize()),day:u(1),
   shadeMatrix:u(new T.Matrix4()),shadeDepth:u(null),texel:u(0),
   mirrorMap:u(null),mirrorMatrix:u(new T.Matrix4()),mirrorReady:u(0),
   wake:u(new T.Vector3(0,0,0)),reflected:u(0),surfaceY:u(waterY),night:u(+night),lightning,damp:u(0),rain:u(rain)
 }
 if(!cache.cloth){
   cache.cloth=new T.ShaderMaterial({uniforms,vertexShader:actorVS,fragmentShader:actorFS,side:T.DoubleSide})
   owned.push(cache.cloth)
 }
 const cloth=cache.cloth
 cloth.uniforms=uniforms
 let depth,mirror,output,sun,refCam,block,lens,screen,screenCam,frame=0
 const size=new T.Vector2(),look=new T.Vector3(),center=new T.Vector3()
 function target(w,h,readDepth){
   const rt=new T.WebGLRenderTarget(w,h,{depthBuffer:true})
   if(readDepth)rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
   owned.push(rt);return rt
 }
 function init(renderer){
   if(cache.passes){
     ;({depth,mirror,output,sun,refCam,block,lens,screen,screenCam}=cache.passes)
     if(lens)Object.assign(lens.uniforms,{night:uniforms.night,rain:uniforms.rain,day:uniforms.day})
     return
   }
   const res=1536
   depth=target(res,res,true)
   block=new T.MeshDepthMaterial({side:T.DoubleSide})
   block.colorWrite=false;owned.push(block)
   sun=new T.OrthographicCamera(-12,12,12,-12,.1,66)
   sun.layers.set(1)
   cache.passes={depth,block,sun}
   if(!high)return
   mirror=target(512,320,false);refCam=new T.PerspectiveCamera()
   output=target(1,1,true)
   output.samples=Math.min(4,renderer.capabilities?.maxSamples||0)
   lens=new T.ShaderMaterial({uniforms:{night:uniforms.night,rain:uniforms.rain,day:uniforms.day,imageMap:u(output.texture),depthMap:u(output.depthTexture),pixel:u(new T.Vector2()),focus:u(0)},
     vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:lensFS,depthWrite:false,depthTest:false})
   screen=new T.Scene();screenCam=new T.Camera()
   const plane=new T.PlaneGeometry(2,2),quad=new T.Mesh(plane,lens)
   quad.frustumCulled=false;screen.add(quad);owned.push(plane,lens)
   Object.assign(cache.passes,{mirror,output,refCam,lens,screen,screenCam})
 }
 function draw(renderer,cam,water,focus=0,progress=0){
   const atlas=high&&atlasRequest?.failed?loadAtlas(T,true):atlasRequest
   if(atlas?.ready){uniforms.atlas.value=atlas.texture;uniforms.detailed.value=1}
   const time=clock.value
   const cycle=Math.min(1,progress)*1.31+time*.012
   const day=.69+.27*Math.cos(cycle)
   uniforms.day.value=day
   uniforms.solar.value.set(-.67+.24*Math.sin(cycle),day,-.49+.21*Math.sin(cycle)).normalize()
   if(low||!renderer.setRenderTarget){renderer.render(scene,cam);return}
   if(!depth)init(renderer)
   cam.updateMatrixWorld();cam.getWorldDirection(look)
   center.copy(cam.position).addScaledVector(look,8);center.y=1
   sun.position.copy(center).addScaledVector(uniforms.solar.value,31)
   sun.lookAt(center);sun.updateMatrixWorld()
   uniforms.shadeMatrix.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
   scene.overrideMaterial=block
   try{
     renderer.setRenderTarget(depth);renderer.render(scene,sun)
   }finally{scene.overrideMaterial=null}
   uniforms.shadeDepth.value=depth.depthTexture;uniforms.texel.value=1/depth.width
   if(!high){
     renderer.setRenderTarget(null);renderer.render(scene,cam)
     return
   }
   renderer.getDrawingBufferSize(size)
   if(output.width!==size.x||output.height!==size.y)output.setSize(size.x,size.y)
   lens.uniforms.pixel.value.set(1/size.x,1/size.y);lens.uniforms.focus.value=focus
   // Update every other frame. The previous projection stays paired with its texture.
   if(frame++%2===0&&cam.position.y>waterY&&waterY>-3){
     refCam.copy(cam);refCam.position.y=2*waterY-cam.position.y
     refCam.up.set(0,-1,0);look.y*=-1;refCam.lookAt(look.add(refCam.position))
     refCam.updateMatrixWorld()
     uniforms.mirrorMatrix.value.multiplyMatrices(refCam.projectionMatrix,refCam.matrixWorldInverse)
     water.visible=false;uniforms.reflected.value=1
     try{renderer.setRenderTarget(mirror);renderer.render(scene,refCam)}
     finally{water.visible=true;uniforms.reflected.value=0}
     uniforms.mirrorMap.value=mirror.texture;uniforms.mirrorReady.value=1
   }
   renderer.setRenderTarget(output);renderer.render(scene,cam)
   renderer.setRenderTarget(null);renderer.render(screen,screenCam)
 }
 return {uniforms,cloth,draw}
}
