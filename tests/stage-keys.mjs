// A key that stays down sends repeats, and a repeat presses no button of the playground
// either: not 계속하기 under a long Space, not 다시 도전 when a run ends under the jump
// key, not 돌아가기 while a stage is still on its way, and not the card again on the way
// out. A key pressed anew works once, Tab still walks and shortcuts are left alone.
// In a real browser, on the web game and in the single file. A second down of a key that
// is down already is a repeat, as the browser sends it.
// Build first with python3 scripts/offline.py. Usage: node tests/stage-keys.mjs. About three minutes.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {launch,root,serve,tools,watch} from './support/browser.mjs'

const version=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/id="release">V ([\d.]+)/)[1]
const single=path.join(root,'dist','Jungle-V'+version+'.html')
assert(fs.existsSync(single)&&fs.existsSync(path.join(root,'arcade','beat.html')),'Build the stages and the single file first')
const finished={format:'jungle-7',current:29,unlocked:5,complete:true,s:Array.from({length:30},(_,n)=>1+n%3),f:Array(30).fill(0),
  t:Array(30).fill(20),opts:{cinema:false,quality:'low'}}
const web=await serve()
const places={web:web.url,'single file':pathToFileURL(single).href}

async function visit(browser,place,late=0){
  const context=await browser.newContext({viewport:{width:1280,height:720},offline:place!=='web'})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(save=>{
    if(window===top){localStorage.jungleV7??=save;return}
    // Inside a stage: which key events came with Ctrl, and whether anything stopped them.
    window.withCtrl=[]
    addEventListener('keydown',e=>{if(e.ctrlKey&&e.code==='Space')setTimeout(()=>withCtrl.push((e.repeat?'repeat':'press')+(e.defaultPrevented?' stopped':'')))},true)
  },JSON.stringify(finished))
  // A stage that takes a while to arrive, as on a slow connection.
  if(late)await page.route(/\/arcade\/beat\.html(\?.*)?$/,async route=>{await new Promise(done=>setTimeout(done,late));await route.continue().catch(()=>{})})
  await page.goto(places[place]);await page.waitForSelector('#play:not([disabled])')
  const stage=()=>page.frames().find(f=>f!==page.mainFrame())
  const frames=n=>page.evaluate(n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()}),n)
  const card=name=>page.locator('#panel button',{hasText:new RegExp('^'+name)}).first()
  const main=()=>page.evaluate(()=>({stage:!!document.querySelector('#arcade'),loaded:!!document.querySelector('#arcade iframe'),
    title:document.querySelector('#modal').hidden?'':document.querySelector('#panel h2')?.textContent||''}))
  // What a stage shows: its open layers, none during a run of the tile game, and the chosen button.
  const inner=()=>stage().evaluate(()=>{
    const el=document.activeElement,on=id=>{const o=document.getElementById(id);return !!o&&!o.hidden}
    return {choice:el===document.body?'':el.id,layers:['home','live','result','overlay','modal'].filter(on).join(' '),
      title:(document.getElementById('panelTitle')||document.getElementById('cardTitle'))?.textContent||''}
  })
  async function ready(){
    await page.waitForFunction(()=>document.querySelector('#arcade iframe'))
    await stage().waitForFunction(()=>document.querySelector('#loading')?.hidden)
    await frames(6)
  }
  const v={page,stage,frames,card,main,inner,ready,
    enter:async name=>{await page.click('#playground');await card(name).click();await ready()},
    shows:(layers,what)=>stage().waitForFunction(layers=>['home','live','result','overlay','modal'].filter(id=>{
      const o=document.getElementById(id);return o&&!o.hidden}).join(' ')===layers,layers).catch(async()=>assert.fail(place+': '+what+' · the stage shows "'+(await inner()).layers+'"')),
    // The key is down already: each further down is a repeat. Then the key is let go.
    hold:async(key,n=3)=>{for(let i=0;i<n;i++){await page.keyboard.down(key);await frames(3)}},
    stays:async(layers,what)=>{await frames(12);assert.equal((await inner()).layers,layers,place+': '+what)},
    done:async allowed=>{assert.deepEqual(errors.filter(e=>!allowed?.test(e)),[],place);await context.close()}}
  return v
}

async function beat(browser,place){
  const v=await visit(browser,place),{page}=v
  await v.enter('정글 비트')
  await v.stage().click('#go');await v.shows('live','the round did not start');await v.frames(20)
  // A long Space pauses the round. Its repeats do not press 계속하기, which lies under it now.
  await page.keyboard.down('Space');await v.shows('live overlay','Space did not pause')
  assert.equal((await v.inner()).choice,'continue')
  await v.hold('Space');await page.keyboard.up('Space');await v.stays('live overlay','a held Space went on with the round by itself')
  // Tab still walks, also while it is held down.
  await page.keyboard.down('Tab');const one=(await v.inner()).choice
  await page.keyboard.down('Tab');const two=(await v.inner()).choice;await page.keyboard.up('Tab')
  assert(one&&two&&one!=='continue'&&two!==one,place+': Tab does not walk through the pause panel ('+one+', '+two+')')
  await v.stage().evaluate(()=>document.getElementById('continue').focus())
  // Pressed anew, Space presses the button: once, when it is let go, however long it was down.
  await page.keyboard.down('Space');await v.hold('Space');await v.stays('live overlay','Space pressed the button before it was let go')
  await page.keyboard.up('Space');await v.shows('live','a new Space did not press 계속하기');await v.stays('live','the round did not go on')
  // Enter presses at once, and its repeats press nothing more.
  await page.keyboard.press('Escape');await v.shows('live overlay','Escape did not pause')
  await page.keyboard.down('Enter');await v.shows('live','a new Enter did not press 계속하기')
  await v.hold('Enter');await page.keyboard.up('Enter');await v.stays('live','a long Enter did more than one thing')
  // A shortcut is not the stage's business, pressed or repeated.
  await page.keyboard.down('Control');await page.keyboard.down('Space');await page.keyboard.down('Space')
  await page.keyboard.up('Space');await page.keyboard.up('Control');await v.frames(3)
  assert.deepEqual(await v.stage().evaluate(()=>withCtrl),['press','repeat'],place+': the stage stopped a shortcut')
  await v.done()
}

