// Second evaluation, V18-04. The friends' photo on many screen shapes: is the count
// in the caption ('29 / 29 + Julia') whole, inside the frame and not under a button?
// Usage: node 04-caption.mjs GAME_FOLDER SUPPORT_FOLDER [pictures]
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2]),pictures=process.argv[4]
if(pictures)fs.mkdirSync(pictures,{recursive:true})
const {launch,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const everyone=[...Array(29).keys()]
const save=(found,complete=false)=>({format:'jungle-7',current:Math.max(-1,...found)<28?Math.max(-1,...found)+1:29,
  unlocked:5,complete,s:Array.from({length:30},(_,n)=>found.includes(n)||n===29&&complete?1+n%3:0),
  f:Array(30).fill(0),t:Array.from({length:30},(_,n)=>found.includes(n)?20:0),opts:{cinema:false,quality:'low'}})
const saves={ending:save(everyone,true),everyone:save(everyone),seven:save([0,3,4,9,14,19,26])}
// The ten of tests/photo.mjs first, then the two of the first evaluation, then shapes between them.
const sizes=[[1280,720],[390,844],[844,390],[360,640],[667,375],[820,1180],[375,553],[667,331],[320,568],[568,320],
  [390,360],[320,500],
  [360,360],[400,400],[412,380],[480,360],[420,400],[500,480],[320,460],[320,480],[300,500],[280,653],[344,882],[360,500],[375,500],[390,500],[414,500],[430,560],
  [640,360],[720,360],[800,360],[600,400],[540,420],[768,1024],[1024,768],[1366,768],[1920,1080]]
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const rows=[]
for(const state of ['ending','everyone','seven'])for(const [width,height] of state==='ending'?sizes:sizes.slice(0,12)){
  const touch=width<1000
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(data=>{if(window===top)localStorage.jungleV7??=data},JSON.stringify(saves[state]))
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  await page.click('#album');await page.click('#ourPhoto')
  await page.waitForSelector('.family figcaption b')
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const m=await page.evaluate(()=>{
    const q=s=>document.querySelector(s),R=e=>e.getBoundingClientRect()
    const b=q('.family figcaption b'),r=R(b),frame=R(q('.family')),cap=R(q('.family figcaption')),panel=R(q('#panel'))
    // The count as text: a range gives the box of the glyphs alone.
    const range=document.createRange();range.selectNodeContents(b);const g=range.getBoundingClientRect()
    const at=(x,y)=>{const e=document.elementFromPoint(x,y);return e===b||b.contains(e)?'':(e?.id||e?.className||e?.tagName||'nothing')+(e?.textContent?' "'+e.textContent.trim().slice(0,12)+'"':'')}
    const y=(g.top+g.bottom)/2,points=[g.left+1,g.left+g.width*.25,g.left+g.width*.5,g.left+g.width*.75,g.right-1]
    const over=points.map(x=>at(x,y)).filter(Boolean)
    const buttons=[...document.querySelectorAll('#panel .action,#panel #close')].filter(e=>e.getClientRects().length).map(e=>{const k=R(e)
      const w=Math.max(0,Math.min(k.right,g.right)-Math.max(k.left,g.left)),h=Math.max(0,Math.min(k.bottom,g.bottom)-Math.max(k.top,g.top))
      return {text:e.textContent.trim().slice(0,10)||e.id,overlap:Math.round(w)*Math.round(h)?Math.round(w)+'×'+Math.round(h):''}}).filter(k=>k.overlap)
    // The words on the left of the count must not run into it either.
    const words=document.createRange();words.setStart(q('.family figcaption').firstChild,0);words.setEnd(q('.family figcaption').firstChild,q('.family figcaption').firstChild.length)
    const w=words.getBoundingClientRect()
    return {count:b.textContent,glyphs:[Math.round(g.left),Math.round(g.right)],frame:[Math.round(frame.left),Math.round(frame.right)],
      beyondFrame:Math.round(Math.max(0,g.right-frame.right,frame.left-g.left)),beyondScreen:Math.round(Math.max(0,g.right-innerWidth,-g.left,g.bottom-innerHeight,-g.top)),
      coveredAt:over.length+' of 5',coveredBy:[...new Set(over)].join(' / '),buttons:buttons.map(k=>k.text+' '+k.overlap).join(', '),
      wordsRunIn:Math.round(Math.max(0,w.right-g.left)),lines:Math.round(cap.height),portrait:innerWidth<innerHeight}
  })
  const bad=m.beyondFrame>0||m.beyondScreen>0||m.coveredAt!=='0 of 5'||m.wordsRunIn>0
  rows.push({save:state,screen:width+'×'+height,count:m.count,beyondFrame:m.beyondFrame,beyondScreen:m.beyondScreen,covered:m.coveredAt,by:m.coveredBy.slice(0,34),wordsRunIn:m.wordsRunIn,verdict:bad?'BROKEN':'whole'})
  if(pictures&&(bad||width===1280&&state==='ending'||width===390&&height===844&&state==='ending'))await page.screenshot({path:path.join(pictures,state+'-'+width+'x'+height+'.png')})
  assert.deepEqual(errors,[]);await context.close()
}
console.table(rows)
const broken=rows.filter(r=>r.verdict==='BROKEN')
console.log(about)
console.log(broken.length+' of '+rows.length+' cases show a count that is cut or covered: '+broken.map(r=>r.save+' '+r.screen).join(', '))
await browser.close();web.close()
