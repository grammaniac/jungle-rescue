// After the re-check, follow-up of V18-04. The friends' photo dialog on any upright screens:
// how much room is left before it scrolls, for every text the dialog can show. Each
// screen is loaded anew, so nothing is measured in the middle of a change. SCREENS names
// the screens, as in SCREENS=600x960,480x800. A style sheet as the third argument is laid on top.
// Usage: node 04-photo-screens.mjs GAME_FOLDER SUPPORT_FOLDER [STYLE.css|-] [all]
import fs from 'node:fs'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const extra=process.argv[4]&&process.argv[4]!=='-'?fs.readFileSync(process.argv[4],'utf8'):'',all=process.argv[5]==='all'
const {launch,serve,watch}=await import(support+'/tests/support/browser.mjs')
const everyone=[...Array(29).keys()]
const save=(found,complete=false)=>({format:'jungle-7',current:Math.max(-1,...found)<28?Math.max(-1,...found)+1:29,
  unlocked:5,complete,s:Array.from({length:30},(_,n)=>found.includes(n)||n===29&&complete?1+n%3:0),
  f:Array(30).fill(0),t:Array.from({length:30},(_,n)=>found.includes(n)?20:0),opts:{cinema:false,quality:'low'}})
const saves={nobody:null,duri:{...save([0]),unlocked:0},seven:save([0,3,4,9,14,19,26]),most:save(everyone.slice(0,28)),everyone:save(everyone),
  julia:save(everyone.slice(0,25),true),ending:save(everyone,true)}
const screens=all?[[375,553],[320,568],[360,560],[320,480],[360,640],[393,600],[412,640],[414,660],[384,700],[360,720],[428,739],[600,740],[280,653],[344,882],[390,844],[412,915],[768,1024]]
  :[[375,553],[320,568],[360,560],[360,640],[412,640],[280,653],[428,739]]
if(process.env.SCREENS){screens.length=0;screens.push(...process.env.SCREENS.split(',').map(s=>s.split('x').map(Number)))}
const web=await serve(game),browser=await launch()
const rows=[]
for(const [width,height] of screens)for(const [state,data] of Object.entries(saves)){
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(data=>{if(window===top&&data)localStorage.jungleV7??=data},data&&JSON.stringify(data))
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  await page.click('#album');await page.click('#ourPhoto');await page.waitForSelector('.family .face')
  if(extra)await page.addStyleTag({content:extra})
  await page.waitForFunction(()=>document.fonts.status==='loaded')
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  const seen=await page.evaluate(()=>{
    const panel=document.querySelector('#panel'),box=o=>o.getBoundingClientRect(),r=n=>Math.round(n*10)/10
    const cap=panel.querySelector('figcaption'),span=cap.querySelector('span'),b=cap.querySelector('b'),p=panel.querySelector('p'),h2=panel.querySelector('h2')
    const lines=o=>{const range=document.createRange();range.selectNodeContents(o);return new Set([...range.getClientRects()].map(q=>Math.round(q.top))).size}
    // The first candidate has the words of the caption without a box of their own: there the columns about the words stay empty.
    const below=span?box(b).top>=box(span).bottom-1:false
    // How far the words are from needing one more line: the room that is left in their box.
    const natural=o=>{const range=document.createRange();range.selectNodeContents(o);return Math.max(...[...range.getClientRects()].map(q=>q.width))}
    return {room:r(innerHeight*.9-box(panel).height),scroll:panel.scrollHeight-panel.clientHeight,photo:r(box(panel.querySelector('.family')).width),
      h2:r(box(h2).height),cap:r(box(cap).height),words:span?lines(span)+(below?' above':' beside'):'—',wordsBox:span?r(box(span).width):'—',wordsWide:span?r(natural(span)):'—',count:r(box(b).width)+'×'+r(box(b).height),
      p:lines(p)+' ('+r(box(p).height)+')',pBox:r(box(p).width),pWide:r(natural(p)),actions:[...panel.querySelectorAll('.action')].map(o=>r(box(o).height)).join('+'),
      rest:r(box(panel).height-box(panel.querySelector('.crowd')).height)}
  })
  rows.push({screen:width+'×'+height,save:state,...seen,faults:errors.length})
  await context.close()
}
await browser.close();web.close()
console.table(rows)
const tight=rows.filter(r=>r.scroll>1||r.room<4)
console.log(tight.length+' of '+rows.length+' leave less than 4 px or scroll: '+tight.map(r=>r.screen+' '+r.save+' '+(r.scroll>1?'scrolls '+r.scroll:r.room)).join(', '))
