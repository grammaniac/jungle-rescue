// Look at the friends' photo in a real browser: five saves on ten screens, the way to
// the full 3D photo and back, the badge at a first rescue and the instant photo after
// the first chapter. Build first with python3 scripts/offline.py. About two minutes
// without a graphics card.
// Usage: node tests/photo.mjs [folder for pictures] [one screen: pc, phone, small …]
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {launch,probe,serve,tools,watch} from './support/browser.mjs'

const [pictures,only='']=process.argv.slice(2)
if(pictures)fs.mkdirSync(pictures,{recursive:true})
// The last four are what a browser's own bars leave of a small phone, and an old one.
const screens={pc:[1280,720],phone:[390,844],phoneWide:[844,390],small:[360,640],smallWide:[667,375],tablet:[820,1180],
  short:[375,553],shortWide:[667,331],old:[320,568],oldWide:[568,320]}
const everyone=[...Array(29).keys()],mixed=[0,3,4,9,14,19,26]
const save=(found,complete=false)=>({format:'jungle-7',current:Math.max(-1,...found)<28?Math.max(-1,...found)+1:29,
  unlocked:5,complete,s:Array.from({length:30},(_,n)=>found.includes(n)||n===29&&complete?1+n%3:0),
  f:Array(30).fill(0),t:Array.from({length:30},(_,n)=>found.includes(n)?20:0),opts:{cinema:false,quality:'low'}})
const saves={nobody:null,duri:{...save([0]),unlocked:0},seven:save(mixed),everyone:save(everyone),ending:save(everyone,true)}

const web=await serve()
async function visit(browser,name,data,code){
  const [width,height]=screens[name],touch=name!=='pc'
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(data=>{if(window===top&&data)localStorage.jungleV7??=data},data&&JSON.stringify(data))
  if(code)await probe(page,code)
  await page.goto(web.url)
  await page.waitForSelector('#play:not([disabled])')
  const picture=async what=>pictures&&await page.screenshot({path:path.join(pictures,what+'-'+name+'.png')})
  return {page,picture,touch,done:async()=>{assert.deepEqual(errors,[],name);await context.close()}}
}
// Everything a finger needs must lie on the screen and be large enough. The cross in
// the corner is the shared one of every dialog, so its size is not judged here.
const inside=(page,ids)=>page.evaluate(ids=>[...document.querySelectorAll(ids)].filter(b=>b.getClientRects().length).map(b=>{
  const r=b.getBoundingClientRect(),top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
  return {id:b.id,text:b.textContent.trim()||b.getAttribute('aria-label')||b.id,disabled:b.disabled,width:Math.round(r.width),height:Math.round(r.height),
    seen:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&(top===b||b.contains(top))}
}),ids)

async function photo(browser,name,state){
  const data=saves[state],found=data?data.s.slice(0,29).flatMap((v,n)=>v?[n]:[]):[],{page,picture,done}=await visit(browser,name,data)
  const stored=()=>page.evaluate(()=>localStorage.jungleV7)
  const before=await stored()
  await page.click('#album')
  assert.match(await page.textContent('#ourPhoto'),new RegExp('우리들의 사진\\s*'+found.length+' / 29'))
  await page.click('#ourPhoto')
  const seen=await page.evaluate(async()=>{
    const crowd=document.querySelector('.family .crowd'),frame=crowd.getBoundingClientRect()
    const cell=o=>{const c=getComputedStyle(o);return +c.getPropertyValue('--c')+8*c.getPropertyValue('--r')}
    const sheet=new Image()
    sheet.src='friends.webp?v='+document.querySelector('#release').textContent.trim().slice(2);await sheet.decode()
    return {
      here:[...crowd.querySelectorAll('.here')].map(cell).sort((a,b)=>a-b),empty:crowd.querySelectorAll('.empty').length,
      count:document.querySelector('.family b').textContent,label:crowd.getAttribute('aria-label'),width:sheet.naturalWidth,
      // The middle of every face, where the eyes are, belongs on the picture.
      cut:[...crowd.children].filter(o=>{const r=o.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.42
        return x-r.width*.18<frame.left||x+r.width*.18>frame.right||y<frame.top||y>frame.bottom}).map(cell),
      scroll:document.querySelector('#panel').scrollHeight-document.querySelector('#panel').clientHeight
    }
  })
  const complete=Boolean(data?.complete)
  assert.deepEqual(seen.here,[...found,...(complete?[29]:[]),30],name+' '+state+': wrong friends in the photo')
  assert.equal(seen.empty,31-seen.here.length)
  assert.equal(seen.count,found.length+' / 29'+(complete?' + Julia':''))
  assert.equal(seen.width,1280,'The portraits did not load')
  assert.deepEqual(seen.cut,[],name+': faces outside the picture')
  const buttons=await inside(page,'#panel button')
  assert.equal(buttons.length,3)
  assert(buttons.every(b=>b.seen&&(b.id==='close'||b.height>=44&&b.width>=44)),name+' '+state+': '+JSON.stringify(buttons))
  assert.equal(seen.scroll<=1,true,name+' '+state+': the photo needs scrolling')
  const all=buttons.find(b=>b.text.startsWith('전원 기념사진'))
  assert.equal(all.disabled,!complete,'The full photo opens with Julia')
  await picture('photo-'+state)
  await page.click('#panel button:has-text("돌아가기")')
  await page.waitForSelector('#ourPhoto')
  assert.equal(await stored(),before,'Looking at the photo wrote a save')
  await done()
}
let size
async function fullPhoto(browser){
  const {page,picture,done}=await visit(browser,'pc',saves.ending)
  const campaign=()=>page.evaluate(()=>JSON.stringify({...localStorage}))
  const before=await campaign()
  await page.click('#album');await page.click('#ourPhoto')
  await page.click('#panel button:has-text("전원 기념사진")')
  const stage=page.frameLocator('#arcade iframe')
  assert.equal(await stage.locator('#allPhoto').textContent({timeout:30000}),'전원 기념사진')
  await stage.locator('#allPhoto').click({timeout:30000})
  await stage.locator('#photoBox').waitFor({timeout:30000})
  const file=await stage.locator('#save').evaluate(async a=>{
    const bytes=new Uint8Array(await(await fetch(a.href)).arrayBuffer())
    return {name:a.download,png:[...bytes.slice(1,4)].map(c=>String.fromCharCode(c)).join(''),size:bytes.length}
  })
  assert.equal(file.name,'Jungle-Beat-Reunion.png');assert.equal(file.png,'PNG');assert(file.size>200000)
  await picture('full-photo')
  await stage.locator('#closePhoto').click()
  assert.equal(await stage.locator('#done').textContent(),'사진으로')
  await stage.locator('#done').click()
  await page.waitForSelector('.family')
  assert.equal(await page.locator('#arcade').count(),0)
  // A second visit leaves with the key instead.
  await page.click('#panel button:has-text("전원 기념사진")')
  await stage.locator('#allPhoto').waitFor({timeout:30000})
  await page.keyboard.press('Escape')
  await page.waitForSelector('.family')
  await page.click('#panel button:has-text("돌아가기")');await page.waitForSelector('#ourPhoto')
  await page.click('#close');assert(await page.isVisible('#play'))
  assert.equal(await campaign(),before,'The full photo changed a record')
  await done()
  size=Math.round(file.size/1024)+' KB'
}

