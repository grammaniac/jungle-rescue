// Compare the two covers behind the same title and buttons.
//   python3 scripts/offline.py && python3 scripts/offline.py --cover b
//   node tests/cover.mjs [folder for pictures]        needs Playwright
// This measures what can be measured: the same layout, eyes that no button hides and
// letters that stand out. Which cover tells the game better is a question for players.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {launch,root,serve,tools,watch} from './support/browser.mjs'

const folder=process.argv[2]
if(folder)fs.mkdirSync(folder,{recursive:true})
const screens={pc:[1280,720],phoneWide:[844,390],phone:[390,844],phoneShort:[390,664],small:[360,640],tablet:[820,1180],
  short:[375,553],shortWide:[667,331],old:[320,568],tabletWide:[1180,746]}
// Printed by scripts/cover.mjs: the box around both eyes, in pixels of the picture.
const eyes={
  wide:{size:[1672,941],duri:[1042,452,1168,504],kongi:[1224,315,1449,375]},
  tall:{size:[941,2036],duri:[257,1710,440,1790],kongi:[534,1588,811,1682]}
}
const text=['.english','.logo','.logo span','#duo','#tips','#opts','#release']
const version=fs.readFileSync(root+'index.html','utf8').match(/id="release">V ([\d.]+)/)[1]

async function open(browser,[width,height],url,offline){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000,offline})
  const page=await context.newPage(),errors=watch(page),pictures=[]
  page.on('request',r=>{if(/cover[\w-]*\.webp/.test(r.url()))pictures.push(path.basename(new URL(r.url()).pathname))})
  await page.goto(url)
  await page.waitForFunction(()=>{
    const start=document.querySelector('#play')
    return start.textContent.includes('게임 시작')&&getComputedStyle(start).opacity==='1'
  })
  // The drifting lights are different every time.
  await page.addStyleTag({content:'#motes{display:none!important}'})
  await page.evaluate(()=>document.fonts.ready)
  return {context,page,errors,pictures}
}
// Contrast of every line of text against the bright parts of the picture behind it.
async function contrast(page){
  const boxes=await page.evaluate(names=>names.map(name=>{
    const o=document.querySelector(name),r=o.getBoundingClientRect(),c=getComputedStyle(o).color.match(/[\d.]+/g).slice(0,3).map(Number)
    return {name,box:[r.left,r.top,r.right,r.bottom],colour:c}
  }),text)
  const hide=await page.addStyleTag({content:text.join(',')+',.logo *,.english *,#home button,#swash{visibility:hidden!important;transition:none!important}'})
  const shot=(await page.screenshot()).toString('base64')
  await hide.evaluate(o=>o.remove())
  return page.evaluate(async({shot,boxes})=>{
    const image=await createImageBitmap(await (await fetch('data:image/png;base64,'+shot)).blob())
    const canvas=Object.assign(document.createElement('canvas'),{width:image.width,height:image.height})
    const pen=canvas.getContext('2d');pen.drawImage(image,0,0)
    const linear=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4
    const light=(r,g,b)=>.2126*linear(r)+.7152*linear(g)+.0722*linear(b)
    const seen={}
    for(const {name,box:[a,b,c,d],colour} of boxes){
      const x=Math.max(0,Math.floor(a)),y=Math.max(0,Math.floor(b))
      const w=Math.min(image.width,Math.ceil(c))-x,h=Math.min(image.height,Math.ceil(d))-y
      const p=pen.getImageData(x,y,w,h).data,list=[]
      for(let i=0;i<p.length;i+=4)list.push(light(p[i],p[i+1],p[i+2]))
      list.sort((m,n)=>m-n)
      seen[name]=+((light(...colour)+.05)/(list[Math.floor(list.length*.95)]+.05)).toFixed(1)
    }
    return seen
  },{shot,boxes})
}

