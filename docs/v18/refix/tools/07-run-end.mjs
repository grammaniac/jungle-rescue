// Does a run of 타일 러시 end by itself while the jump key is down? The steps of the last
// part of tests/stage-keys.mjs, many times, in two ways:
//   during  W, sixty pictures later the jump key: as the check did it up to 17eb115
//   starts  the jump key starts the run from the first screen and stays down, then W
//   at:2,2.4,2.8  W, and the jump key that many seconds after the run began: one run for each
// When the summary has not come after CAP seconds, it tells what the stage shows and
// which keys it heard.
// Usage: node 07-run-end.mjs GAME_FOLDER during|starts|at:SECONDS,… [times] [cap in seconds] [web|file]
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const game=path.resolve(process.argv[2]),moments=/^at:/.test(process.argv[3]||'')?process.argv[3].slice(3).split(',').map(Number):null
const way=moments?'at':process.argv[3],times=moments?moments.length:+process.argv[4]||12,cap=(+process.argv[5]||40)*1000,place=process.argv[6]||'web'
if(!['during','starts','at'].includes(way)||moments?.some(isNaN))throw new Error('during, starts or at:SECONDS,…')
const {launch,serve,tools}=await import(game+'/tests/support/browser.mjs')
const web=await serve(game)
const url=place==='web'?web.url:pathToFileURL(path.join(game,'dist/Jungle-V18.0.html')).href
const finished={format:'jungle-7',current:29,unlocked:5,complete:true,s:Array.from({length:30},(_,n)=>1+n%3),f:Array(30).fill(0),t:Array(30).fill(20),opts:{cinema:false,quality:'low'}}
const browser=await launch()
console.log(tools(browser))
let open=0
for(let i=0;i<times;i++){
  const context=await browser.newContext({viewport:{width:1280,height:720},offline:place!=='web'}),page=await context.newPage()
  await page.addInitScript(save=>{
    if(window===top){localStorage.jungleV7??=save;return}
    window.heard=[]
    for(const type of ['keydown','keyup','blur'])addEventListener(type,e=>heard.push(Math.round(performance.now())+' ms '+type+(e.code?' '+e.code+(e.repeat?' repeat':''):'')),true)
    // When the run began, by the clock of the stage: the press of 도전 시작.
    addEventListener('click',e=>{if(e.target.id==='start')window.began=performance.now()},true)
    addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&window.began)window.jumped=performance.now()-window.began},true)
  },JSON.stringify(finished))
  await page.goto(url);await page.waitForSelector('#play:not([disabled])')
  const stage=()=>page.frames().find(f=>f!==page.mainFrame())
  const frames=n=>page.evaluate(n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()}),n)
  await page.click('#playground');await page.locator('#panel button',{hasText:/^타일 러시/}).first().click()
  await page.waitForFunction(()=>document.querySelector('#arcade iframe'))
  await stage().waitForFunction(()=>document.querySelector('#loading')?.hidden);await frames(6)
  const running=()=>stage().waitForFunction(()=>!document.getElementById('pause').hidden)
  let between=''
  if(way==='during'){
    await stage().click('#start');await running()
    const t=Date.now();await page.keyboard.down('KeyW');await frames(60);await page.keyboard.down('Space')
    between=' · the jump key '+((Date.now()-t)/1000).toFixed(2)+' s after W'
  }else if(way==='at'){
    await stage().click('#start');await running();await page.keyboard.down('KeyW')
    // By the clock of the stage, so that a slow answer of the browser does not move the moment.
    await stage().waitForFunction(s=>performance.now()-window.began>=s*1000-8,moments[i],{polling:'raf'})
    await page.keyboard.down('Space')
    between=' · the jump key '+(await stage().evaluate(()=>window.jumped/1000)).toFixed(2)+' s after the run began'
  }else{
    await page.keyboard.down('Space');await running();await page.keyboard.down('KeyW')
  }
  const t=Date.now()
  const ended=await stage().waitForFunction(()=>!document.getElementById('modal').hidden&&!document.getElementById('summary').hidden,null,{timeout:cap}).then(()=>true,()=>false)
  const s=((Date.now()-t)/1000).toFixed(1)
  if(ended)console.log('run '+String(i+1).padStart(2)+': the summary shows after '+s+' s'+between)
  else{
    open++
    const at=await stage().evaluate(()=>({round:document.getElementById('round').textContent,paused:!document.getElementById('modal').hidden,heard}))
    console.log('run '+String(i+1).padStart(2)+': NO SUMMARY after '+s+' s'+between+' · the stage is at '+at.round+(at.paused?', paused':', not paused')+' · it heard: '+at.heard.join(', '))
  }
  await page.keyboard.up('Space');await page.keyboard.up('KeyW');await context.close()
}
console.log(open+' of '+times+' runs did not end in '+cap/1000+' s · '+way+' · '+place)
await browser.close();web.close()
process.exit(open&&way!=='at'?1:0)