// The probe opens the last leg and finishes it. A page without a graphics card draws
// slowly, so the rescue scene is stepped ahead instead of waited for, and held still
// while it is measured and photographed.
const rescue=`
const advance=step
step=dt=>{if(!window.still)advance(dt)}
window.finishAt=(n,film=false)=>{difficulty='adventure';cinema=film;window.still=film
  if(mode!=='menu')menu();dismiss()
  if(n){current=Math.max(current,n);unlocked=Math.max(unlocked,Math.floor(n/5))}
  launch(n,routes[n].findLastIndex(Number.isInteger));s=end+1.4;x=.3;win()}
window.watchRescue=seconds=>{
  // The camera follows every frame, but only the last one is drawn.
  const optics=forest.optics,draw=optics.draw
  optics.draw=()=>{}
  for(let i=0;i<seconds*60&&mode==='rescue';i++){advance(1/60);render(1/60)}
  optics.draw=draw;render(1/60)}
// The middle of each head, the chin below it and the hand that Duri takes, as they lie
// on the screen.
window.faces=()=>[...[hero.neck,captive.head].flatMap(o=>[0,.3].map(low=>{
  const v=o.getWorldPosition(new T.Vector3());v.y-=low;return v})),hero.bends[0].localToWorld(new T.Vector3(0,-.414,0))]
  .map(v=>{v.project(cam);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]})
window.at=()=>({mode,L,practice,joined,rescued:stars.filter(Boolean).length})
window.joinAs=n=>showJoined(n)
// What the badge covers, and whether all of it is on the screen.
window.under=()=>{
  const box=o=>{const r=o.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]},badge=box(document.querySelector('#joined'))
  const apart=b=>badge[2]<=b[0]||badge[0]>=b[2]||badge[3]<=b[1]||badge[1]>=b[3]
  return {inside:badge[0]>=0&&badge[1]>=0&&badge[2]<=innerWidth&&badge[3]<=innerHeight,
    covered:[...document.querySelectorAll('#hud button,#touch button,#stickBase,#prompt,#toast,#level')]
      .filter(o=>o.getClientRects().length&&!apart(box(o))).map(o=>o.id||o.textContent),
    faces:faces().filter(([x,y])=>!(x<badge[0]||x>badge[2]||y<badge[1]||y>badge[3])).length}}`
