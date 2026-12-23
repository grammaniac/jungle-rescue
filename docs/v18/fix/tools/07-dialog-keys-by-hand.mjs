// The long Enter on "메인 화면" in the way a player gets there: start with the button of
// the main screen, pause with Escape, choose with Tab.
// Usage: node 07-dialog-keys-by-hand.mjs GAME_FOLDER SUPPORT_FOLDER
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const save={format:'jungle-7',current:0,unlocked:0,complete:false,s:Array(30).fill(0),f:Array(30).fill(0),t:Array(30).fill(0),
  opts:{cinema:false,quality:'low',difficulty:'adventure'}}
const inner=`
window.look=()=>({mode,dialog:$('modal').hidden?'':$('panel').querySelector('h2')?.textContent||'dialog',
  focus:document.activeElement===document.body?'body':document.activeElement?.id||document.activeElement?.textContent?.trim().slice(0,12)||document.activeElement?.tagName})
window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done(look());next()})`
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const rows=[]
for(const how of ['Escape','button'])for(const repeats of [0,3]){
  const context=await browser.newContext({viewport:{width:960,height:540}})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(save=>{localStorage.jungleV7??=save},JSON.stringify(save))
  await probe(page,inner)
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  await page.click('#play')
  for(let i=0;i<40;i++){const at=await page.evaluate(()=>look());if(at.mode==='play'&&!at.dialog)break
    if(at.dialog){await page.locator('#panel button:not(#close)').first().click()}
    else if(at.mode==='intro')await page.keyboard.press('Enter')
    await page.evaluate(()=>frames(10))}
  const playing=await page.evaluate(()=>look())
  if(how==='Escape')await page.keyboard.press('Escape');else await page.click('#pause')
  await page.evaluate(()=>frames(4))
  for(let i=0;i<14&&!/^메인 화면/.test(await page.evaluate(()=>document.activeElement.textContent.trim()));i++)await page.keyboard.press('Tab')
  const chosen=await page.evaluate(()=>look())
  await page.keyboard.down('Enter');await page.evaluate(()=>frames(4))
  const menu=await page.evaluate(()=>look())
  for(let i=0;i<repeats;i++){await page.keyboard.down('Enter');await page.evaluate(()=>frames(2))}
  await page.keyboard.up('Enter')
  let after=await page.evaluate(()=>look())
  for(let i=0;i<40&&after.mode==='menu'&&!after.dialog;i++)after=await page.evaluate(()=>frames(3))
  rows.push({pause:how,repeats,playing:playing.mode+' / '+playing.focus,chosen:chosen.mode+' / '+chosen.focus,'after Enter':menu.mode+' / '+menu.focus+(menu.dialog?' / '+menu.dialog:''),
    later:after.mode+(after.dialog?' / '+after.dialog:''),self:after.mode!=='menu'||after.dialog?'GOES ON BY ITSELF':'—',errors:errors.length})
  await context.close()
}
await browser.close();web.close()
console.table(rows);console.log(about)