const site=await serve(),browser=await launch()
try{
  console.log(tools(browser))
  const table=[],problems=[]
  for(const [name,size] of Object.entries(screens)){
    const seen={}
    for(const cover of ['a','b']){
      const {context,page,errors,pictures}=await open(browser,size,site.url+(cover==='b'?'?cover=b':''))
      const layout=await page.evaluate(()=>[...document.querySelectorAll('#menu h1,#menu button,#tools button,#duo,#release')].map(o=>{
        const r=o.getBoundingClientRect();return [o.id||o.className||o.tagName,...[r.left,r.top,r.width,r.height].map(Math.round)].join(' ')
      }))
      const tall=size[0]<=size[1],wanted=cover==='a'?'cover.webp':tall?'cover-b-tall.webp':'cover-b.webp'
      // The picture that shows is fetched once, and the other cover not at all.
      assert.deepEqual(pictures,[wanted],name+' '+cover)
      assert((await page.evaluate(()=>getComputedStyle(document.querySelector('#menu')).backgroundImage)).includes(wanted+'?v='+version),name+' '+cover)
      if(folder)await page.screenshot({path:path.join(folder,`cover-${cover}-${name}.png`)})
      const stands=await contrast(page)
      // One picture fills a tall screen. It used to start again below itself on tablets.
      if(size[1]>941){
        const same=await page.evaluate(async shot=>{
          const image=await createImageBitmap(await (await fetch('data:image/png;base64,'+shot)).blob())
          const canvas=Object.assign(document.createElement('canvas'),{width:image.width,height:image.height}),pen=canvas.getContext('2d')
          pen.drawImage(image,0,0)
          const a=pen.getImageData(0,60,image.width,1).data,b=pen.getImageData(0,60+941,image.width,1).data
          return a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/a.length
        },(await page.screenshot()).toString('base64'))
        assert(same>4,name+' '+cover+': the picture repeats')
      }
      let free
      if(cover==='b'){
        const p=eyes[tall?'tall':'wide'],[w,h]=size,k=Math.max(w/p.size[0],h/p.size[1])
        // Where the page really puts the picture, the last layer of the background.
        const place=await page.evaluate(()=>{
          const s=getComputedStyle(document.querySelector('#menu')),last=v=>v.split(', ').at(-1)
          return {size:last(s.backgroundSize),at:last(s.backgroundPosition).match(/[\d.]+(?=%)/g).map(v=>v/100)}
        })
        assert(place.size==='cover'&&place.at.length===2,name+': '+JSON.stringify(place))
        const dx=(w-p.size[0]*k)*place.at[0],dy=(h-p.size[1]*k)*place.at[1]
        const points=Object.fromEntries(['duri','kongi'].map(who=>{
          const [a,b,c,d]=p[who]
          return [who,[.2,.8].map(f=>[dx+(a+(c-a)*f)*k,dy+(b+d)/2*k])]
        }))
        free=await page.evaluate(points=>Object.fromEntries(Object.entries(points).map(([who,list])=>[who,list.filter(([x,y])=>{
          const o=document.elementFromPoint(x,y)
          return o&&!o.closest('button,h1,.english,#duo,#swash,#release')
        }).length])),points)
      }
      assert.deepEqual(errors,[],name+' '+cover)
      seen[cover]={layout,stands,free}
      await context.close()
    }
    assert.deepEqual(seen.b.layout,seen.a.layout,name+': title and buttons moved')
    const free=seen.b.free
    if(free.duri<2||free.kongi<2)problems.push(name+': eyes in view '+JSON.stringify(free))
    for(const line of text){
      const [a,b]=[seen.a.stands[line],seen.b.stands[line]]
      // Large letters need 3 to 1. Small ones may not become harder to read than on the present cover.
      if(line.startsWith('.logo')?b<3:b<Math.min(4.5,a*.8))problems.push(`${name} ${line}: ${a} on a, ${b} on b`)
    }
    table.push(`  ${name.padEnd(10)} eyes in view: Duri ${free.duri} of 2, Kongi ${free.kongi} of 2 · contrast a → b: `+
      text.map(line=>line+' '+seen.a.stands[line]+' → '+seen.b.stands[line]).join(', '))
  }
  console.log(table.join('\n'))
  assert.deepEqual(problems,[])
  console.log('PASS: both covers keep the title and every button in place on '+Object.keys(screens).join(', '))
  // Each single file carries one cover and shows it without a network.
  for(const [cover,file] of [['a',`Jungle-V${version}.html`],['b',`Jungle-V${version}-cover-b.html`]])for(const name of ['pc','phone']){
    const shots=[]
    for(const [url,offline] of [[site.url+(cover==='b'?'?cover=b':''),false],[pathToFileURL(root+'dist/'+file).href,true]]){
      const {context,page,errors}=await open(browser,screens[name],url,offline)
      shots.push((await page.screenshot()).toString('base64'))
      assert.deepEqual(errors,[],file)
      await context.close()
    }
    const {context,page}=await open(browser,screens.pc,site.url)
    const gap=await page.evaluate(async shots=>{
      const read=async shot=>{
        const image=await createImageBitmap(await (await fetch('data:image/png;base64,'+shot)).blob())
        const canvas=Object.assign(document.createElement('canvas'),{width:image.width,height:image.height}),pen=canvas.getContext('2d')
        pen.drawImage(image,0,0);return pen.getImageData(0,0,image.width,image.height).data
      }
      const [a,b]=await Promise.all(shots.map(read));return a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/a.length
    },shots)
    assert(gap<.5,`${file} on ${name} differs from the page by ${gap}`)
    await context.close()
  }
  console.log('PASS: each single file shows its own cover without a network, the same as on the page')
}finally{await browser.close();site.close()}
