// The day of a release in a real browser. A player of the old version, with its files in
// the browser's cache and its save, opens the same address after the new files have
// replaced the old ones. Nothing may come from two versions, the save must stay the same,
// and the way back must stay open. The record of tries, which the player agreed to in the
// old version, goes on in the new one: what the old game recorded names no version and no
// cover and stays unknown, what the new game records names both.
// Build first with python3 scripts/offline.py.
// Usage: node tests/update.mjs [old tag, v17.0]. A minute or two.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {launch,probe,root,serve,tools,watch} from './support/browser.mjs'

const tag=process.argv[2]||'v17.0'
const work=fs.mkdtempSync(path.join(os.tmpdir(),'update-')),old=path.join(work,'old')
const versionOf=folder=>fs.readFileSync(path.join(folder,'index.html'),'utf8').match(/id="release">V ([\d.]+)/)[1]
// Every file except the page itself may be kept for a year. An address that stays the
// same while its content changes would then show the old file for ever.
const keep=file=>path.basename(file)==='index.html'?'no-cache':'max-age=31536000, immutable'

// Real progress in the old version, made with its own rules and saved by its own button.
const earn=`
window.earn=last=>{
  difficulty='adventure';cinema=false;quality='low';muted=true
  for(let n=0;n<=last;n++){
    launch(n,routes[n].findLastIndex(Number.isInteger));forest.optics.draw=()=>{}
    if(n===2){useHeart();for(let i=0;i<60*20&&s<end;i++)step(1/60)}
    s=end+1.4;x=.3;if(n<29)win();else{complete=true;current=29;save()}
  }
  menu()
}
window.rescue=n=>{launch(n,routes[n].findLastIndex(Number.isInteger));forest.optics.draw=()=>{};s=end+1.4;x=.3;win()}
window.state=()=>({mode,stage:L+1})`

async function open(browser,url,code){
  const context=await browser.newContext({viewport:{width:480,height:300}}),page=await context.newPage(),errors=watch(page)
  if(code)await probe(page,code)
  await page.goto(url);await ready(page)
  return {context,page,errors}
}
const ready=page=>page.waitForSelector('#play:not([disabled])')
const version=page=>page.locator('#release').textContent().then(text=>text.replace(/^V\s*/,'').trim())
const saved=page=>page.evaluate(()=>localStorage.jungleV7&&JSON.parse(localStorage.jungleV7))
const button=(page,text)=>page.click('#panel button:has-text("'+text+'")')
async function records(page){await page.click('#opts');await button(page,'기록 관리')}
async function exported(page,name){
  await records(page)
  const [file]=await Promise.all([page.waitForEvent('download'),button(page,'기록 파일 내보내기')])
  const target=path.join(work,name);await file.saveAs(target)
  await page.click('#close');if(await page.isVisible('#modal'))await page.click('#close')
  return target
}
async function restored(page,file){
  await page.setInputFiles('#import',file);await button(page,'이 기록 사용')
  await page.waitForSelector('#modal',{state:'hidden'})
}
// The record of tries: agree to it, try a stage and leave it, and read what was kept.
const leave=async page=>{while(await page.isVisible('#modal'))await page.click('#close')}
async function journal(page){await page.click('#chapters');await button(page,'플레이 테스트 기록')}
async function attempt(page){
  await page.click('#play');await page.waitForSelector('#pause',{state:'visible'})
  await page.click('#pause');await button(page,'메인 화면');await ready(page)
}
const marks=list=>list.map(a=>(a.version??'none')+' '+(a.cover??'none'))
const tries=page=>page.evaluate(()=>JSON.parse(localStorage.junglePlaytestV1||'[]'))
async function told(page){
  await journal(page)
  const [file]=await Promise.all([page.waitForEvent('download'),button(page,'JSON 파일 저장')])
  const report=JSON.parse(fs.readFileSync(await file.path(),'utf8'));await leave(page)
  return {name:file.suggestedFilename(),report}
}
async function photo(page){
  await page.click('#album');await page.click('#ourPhoto')
  const seen=await page.evaluate(()=>({count:document.querySelector('.family b').textContent,here:document.querySelectorAll('.family .here').length}))
  await button(page,'돌아가기');await page.click('#close')
  return seen
}
// Open the dance floor and leave it again.
async function dance(page){
  await page.click('#playground')
  const best=(await page.textContent('#panel')).match(/최고 ([\d,]+)점/)?.[1]
  await button(page,'정글 비트')
  await page.frameLocator('#arcade iframe').locator('#show').waitFor()
  await page.keyboard.press('Escape');await page.waitForSelector('#arcade',{state:'detached'})
  await page.click('#close')
  return best
}

