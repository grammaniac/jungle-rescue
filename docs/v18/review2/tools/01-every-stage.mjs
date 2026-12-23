// Second evaluation, V18-01, what it can cost. Every stage's obstacle is started, and
// then only the automatic repeat of one key arrives, as after a section change with
// that key still down. No key is pressed anew. What does the game do within 2.5 s?
// Usage: node 01-every-stage.mjs GAME_FOLDER SUPPORT_FOLDER
import assert from 'node:assert/strict'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const save={format:'jungle-7',current:29,unlocked:5,complete:false,s:Array.from({length:30},(_,n)=>n<29?1:0),f:Array(30).fill(0),
  t:Array.from({length:30},(_,n)=>n<29?30:0),opts:{cinema:false,quality:'low',difficulty:'adventure'}}
const inner=`
const count={fail:0,why:''}
{const record=recordEvent;recordEvent=(...a)=>{if(a[0]==='fail'){count.fail++;count.why=a[1]}return record(...a)}}
window.go=n=>{launch(n,routes[n].findLastIndex(Number.isInteger));forest.optics.draw=()=>{};count.fail=0;count.why=''}
window.look=()=>({mode,type,state,life,idx,flying:travel>0||!!hop||vy>0,x:+x.toFixed(2),s:+s.toFixed(2),held:[...keys].join(' '),fail:count.fail,why:count.why,
  on:type==='weight'&&on?on.map(Number).join(''):'',hint:$('prompt').textContent.slice(0,26)})
window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done(look());next()})`
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const context=await browser.newContext({viewport:{width:960,height:540}})
const page=await context.newPage(),errors=watch(page),cdp=await context.newCDPSession(page)
await page.addInitScript(save=>{localStorage.jungleV7??=save},JSON.stringify(save))
await probe(page,inner)
await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
const codes={KeyJ:['j',74],KeyE:['e',69],KeyR:['r',82],Space:[' ',32]}
const repeat=code=>cdp.send('Input.dispatchKeyEvent',{type:'rawKeyDown',code,key:codes[code][0],windowsVirtualKeyCode:codes[code][1],autoRepeat:true})
const lift=code=>cdp.send('Input.dispatchKeyEvent',{type:'keyUp',code,key:codes[code][0],windowsVirtualKeyCode:codes[code][1]})
const rows=[]
for(let n=0;n<30;n++)for(const code of ['Space','KeyE','KeyJ','KeyR']){
  await page.evaluate(n=>go(n),n);await page.evaluate(()=>frames(4))
  const before=await page.evaluate(()=>look())
  // Repeats at the usual rate for a quarter of a second, then the key is let go.
  for(let i=0;i<8;i++){await repeat(code);await page.evaluate(()=>frames(2))}
  const during=await page.evaluate(()=>look())
  await lift(code)
  let after=during
  for(let i=0;i<50&&after.mode==='play'&&!after.fail;i++)after=await page.evaluate(()=>frames(3))
  const did=[]
  if(during.flying&&!before.flying)did.push('jumps')
  if(during.state!==before.state)did.push('state '+before.state+'→'+during.state)
  if(during.idx!==before.idx)did.push('target '+before.idx+'→'+during.idx)
  if(during.on!==before.on)did.push('weights '+before.on+'→'+during.on)
  if(after.fail)did.push('FAILS: '+after.why)
  if(after.life<before.life)did.push('life '+before.life+'→'+after.life)
  rows.push({stage:n+1,type:before.type,key:code.replace('Key',''),does:did.join(', ')||'—'})
}
await context.close()
const acted=rows.filter(r=>r.does!=='—'),failed=rows.filter(r=>r.does.includes('FAILS'))
console.table(acted)
console.log(about)
console.log(acted.length+' of '+rows.length+' (stage, key) pairs start something from repeats alone; '+failed.length+' of them end in a failure: '+failed.map(r=>r.stage+' '+r.key).join(', '))
assert.deepEqual(errors,[])
await browser.close();web.close()
