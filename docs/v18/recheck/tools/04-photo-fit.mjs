// The re-check, follow-up of V18-04. The friends' photo on small upright screens: how much
// room is left before the dialog has to scroll, and with which font the words are drawn.
// A machine with another Korean font draws taller lines. Run it a second time with
// FONTCONFIG_FILE pointing at a set that holds Noto Sans KR to see such a machine.
// Build first with python3 scripts/offline.py in GAME_FOLDER.
// Usage: node 04-photo-fit.mjs GAME_FOLDER SUPPORT_FOLDER
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const {launch,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const everyone=[...Array(29).keys()]
const save=(found,complete=false)=>({format:'jungle-7',current:Math.max(-1,...found)<28?Math.max(-1,...found)+1:29,
  unlocked:5,complete,s:Array.from({length:30},(_,n)=>found.includes(n)||n===29&&complete?1+n%3:0),
  f:Array(30).fill(0),t:Array.from({length:30},(_,n)=>found.includes(n)?20:0),opts:{cinema:false,quality:'low'}})
const saves={nobody:null,duri:{...save([0]),unlocked:0},seven:save([0,3,4,9,14,19,26]),everyone:save(everyone),ending:save(everyone,true)}
const screens=[[375,553],[320,568],[360,640],[390,844],[360,560],[393,600],[412,640],[414,660],[320,480],[384,700],[360,720],[428,739],[600,740]]
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const rows=[]
let font=''
for(const [width,height] of screens)for(const [state,data] of Object.entries(saves)){
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true})
  const page=await context.newPage(),errors=watch(page),cdp=await context.newCDPSession(page)
  await page.addInitScript(data=>{if(window===top&&data)localStorage.jungleV7??=data},data&&JSON.stringify(data))
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  await page.click('#album');await page.click('#ourPhoto');await page.waitForSelector('.family .face')
  await page.waitForFunction(()=>document.fonts.status==='loaded')
  const seen=await page.evaluate(()=>{
    const panel=document.querySelector('#panel'),box=o=>o.getBoundingClientRect()
    const limit=innerHeight*.9,parts=[...panel.children].filter(o=>o.getClientRects().length).map(o=>(o.className||o.tagName).toString().split(' ')[0].toLowerCase()+' '+Math.round(box(o).height*10)/10)
    return {scroll:panel.scrollHeight-panel.clientHeight,height:box(panel).height,limit,parts:parts.join(' · '),
      photo:Math.round(box(document.querySelector('.family')).width),family:getComputedStyle(document.body).fontFamily}
  })
  if(!font){
    await cdp.send('DOM.enable');await cdp.send('CSS.enable')
    const {root}=await cdp.send('DOM.getDocument'),{nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#panel p'})
    const {fonts}=await cdp.send('CSS.getPlatformFontsForNode',{nodeId})
    font=fonts.map(f=>f.familyName+' ×'+f.glyphCount).join(', ')
  }
  rows.push({screen:width+'×'+height,save:state,'room left before it scrolls (px)':+(seen.limit-seen.height).toFixed(1),'scrolls by (px)':seen.scroll,'photo width':seen.photo,
    verdict:seen.scroll>1?'NEEDS SCROLLING':'—',parts:seen.parts,faults:errors.length})
  await context.close()
}
await browser.close();web.close()
console.log('the words of the dialog are drawn with: '+font)
console.table(rows)
console.log(rows.filter(r=>r.verdict!=='—').length+' of '+rows.length+' photos need scrolling')
console.log(about)