// The same address before and after. No routes here, because they switch the cache off.
async function visitor(browser,file){
  const web=await serve(old,keep),{context,page,errors}=await open(browser,web.url)
  assert.equal(await version(page),versionOf(old))
  await restored(page,file)
  // The arcade keeps its own best scores.
  await page.evaluate(()=>{localStorage.jungleArcade='{"beat":1800,"normal":155,"rush":233}'})
  await page.reload();await ready(page)
  // The old version records two tries, with its own code and after its own question.
  await journal(page);await button(page,'동의하고 기록 시작');await leave(page)
  await attempt(page);await attempt(page)
  const early=await tries(page)
  assert.deepEqual(marks(early),['none none','none none'],'The old version already names its version')
  const before=await saved(page)
  const late=await context.newPage(),lateErrors=watch(late)
  await late.goto(web.url);await ready(late)

  web.folder=root
  const asked=new Set()
  page.on('request',r=>{if(r.url().startsWith(web.url))asked.add(r.url().slice(web.url.length))})
  await page.reload();await ready(page)
  assert.equal(await version(page),versionOf(root))
  assert.deepEqual(await saved(page),before,'The new version changed the save')
  const friends=before.s.slice(0,29).filter(Boolean).length
  assert.deepEqual(await photo(page),{count:friends+' / 29',here:friends+1})
  assert.equal(await dance(page),'1,800')
  // The new version goes on with the record without asking again. What the old one
  // recorded is unknown and otherwise the same, and a new try names its game.
  const now=versionOf(root),sums=list=>list.map(({version,cover,...rest})=>rest)
  let seen=await told(page)
  assert.equal(seen.name,'Jungle-V'+now+'-Playtest.json')
  assert.deepEqual([seen.report.exportedBy,marks(seen.report.attempts)],[{version:now},['unknown unknown','unknown unknown']])
  assert.deepEqual(sums(seen.report.attempts),sums(early),'The new version changed what the old one recorded')
  await attempt(page)
  seen=await told(page)
  assert.deepEqual(marks(seen.report.attempts),['unknown unknown','unknown unknown',now+' a'])
  assert.deepEqual(seen.report.builds.map(b=>[b.version,b.cover,b.summary.attempts]),[['unknown','unknown',2],[now,'a',1]])
  assert.deepEqual(marks(await tries(page)),marks(seen.report.attempts))
  await page.click('#play');await page.waitForSelector('#pause',{state:'visible'})
  await page.waitForFunction(()=>document.querySelector('#level').textContent.trim())
  // A page that stayed open since yesterday finds only new files on the server.
  assert.equal(await version(late),versionOf(old))
  assert.equal(await dance(late),'1,800')
  await late.close()

  const files=[...asked].filter(Boolean),stamped=files.filter(name=>name.includes('?v='))
  assert.deepEqual(stamped.filter(name=>!name.endsWith('?v='+versionOf(root))),[],'The new page asked for old files')
  // An address without a version must still lead to the very same file.
  const same=files.filter(name=>!stamped.includes(name)&&fs.existsSync(path.join(old,name)))
  const read=(folder,name)=>fs.readFileSync(path.join(folder,name))
  assert.deepEqual(same.filter(name=>!read(old,name).equals(read(root,name))),[],'The same address leads to another file now')
  // Come again: the page works from the cache, and the save is still there.
  const kept=await saved(page);assert.deepEqual({...kept,opts:0},{...before,opts:0})
  await page.goto(web.url);await ready(page)
  assert.deepEqual(await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.transferSize).map(r=>r.name)),[],
    'The second visit loads files again')
  assert.deepEqual(await saved(page),kept)

  // Roll the site back.
  web.folder=old
  await page.reload();await ready(page)
  assert.equal(await version(page),versionOf(old))
  assert.deepEqual(await saved(page),kept,'The old version changed the save')
  // The old version reads the record of the new one: every try is there. It writes the
  // record in its own shape, so a try that it has written reads as unknown afterwards,
  // never as another game's. The new version then marks its own tries again.
  const mixed=await tries(page)
  assert.deepEqual(marks(mixed),['unknown unknown','unknown unknown',now+' a',now+' a'])
  await journal(page)
  assert.match(await page.textContent('#panel'),/도전 4/,'The old version does not read the record of the new one');await leave(page)
  await attempt(page)
  assert.deepEqual(marks(await tries(page)),Array(5).fill('none none'))
  web.folder=root
  await page.reload();await ready(page)
  await attempt(page)
  seen=await told(page)
  assert.deepEqual(marks(seen.report.attempts),[...Array(5).fill('unknown unknown'),now+' a'])
  assert.deepEqual(sums(seen.report.attempts.slice(0,4)),sums(mixed),'A visit to the old version changed what was recorded')
  web.folder=old
  await page.reload();await ready(page)
  assert.equal(await version(page),versionOf(old))
  assert.deepEqual([errors,lateErrors],[[],[]]);await context.close();web.close()
  return {stamped:stamped.length,same:same.length}
}

