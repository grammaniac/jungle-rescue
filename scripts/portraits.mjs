// Draw friends.webp from the game's own models: the small portraits of the family photo
// and the forest behind them. Run it again after changing an animal, Tom or Julia.
//   node scripts/portraits.mjs [output.webp]        needs Playwright
import fs from 'node:fs'
import {serve,launch,probe,watch,root} from '../tests/support/browser.mjs'

const out=process.argv[2]||root+'friends.webp'
// Eight cells a row: 29 animals in stage order, then Julia (29) and Tom (30).
const cell=[160,176],columns=8,rows=4,place=[1280,560]
// turn: how far the camera stands to the side, zoom: height of the picture in heads,
// top: room above the head, time: moment of the animal's own movement, x: shift in heads.
const views={
  0:{turn:.22,zoom:1.55,time:4.2},1:{turn:.34,zoom:1.66},2:{turn:.3,zoom:1.45},3:{turn:.3,zoom:1.04,top:.01,time:1.5},4:{turn:.16,zoom:1.14,top:.15,time:3.2},
  5:{turn:.12,zoom:1.62},6:{turn:.2,zoom:1.5,time:3.4},7:{turn:.36,zoom:1.66,x:-.04},8:{turn:.28,zoom:1.02,top:.01},9:{turn:.1,zoom:1.3,time:2.4},
  10:{turn:.12,zoom:1.5},11:{turn:.3,zoom:1.5},12:{turn:.26,zoom:1.42},13:{turn:.28,zoom:1.5},14:{turn:.26,zoom:1.4},
  15:{turn:.28,zoom:1.5},16:{turn:.12,zoom:1.4},17:{turn:.42,zoom:1.5,x:-.06},18:{turn:.18,zoom:1.3},19:{turn:.18,zoom:1.5},
  20:{turn:.5,zoom:1.3,x:.1},21:{turn:.32,zoom:1.55},22:{turn:.26,zoom:1.42,time:1.5},23:{turn:.42,zoom:1.66,x:-.04},24:{turn:.26,zoom:1.1,top:.02},
  25:{turn:.16,zoom:1.14,top:.15},26:{turn:.24,zoom:1.42},27:{turn:.24,zoom:1.42},28:{turn:.16,zoom:1.58},29:{turn:.05,zoom:1.72},30:{turn:-.2,zoom:1.74}
}
const code=`
globalThis.portraits=async(cell,columns,rows,views,place)=>{
  const [W,H]=cell,scale=3,w=W*scale,h=H*scale
  const canvas=(a,b)=>Object.assign(document.createElement('canvas'),{width:a,height:b})
  const sheet=canvas(W*columns,H*rows+place[1]),pen=sheet.getContext('2d')
  const big=canvas(w,h),ink=big.getContext('2d')
  pen.imageSmoothingQuality='high'
  // Every friend may be looked at. This page has no save to change.
  quality='high';stars.fill(1);setupRenderer()
  // The game's own loop must not pose or replace the model in between.
  requestAnimationFrame=()=>0
  const target=new T.WebGLRenderTarget(w,h,{samples:4})
  const eye=new T.PerspectiveCamera(17,W/H,.1,60),box=new T.Box3()
  const settle=()=>new Promise(resolve=>setTimeout(resolve,60))
  for(const id of Object.keys(views).map(Number)){
    const person=id>28,{turn,zoom,top=.05,time=.6,x=0}=views[id]
    gallery(person?-1:id)
    if(id===29){world.remove(exhibit);exhibit=human(world,0,0,true)}
    // Draw the place first, until the skin and fur textures have arrived.
    do{forest.optics.draw(renderer,cam,forest.water,3,0);await settle()}while(!forest.optics.uniforms.detailed.value)
    exhibit.position.set(0,0,0);exhibit.rotation.set(0,person?PI:0,0)
    // The pose of the photo studio, with a full smile.
    if(id===30){posePortrait(exhibit,3);exhibit.finish(3,.68,1,0,.49)}
    else if(id<29){fieldTime=time;exhibit.pose(time)}
    if(person)exhibit.rotation.y=PI
    for(const o of world.children)o.visible=o===exhibit
    // Leave out the soft shadow on the ground.
    exhibit.traverse(o=>{if(o.geometry?.type==='PlaneGeometry')o.visible=false})
    world.updateMatrixWorld(true)
    box.setFromObject(person?exhibit.neck:exhibit.head)
    const size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3())
    const tall=max(size.y,size.x*.9)*zoom,far=tall*.5/Math.tan(PI*eye.fov/360)
    center.y=box.max.y-tall*(.5-top)
    center.x+=cos(turn)*x*size.y;center.z-=sin(turn)*x*size.y
    eye.position.set(center.x+sin(turn)*far,center.y+.1*far,center.z+cos(turn)*far)
    eye.lookAt(center);eye.updateMatrixWorld()
    world.background=null;world.fog=null
    forest.optics.uniforms.texel.value=0
    renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear()
    renderer.render(world,eye)
    const raw=new Uint8Array(w*h*4),pic=ink.createImageData(w,h)
    renderer.readRenderTargetPixels(target,0,0,w,h,raw)
    renderer.setRenderTarget(null)
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=((h-1-y)*w+x)*4,b=(y*w+x)*4,k=raw[a+3]?255/raw[a+3]:0
      for(let c=0;c<3;c++)pic.data[b+c]=raw[a+c]*k
      // A body wider than the picture ends softly instead of at a straight cut.
      const side=min(x,w-1-x)/w
      pic.data[b+3]=raw[a+3]*ease(side/.07)
    }
    ink.putImageData(pic,0,0)
    // A clear edge keeps neighbours apart when the page scales the sheet down.
    pen.drawImage(big,0,0,w,h,id%columns*W+3,Math.floor(id/columns)*H+3,W-6,H-6)
  }
  // The first path of the game, empty and out of focus.
  startDrill(0,false,-1,0)
  for(const o of [hero,shadow])o.visible=false
  const [A,B]=place,lens=new T.PerspectiveCamera(46,A/B,.1,90)
  renderer.setPixelRatio(1);renderer.setSize(A,B,false)
  pen.beginPath();pen.rect(0,H*rows,A,B);pen.clip()
  do{
    lens.position.set(0,2.1,1.5);lens.lookAt(0,2.7,-12);lens.updateMatrixWorld()
    forest.optics.draw(renderer,lens,forest.water,0,0)
    pen.filter='blur(5px) brightness(1.12)'
    pen.drawImage(renderer.domElement,0,0,A,B,-14,H*rows-12,A+28,B+24)
    pen.filter='none';await settle()
  }while(!forest.optics.uniforms.detailed.value)
  return sheet.toDataURL('image/webp',.84)
}`
const site=await serve(),browser=await launch()
try{
  const page=await browser.newPage({viewport:{width:640,height:360}})
  const errors=watch(page)
  await probe(page,code)
  await page.goto(site.url)
  await page.waitForFunction('globalThis.portraits')
  const url=await page.evaluate(args=>portraits(...args),[cell,columns,rows,views,place])
  if(errors.length)throw Error(errors.join('\n'))
  fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'))
  console.log(out,fs.statSync(out).size,'bytes')
}finally{await browser.close();site.close()}
