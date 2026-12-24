// The re-check of V18-07: a key that is held down and the buttons of the playground.
// Three paths of the re-check and four more of the same kind. A repeat is sent as a
// browser sends it: keydown again while the key is down, then one keyup.
// Build first with python3 scripts/offline.py in GAME_FOLDER.
// Changed after the judgment document was written: the scene of the run that ends now
// presses the jump key on the first screen (the report of the fixes, section 4, ⑨). The
// tool as it was then is in the history of this branch, at commit 95af1e7.
// Usage: node 07-playground-keys.mjs GAME_FOLDER SUPPORT_FOLDER [only: beat zone loading end studio card]
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2]),only=process.argv.slice(4)
const {launch,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const finished={format:'jungle-7',current:29,unlocked:5,complete:true,s:Array.from({length:30},(_,n)=>1+n%3),f:Array(30).fill(0),
  t:Array(30).fill(20),opts:{cinema:false,quality:'low'}}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const rows=[]

async function visit(delay){
  const context=await browser.newContext({viewport:{width:1280,height:720},acceptDownloads:true})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(save=>{
    if(window===top){localStorage.jungleV7??=save;return}
    // Inside a stage: what reaches a button, and what the button then does.
    window.seen=[]
    const note=e=>{const t=e.target,id=t&&t.id||t&&t.tagName;setTimeout(()=>seen.push(e.type+(e.repeat?' repeat':'')+' on '+id+(e.defaultPrevented?' (stopped)':'')))}
    for(const kind of ['keydown','keyup','click'])addEventListener(kind,note,true)
  },JSON.stringify(finished))
  const downloads=[];page.on('download',d=>downloads.push(d.suggestedFilename()))
  if(delay)await page.route(/\/arcade\/beat\.html(\?.*)?$/,async route=>{await wait(delay);await route.continue().catch(()=>{})})
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  const stage=()=>page.frames().find(f=>f!==page.mainFrame())
  const frames=n=>page.evaluate(n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()}),n)
  const card=name=>page.locator('#panel button',{hasText:new RegExp('^'+name)}).first()
  async function ready(){
    await page.waitForFunction(()=>document.querySelector('#arcade iframe'))
    await stage().waitForFunction(()=>document.querySelector('#loading')?.hidden)
    await frames(6)
  }
  const main=()=>page.evaluate(()=>({stage:!!document.querySelector('#arcade'),loaded:!!document.querySelector('#arcade iframe'),
    title:document.querySelector('#modal').hidden?'':document.querySelector('#panel h2')?.textContent||''}))
  const inner=()=>stage().evaluate(()=>{
    const el=document.activeElement,on=id=>{const o=document.getElementById(id);return !!o&&!o.hidden}
    return {choice:el===document.body?'':el.id,layers:['home','live','result','overlay','studio','photoBox','modal'].filter(on).join(' '),
      title:(document.getElementById('panelTitle')||document.getElementById('cardTitle'))?.textContent||''}
  })
  const seen=()=>stage().evaluate(()=>seen.splice(0).join(' · '))
  // The key is down already: each further down is a repeat.
  async function repeats(key,n){for(let i=0;i<n;i++){await page.keyboard.down(key);await frames(3)}}
  return {context,page,errors,downloads,stage,frames,card,ready,main,inner,seen,repeats}
}
const want=name=>!only.length||only.includes(name)

// 1 · 정글 비트: a long Space pauses the round. Its repeat must not press 계속하기.
if(want('beat'))for(const n of [0,1,3]){
  const v=await visit()
  await v.page.click('#playground');await v.card('정글 비트').click();await v.ready()
  await v.stage().click('#go');await v.stage().waitForFunction(()=>!document.getElementById('live').hidden);await v.frames(20);await v.seen()
  await v.page.keyboard.down('Space');await v.frames(6)
  const paused=await v.inner()
  await v.repeats('Space',n);await v.page.keyboard.up('Space');await v.frames(12)
  const after=await v.inner()
  // One new press of the same key is one answer.
  await v.page.keyboard.press('Space');await v.frames(12);const once=await v.inner()
  rows.push({path:'정글 비트 · long Space pauses',repeats:n,before:paused.layers+' / '+paused.choice,after:after.layers+(after.title?' / '+after.title:''),
    self:/overlay/.test(after.layers)?'—':'GOES ON BY ITSELF','a new press':once.layers,events:await v.seen(),errors:v.errors.length})
  await v.context.close()
}

// 2 · 타일 러시: Space is held for a jump, the run is paused with Escape or by mouse.
if(want('zone'))for(const how of ['Escape','mouse'])for(const n of [0,1,3]){
  const v=await visit()
  await v.page.click('#playground');await v.card('타일 러시').click();await v.ready()
  await v.stage().click('#start');await v.stage().waitForFunction(()=>!document.getElementById('pause').hidden&&document.getElementById('modal').hidden)
  await wait(900);await v.seen()
  await v.page.keyboard.down('Space');await v.frames(4)
  if(how==='Escape')await v.page.keyboard.press('Escape');else await v.stage().click('#pause')
  await v.frames(6)
  const paused=await v.inner()
  await v.repeats('Space',n);await v.page.keyboard.up('Space');await v.frames(12)
  const after=await v.inner()
  await v.page.keyboard.press('Space');await v.frames(12);const once=await v.inner()
  rows.push({path:'타일 러시 · Space held, paused by '+how,repeats:n,before:paused.layers+' / '+paused.choice+' / '+paused.title,after:(after.layers||'run')+(after.layers?' / '+after.title:''),
    self:/modal/.test(after.layers)?'—':'GOES ON BY ITSELF','a new press':once.layers||'run',events:await v.seen(),errors:v.errors.length})
  await v.context.close()
}