// Files carry a save to another machine, in both directions.
async function traveller(browser,files){
  const now=await serve(),then=await serve(old)
  for(const [name,file] of Object.entries(files)){
    const wanted=JSON.parse(fs.readFileSync(file)),{context,page,errors}=await open(browser,now.url)
    await restored(page,file);assert.deepEqual(await saved(page),wanted,name)
    await page.reload();await ready(page);assert.deepEqual(await saved(page),wanted,name)
    const friends=wanted.s.slice(0,29).filter(Boolean).length
    assert.deepEqual(await photo(page),{count:friends+' / 29'+(wanted.complete?' + Julia':''),here:friends+1+wanted.complete})
    const back=await exported(page,name+'-new.json')
    assert.deepEqual(errors,[]);await context.close()
    const earlier=await open(browser,then.url)
    await restored(earlier.page,back);assert.deepEqual(await saved(earlier.page),wanted,name+' in the old version')
    assert.deepEqual(earlier.errors,[]);await earlier.context.close()
  }
  // Close the page while the first friend is still waving.
  const {context,page,errors}=await open(browser,now.url,earn)
  await page.evaluate(()=>rescue(0));assert.equal((await page.evaluate(()=>state())).mode,'rescue')
  await page.reload();await ready(page)
  const first=await saved(page);assert(first.s[0]>0);assert.equal(first.current,1)
  assert.deepEqual(await photo(page),{count:'1 / 29',here:2})
  assert.deepEqual(errors,[]);await context.close();now.close();then.close()
}

let browsers=[]
try{
  fs.mkdirSync(old)
  execFileSync('git',['-C',root,'archive','-o',path.join(work,'old.tar'),tag])
  execFileSync('tar',['-xf',path.join(work,'old.tar'),'-C',old])
  execFileSync('python3',['scripts/offline.py'],{cwd:old,stdio:'ignore'})
  assert.notEqual(versionOf(old),versionOf(root),'Run scripts/release.mjs with the new version first')
  browsers=await Promise.all([launch(),launch()])
  const [a,b]=browsers,files={},web=await serve(old)
  await Promise.all([['middle',a,6],['ending',b,29]].map(async([name,browser,last])=>{
    const {context,page,errors}=await open(browser,web.url,earn)
    await page.evaluate(last=>earn(last),last);files[name]=await exported(page,name+'.json')
    assert.deepEqual(errors,[]);await context.close()
  }))
  web.close()
  const [seen]=await Promise.all([visitor(a,files.middle),traveller(b,files)])
  console.log(tools(a))
  console.log('PASS: V'+versionOf(old)+' to V'+versionOf(root)+' at one address with a full cache: '+seen.stamped+' files of the new version, '+seen.same+
    ' unchanged ones, same save, same scores, an old page still open, second visit from the cache, and back again · the record of tries goes on: '+
    'those of the old version stay unknown, new ones name their version and cover')
  console.log('PASS: saves from seven rescues and from the ending travel by file to the new version and back, and a reload during the first rescue keeps it')
}finally{
  await Promise.all(browsers.map(b=>b.close()))
  fs.rmSync(work,{recursive:true,force:true})
}
