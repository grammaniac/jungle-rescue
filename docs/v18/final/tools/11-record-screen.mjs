// How does the play-test dialog look with the rows for each version and cover? In a real
// browser, at five screen sizes: before the tester has agreed, and with tries of an older
// game and of both covers in the record. Nothing may stick out sideways, and every button
// must be reachable.
// Usage: node 11-record-screen.mjs GAME_FOLDER SUPPORT_FOLDER [SHOTS_FOLDER]
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]),shots=process.argv[4]&&path.resolve(process.argv[4])
const {launch,serve,tools,watch}=await import(pathToFileURL(path.join(support,'tests/support/browser.mjs')).href)
const leg=(result,seconds)=>[{leg:1,area:'숲의 입구',seconds,result,gems:0,hits:0,calls:0,callsByAnimal:{},friends:0,rescuesByAnimal:{},hazards:[]}]
const one=(stage,result,seconds,mark={})=>({stage,area:'숲의 입구',...mark,difficulty:'adventure',device:'touch',result,reason:result==='fail'?'가시덩굴':'',seconds,pauses:0,gems:0,hits:0,calls:0,
  callsByAnimal:{},friends:0,rescuesByAnimal:{},legs:leg(result,seconds)})
const a={version:'18.0',cover:'a'},b={version:'18.0',cover:'b'}
const mixed=[one(1,'clear',41),one(2,'fail',12),one(2,'clear',95),one(1,'clear',38,a),one(2,'fail',9,a),one(2,'clear',71,a),one(1,'clear',36,b),one(2,'clear',64,b)]
const sizes=[[1280,720,'desktop'],[800,450,'small window'],[390,844,'phone upright'],[844,390,'phone lying'],[320,568,'small phone upright']]
const web=await serve(game),browser=await launch(),rows=[]
for(const [state,store] of [['before agreeing',{}],['tries of an older game and of both covers',{junglePlaytestEnabled:'yes',junglePlaytestV1:JSON.stringify(mixed)}]]){
  for(const [width,height,name] of sizes){
    const context=await browser.newContext({viewport:{width,height},hasTouch:width<900,isMobile:width<900}),page=await context.newPage(),errors=watch(page)
    await page.addInitScript(store=>{for(const [k,v] of Object.entries(store))localStorage[k]??=v},store)
    await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
    await page.click('#chapters');await page.click('#panel button:has-text("플레이 테스트 기록")')
    await page.waitForFunction(()=>/플레이 테스트/.test(document.querySelector('#panel h2')?.textContent||''))
    const seen=await page.evaluate(()=>{
      const panel=document.querySelector('#panel'),box=panel.getBoundingClientRect()
      const scroller=[panel,...panel.querySelectorAll('*')].find(e=>e.scrollHeight>e.clientHeight+1&&/auto|scroll/.test(getComputedStyle(e).overflowY))
      const sideways=[panel,...panel.querySelectorAll('*')].filter(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth>0).map(e=>e.className||e.tagName)
      const out=[...panel.querySelectorAll('.testLog *,button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<box.left-1||r.right>box.right+1)}).length
      const text=[...panel.querySelectorAll('.testNote div')].map(d=>d.textContent).filter(t=>/표지/.test(t))
      const buttons=[...panel.querySelectorAll('button')].filter(b=>b.id!=='close')
      // Every button can be brought into view by scrolling the dialog.
      let reachable=0
      for(const b of buttons){b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();if(r.top>=-1&&r.bottom<=innerHeight+1)reachable++}
      panel.scrollTop=0;if(scroller)scroller.scrollTop=0
      return {rows:text,lines:text.map(t=>{const d=[...panel.querySelectorAll('.testNote div')].find(d=>d.textContent===t);return Math.round(d.getBoundingClientRect().height/parseFloat(getComputedStyle(d).lineHeight))}),
        scrolls:!!scroller,sideways,out,buttons:buttons.length,reachable,note:panel.querySelector('.testLog>.testNote:last-child')?.textContent||''}
    })
    if(shots)await page.screenshot({path:path.join(shots,'11-dialog-'+(store.junglePlaytestV1?'records':'ask')+'-'+width+'x'+height+'.png')})
    rows.push([state,width+'×'+height+' '+name,seen.rows.length?seen.rows.length+' rows, each on '+[...new Set(seen.lines)].join(' or ')+' line(s)':'no rows',seen.scrolls?'scrolls':'fits',
      seen.sideways.length?'wider than its box: '+seen.sideways.join(', '):'nothing', seen.out?seen.out+' parts':'nothing',seen.reachable+' of '+seen.buttons,errors.length?errors.join('; '):'none'])
    if(width===390)rows.at(-1).push(seen.note)
    await context.close()
  }
}
console.log(['state','screen','rows for version and cover','dialog','sideways overflow','outside the dialog','buttons that can be reached','faults','the note at the foot (390 wide)'].join(' | '))
for(const row of rows)console.log(row.join(' | '))
console.log(tools(browser))
await browser.close();web.close()