async function badge(browser,name){
  const {page,picture,done}=await visit(browser,name,null,rescue)
  // The close camera of the rescue scene is on for a new player, so measure with it:
  // at the handshake and again when the two stand beside each other.
  await page.evaluate(()=>finishAt(0,true))
  await page.waitForSelector('#joined.on')
  assert.equal((await page.textContent('#joined')).replace(/\s+/g,' '),'두리 합류 · 1/29')
  for(const seconds of [.9,1]){
    await page.evaluate(seconds=>watchRescue(seconds),seconds);await page.waitForTimeout(500)
    const seen=await page.evaluate(()=>({mode:at().mode,stage:at().L,shown:document.querySelector('#joined').matches('.on'),...under(),
      pointer:getComputedStyle(document.querySelector('#joined')).pointerEvents}))
    await picture(seconds===1?'joined-later':'joined')
    assert.deepEqual(seen,{mode:'rescue',stage:0,shown:true,inside:true,covered:[],faces:0,pointer:'none'},name)
  }
  // Longer names need more room.
  const tight=await page.evaluate(()=>[...Array(29).keys()].flatMap(n=>{
    joinAs(n);const u=under();return u.inside&&!u.covered.length&&!u.faces?[]:[[document.querySelector('#joined').textContent,u]]
  }))
  assert.deepEqual(tight,[],name+': a name does not fit')
  await page.evaluate(()=>joinAs(0))
  // The next stage starts by itself and takes the badge away.
  await page.evaluate(()=>{still=false;watchRescue(9)})
  await page.waitForFunction(()=>at().L===1&&at().mode!=='rescue',null,{timeout:20000})
  assert(!await page.isVisible('#joined.on'))
  // Rescuing the same friend again adds nobody.
  await page.evaluate(()=>finishAt(0));await page.waitForTimeout(150)
  assert.equal(await page.locator('#joined.on').count(),0);assert.equal((await page.evaluate(()=>at())).rescued,1)
  await done()
}
async function chapter(browser,name){
  const {page,picture,done}=await visit(browser,name,{...save([0,1,2,3]),unlocked:0},rescue)
  // Places in the page, without the two pixels that a button rises under the pointer.
  const place=()=>page.evaluate(()=>{const p=document.querySelector('#panel'),r=p.getBoundingClientRect()
    return [...p.children].map(o=>[o.textContent,r.left+o.offsetLeft,r.top+o.offsetTop,o.offsetWidth,o.offsetHeight])})
  const open=async()=>{
    await page.evaluate(()=>{finishAt(4);watchRescue(9)})
    await page.waitForSelector('#panel:has-text("챕터 01 완료")',{timeout:20000})
    await page.waitForTimeout(100)
  }
  await open()
  const first=await place(),[shot]=await inside(page,'#snapshot')
  assert(shot?.seen&&shot.height>=44&&shot.width>=44,name+': '+JSON.stringify(shot))
  assert.deepEqual((await inside(page,'#panel button')).slice(0,1).map(b=>[b.text,b.seen]),[['다음 챕터 시작',true]])
  const overlap=await page.evaluate(()=>{
    const a=document.querySelector('#snapshot').getBoundingClientRect()
    return [...document.querySelectorAll('#panel button,#panel h2,#panel p')].filter(o=>{
      const r=document.createRange();r.selectNodeContents(o)
      return [...(o.matches('button')?[o.getBoundingClientRect()]:r.getClientRects())].some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)
    }).map(o=>o.textContent)
  })
  assert.deepEqual(overlap,[],name+': the instant photo covers the dialog')
  await picture('chapter')
  await page.click('#snapshot')
  assert.equal(await page.textContent('.family b'),'5 / 29')
  assert(!await page.isVisible('#snapshot'))
  await page.click('#panel button:has-text("돌아가기")')
  await page.waitForSelector('#panel:has-text("챕터 01 완료")')
  assert.deepEqual(await place(),first,name+': the dialog moved')
  // The same dialog on a later visit has no photo, and every button is where it was.
  await open()
  assert(!await page.isVisible('#snapshot'),'The instant photo is for the first time only')
  // The star rating and the time may differ, so compare the buttons.
  const buttons=list=>list.slice(-3)
  assert.deepEqual(buttons(await place()),buttons(first))
  await page.click('#panel button:has-text("다음 챕터 시작")')
  await page.waitForFunction(()=>at().L===5,null,{timeout:20000})
  await done()
}

// One browser draws with one processor, so three of them share the visits.
const names=Object.keys(screens).filter(name=>!only||name===only)
assert(names.length,'Unknown screen '+only)
// The way through a rescue is the same on a tablet as on a computer.
const phones=names.filter(name=>name!=='tablet')
const jobs=[...only?[]:[fullPhoto],...phones.flatMap(name=>[badge,chapter].map(f=>browser=>f(browser,name))),
  ...names.flatMap(name=>Object.keys(saves).map(state=>browser=>photo(browser,name,state)))]
let about
try{
  await Promise.all([0,1,2].map(async()=>{
    const browser=await launch()
    about??=tools(browser)
    try{while(jobs.length)await jobs.shift()(browser)}finally{jobs.length=0;await browser.close()}
  }))
}finally{web.close()}
console.log(about)
console.log('PASS: five saves show exactly the friends in the save, and looking writes nothing · '+names.join(', '))
if(size)console.log('PASS: the full photo opens after the ending, saves a PNG ('+size+') and leads back to the same photo')
if(phones.length)console.log('PASS: the badge appears once at a first rescue, clear of faces, hands and controls. The instant photo appears once after the first chapter and moves no button · '+phones.join(', '))