// 3 · A stage that takes two seconds to arrive: a long Enter on the card must not press 돌아가기.
if(want('loading'))for(const n of [0,1]){
  const v=await visit(2000)
  await v.page.click('#playground');await v.card('정글 비트').focus()
  await v.page.keyboard.down('Enter');await wait(500)
  const opened=await v.main()
  await v.repeats('Enter',n);await wait(150)
  const after=await v.main()
  await v.page.keyboard.up('Enter');await wait(2600)
  const later=await v.main()
  rows.push({path:'the stage arrives late · long Enter on the card',repeats:n,before:opened.stage?'loading':'no stage',after:after.stage?'loading':'closed',
    self:after.stage?'—':'CLOSED BY ITSELF','a new press':later.loaded?'stage loaded':later.stage?'still loading':'no stage · '+later.title,events:'',errors:v.errors.length})
  await v.context.close()
}

// 4 · 타일 러시: Space is still down when the run ends. Its repeat must not start the next run.
if(want('end'))for(const n of [0,1,3]){
  const v=await visit()
  await v.page.click('#playground');await v.card('타일 러시').click();await v.ready()
  // The jump key goes down on the first screen: there it starts the run, and after that it
  // sends repeats only, so Tom never jumps. (One jump at the right moment carries him over
  // the red tiles to safe ground, and there the run does not end. At first this tool pressed
  // the key a second and a half after W, which is before Tom sets off: no jump either,
  // unless the browser answered more than a second late.)
  await v.page.keyboard.down('Space');await v.stage().waitForFunction(()=>!document.getElementById('pause').hidden&&document.getElementById('modal').hidden)
  // Straight ahead into the red tiles until the hearts are gone.
  await v.page.keyboard.down('KeyW')
  await v.stage().waitForFunction(()=>!document.getElementById('modal').hidden&&!document.getElementById('summary').hidden)
  await v.frames(6)
  const ended=await v.inner(),score=()=>v.stage().evaluate(()=>document.getElementById('life').textContent.length+' hearts shown, round '+document.getElementById('round').textContent.trim());await v.seen()
  await v.repeats('Space',n);await v.page.keyboard.up('Space');await v.frames(20)
  const after=await v.inner()
  rows.push({path:'타일 러시 · Space still down when the run ends',repeats:n,before:ended.layers+' / '+ended.choice+' / '+ended.title,after:(after.layers||'run')+(after.layers?' / '+after.title:''),
    self:/modal/.test(after.layers)?'—':'STARTS AGAIN BY ITSELF','a new press':'',events:await v.seen(),errors:v.errors.length})
  await v.page.keyboard.up('KeyW');await v.context.close()
}

// 5 · The photo studio: a long Enter on 사진 찍기 must take one picture and save nothing.
if(want('studio'))for(const n of [0,1,4]){
  const v=await visit()
  await v.page.click('#playground');await v.card('정글 비트').click();await v.ready()
  await v.stage().click('#best');await v.stage().waitForFunction(()=>!document.getElementById('studio').hidden);await v.frames(6)
  await v.stage().evaluate(()=>document.getElementById('photo').focus());await v.seen()
  await v.page.keyboard.down('Enter');await v.frames(8)
  const taken=await v.inner()
  await v.repeats('Enter',n);await v.page.keyboard.up('Enter');await wait(700)
  const after=await v.inner()
  rows.push({path:'사진관 · long Enter on 사진 찍기',repeats:n,before:taken.layers+' / '+taken.choice,after:after.layers+' / '+after.choice,
    self:v.downloads.length?'SAVED '+v.downloads.length+' FILE(S) BY ITSELF':/photoBox/.test(after.layers)?'—':'CLOSED OR CHANGED','a new press':'',events:await v.seen(),errors:v.errors.length})
  await v.context.close()
}

// 6 · A stage that arrives at once: a long Enter on the card must start nothing inside.
if(want('card'))for(const name of ['정글 비트','타일 러시'])for(const n of [3]){
  const v=await visit()
  await v.page.click('#playground');await v.card(name).focus()
  await v.page.keyboard.down('Enter');await v.ready()
  const opened=await v.inner();await v.seen()
  await v.repeats('Enter',n);await v.page.keyboard.up('Enter');await v.frames(12)
  const after=await v.inner()
  rows.push({path:name+' · long Enter on the card, stage arrives at once',repeats:n,before:(opened.layers||'first screen')+' / '+opened.choice,after:(after.layers||'first screen')+' / '+after.choice,
    self:after.layers===opened.layers?'—':'STARTED BY ITSELF','a new press':'',events:await v.seen(),errors:v.errors.length})
  await v.context.close()
}
await browser.close();web.close()
for(const r of rows)console.log([r.path,'repeats '+r.repeats,'before: '+r.before,'after: '+r.after,r.self,r['a new press']&&'then a new press: '+r['a new press'],'faults '+r.errors].filter(Boolean).join(' | ')+(r.events?'\n    '+r.events:''))
console.log(rows.filter(r=>r.self!=='—').length+' of '+rows.length+' cases do something that nobody pressed')
console.log(about)
