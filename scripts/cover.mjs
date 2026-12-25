// Draw the second cover from the game's own models: Duri has one hand in Tom's palm and the
// other at the trunk of Kongi, who looks out from under the rising door of its cage.
// The wide picture leaves room for the title on the left. On tall screens the title covers
// the middle, so the tall picture has the three faces below the buttons.
//   node scripts/cover.mjs [folder]        needs Playwright
import fs from 'node:fs'
import path from 'node:path'
import {serve,launch,probe,watch,root} from '../tests/support/browser.mjs'

const folder=process.argv[2]||root
// Metres from the place of the handshake, x to the right and z towards the camera, angles in
// radians. side: Tom's side of Duri, pair: turn of both, hop: how high Duri jumps, turn and
// look: Duri's body and head, tom: Tom's head, trunk: Kongi's trunk forward and to the side,
// door: how far the door of the cage has risen, bars: their length.
// shade: direction of the shade behind the title, then its strength along the way.
const pictures={
  'cover-b.webp':{size:[1672,941],eye:[.5,1.5,6],aim:[.45,.9,-4],fov:42,focus:6.4,
    depth:5.7,falls:2.4,at:.76,side:-1,pair:0,hop:.05,turn:.1,look:.2,tom:[.1,.1],trunk:[-.95,-.45],
    kongi:{x:2.5,z:-.9,turn:-.35,size:1.05},cage:{x:2.6,z:-1.2,turn:-.4,size:1.2,door:1.62},
    shade:[.55,0,[0,.86],[.4,.8],[.66,.64],[.85,.28],[1,0]]},
  'cover-b-tall.webp':{size:[941,2036],eye:[0,.8,11],aim:[0,3.65,0],fov:32,focus:11,
    canopy:true,depth:12,falls:1,at:-.86,side:-1,pair:-.9,hop:.18,turn:1,look:.1,tom:[.1,0],trunk:[-1.1,-.4],
    kongi:{x:1.88,z:-1.6,turn:-.3,size:1.05},cage:{x:1.93,z:-1.9,turn:-.3,size:1.2,door:1.5,bars:.62},
    shade:[0,.69,[0,.93],[.45,.76],[.78,.7],[.91,.42],[1,0]]}
}
const code=`
globalThis.cover=async c=>{
  const [W,H]=c.size,depth=c.depth
  quality='high';stars.fill(1);setupRenderer()
  // The first path of the game, without the marks that guide the player.
  startDrill(0,false,-1,0)
  const optics=forest.optics,draw=optics.draw
  optics.draw=()=>{}
  for(let i=0;i<20;i++){step(1/60);render(1/60)}
  optics.draw=draw
  // The game's own loop must not pose anybody in between.
  requestAnimationFrame=()=>0
  await new Promise(resolve=>setTimeout(resolve,120))
  const parts=world.children
  parts.slice(parts.indexOf(shadow)+1).forEach(o=>o.visible=!o.position.lengthSq())
  mist.visible=false
  // Seen from this low the waterfalls would end inside the picture.
  if(c.falls>1)for(const o of parts)if(o.geometry?.type==='PlaneGeometry'&&abs(o.rotation.y)===.69){
    const floor=o.position.y-o.geometry.parameters.height/2
    o.scale.set(o.position.x<0?1.7:1.2,c.falls,1);if(o.position.x<0)o.position.x-=1.1
    o.position.y=floor+o.geometry.parameters.height*o.scale.y/2
  }
  const scene=group(world,c.at,0,depth),put=(o,{x,z,turn,size=1},y=0)=>{
    scene.add(o);o.position.set(x,y,z);o.rotation.y=turn;o.scale.setScalar(size);return o
  }
  // The handshake of stage 1-2 at its warmest moment. welcome() counts from the end of the path.
  const st0=1.02,end0=depth-1.7,pair=group(world),den=group(pair,0,0,end0+4.4),greeting=welcome(T)
  // Fur and eyes as fine as in the album.
  const fine=(parent,n)=>{const now=mode;mode='gallery';const animal=beast(parent,0,0,n);mode=now;return animal}
  const duri=fine(den,0)
  groundShadow(duri,0,0,sizes[0]*1.57,sizes[0]*1.87)
  greeting.leave(duri,st0,c.side);hero.rotation.set(0,0,0)
  greeting.tom(hero,st0,c.side,.3*c.side,end0+1.4,end0)
  duri.pose(4.2);duri.rotation.y=c.turn;duri.position.y=c.hop;duri.head.rotation.set(-.2,c.look,0)
  hero.finish(1,.6,1,0,.3);hero.neck.rotation.set(...c.tom,0)
  shadow.visible=true;shadow.position.set(hero.position.x,.02,hero.position.z)
  pair.attach(hero);pair.attach(shadow)
  for(const o of pair.children)o.position.z+=depth
  scene.add(pair);pair.rotation.y=c.pair
  // The game's cage with the door on its way up.
  const {kongi:k,cage:g}=c
  L=0;end=0;cageBuild();cage.remove(captive);marker.visible=false;door.position.y=g.door;door.scale.y=g.bars||1
  put(cage,g)
  const kongi=fine(world,4);kongi.pose(3.2)
  groundShadow(kongi,0,0,1.6,1.9)
  put(kongi,k,.23*g.size);kongi.trunk.rotation.set(c.trunk[0],0,c.trunk[1])
  // Duri links the two, with one hand in Tom's palm and the other at the tip of Kongi's trunk.
  world.updateMatrixWorld(true)
  const near=c.side>0?1:0,to=(j,goal)=>{
    const arm=duri.arms[j],rest=new T.Vector3(j?.292:-.292,-.833,.32)
    arm.parent.worldToLocal(goal).sub(arm.position)
    arm.scale.setScalar(max(.7,min(1.45,goal.length()/rest.length())))
    arm.quaternion.setFromUnitVectors(rest.normalize(),goal.normalize())
  }
  to(near,hero.bends[near?0:2].localToWorld(new T.Vector3(0,-.414,0)))
  to(1-near,kongi.trunk.localToWorld(new T.Vector3(0,-.76,.44)))
  world.updateMatrixWorld(true)
  const lens=new T.PerspectiveCamera(c.fov,W/H,.1,115),from=new T.Vector3(0,0,-depth)
  lens.position.set(...c.eye).add(from);lens.lookAt(new T.Vector3(...c.aim).add(from));lens.updateMatrixWorld()
  // Twice the size, so that edges are smooth when it is scaled down.
  renderer.setPixelRatio(1);renderer.setSize(W*2,H*2,false)
  const sheet=Object.assign(document.createElement('canvas'),{width:W,height:H}),pen=sheet.getContext('2d')
  pen.imageSmoothingQuality='high'
  for(let ready=false;;){
    optics.draw(renderer,lens,forest.water,c.focus,1)
    pen.drawImage(renderer.domElement,0,0,W,H)
    if(ready)break
    // The skin and fur textures arrive a little later.
    ready=optics.uniforms.detailed.value
    await new Promise(resolve=>setTimeout(resolve,60))
  }
  // Shade under the trees behind the title, so that its letters stand out.
  const [X,Y,...steps]=c.shade,shade=pen.createLinearGradient(0,0,X*W,Y*H)
  for(const [at,alpha] of steps)shade.addColorStop(at,'rgba(3,22,15,'+alpha+')')
  pen.fillStyle=shade;pen.fillRect(0,0,W,H)
  // Leaves close to the lens hang over the open sky of the tall picture.
  if(c.canopy){
    const leaf=(x,y,turn,long,wide,colour,rib)=>{
      pen.save();pen.translate(x*W,y*W);pen.rotate(turn);pen.scale(W,W)
      pen.fillStyle=colour;pen.beginPath();pen.moveTo(0,0)
      pen.bezierCurveTo(long*.25,-wide,long*.75,-wide*.8,long,0);pen.bezierCurveTo(long*.7,wide*.7,long*.25,wide,0,0);pen.fill()
      pen.strokeStyle=rib;pen.lineWidth=.006;pen.beginPath();pen.moveTo(0,0);pen.quadraticCurveTo(long*.5,-wide*.1,long*.97,0);pen.stroke()
      pen.restore()
    }
    for(const [soft,list] of [[5,[[.16,-.06,1.25,.44,.07],[.4,-.09,1.75,.34,.06],[.72,-.08,1.45,.36,.065],[.93,-.02,1.95,.48,.075],[-.04,.2,.62,.36,.06],[1.05,.27,2.62,.36,.06]]],
      [10,[[-.05,-.03,.78,.56,.1],[.06,-.1,1.12,.5,.095],[1.05,-.04,2.3,.56,.1],[.86,-.12,2.02,.46,.09],[-.09,.14,.28,.34,.085],[1.1,.16,2.92,.34,.085]]]]){
      pen.filter='blur('+soft*W/941+'px)'
      for(const [x,y,turn,long,wide] of list)leaf(x,y,turn,long,wide,soft<8?'#0e4a2b':'#062a1b',soft<8?'#2f7a3c':'#0f4429')
    }
    pen.filter='none'
  }
  // Where both eyes of the animals and Tom's head are, for tests/cover.mjs.
  const faces={},box3=new T.Box3(),v=new T.Vector3()
  for(const [name,o] of [['duri',duri.head.children[1]],['kongi',kongi.head.children[1]],['tom',hero.neck]]){
    box3.setFromObject(o);const at=[Infinity,Infinity,-Infinity,-Infinity]
    for(let i=0;i<8;i++){
      v.set(i&1?box3.max.x:box3.min.x,i&2?box3.max.y:box3.min.y,i&4?box3.max.z:box3.min.z).project(lens)
      const X=(v.x+1)*W/2,Y=(1-v.y)*H/2
      at[0]=min(at[0],X);at[1]=min(at[1],Y);at[2]=max(at[2],X);at[3]=max(at[3],Y)
    }
    faces[name]=at.map(Math.round)
  }
  return {url:sheet.toDataURL('image/webp',.86),faces}
}`
const site=await serve()
// A browser for each, because the pages of one browser wait for the same graphics process.
await Promise.all(Object.entries(pictures).map(async([name,c])=>{
  const browser=await launch()
  try{
    const page=await browser.newPage({viewport:{width:480,height:270}}),errors=watch(page)
    await probe(page,code)
    await page.goto(site.url)
    await page.waitForFunction('globalThis.cover')
    const {url,faces}=await page.evaluate(c=>cover(c),c)
    if(errors.length)throw Error(errors.join('\n'))
    const out=path.join(folder,name)
    fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'))
    console.log(out,fs.statSync(out).size,'bytes',JSON.stringify(faces))
  }finally{await browser.close()}
})).finally(()=>site.close())
