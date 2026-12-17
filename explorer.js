// Tom, in metres. The collision controller supplies the root. Coordinates here
// are right-handed with the actor looking down -Z. All parts are local assets.
const {PI,sin,cos,sqrt,pow,abs,min,max,exp}=Math,TAU=2*PI
const sat=x=>min(1,max(0,x))
const smooth=x=>{x=sat(x);return x*x*(3-2*x)}
const bell=(x,w)=>{x/=w;return exp(-x*x)}
const spot=(x,y,a,b)=>bell(x,a)*bell(y,b)
const skin=0xb9673d,hide=0x59301e,edge=0x935a31,metal=0xd79746
const waist=.974,elbowLength=.346,kneeLength=.451,shin=.429

// Shape-preserving cubic interpolation of cross sections (radius x/z and centre).
function profiles(rows){
 const values=rows.map(row=>[row[1],row[2],row[3]||0,row[4]||0])
 const slope=values.map((v,i)=>v.map((a,k)=>{
   if(!i||i===rows.length-1)return 0
   const l=(a-values[i-1][k])/(rows[i][0]-rows[i-1][0])
   const r=(values[i+1][k]-a)/(rows[i+1][0]-rows[i][0])
   return l*r<=0?0:2*l*r/(l+r)
 }))
 return y=>{
   let i=0
   while(i<rows.length-2&&y>rows[i+1][0])i++
   const d=rows[i+1][0]-rows[i][0],t=sat((y-rows[i][0])/d),u=1-t
   return values[i].map((a,k)=>a+(values[i+1][k]-a)*smooth(t)+d*t*u*(u*slope[i][k]-t*slope[i+1][k]))
 }
}
const buildTorso=profiles([
 [1.001,.176,.116],[1.103,.164,.111],[1.16,.158,.106],[1.246,.176,.117],
 [1.36,.217,.135,.003],[1.45,.247,.14],[1.52,.264,.137,.009],
 [1.569,.262,.114,.011],[1.6,.223,.095,.012],[1.632,.143,.087,.009],
 [1.68,.083,.081,.006],[1.73,.078,.081,.002],[1.78,.07,.079,-.012]
])
// Paired ridges flank the spinal channel. The scapulae sweep over the rib
// cage, fading smoothly into the lats. The front has a different surface.
function back(x,y){
 const a=abs(x)
 const blade=y-1.478-.27*(a-.13)
 return .039*spot(a-.155,blade,.074,.075)
       +.022*spot(a-.186,y-1.405,.071,.077)
       -.014*spot(a-.134,blade+.066,.059,.015)
       -.007*spot(a-.072-.36*(y-1.43),y-1.464,.017,.081)
       +.031*spot(a-.055,y-1.546,.065,.125)
       +.022*spot(a-.053,y-1.287,.033,.15)
       +.011*spot(a-.125+.28*(1.34-y),y-1.308,.044,.079)
       -.012*spot(x,y-1.408,.013,.263)
}
function front(x,y){
 const a=abs(x)
 const pec=y-1.451-.23*a
 let d=.037*spot(a-.116,pec,.101,.069)-.011*spot(a-.105,pec+.068,.085,.013)
 d+=.012*spot(a-.117,y-1.561-.19*a,.103,.015)
 for(let j=0;j<3;j++)d+=.013*spot(a-.048,y-1.319+j*.078,.043,.043)
 return d+.012*spot(a-.132,y-1.227,.033,.069)-.005*spot(a,y-1.34,.012,.183)
}
function chestPoint(y,a,dims){
 const [w,h,z]=dims,x=w*sin(a),v=cos(a)
 const r=v>=0?back(x,y):front(x,y)
 return [x,y-waist,z+v*(h+r)]
}
function chestDepth(x,y,dir){
 const d=buildTorso(y),a=Math.asin(min(.999,max(-.999,x/d[0])))
 return chestPoint(y,dir>0?a:PI-a,d)[2]
}
// The animated surfaces are regular grids. Use the two neighbouring tangents
// for a smooth normal per sample, avoiding a full indexed triangle pass.
function refreshSurface(g,cols,wrap=true){
 const {position,normal}=g.attributes,p=position.array,n=normal.array
 const stride=3*cols,len=p.length
 for(let row=0;row<len;row+=stride){
   const last=row+stride-3,down=row===0?0:stride,up=row+stride<len?stride:0
   for(let j=row;j<=last;j+=3){
     const left=j===row?(wrap?last:row):j-3
     const right=j===last?(wrap?row:last):j+3
     const ax=p[right]-p[left],ay=p[right+1]-p[left+1],az=p[right+2]-p[left+2]
     const bx=p[j+up]-p[j-down],by=p[j+up+1]-p[j-down+1],bz=p[j+up+2]-p[j-down+2]
     const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx
     const inv=1/sqrt(x*x+y*y+z*z+1e-24)
     n[j]=x*inv;n[j+1]=y*inv;n[j+2]=z*inv
   }
 }
 position.needsUpdate=normal.needsUpdate=true
}
export function createExplorer({T,world,group,mesh,oval,stick,batch,skinMaterial,garbage,makeHead,giftLeaf,leaf}){
 const actor=group(world),body=group(actor),spine=group(body,0,waist),neck=group(spine,0,1.715-waist)
 Object.assign(actor,{body,spine,neck,limbs:[],bends:[],feet:[],speed:0,turn:0,air:false,land:0,gripOffset:new T.Vector3(),wet:0})
 const detail=(o,id)=>{o.userData.surface=id;return o}
 function grid(cols,rows,sample,wrap=true){
   const g=new T.BufferGeometry(),positions=[],shades=[],indices=[]
   const stride=wrap?cols:cols+1
   for(let j=0;j<=rows;j++){
     for(let i=0;i<stride;i++){
       const [x,y,z,tone=1]=sample(i/cols,j/rows,i,j)
       positions.push(x,y,z);shades.push(tone)
       if(j&&i<cols){
         const p=(j-1)*stride+i,q=(j-1)*stride+(i+1)%stride
         indices.push(p,q,p+stride,q,q+stride,p+stride)
       }
     }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   g.setAttribute('shade',new T.Float32BufferAttribute(shades,1))
   g.setIndex(indices);g.computeVertexNormals()
   return g
 }
 function add(parent,g,color,id){
   return detail(mesh(parent,g,color,0,0,0),id)
 }
 function loft(parent,color,id,sections,n,m,custom){
   const shape=profiles(sections)
   let dims
   return add(parent,grid(n,m,(u,v,i)=>{
     const y=sections[0][0]*(1-v)+sections.at(-1)[0]*v
     if(!i)dims=shape(y)
     const a=TAU*u,x=dims[3]+dims[0]*sin(a),z=dims[2]+dims[1]*cos(a)
     return custom?custom(x,y,z,a,v):[x,y,z]
   }),color,id)
 }
 function cord(parent,points,r,color,id=9,count=15){
   const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
   return add(parent,new T.TubeGeometry(curve,count,r,6,false),color,id)
 }
 function seam(parent,p,q,w,c,id=9){
   return detail(stick(parent,c,p[0],p[1],-p[2],q[0],q[1],-q[2],w),id)
 }
 // Skin surfaces that actually bend use the same normal, wetness and shadow
 // pipeline as the rigid parts. Rebuild just the vertices near moving joints.
 function live(parent,g,color,id){
   const c=new T.Color(color).convertLinearToSRGB()
   const dye=[],finish=[],a=g.attributes.shade
   for(let j=0;j<a.count;j++){
     const tint=a.getX(j)
     dye.push(tint*c.r,tint*c.g,tint*c.b);finish.push(id)
   }
   g.setAttribute('dye',new T.Float32BufferAttribute(dye,3))
   g.setAttribute('finish',new T.Float32BufferAttribute(finish,1))
   for(const key of ['normal','position'])g.attributes[key].setUsage(T.DynamicDrawUsage)
   const o=new T.Mesh(g,skinMaterial);o.frustumCulled=false;o.layers.enable(1)
   parent.add(o);garbage.push(g)
   return g.attributes.position
 }
 const face=makeHead({T,neck,group,mesh,oval,stick,batch,skin,skinMaterial,garbage})
 actor.hair=face.hair
 const torso=group(spine),gear=group(body)
 let slice
 const skinGrid=grid(88,86,(u,v,i)=>{
   const y=1.001+.779*v
   if(!i)slice=buildTorso(y)
   const p=chestPoint(y,u*TAU,slice)
   const a=abs(p[0]),rear=cos(u*TAU)>0
   const pit=.24*spot(a-.23,y-1.48,.052,.082)
   const shade=1-pit-.18*bell(y-1.084,.04)-.24*smooth((y-1.618)/.106)
   const strapDistance=y-1.293-p[0]*1.36+.029*cos((y-1.338)*5.76)
   const blade=y-1.47-.27*(a-.13)
   const relief=rear?
     .14*spot(a-.133,blade+.068,.082,.021)+.105*spot(a-.09+.4*(1.48-y),y-1.48,.023,.091)
     +.17*spot(a,y-1.596,.13,.098)+.09*spot(a-.078+.42*(1.27-y),y-1.32,.038,.153):
     .11*spot(a-.113,y-1.381-.23*a,.10,.027)+.076*spot(a-.116,y-1.547-.19*a,.12,.021)
     +.063*spot(a-.09,y-1.251,.017,.142)
   return [...p,shade*(1-relief)*(1-.26*bell(strapDistance,.087))*(1-(rear?.19:.13)*bell(a,.024)*bell(y-1.43,.18))]
 })
 const backPos=live(spine,skinGrid,skin,7),bindTorso=backPos.array.slice()
 const moving=[]
 for(let j=0;j<backPos.count;j++){
   const x=backPos.getX(j),y=backPos.getY(j)+waist,z=backPos.getZ(j)
   const influence=spot(abs(x)-.182,y-1.49,.087,.124)
   if(influence>.015)moving.push({j,side:+(x>0),dy:influence*.029,dz:(z>0?.009:-.003)*influence})
 }
 // Curved leather harness wraps around the body; fine edges, double saddle
 // stitches, brass hardware and a small jade pendant read in close-up.
 function strap(t,w,dir,rise=0){
   const y=1.039+t*.562+w*.55
   const x=-.163+.348*t+.021*sin(t*PI)-.81*w
   const z=chestDepth(x,y,dir)+dir*(.011+rise+.004*sin(t*PI))
   return [x,y-waist,z]
 }
 for(const dir of [1,-1]){
   add(torso,grid(12,61,(u,v)=>[...strap(v,(.5-u)*dir*.073,dir),.76+.24*sin(PI*u)],false),hide,9)
   for(const sign of [-1,1]){
     const line=Array.from({length:40},(_,i)=>strap(i/39,sign*.035,dir,.001))
     cord(torso,line,.0048,0x412116,9,45)
     for(let j=0;j<34;j++){
       const t=j/34
       seam(torso,strap(t,.028*sign,dir,.003),strap(t+.014,.028*sign,dir,.003),.0027,0xc99358)
     }
   }
   const y=dir===1?.69:.32
   for(const n of [y,y+.108])seam(torso,strap(n,-.042,dir,.011),strap(n,.042,dir,.011),.012,metal,4)
   for(const w of [-.042,.042])seam(torso,strap(y,w,dir,.011),strap(y+.108,w,dir,.011),.012,metal,4)
   seam(torso,strap(y,0,dir,.012),strap(y+.059,0,dir,.013),.008,metal,4)
   for(let j=0;j<4;j++){
     const [x,b,z]=strap(y-.03-.042*j,0,dir,.006)
     detail(oval(torso,j===0?metal:0x291912,x,b,-z,.012,.012,.008),j===0?4:9)
   }
 }
 // Continue the strap over the shoulder without a cylindrical cap.
 function shoulder(u,t){
   const w=(u-.5)*.073,p=strap(1,w,1),q=strap(1,w,-1),a=PI*t
   return [p[0],p[1]+sin(a)*.028,(p[2]+q[2]+(p[2]-q[2])*cos(a))*.5]
 }
 add(torso,grid(12,24,(u,v)=>shoulder(1-u,v),false),hide,9)
 for(const edge of [0,1])cord(torso,Array.from({length:14},(_,j)=>shoulder(edge,j/13)),.0048,0x412116)
 for(const d of [-1,1])cord(torso,[[d*.087,.697,.016],[d*.109,.64,-.038],[d*.074,.576,-.139],[0,.49,-.181]],.0042,0x392017)
 add(torso,new T.OctahedronGeometry(.032),0x2fade0,4).position.set(0,.47,-.183)
 if(leaf)giftLeaf(torso,.13,.5,-.184,.266)
 batch(torso)
 // A low, asymmetric sash over wrapped canvas trousers.
 loft(gear,0x533121,10,[[.817,.095,.089],[.857,.182,.147],[.933,.219,.165],[1.014,.204,.146],[1.11,.17,.123]],48,25,(x,y,z,a)=>[x,y,z+.018*bell(y-.948,.089),.87+.09*cos(4*a+y*39)])
 const wrap=(u,v)=>{
   const a=u*TAU,b=.013*sin(3*a+1.6)+.024*sin(a)
   const r=.006*cos(v*27+2.4*cos(a*2+v))+.004*sin(a*5-v*13)
   return [(.214-.037*v+r)*sin(a),.99+.125*v+b+.008*sin(v*6+a*3),(.167-.034*v+r)*cos(a)+.009,.86+.11*sin(v*27+1.74*cos(a*2+v))]
 }
 add(gear,grid(72,26,wrap),0xdb321a,11)
 add(gear,grid(64,6,(u,v)=>{
   const a=TAU*u
   return [(.225-.006*v)*sin(a),.972+.053*v+.054*sin(a+.36),(.182-.008*v)*cos(a)+.01,.88+.14*sin(PI*v)]
 }),0x59331d,9)
 for(const side of [-1,1]){
   const line=[]
   for(let j=0;j<=48;j++){
     const a=j/48*TAU
     line.push([.223*sin(a),.999+.021*side+.054*sin(a+.36),.181*cos(a)+.01])
   }
   cord(gear,line,.0032,edge,9,57)
 }
 // Cross-grain satchel, flap, perimeter piping, stud and clasp at the right hip.
 const pouch=group(gear,.19,.932,-.118)
 pouch.rotation.set(-.13,.61,-.13)
 loft(pouch,0x643817,9,[[-.104,.051,.029],[-.089,.082,.048],[.048,.086,.048],[.074,.072,.041]],28,14)
 loft(pouch,0x8a5024,9,[[-.016,.056,.055],[.005,.088,.058],[.061,.087,.055],[.081,.065,.034]],28,10)
 cord(pouch,[[-.081,.027,.026],[-.062,-.012,.04],[0,-.023,.057],[.062,-.012,.04],[.081,.027,.026]],.0041,hide)
 detail(oval(pouch,0x482416,0,-.015,-.056,.039,.114,.018),9)
 detail(oval(pouch,metal,0,-.021,-.066,.025,.027,.009),4)
 detail(oval(gear,0xbf2a12,-.178,1.009,-.091,.147,.124,.132),11)
 batch(gear)

 const arms=[],fingers=[]
 actor.palms=[]
 for(let side of [-1,1]){
   const upper=group(spine,side*.239,1.553-waist),lower=group(upper,0,-elbowLength)
   const thigh=group(body,side*.109,waist),calf=group(thigh,0,-kneeLength),ankle=group(calf,0,-shin)
   actor.limbs.push(upper,thigh);actor.bends.push(lower,calf);actor.feet.push(ankle)
   // Unbroken skin from the deltoid dome to the wrist, sculpted at the elbow.
   const armProfile=profiles([
     [-.656,.033,.038],[-.62,.04,.045],[-.53,.048,.056],[-.445,.069,.076,.003],
     [-.389,.064,.07,.005],[-.346,.056,.061,.008],[-.302,.063,.071,.004],
     [-.235,.076,.088,-.004],[-.164,.081,.093],[-.121,.078,.089],
     [-.062,.093,.098],[.004,.093,.097],[.048,.071,.079],[.069,.041,.054],[.077,.001,.003]
   ])
   let m
   const sleeve=grid(36,55,(u,v,i)=>{
     const y=-.656+.748*v,a=TAU*u
     if(!i)m=armProfile(y)
     let x=sin(a)*m[0],z=cos(a)*m[1]+m[2]
     const outer=side*sin(a)
     const peak=spot(y+.219,cos(a)+.95,.067,.52)
     const tri=spot(y+.177,cos(a)-1,.073,.55)
     z+=.012*tri-.012*peak
     x+=side*(.009*bell(y+.1,.091)+.005*spot(y+.41,outer-1,.049,.24))
     const tone=1-.16*spot(y+.14,outer+.92,.13,.62)-.11*spot(y+.35,cos(a)+1,.016,.7)
       -.11*bell(y+.099+outer*.024,.025)-.071*spot(y+.234,outer-.79,.077,.16)
     return [x,y,z,tone]
   })
   const vertices=live(upper,sleeve,skin,7)
   arms.push({sleeve,vertices,bind:vertices.array.slice(),lower})
   const wrist=group(lower)
   loft(wrist,0x462217,9,[[-.302,.048,.049],[-.271,.051,.052],[-.235,.057,.061],[-.177,.068,.074]],24,14)
   for(let h=0;h<6;h++){
     const w=.055+.0036*h,base=-.293+.021*h
     const pts=[]
     for(let k=0;k<=24;k++){
       const a=k*TAU/24
       pts.push([w*sin(a),base+.008*cos(a+h*.63),(w+.003)*cos(a)])
     }
     cord(wrist,pts,h===2||h===4?.0041:.009,h===2||h===4?metal:h%2?hide:0x84421f,h===2||h===4?4:9,24)
   }
   const palm=group(lower,0,-.302),hand=group(palm,0,.302)
   actor.palms.push(palm)
   loft(hand,skin,7,[[-.419,.017,.032],[-.387,.037,.053],[-.347,.034,.051],[-.296,.033,.038]],24,15)
   // One draw per hand. Split four tubes at the knuckles so each finger can
   // curl around a vine and unfold again when the calf reaches the palm.
   const digits=grid(10,67,(u,v,i,j)=>{
     const t=(j%17)/16
     const width=.0126*(1-.206*t)*sqrt(1-smooth((t-.86)/.14)*.997)
     const a=-TAU*u
     const nail=side*sin(a)>.5&&t>.72&&t<.95
     return [width*sin(a),t,width*cos(a),nail?1.18:.958+.069*cos(t*13)]
   })
   digits.setIndex(Array.from(digits.index.array).filter((_,i)=>Math.floor(i/60)%17!==16))
   const joints=live(palm,digits,skin,7)
   fingers.push({digits,joints,bind:joints.array.slice(),side,amount:-1})
   for(let j=0;j<4;j++){
     const z=j*.023-.034
     seam(hand,[side*.029,-.369,z],[side*.035,-.314,z*.56],.004,0xc07145,7)
   }
   detail(oval(hand,skin,-side*.023,-.351,.05,.053,.084,.05),7)
   detail(oval(hand,skin,-side*.045,-.385,.057,.034,.071,.036),7).rotation.z=-side*.35
   batch(hand);batch(wrist)
   const pants=group(thigh),leg=group(calf)
   // Broken hems. The exposed knee is articulated below the cloth.
   loft(pants,0x553424,10,[[-.486,.106,.116],[-.424,.1,.106],[-.333,.105,.108],[-.198,.117,.126],[-.081,.122,.139],[.016,.113,.133],[.077,.081,.102]],44,48,
    (x,y,z,a,v)=>{
      const ripple=sin(a*5+37*y)+.62*sin(95*y+sin(3*a+y*8)*3)+.24*cos(10*a+36*y)
      const hem=max(0,1-v*6)**2
      const torn=.036*sin(7*a+side)+.019*cos(13*a-1)+.015*sin(a*16)
      const r=.006*ripple+.003*sin(22*a+7*y)
      return [x+sin(a)*r,y+hem*(torn+.024),z+cos(a)*r,.91+.065*ripple+.13*hem-.115*bell(y,.072)-.2*bell(sin(a)+side,.27)]
    })
   for(let k=0;k<21;k++){
     const a=k*2.399+side
     const w=.096+.006*sin(6*a)
     seam(pants,[w*sin(a),-.401,.104*cos(a)],[(w+.015)*sin(a),-.467-.065*sin(k*113.1)**2,.119*cos(a)],.002+.004*sin(2.4*k)**2,k%3?edge:0xbf9766,10)
   }
   for(let j=0;j<12;j++)seam(pants,[side*.11,-.121-j*.024,.017],[side*.11,-.134-j*.024,.014],.0039,edge,10)
   loft(leg,skin,7,[[-.462,.043,.05],[-.395,.046,.052],[-.339,.041,.048,.008],[-.207,.065,.075,.014],[-.14,.081,.091,.015],[-.094,.075,.08,.017],[-.051,.063,.066],[.001,.071,.078],[.065,.059,.058],[.1,.02,.022]],30,39,
    (x,y,z,a)=>{
      const outer=side*sin(a),bulge=spot(y+.163,outer-.42,.09,.33)
      const tendon=spot(y+.289,outer,.09,.28)
      return [x+.006*side*bell(y+.115,.043),y,z+cos(a)*(.015*bulge+.007*tendon),.98-.22*bell(y-.008,.068)-.082*spot(y+.209,outer+.03,.068,.23)]
    })
   detail(oval(leg,skin,0,-.004,.045,.109,.122,.097),7)
   for(const d of [-1,1])detail(oval(leg,skin,d*.038,-.414,0,.035,.051,.047),7)
   // Arched foot from heel to ball, with individually sized toes.
   const foot=group(ankle)
   loft(foot,skin,7,[[-.092,.052,.111,-.046],[-.084,.061,.129,-.055],[-.053,.066,.128,-.057],[-.03,.054,.096,-.031],[.012,.043,.055],[.04,.041,.044]],30,20,
     (x,y,z)=>[x+.015*side*bell(z+.083,.04),y+.014*bell(z+.046,.046)*sat(-x*side*36),z,.97+.1*y])
   for(let j=0;j<5;j++){
     const x=side*(j*.025-.049),f=.198-.004*j-.0017*j*j
     detail(oval(foot,skin,x,-.071,f,.037-.0022*j,.044-.003*j,.084-.007*j),7)
     detail(oval(foot,0xd29270,x,-.054,f+.017,.022-.001*j,.009,.023-.001*j),7)
   }
   batch(pants);batch(leg);batch(foot)
 }
 const ties=group(body,-.184,1.024,-.096)
 actor.sash=ties
 // Ribbons follow a delayed series of flowing folds. A ragged free edge and
 // a separate narrow return tail leave the camera-facing leather strap clear.
 const tails=[]
 for(let k=0;k<3;k++){
   const width=[.157,.108,.041][k],len=[.81,.94,.74][k]
   const g=grid(9,34,(u,v,i)=>[u,v,0,(.84+.16*cos(u*TAU*2.4+v*9))*(i===0||i===9?.79:1)],false)
   const a=live(ties,g,[0xe63012,0xac190e,0xff5518][k],11)
   tails.push({g,width,len,a,k})
 }
 actor.cloth=(time,flow=0)=>{
   for(const {g,width,len,a,k} of tails){
     for(let j=0;j<=34;j++){
       const v=j/34,end=v**12
       const phase=time*4.47-9.05*v+.92*k
       const sn=sin(phase),cs=cos(phase),wave=sn+.15*sin(phase*2),lag=.053*flow*sin(5*v)
       for(let i=0;i<10;i++){
         const u=i/9-.5,r=width*u*(1-.29*v)
         const l=v*(len-(.064+.055*sin(i*5.4+k))*end)
         a.setXYZ(10*j+i,
           -l*(.46+.17*k+.26*flow)+r*.51+.051*v*wave,
           -l*(.52-.085*k-.23*flow)+r*(.92+.31*cs)+.075*v*wave-lag,
           .11*v+.24*l+.405*l*flow+r*.42*sn+.028*sin(12*u+4*v+sn)+v*(.07*cs+k*.018))
       }
     }
     refreshSurface(g,10,false)
   }
 }
 function grasp(f,amount){
   if(f.amount===amount)return
   f.amount=amount
   const {digits,joints,bind,side}=f
   for(let k=0;k<4;k++){
     const step=[.082,.09,.084,.072][k]/16
     let x=0,y=-.082
     for(let r=0;r<=16;r++){
       const t=r/16
       const flex=(.95+.045*k)*amount
       const angle=-side*(.034+flex*1.22+(.075+flex*1.42)*smooth((t-.29)/.27)+(.05+.87*flex)*smooth((t-.63)/.24))
       const c=cos(angle),s=sin(angle)
       if(r){x+=step*s;y-=step*c}
       for(let j=0;j<10;j++){
         const h=((k*17+r)*10+j)*3,offset=bind[h]
         joints.array[h]=x+c*offset
         joints.array[h+1]=y+s*offset
         joints.array[h+2]=bind[h+2]+(k-1.5)*(.024+.005*t*(1-amount))
       }
     }
   }
   joints.needsUpdate=true;digits.computeVertexNormals()
 }
 actor.finish=(time,grip=0,smile=0,effort=actor.speed,flow=actor.speed)=>{
   face.pose(time,effort,actor.wet,smile)
   actor.cloth(time,flow)
   const raised=arms.map(({lower})=>smooth((1-lower.parent.quaternion.w**2)*1.44))
   for(const v of moving){
     const j=v.j*3,k=raised[v.side]
     backPos.array[j+1]=bindTorso[j+1]+v.dy*k
     backPos.array[j+2]=bindTorso[j+2]+v.dz*k
   }
   refreshSurface(skinGrid,88)
   for(let j=0;j<2;j++){
     const {lower,vertices,bind,sleeve}=arms[j]
     grasp(fingers[j],grip)
     const theta=lower.rotation.x
     // Blend the forearm into the upper arm over a short elbow span, using
     // rotations rather than linearly shrinking the elbow as it bends.
     for(let r=0;r<56;r++){
       const h=r*36,bend=theta*smooth((-.279-bind[3*h+1])/.124)
       const c=cos(bend),s=sin(bend)
       for(let k=h;k<h+36;k++){
         const i=k*3,y=bind[i+1]+elbowLength,z=bind[i+2]
         vertices.array[i+1]=y*c-z*s-elbowLength
         vertices.array[i+2]=z*c+y*s
       }
     }
     refreshSurface(sleeve,36)
   }
 }
 actor.cloth(0)
 for(const f of fingers)grasp(f,.57)
 // The gibbon copies this gesture. Solve the elbow with a pole outside the
 // face, then sweep once across the brow without clipping the head.
 const axis=new T.Vector3(),pole=new T.Vector3(),along=new T.Vector3(),up=new T.Vector3()
 const basis=new T.Matrix4(),pose=new T.Quaternion()
 actor.wipe=(side,w,slide)=>{
   const j=side<0?0:2,arm=actor.limbs[j]
   axis.set(side*(.092-.16*slide),.173,-.181).applyQuaternion(neck.quaternion).add(neck.position).sub(arm.position)
   const d=axis.length(),a=elbowLength,b=.392
   axis.normalize()
   pole.set(side*.63,-.71,-1.12)
   pole.addScaledVector(axis,-axis.dot(pole)).normalize()
   const f=(a*a+d*d-b*b)/(2*a*d)
   up.copy(axis).multiplyScalar(-f).addScaledVector(pole,-sqrt(1-f*f))
   along.crossVectors(up,axis).normalize()
   pole.crossVectors(along,up)
   basis.makeBasis(along.negate(),up,pole.negate())
   arm.quaternion.slerp(pose.setFromRotationMatrix(basis),w)
   actor.bends[j].rotation.x+=(Math.acos((d*d-a*a-b*b)/(2*a*b))-actor.bends[j].rotation.x)*w
   actor.palms[j/2].rotation.y=side*.42*w
 }
 return actor
}

// A wide planted stance for the vista and the optional character viewer.
export function posePortrait(h,time=0){
 const breath=sin(time*2.28),look=sin(time*.93)
 h.body.position.y=-.021
 h.body.rotation.set(0,0,0)
 h.spine.rotation.set(-.036+.011*breath,.075+.047*look,-.019)
 h.neck.rotation.set(-.052+.037*breath,.23*look-.22,.02)
 h.hair.rotation.x=-.065+.07*sin(time*2.5)
 for(let i=0;i<2;i++){
   const a=i?1:-1,j=i*2
   h.limbs[j].rotation.set(-.13+a*.062+.034*breath,0,a*(.218+.017*breath),'ZXY')
   h.bends[j].rotation.x=.226+.038*look
   h.limbs[j+1].rotation.set(.116+a*.063,-a*.28,a*.316,'ZXY')
   h.bends[j+1].rotation.x=-.24
   h.feet[i].quaternion.copy(h.limbs[j+1].quaternion).multiply(h.bends[j+1].quaternion).invert()
   h.feet[i].rotateY(-a*.48)
 }
 h.finish(time,.68,.17,0,.49)
}
