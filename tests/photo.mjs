// Look at the friends' photo in a real browser: six saves on ten screens, in ten small
// windows and on every upright screen from a small phone to a tablet, the way to the full
// 3D photo and back, the badge at a first rescue and the instant photo after the first
// chapter. Build first with python3 scripts/offline.py. About four minutes without a
// graphics card.
// Usage: node tests/photo.mjs [folder for pictures] [one screen: pc, phone, small … one small window: half, low … or upright]
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {launch,probe,serve,settle,tools,watch} from './support/browser.mjs'

const [pictures,only='']=process.argv.slice(2)
if(pictures)fs.mkdirSync(pictures,{recursive:true})
// The last four are what a browser's own bars leave of a small phone, and an old one.
const screens={pc:[1280,720],phone:[390,844],phoneWide:[844,390],small:[360,640],smallWide:[667,375],tablet:[820,1180],
  short:[375,553],shortWide:[667,331],old:[320,568],oldWide:[568,320]}
// A split screen, a folded phone and a browser window pulled small. Here the dialog may scroll.
const windows={half:[390,360],low:[320,500],square:[360,360],halfWide:[480,360],stacked:[559,400],beside:[560,400],
  lowest:[320,400],split:[412,380],slim:[300,500],tiny:[240,320]}
const everyone=[...Array(29).keys()],mixed=[0,3,4,9,14,19,26]
const save=(found,complete=false)=>({format:'jungle-7',current:Math.max(-1,...found)<28?Math.max(-1,...found)+1:29,
  unlocked:5,complete,s:Array.from({length:30},(_,n)=>found.includes(n)||n===29&&complete?1+n%3:0),
  f:Array(30).fill(0),t:Array.from({length:30},(_,n)=>found.includes(n)?20:0),opts:{cinema:false,quality:'low'}})
// The last is an ending that some friends missed: the longest count beside longer words.
const saves={nobody:null,duri:{...save([0]),unlocked:0},seven:save(mixed),everyone:save(everyone),ending:save(everyone,true),
  julia:save(everyone.slice(0,25),true)}
// Upright screens from what a browser leaves of a small phone up to a tablet. On each of
// them the dialog fits without scrolling, with room to spare: a font with taller lines or
// wider letters on another machine must not be what makes it scroll.
const upright={widths:[320,344,360,375,390,412,428,480,540,600,680,768,820],
  heights:[553,560,568,600,640,667,700,740,741,760,780,800,801,820,844,900,960,1024,1180],spare:4,photo:200}

