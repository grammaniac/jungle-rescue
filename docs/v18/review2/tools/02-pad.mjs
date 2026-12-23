// Second evaluation, V18-02. A standard gamepad is the only input: from the main
// screen to the full photo of everyone, and back. The pad is a stand-in that the
// page reads through navigator.getGamepads, as it reads a real one.
// Usage: node 02-pad.mjs GAME_FOLDER SUPPORT_FOLDER [pictures]
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2]),pictures=process.argv[4]
if(pictures)fs.mkdirSync(pictures,{recursive:true})
const {launch,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const everyone=[...Array(29).keys()]
const save={format:'jungle-7',current:29,unlocked:5,complete:true,s:Array.from({length:30},(_,n)=>1+n%3),f:Array(30).fill(0),
  t:Array.from({length:30},()=>20),opts:{cinema:false,quality:'low'}}
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const context=await browser.newContext({viewport:{width:1280,height:720}})
const page=await context.newPage(),errors=watch(page)
await page.addInitScript(data=>{
  if(window!==top)return
  localStorage.jungleV7??=data
  const pad={connected:true,mapping:'standard',id:'Stand-in standard pad',index:0,axes:[0,0,0,0],
    buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0})),timestamp:0}
  window.polls=0
  navigator.getGamepads=()=>{window.polls++;pad.timestamp=performance.now();return [pad,null,null,null]}
  window.button=(i,on)=>{pad.buttons[i].pressed=on;pad.buttons[i].value=+on}
  window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()})
},JSON.stringify(save))
await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
const names={A:0,B:1,X:2,Y:3,Start:9,Up:12,Down:13,Left:14,Right:15}
// Six frames down, six frames up, as in the first evaluation.
const tap=async(name,down=6)=>{await page.evaluate(async([i,down])=>{button(i,true);await frames(down);button(i,false);await frames(6)},[names[name],down])}
const frame=()=>page.frames().find(f=>f!==page.mainFrame())
const where=async()=>{
  const main=await page.evaluate(()=>({polls,modal:!document.querySelector('#modal').hidden,title:document.querySelector('#panel h2')?.textContent||'',
    focus:document.activeElement?.id||document.activeElement?.textContent?.trim().slice(0,14)||document.activeElement?.tagName,arcade:!!document.querySelector('#arcade')}))
  const f=frame()
  const inner=f?await f.evaluate(()=>({studio:!document.querySelector('#studio')?.hidden,photoBox:!document.querySelector('#photoBox')?.hidden,
    focus:document.activeElement?.id||document.activeElement?.tagName,done:document.querySelector('#done')?.textContent})).catch(()=>null):null
  return {...main,inner}
}
const lines=[]
const say=async label=>{const w=await where();lines.push(label.padEnd(46)+JSON.stringify(w));console.log(lines.at(-1));return w}
const shot=name=>pictures&&page.screenshot({path:path.join(pictures,name+'.png')})
// Move the selection with the pad until it rests on the wanted button, then A.
async function choose(test,label){
  for(let i=0;i<40;i++){
    if(await page.evaluate(test))break
    await tap('Down')
  }
  assert(await page.evaluate(test),'the pad never reached '+label)
  await tap('A')
}
const v18=await page.evaluate(()=>!!document.querySelector('#snapshot'))
await say('main screen')
let stuck
if(v18){
  await choose(()=>document.activeElement?.id==='album','동물 도감')
  await say('A on 동물 도감')
  await choose(()=>document.activeElement?.id==='ourPhoto','우리들의 사진')
  await say('A on 우리들의 사진')
  await choose(()=>/^전원 기념사진/.test(document.activeElement?.textContent||''),'전원 기념사진')
  await page.waitForFunction(()=>document.querySelector('#arcade iframe'),null,{timeout:30000})
  await frame().waitForFunction(()=>document.querySelector('#studio')&&!document.querySelector('#studio').hidden&&document.querySelector('#loading').hidden,null,{timeout:60000})
  stuck=await say('A on 전원 기념사진: the studio')
}else{
  await choose(()=>document.activeElement?.id==='playground','정글 놀이터')
  await say('A on 정글 놀이터')
  await choose(()=>/정글 비트/.test(document.activeElement?.textContent||''),'정글 비트')
  await page.waitForFunction(()=>document.querySelector('#arcade iframe'),null,{timeout:30000})
  await frame().waitForFunction(()=>document.querySelector('#loading')?.hidden,null,{timeout:60000})
  stuck=await say('A on 정글 비트: the playground')
}
await shot('pad-1-inside')
const changed=[]
for(const b of ['A','Down','B','Start']){
  const before=await where()
  await tap(b)
  const after=await say('pad '+b+' inside')
  changed.push(JSON.stringify({...before,polls:0})!==JSON.stringify({...after,polls:0})||after.polls!==before.polls)
}
const dead=!changed.some(Boolean)
await shot('pad-2-after-four-buttons')
await page.keyboard.press('Escape');await page.evaluate(()=>frames(12))
const out=await say('keyboard Esc')
await shot('pad-3-after-esc')
if(out.arcade){await page.keyboard.press('Escape');await page.evaluate(()=>frames(12));await say('keyboard Esc again')}
const back=await where()
await tap('B');const b1=await say('pad B')
await tap('B');const b2=await say('pad B')
console.log(about)
console.log((dead?'DEAD END':'answers')+': inside, four pad buttons in 48 frames changed '+(dead?'nothing and the pad was not read once':'something')+
  '. After Esc on the keyboard the pad is read again: '+(b2.polls>back.polls))
assert.deepEqual(errors,[])
await browser.close();web.close()
