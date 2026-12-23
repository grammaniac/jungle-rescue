// Second evaluation, the same family as V18-01: a key that is still down when a
// dialog takes the keyboard. Playwright marks a second down() of a held key as an
// automatic repeat, and the events pass through the browser's own button handling.
// Usage: node 07-dialog-keys.mjs GAME_FOLDER SUPPORT_FOLDER
import assert from 'node:assert/strict'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const save={format:'jungle-7',current:0,unlocked:0,complete:false,s:Array(30).fill(0),f:Array(30).fill(0),t:Array(30).fill(0),
  opts:{cinema:false,quality:'low',difficulty:'adventure'}}
const inner=`
window.go=(n,leg)=>{launch(n,leg);forest.optics.draw=()=>{}}
window.look=()=>({mode,L,type,s:+s.toFixed(2),travel:+travel.toFixed(2),held:[...keys].join(' '),dialog:$('modal').hidden?'':$('panel').querySelector('h2')?.textContent||'',
  focus:document.activeElement?.textContent?.trim().slice(0,12)||document.activeElement?.id||document.activeElement?.tagName})
window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done(look());next()})`
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const rows=[]
async function visit(run){
  const context=await browser.newContext({viewport:{width:960,height:540}})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(save=>{localStorage.jungleV7??=save},JSON.stringify(save))
  await probe(page,inner)
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  await run(page)
  assert.deepEqual(errors,[]);await context.close()
}
const look=page=>page.evaluate(()=>look()),frames=(page,n)=>page.evaluate(n=>frames(n),n)

// A · Space is held for a jump, the mouse pauses, the held Space repeats, then it is let go.
for(const repeats of [0,3])await visit(async page=>{
  await page.evaluate(()=>go(0,1));await frames(page,6)
  await page.keyboard.down('Space');await frames(page,4)
  // A second key would end the repeat of the first on a real keyboard, so the pause
  // comes from the mouse, on the button at the top of the screen.
  await page.click('#pause');await frames(page,3)
  const paused=await look(page)
  for(let i=0;i<repeats;i++){await page.keyboard.down('Space');await frames(page,2)}
  const held=await look(page)
  await page.keyboard.up('Space');await frames(page,4)
  const after=await look(page)
  rows.push({case:'A pause by mouse, Space still down, '+repeats+' repeats, let go',before:paused.mode+' / focus '+paused.focus,during:held.mode,after:after.mode,
    self:after.mode==='play'?'RESUMES BY ITSELF':'—'})
})

// B · In the pause dialog "메인 화면" is chosen with Tab and Enter, and Enter stays down.
for(const repeats of [0,2])await visit(async page=>{
  await page.evaluate(()=>go(0,0));await frames(page,6)
  await page.keyboard.press('Escape');await frames(page,3)
  for(let i=0;i<14&&!(await look(page)).focus.includes('메인 화면');i++)await page.keyboard.press('Tab')
  const chosen=await look(page)
  await page.keyboard.down('Enter');await frames(page,4)
  const menu=await look(page)
  for(let i=0;i<repeats;i++){await page.keyboard.down('Enter');await frames(page,2)}
  await page.keyboard.up('Enter')
  let after=await look(page)
  for(let i=0;i<40&&after.mode==='menu';i++)after=await frames(page,3)
  rows.push({case:'B "메인 화면" by Enter, '+repeats+' repeats',before:chosen.mode+' / focus '+chosen.focus,during:menu.mode+' / focus '+menu.focus,after:after.mode,
    self:after.mode!=='menu'?'STARTS THE GAME BY ITSELF':'—'})
})

// C · Tom falls with Space down. The defeat dialog opens, the key repeats and is let go.
await visit(async page=>{
  await page.evaluate(()=>go(0,1));await frames(page,6)
  await page.keyboard.down('KeyW');for(let i=0;i<60&&(await look(page)).s<4.5;i++)await frames(page,4)
  await page.keyboard.down('KeyD');await page.keyboard.down('Space')
  let now=await look(page)
  for(let i=0;i<120&&!now.dialog;i++)now=await frames(page,4)
  await page.keyboard.up('KeyW');await page.keyboard.up('KeyD')
  const dialog=await look(page)
  for(let i=0;i<3;i++){await page.keyboard.down('Space');await frames(page,2)}
  await page.keyboard.up('Space');await frames(page,6)
  const after=await look(page)
  rows.push({case:'C fall with Space down, 3 repeats, let go',before:dialog.mode+' / '+dialog.dialog+' / focus '+dialog.focus,during:'—',after:after.mode+' / '+(after.dialog||'no dialog'),
    self:after.dialog===dialog.dialog?'—':'THE DIALOG CLOSES BY ITSELF'})
})
console.table(rows)
console.log(about)
await browser.close();web.close()