const web=await serve()
async function visit(browser,name,data,code){
  const [width,height]=screens[name]??windows[name],touch=name!=='pc'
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

// The caption belongs in the photo's frame: the count whole and on top, the words beside or above it.
const caption=page=>page.evaluate(()=>{
  const q=s=>document.querySelector(s),box=o=>{const range=document.createRange();range.selectNodeContents(o);return range.getBoundingClientRect()}
  const count=q('.family figcaption b');count.scrollIntoView({block:'nearest'})
  const frame=q('.family').getBoundingClientRect(),g=box(count),w=box(q('.family figcaption span')),y=(g.top+g.bottom)/2
  const row=w.bottom>g.top+2&&w.top<g.bottom-2
  return {
    count:Math.max(frame.left-g.left,g.right-frame.right,-g.top,g.bottom-innerHeight),
    words:Math.max(frame.left-w.left,w.right-frame.right,row?w.right-g.left:0),
    covered:[1,g.width*.25,g.width*.5,g.width*.75,g.width-1].filter(x=>{const top=document.elementFromPoint(g.left+x,y);return top!==count&&!count.contains(top)}).length
  }
})
async function whole(page,where){
  const text=await caption(page)
  assert(text.count<=.5,where+': the count leaves the photo by '+text.count)
  assert(text.words<=.5,where+': the words leave the photo or run into the count by '+text.words)
  assert.equal(text.covered,0,where+': the count lies under something')
}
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
  await whole(page,name+' '+state)
  const all=buttons.find(b=>b.text.startsWith('전원 기념사진'))
  assert.equal(all.disabled,!complete,'The full photo opens with Julia')
  await picture('photo-'+state)
  await page.click('#panel button:has-text("돌아가기")')
  await page.waitForSelector('#ourPhoto')
  assert.equal(await stored(),before,'Looking at the photo wrote a save')
  await done()
}
// A small window: nothing cut or covered, and every button within reach of a scroll.
async function small(browser,name,state){
  const {page,picture,done}=await visit(browser,name,saves[state]),where=name+' '+state
  await page.click('#album');await page.click('#ourPhoto')
  await page.waitForSelector('.family figcaption b')
  await whole(page,where)
  const seen=await page.evaluate(()=>{
    const crowd=document.querySelector('.family .crowd'),frame=crowd.getBoundingClientRect(),panel=document.querySelector('#panel').getBoundingClientRect()
    return {
      cut:[...crowd.children].filter(o=>{const r=o.getBoundingClientRect(),x=r.left+r.width/2;return x-r.width*.18<frame.left-.5||x+r.width*.18>frame.right+.5}).length,
      width:frame.width,outside:Math.max(-panel.left,-panel.top,panel.right-innerWidth,panel.bottom-innerHeight),
      // Bring each button to the screen as a finger would.
      buttons:[...document.querySelectorAll('#panel button')].map(b=>{
        b.scrollIntoView({block:'nearest'})
        const r=b.getBoundingClientRect(),top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
        return {text:b.textContent.trim()||b.id,width:Math.round(r.width),height:Math.round(r.height),
          seen:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&(top===b||b.contains(top))}
      })
    }
  })
  assert.equal(seen.cut,0,where+': faces outside the picture')
  assert(seen.width>=118,where+': the photo is too small to see the friends, '+seen.width)
  assert(seen.outside<=.5,where+': the dialog leaves the screen')
  assert.equal(seen.buttons.length,3)
  assert(seen.buttons.every(b=>b.seen&&(b.text==='close'||b.height>=44&&b.width>=44)),where+': '+JSON.stringify(seen.buttons))
  await page.evaluate(()=>document.querySelector('.family').scrollIntoView({block:'nearest'}))
  await picture('photo-'+state)
  await page.click('#panel button:has-text("돌아가기")')
  await page.waitForSelector('#ourPhoto')
  await done()
}
// The dialog is opened once for a save, and the window takes every size in turn.
let tightest=Infinity,sizes=0
async function fits(browser,state){
  const {page,done}=await visit(browser,'phone',saves[state])
  await page.click('#album');await page.click('#ourPhoto');await page.waitForSelector('.family figcaption b')
  await page.waitForFunction(()=>document.fonts.status==='loaded')
  let count=0
  for(const width of upright.widths)for(const height of upright.heights){
    if(width>height)continue
    await page.setViewportSize({width,height})
    const seen=await page.evaluate(async()=>{
      // A button takes a moment to reach its new size. The dialog is measured when it stands still.
      const frame=()=>new Promise(done=>requestAnimationFrame(done))
      await frame()
      await Promise.all(document.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished.catch(()=>{})))
      await frame();await frame()
      const panel=document.querySelector('#panel'),family=panel.querySelector('.family')
      // The dialog may be nine tenths of the window high. What it leaves of that is its room.
      // The room is kept for lines of a known height. Left to the font, a line is taller on another machine.
      const loose=['.rule','h2','.family figcaption span','.family figcaption b','p'].filter(part=>{
        const line=panel.querySelector(part);return line.getClientRects().length&&getComputedStyle(line).lineHeight==='normal'})
      return family&&{room:Math.round((innerHeight*.9-panel.getBoundingClientRect().height)*10)/10,scroll:panel.scrollHeight-panel.clientHeight,
        photo:Math.round(family.getBoundingClientRect().width),loose}
    })
    const where=width+'×'+height+' '+state
    assert(seen,where+': the photo closed when the window changed')
    assert(seen.scroll<=1,where+': the photo needs scrolling, by '+seen.scroll+' px')
    assert(seen.room>=upright.spare,where+': the photo only just fits, '+seen.room+' px are left')
    assert(seen.photo>=upright.photo,where+': the photo is too small to see the friends, '+seen.photo)
    assert.deepEqual(seen.loose,[],where+': the font decides how tall these lines are')
    tightest=Math.min(tightest,seen.room);count++
  }
  sizes=count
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
  assert.equal(await stage.locator('#allPhoto').textContent(),'전원 기념사진')
  await stage.locator('#allPhoto').click()
  await stage.locator('#photoBox').waitFor()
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
  await stage.locator('#allPhoto').waitFor()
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
    await page.evaluate(seconds=>watchRescue(seconds),seconds);await page.waitForTimeout(settle(500))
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
  await page.waitForFunction(()=>at().L===1&&at().mode!=='rescue')
  assert(!await page.isVisible('#joined.on'))
  // Rescuing the same friend again adds nobody.
  await page.evaluate(()=>finishAt(0));await page.waitForTimeout(settle(150))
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
    await page.waitForSelector('#panel:has-text("챕터 01 완료")')
    await page.waitForTimeout(settle(100))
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
  await page.waitForFunction(()=>at().L===5)
  await done()
}

// One browser draws with one processor, so three of them share the visits.
const names=Object.keys(screens).filter(name=>!only||name===only),smalls=Object.keys(windows).filter(name=>!only||name===only)
const grid=!only||only==='upright'
assert(names.length+smalls.length+grid,'Unknown screen '+only)
// The way through a rescue is the same on a tablet as on a computer.
const phones=names.filter(name=>name!=='tablet')
// In a small window: the longest count, the longest words, and the two together in two ways.
const jobs=[...only?[]:[fullPhoto],...phones.flatMap(name=>[badge,chapter].map(f=>browser=>f(browser,name))),
  ...names.flatMap(name=>Object.keys(saves).map(state=>browser=>photo(browser,name,state))),
  ...smalls.flatMap(name=>['ending','nobody','everyone','julia'].map(state=>browser=>small(browser,name,state))),
  ...grid?Object.keys(saves).map(state=>browser=>fits(browser,state)):[]]
let about
try{
  await Promise.all([0,1,2].map(async()=>{
    const browser=await launch()
    about??=tools(browser)
    try{while(jobs.length)await jobs.shift()(browser)}finally{jobs.length=0;await browser.close()}
  }))
}finally{web.close()}
console.log(about)
if(names.length)console.log('PASS: six saves show exactly the friends in the save, and looking writes nothing · '+names.join(', '))
if(grid)console.log('PASS: on '+sizes+' upright screens from '+upright.widths[0]+'×'+upright.heights[0]+' to '+upright.widths.at(-1)+'×'+upright.heights.at(-1)+
  ' the photo never scrolls with any of the six saves, and at least '+tightest+' px are left')
if(smalls.length)console.log('PASS: in a small window the count stays whole in the photo and every button is within reach · '+smalls.map(name=>windows[name].join('×')).join(', '))
if(size)console.log('PASS: the full photo opens after the ending, saves a PNG ('+size+') and leads back to the same photo')
if(phones.length)console.log('PASS: the badge appears once at a first rescue, clear of faces, hands and controls. The instant photo appears once after the first chapter and moves no button · '+phones.join(', '))
