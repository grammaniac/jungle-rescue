// How much of the play-test dialog is below its lower edge, and which buttons does one have
// to scroll to? The rows for each version and cover and the longer note make the dialog
// taller, so this measures it in a real browser on twelve screens and in five states of the
// record, for any commit: run it on the commit before and on the final one and compare.
// Usage: node 11-record-fit.mjs GAME_FOLDER SUPPORT_FOLDER
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3])
const {launch,serve,tools,watch}=await import(pathToFileURL(path.join(support,'tests/support/browser.mjs')).href)
const leg=(result,seconds)=>[{leg:1,area:'숲의 입구',seconds,result,gems:0,hits:0,calls:0,callsByAnimal:{},friends:0,rescuesByAnimal:{},hazards:[]}]
const one=(stage,result,seconds,mark={})=>({stage,area:'숲의 입구',...mark,difficulty:'adventure',device:'touch',result,reason:result==='fail'?'가시덩굴':'',seconds,pauses:0,gems:0,hits:0,calls:0,
  callsByAnimal:{},friends:0,rescuesByAnimal:{},legs:leg(result,seconds)})
const a={version:'18.0',cover:'a'},b={version:'18.0',cover:'b'}
const old=[one(1,'clear',41),one(2,'fail',12),one(2,'clear',95)],ofA=[one(1,'clear',38,a),one(2,'fail',9,a),one(2,'clear',71,a)],ofB=[one(1,'clear',36,b),one(2,'clear',64,b)]
const record=list=>({junglePlaytestEnabled:'yes',junglePlaytestV1:JSON.stringify(list)})
const states=[['before agreeing',{}],['agreed, no try yet',{junglePlaytestEnabled:'yes'}],['tries of this game, cover A',record(ofA)],['tries of both covers',record([...ofA,...ofB])],
  ['tries of an older game and of both covers',record([...old,...ofA,...ofB])]]
const sizes=[[1280,720,'desktop'],[800,450,'small window'],[844,390,'phone lying'],[430,932,'large phone'],[412,915,'phone'],[393,852,'phone'],[390,844,'phone'],
  [390,664,'the same phone inside a browser with its bars'],[375,667,'small phone'],[360,800,'phone'],[360,640,'small phone'],[320,568,'smallest phone']]
const web=await serve(game),browser=await launch(),rows=[]
for(const [state,store] of states)for(const [width,height,name] of sizes){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<900,isMobile:width<900}),page=await context.newPage(),errors=watch(page)
  await page.addInitScript(store=>{for(const [k,v] of Object.entries(store))localStorage[k]??=v},store)
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  await page.click('#chapters');await page.click('#panel button:has-text("플레이 테스트 기록")')
  await page.waitForFunction(()=>/플레이 테스트/.test(document.querySelector('#panel h2')?.textContent||''))
  const seen=await page.evaluate(()=>{
    const panel=document.querySelector('#panel')
    const scroller=[panel,...panel.querySelectorAll('*')].find(e=>e.scrollHeight>e.clientHeight+1&&/auto|scroll/.test(getComputedStyle(e).overflowY))
    if(scroller)scroller.scrollTop=0
    const edge=(scroller||panel).getBoundingClientRect().bottom
    const buttons=[...panel.querySelectorAll('button')].filter(b=>b.id!=='close')
    const below=buttons.filter(b=>b.getBoundingClientRect().bottom>Math.min(edge,innerHeight)+1).map(b=>b.textContent.trim())
    const rows=[...panel.querySelectorAll('.testNote div')].filter(d=>/표지/.test(d.textContent)).length
    return {hidden:scroller?scroller.scrollHeight-scroller.clientHeight:0,buttons:buttons.length,below,rows,close:!!panel.querySelector('#close')?.getBoundingClientRect().width}
  })
  rows.push([state,width+'×'+height+' '+name,seen.rows+' rows',seen.hidden?seen.hidden+' px below the edge':'all in view',
    seen.below.length?seen.below.length+' of '+seen.buttons+' buttons need scrolling: '+seen.below.join(', '):'all '+seen.buttons+' buttons in view',
    seen.close?'the × is in view':'NO × IN VIEW',errors.length?errors.join('; '):'none'])
  await context.close()
}
console.log(['state of the record','screen','rows for version and cover','the dialog','its buttons','closing','faults'].join(' | '))
for(const row of rows)console.log(row.join(' | '))
const scroll=rows.filter(r=>r[3]!=='all in view').length
console.log(scroll+' of '+rows.length+' dialogs have something below the edge; '+rows.filter(r=>!r[4].startsWith('all ')).length+' of them hide a button until one scrolls')
console.log(tools(browser))
await browser.close();web.close()
