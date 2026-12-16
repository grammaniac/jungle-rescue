// The pivot and grip follow the original pendulum. The visible liana bends
// around these fixed endpoints, with a separate, freely trailing lower end.
const {PI,sin,cos}=Math
const pivot=8.85,span=7.29,loose=3.12
export function makeVine(T,scene,forest,garbage,z,index){
 const upper=forest.lite?54:88,tail=forest.lite?28:44,total=upper+tail
 const centers=Array.from({length:total+1},()=>new T.Vector3())
 const geometry=new T.BufferGeometry()
 const dye=[],finish=[],indices=[],rings=[]
 const phase=index*2.53
 // A fibrous core, a dark twisting runner and a fine moss-green tendril.
 // Store the cross sections once, then update just positions and normals.
 const strands=forest.lite?[[7,0],[4,1]]:[[10,0],[5,1],[4,2]]
 for(const [sides,strand] of strands){
   for(let i=0;i<=total;i++){
     const u=i<=upper?i/upper:1+(i-upper)/tail
     const d=u<=1?u*span:span+(u-1)*loose
     const f=Math.max(0,u-1)
     const twist=d*4.42+.88*sin(d*1.83+phase)+phase
     const ridges=1+.115*sin(6.1*d)+.087*cos(10.9*d+phase)
     const thickness=(.058+.024*(1-Math.min(1,u))+.01*sin(f*PI))*ridges
     const radius=thickness*(1-.84*f**4)
     const angle=strand===1?twist:-twist*.71+2.
     const offset=strand?radius*.96:0
     const r=radius*[1,.29,.18][strand]
     const base=finish.length
     // Warm exposed fibres above the hand replace the rigid metal rings.
     const grip=Math.exp(-((d-span+.13)**2)/.063)
     for(let j=0;j<sides;j++){
       const a=j*PI*2/sides+twist*.23
       const tone=.89+.105*sin(j*4.3)+.08*cos(d*5.1+a)
       const color=strand===1?[.18,.22,.063]:strand===2?[.52,.56,.127]:[.43,.292,.117]
       const lit=grip*(strand===1?.45:1)
       dye.push(color[0]*tone+lit*.53,color[1]*tone+lit*.376,color[2]*tone+lit*.071)
       finish.push(1)
       rings.push([i,offset*cos(angle)+r*cos(a),offset*sin(angle)+r*sin(a),cos(a),sin(a)])
       if(i){
         const k=base+j,l=base+(j+1)%sides
         indices.push(k-sides,l-sides,k,k,l-sides,l)
       }
     }
   }
 }
 const positions=new T.BufferAttribute(new Float32Array(rings.length*3),3).setUsage(T.DynamicDrawUsage)
 const normals=new T.BufferAttribute(new Float32Array(rings.length*3),3).setUsage(T.DynamicDrawUsage)
 geometry.setIndex(indices)
 geometry.setAttribute('position',positions)
 geometry.setAttribute('normal',normals)
 geometry.setAttribute('dye',new T.Float32BufferAttribute(dye,3))
 geometry.setAttribute('finish',new T.Float32BufferAttribute(finish,1))
 const mesh=new T.Mesh(geometry,forest.optics.cloth)
 mesh.layers.enable(1)
 // A conservative sphere includes the farthest tip without a per-frame scan.
 geometry.boundingSphere=new T.Sphere(new T.Vector3(0,4,-z),10)
 scene.add(mesh);garbage.push(geometry)
 const axis=new T.Vector3(),across=new T.Vector3(),side=new T.Vector3(),tmp=new T.Vector3()
 let beat=0,tension=0
 const vine={z,mesh,grip:centers[upper],tip:centers[total],mid:centers[upper>>1],swing,shape}
 function swing(time,period){
   beat=2*PI*time/period+index*PI
   const angle=.81*cos(beat),roll=.085*sin(time*2*PI/period)
   vine.angle=angle
   vine.X=span*sin(roll)
   vine.Y=pivot-span*cos(angle)*cos(roll)
   vine.Z=z+span*sin(angle)*cos(roll)
   vine.grip.set(vine.X,vine.Y,-vine.Z)
 }
 function shape(dt,held){
   tension+=((held?1:0)-tension)*(1-Math.exp(-dt*14))
   const a=vine.angle
   // Loading straightens the main curve but leaves small natural kinks.
   for(let i=0;i<upper;i++){
     const u=i/upper,w=sin(PI*u),curl=phase+u*14.5
     const bend=w*((1-tension*.78)*(.48*sin(beat)+.11*sin(beat+u*6))+.046*cos(curl))
     const bow=w*((1-tension*.71)*.21*cos(beat*.98+u*5+phase)+.052*sin(curl)+.026*sin(curl*2.29))
     centers[i].set(u*vine.X+bow,pivot+u*(vine.Y-pivot)-sin(a)*bend,-z+u*(z-vine.Z)+cos(a)*bend)
   }
   // Integrate fixed-length links along a delayed wave. The free tip keeps
   // moving through each reversal instead of turning with the whole vine.
   for(let j=1;j<=tail;j++){
     const f=j/tail,i=upper+j
     const theta=.81*cos(beat-1.68*f)*(1-.43*f)+.112*sin(12*f+beat)*f
     const lean=.17*sin(beat+f*6)+.19*sin(11.7*f+phase)+.081*cos(23*f)-.24*tension*sin(f*PI)
     const stride=loose/tail
     centers[i].copy(centers[i-1]).add(tmp.set(sin(lean),-cos(lean)*cos(theta),-cos(lean)*sin(theta)).multiplyScalar(stride))
   }
   let last=-1
   for(let j=0;j<rings.length;j++){
     const [i,dx,dy,nx,ny]=rings[j],point=centers[i]
     if(i!==last){
       axis.subVectors(centers[Math.min(i+1,total)],centers[Math.max(0,i-1)]).normalize()
       across.set(0,-axis.z,axis.y).normalize()
       side.crossVectors(axis,across);last=i
     }
     tmp.copy(point).addScaledVector(side,dx).addScaledVector(across,dy)
     positions.setXYZ(j,tmp.x,tmp.y,tmp.z)
     tmp.copy(side).multiplyScalar(nx).addScaledVector(across,ny)
     normals.setXYZ(j,tmp.x,tmp.y,tmp.z)
   }
   positions.needsUpdate=normals.needsUpdate=true
 }
 return vine
}
