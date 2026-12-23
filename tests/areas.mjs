// Open all 105 sections from the practice menu in a real browser and compare the
// screen with the route list. This proves that a section opens and draws. Whether it
// can be finished is checked separately by expedition.mjs and the obstacle tests.
// Usage: node tests/areas.mjs [low|high|auto] [folder for a picture of every section]
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {routes} from '../expedition.js'
import {allow,launch,probe,root,serve,tools,watch} from './support/browser.mjs'

const [quality='low',pictures]=process.argv.slice(2)
assert(['low','high','auto'].includes(quality),'Unknown quality '+quality)
const num=n=>String(n).padStart(2,'0')
// Zero is a real obstacle, so tell the two kinds apart by type and never by value.
const list=routes.flatMap((legs,n)=>legs.map((leg,i)=>({n,i,leg,gate:typeof leg==='number'?leg:null})))
assert.equal(list.length,105)
assert.equal(list.filter(a=>a.gate===null).length,72)
assert.deepEqual(list.filter(a=>a.n===29&&a.gate!==null).map(a=>a.gate),[0,1,2,3])
for(const folder of [pictures,path.join(root,'dist/areas-failed')])if(folder)fs.rmSync(folder,{recursive:true,force:true})

const inspect=`
window.inspectArea=async()=>{
  const limit=performance.now()+${allow()}
  step(1/60);edge.clear();render(1/60)
  // The material atlas is switched on by the first frame after it has loaded.
  while(!forest.optics.uniforms.detailed.value){
    if(performance.now()>limit)throw Error('Texture timeout')
    await new Promise(resolve=>setTimeout(resolve,50))
    render(1/60)
  }
  const sample=document.createElement('canvas')
  sample.width=32;sample.height=18
  const ctx=sample.getContext('2d')
  ctx.drawImage(renderer.domElement,0,0,32,18)
  const pixels=ctx.getImageData(0,0,32,18).data,green=pixels.filter((_,i)=>i%4===1)
  return {mode,practice,stage:L,course:type,gate:trek?null:phase,area:trek?journey.i:null,
    listed:trek?trek.leg===routes[L][journey.i]:null,contrast:Math.max(...green)-Math.min(...green)}
}`
const pacing=()=>{
  const real=requestAnimationFrame.bind(window)
  let held
  window.requestAnimationFrame=f=>real(now=>{if(window.holdLoop&&f.name==='loop')held=f;else f(now)})
  window.releaseLoop=()=>{window.holdLoop=false;if(held)real(held);held=null}
}
const press=(page,label)=>page.evaluate(label=>{
  const buttons=[...document.querySelectorAll('#panel button,#menu button')]
  const found=buttons.find(b=>label.startsWith('#')?'#'+b.id===label:b.textContent.startsWith(label))
  if(!found||found.disabled)throw Error('No button '+label)
  found.click()
},label)
async function open(page,{n,i,leg,gate}){
  await press(page,'#chapters')
  await press(page,'구간 연습')
  await press(page,'#range'+Math.floor(n/5))
  const title=await page.evaluate(label=>[...document.querySelectorAll('#panel button')]
    .find(b=>b.textContent.startsWith(label)).textContent.slice(label.length),num(n+1)+'　')
  await press(page,num(n+1)+'　')
  // One software-drawn frame takes about half a second. Let the menu open the
  // section, then run a single game frame instead of the endless loop.
  await page.evaluate(()=>{window.holdLoop=true})
  await press(page,gate===null?num(i+1)+' 구간':n===29?num(gate+1)+' 관문':'장애물부터')
  await page.waitForFunction(()=>!document.getElementById('hud').hidden&&document.getElementById('loading').hidden,null,{polling:20})
  const inner=await page.evaluate(()=>window.inspectArea())
  const text=await page.evaluate(()=>({head:document.querySelector('#level b').textContent,
    name:document.querySelector('#level strong').textContent,note:document.querySelector('#level small').textContent,
    course:document.getElementById('hud').getAttribute('data-course')}))
  assert.equal(inner.mode,'play')
  assert.equal(inner.practice,true)
  assert.equal(inner.stage,n,'Opened stage '+(inner.stage+1))
  assert(inner.contrast>=10,'Blank canvas')
  assert.match(text.head,/^연습/)
  assert(text.head.includes('STAGE '+num(n+1)),'Stage label '+text.head)
  if(gate===null){
    assert.equal(inner.area,i,'Opened section '+(inner.area+1))
    assert.equal(inner.listed,true)
    assert.equal(text.course,'trek')
    assert.equal(text.name,leg.name)
    assert(text.head.endsWith((i+1)+' of '+routes[n].length),'Section label '+text.head)
  }else{
    assert.equal(inner.area,null)
    assert.equal(inner.gate,gate,'Opened gate '+(inner.gate+1))
    assert.equal(text.name,title)
    assert.equal(text.course,n===29?['rope','croc','cliff','echo'][gate]:inner.course)
    assert.notEqual(text.course,'trek')
    if(n===29)assert(text.note.endsWith((gate+1)+' / 4'),'Gate label '+text.note)
  }
  // Built from what the screen shows, not from the request.
  return [num(inner.stage+1),inner.area===null?'gate '+inner.gate:'area '+(inner.area+1),text.course,text.name].join(' · ')
}
async function leave(page){
  await page.keyboard.press('Escape')
  await press(page,'메인 화면')
  await page.evaluate(()=>window.releaseLoop())
}