async function tiles(browser,place,how){
  const v=await visit(browser,place),{page}=v
  await v.enter('타일 러시')
  await v.stage().click('#start');await v.stage().waitForFunction(()=>!document.getElementById('pause').hidden);await v.frames(30)
  // Space is down for a jump when the run is paused, with Escape or with the mouse.
  await page.keyboard.down('Space');await v.frames(4)
  if(how==='Escape')await page.keyboard.press('Escape');else await v.stage().click('#pause')
  await v.shows('modal','the run was not paused')
  assert.deepEqual(await v.inner().then(i=>[i.title,i.choice]),['일시 정지','continue'])
  await v.hold('Space');await page.keyboard.up('Space');await v.stays('modal','a held Space went on with the run by itself')
  await page.keyboard.press('Space');await v.shows('','a new Space did not press 계속하기')
  await v.done()
}

async function end(browser,place){
  const v=await visit(browser,place),{page}=v
  await v.enter('타일 러시')
  // The jump key goes down on the first screen. There it starts the run, and from then on
  // it sends repeats only, so Tom never jumps: one jump at the right moment carries him
  // over the red tiles to safe ground, and there the run does not end.
  await page.keyboard.down('Space')
  await v.stage().waitForFunction(()=>!document.getElementById('pause').hidden).catch(()=>assert.fail(place+': Space did not start a run from the first screen'))
  // Straight ahead into the red tiles until the hearts are gone.
  await page.keyboard.down('KeyW')
  await v.stage().waitForFunction(()=>!document.getElementById('modal').hidden&&!document.getElementById('summary').hidden)
    .catch(async()=>assert.fail(place+': the run did not end by itself · the stage is at '+await v.stage().evaluate(()=>document.getElementById('round').textContent)))
  await v.frames(6)
  const over=await v.inner()
  assert.equal(over.choice,'continue')
  await v.hold('Space');await page.keyboard.up('Space');await v.frames(20)
  assert.deepEqual(await v.inner().then(i=>[i.layers,i.title]),['modal',over.title],place+': the jump key started the next run by itself')
  await page.keyboard.up('KeyW')
  // Pressed anew it starts one.
  await page.keyboard.press('Space');await v.shows('','a new Space did not start the next run')
  await v.done()
}

// On the way in a stage can take a while, and the dialog that waits for it has one button: back.
async function arriving(browser){
  const v=await visit(browser,'web',2000),{page}=v
  await page.click('#playground');await v.card('정글 비트').focus()
  await page.keyboard.down('Enter');await page.waitForFunction(()=>document.querySelector('#arcade'))
  await v.hold('Enter',2)
  assert.deepEqual(await v.main().then(m=>[m.stage,m.loaded]),[true,false],'A long Enter on the card pressed 돌아가기 while the stage was on its way')
  await page.keyboard.up('Enter');await v.ready()
  assert.deepEqual(await v.inner().then(i=>[i.layers,i.choice]),['home',''],'The long Enter started something in the stage')
  await v.stage().click('#badge');await page.waitForSelector('#arcade',{state:'detached'})
  // Pressed anew, Enter does press 돌아가기.
  await v.card('정글 비트').click();await page.waitForFunction(()=>document.querySelector('#arcade'))
  await page.keyboard.press('Enter');await page.waitForSelector('#arcade',{state:'detached'})
  assert.equal((await v.main()).title,'정글 놀이터')
  await v.done(/beat\.html/)
}

// On the way out the card of the stage is chosen again. A long Enter on the stage's own
// way back must not walk straight in again.
async function leaving(browser,place){
  const v=await visit(browser,place),{page}=v
  await v.enter('타일 러시')
  await v.stage().evaluate(()=>document.getElementById('leave').focus())
  await page.keyboard.down('Enter');await page.waitForSelector('#arcade',{state:'detached'})
  await v.hold('Enter');await page.keyboard.up('Enter');await v.frames(12)
  assert.deepEqual(await v.main().then(m=>[m.stage,m.title]),[false,'정글 놀이터'],place+': a long Enter walked back into the stage')
  await v.done()
}

const browser=await launch()
let about
try{
  about=tools(browser)
  for(const place of Object.keys(places)){
    await beat(browser,place);await tiles(browser,place,'Escape');await tiles(browser,place,'mouse');await end(browser,place);await leaving(browser,place)
  }
  await arriving(browser)
}finally{await browser.close();web.close()}
console.log(about)
console.log('PASS: in 정글 비트 and 타일 러시 a key that is held down presses no button: not after a pause, not when a run ends')
console.log('PASS: a long Enter on a card does not press 돌아가기 while the stage is on its way, and does not walk back in on the way out')
console.log('PASS: a key pressed anew works once, Tab walks, a shortcut is left alone, on the web and in the single file')
