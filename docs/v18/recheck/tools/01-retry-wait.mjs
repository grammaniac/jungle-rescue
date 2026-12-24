// The re-check, follow-up of V18-01. 탐험 (explore), 4-2, the cliff: W stays down through
// the fall, the retry is chosen with the mouse, and the key repeats. The game says
// "준비되면 이동" and waits. Does the repeat of the key that was never let go end the wait?
// Usage: node 01-retry-wait.mjs GAME_FOLDER SUPPORT_FOLDER
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const save={format:'jungle-7',current:3,unlocked:5,complete:false,s:Array(30).fill(0).map((_,i)=>i<25?1:0),f:Array(30).fill(0),
  t:Array(30).fill(0).map((_,i)=>i<25?30:0),opts:{cinema:false,quality:'low',difficulty:'explore'}}
const inner=`
const count={fail:0}
{const record=recordEvent
 recordEvent=(...a)=>{if(a[0]==='fail')count.fail++;return record(...a)}}
window.go=(n,leg)=>{launch(n,leg);forest.optics.draw=()=>{};count.fail=0}
window.look=()=>({mode,type,state,difficulty,x:+x.toFixed(2),at:+s.toFixed(2),time:+t.toFixed(2),life,fails:count.fail,waiting:!!field?.waitingForInput,
  held:[...keys].sort().join(' '),toast:$('toast').hidden?'':$('toast').textContent,dialog:$('modal').hidden?'':$('panel').querySelector('h2')?.textContent||'dialog'})
window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done(look());next()})`
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const rows=[]
for(const [name,repeats,fresh] of [['W stays down, no repeat arrives',0,false],['W stays down, one repeat',1,false],['W stays down, ten repeats',10,false],['W let go and pressed again',0,true]]){
  const context=await browser.newContext({viewport:{width:1280,height:720}})
  const page=await context.newPage(),errors=watch(page),cdp=await context.newCDPSession(page)
  await page.addInitScript(save=>{localStorage.jungleV7??=save},JSON.stringify(save))
  await probe(page,inner)
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  const send=(type,more)=>cdp.send('Input.dispatchKeyEvent',{type,code:'KeyW',key:'w',windowsVirtualKeyCode:87,...more})
  const look=()=>page.evaluate(()=>look()),frames=n=>page.evaluate(n=>frames(n),n)
  await page.evaluate(()=>go(3,1));await frames(6)
  const began=await look()
  await send('rawKeyDown')
  await page.waitForFunction(()=>look().fails>0)
  await page.waitForSelector('#panel button')
  const fell=await look()
  const button=page.locator('#panel button:not(#close)').first(),label=(await button.textContent()).trim()
  await button.click()
  await page.waitForFunction(()=>look().mode==='play')
  await frames(6)
  const back=await look()
  if(fresh){await send('keyUp');await frames(3);await send('rawKeyDown')}
  for(let i=0;i<repeats;i++){await send('rawKeyDown',{autoRepeat:true});await frames(2)}
  // Three seconds of the game are enough to walk off the edge again.
  let after=await look(),seen=0
  for(let i=0;i<60&&after.fails===fell.fails&&after.mode==='play';i++){after=await frames(4);seen+=4}
  rows.push({case:name,section:began.type+' in '+began.difficulty,'after the fall':fell.dialog+' → "'+label+'"','back in play':'at '+back.at+(back.waiting?', waiting':', NOT waiting')+' · '+back.toast.slice(-22),
    then:(after.waiting?'still waiting':'the wait is over')+', at '+after.at+', falls '+after.fails+(after.fails>fell.fails?' after about '+seen+' frames':''),
    verdict:fresh?(after.waiting?'A NEW PRESS DOES NOT END THE WAIT':'—'):(after.waiting?'—':'WALKS ON BY ITSELF'),errors:errors.length})
  await send('keyUp');await context.close()
}
await browser.close();web.close()
for(const r of rows)console.log(Object.values(r).join(' | '))
console.log(rows.filter(r=>r.verdict!=='—').length+' of '+rows.length+' cases are not as expected')
console.log(about)