const web=await serve()
const save=JSON.stringify({format:'jungle-7',current:7,unlocked:1,complete:false,
  s:Array.from({length:30},(_,n)=>n<7?2:0),f:Array(30).fill(0),t:Array.from({length:30},(_,n)=>n<7?31.5:0),opts:{cinema:false,quality}})
const seen=new Map(),failures=[],started=performance.now()
const crew=Math.min(4,os.availableParallelism())
let about
await Promise.all(Array.from({length:crew},async(_,k)=>{
  const browser=await launch()
  try{
    about??=tools(browser)
    const page=await browser.newPage({viewport:{width:640,height:360}})
    const errors=watch(page)
    await page.addInitScript(([save,quality])=>{localStorage.jungleV7??=save;localStorage.jungleQuality=quality},[save,quality])
    await page.addInitScript(pacing)
    await probe(page,inspect)
    await page.goto(web.url)
    // Drop the engine's own rewrite of the seed. Practice must not touch what remains.
    const before=await page.evaluate(()=>JSON.stringify(localStorage))
    for(const area of list.filter((_,j)=>j%crew===k)){
      const label=(area.n+1)+'-'+(area.i+1)
      errors.length=0
      const from=performance.now()
      try{
        const id=await open(page,area)
        assert.deepEqual(errors,[])
        assert(!seen.has(id),'Same screen as '+seen.get(id))
        seen.set(id,label)
        if(pictures){
          fs.mkdirSync(pictures,{recursive:true})
          await page.screenshot({path:path.join(pictures,num(area.n+1)+'-'+(area.i+1)+'.jpg'),type:'jpeg',quality:82})
        }
        console.log('opened '+label.padEnd(5)+' '+id+'  '+((performance.now()-from)/1000).toFixed(1)+'s')
        await leave(page)
      }catch(error){
        const file=path.join(root,'dist/areas-failed',num(area.n+1)+'-'+(area.i+1)+'-'+quality+'.jpg')
        fs.mkdirSync(path.dirname(file),{recursive:true})
        await page.screenshot({path:file,type:'jpeg',quality:82}).catch(()=>{})
        const reason=[...new Set([error.message.split('\n').filter(Boolean).slice(0,3).join(' '),...errors])].join(' / ')
        failures.push('stage '+(area.n+1)+' section '+(area.i+1)+' · '+quality+' · '+reason+' · '+file)
        console.log('FAILED '+failures.at(-1))
        await page.goto(web.url)
      }
    }
    assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),before,'Practice changed the save')
  }finally{await browser.close()}
}))
web.close()
console.log(about)
if(failures.length){
  console.log(failures.length+' of 105 sections failed')
  process.exit(1)
}
assert.equal(seen.size,105)
console.log('PASS: 105 different sections open from practice and match the route list, 72 special and 33 obstacles or gates, '+
  quality+' quality, save unchanged, '+((performance.now()-started)/1000).toFixed(0)+'s')
console.log('This covers opening and drawing only, not finishing a section.')
