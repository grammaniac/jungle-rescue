// Second evaluation, V18-06. The web page opened with ?cover=b and an empty cache:
// which cover pictures travel, and what the needless one costs on a slow line.
// The cost is the difference to the same page with that one request refused.
// Usage: node 06-cover.mjs GAME_FOLDER SUPPORT_FOLDER
import assert from 'node:assert/strict'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const {launch,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const lines={
  'no limit':null,
  'slow 4G (1.6 Mbit/s, 150 ms)':{offline:false,downloadThroughput:1.6e6/8,uploadThroughput:750e3/8,latency:150},
  '3G (400 kbit/s, 400 ms)':{offline:false,downloadThroughput:400e3/8,uploadThroughput:400e3/8,latency:400}}
async function visit(query,[width,height],line,refuse){
  const touch=width<1000
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const page=await context.newPage(),errors=watch(page),cdp=await context.newCDPSession(page)
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:false})
  if(lines[line])await cdp.send('Network.emulateNetworkConditions',lines[line])
  const got={},urls={}
  cdp.on('Network.requestWillBeSent',e=>{urls[e.requestId]=e.request.url})
  cdp.on('Network.loadingFinished',e=>{const u=urls[e.requestId]||'';const name=u.split('/').pop().split('?')[0]||'index.html';got[name]=(got[name]||0)+e.encodedDataLength})
  if(refuse)await page.route('**/cover.webp*',r=>r.abort())
  await page.addInitScript(()=>{
    if(window!==top)return
    const t0=performance.now()
    const poll=()=>{const b=document.querySelector('#play');if(b&&!b.disabled)window.playAt=performance.now();else requestAnimationFrame(poll)}
    requestAnimationFrame(poll)
  })
  await page.goto(web.url+query,{waitUntil:'commit'})
  await page.waitForFunction(()=>window.playAt,null,{timeout:300000})
  await page.waitForLoadState('load',{timeout:300000})
  await page.waitForTimeout(lines[line]?1500:400)
  const timing=await page.evaluate(()=>{
    const r=name=>performance.getEntriesByType('resource').find(e=>e.name.includes('/'+name))
    const end=name=>r(name)?Math.round(r(name).responseEnd):null
    return {play:Math.round(playAt),load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),
      shown:getComputedStyle(document.querySelector('#menu')||document.body).backgroundImage.match(/cover[\w-]*\.webp/g)?.join(' ')||'',
      a:end('cover.webp'),b:end('cover-b.webp'),bTall:end('cover-b-tall.webp'),
      fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0)}
  })
  const covers=Object.fromEntries(Object.entries(got).filter(([k])=>k.startsWith('cover')))
  const total=Object.values(got).reduce((a,b)=>a+b,0)
  if(!refuse)assert.deepEqual(errors,[])
  await context.close()
  return {covers,total,files:Object.keys(got).length,...timing}
}
const median=list=>list.slice().sort((a,b)=>a-b)[list.length>>1]
// 1. What travels.
const rows=[]
for(const size of [[390,844],[1280,720]])for(const query of ['','?cover=b']){
  const v=await visit(query,size,'no limit')
  rows.push({page:query,screen:size.join('×'),shown:v.shown,covers:Object.entries(v.covers).map(([k,n])=>k+' '+n.toLocaleString('en')).join(' + '),allBytes:v.total.toLocaleString('en'),files:v.files})
}
console.table(rows)
// 2. What the needless one costs. Three visits each, the middle value.
const cost=[]
for(const line of Object.keys(lines).slice(1))for(const size of [[390,844],[1280,720]]){
  const runs={shipped:[],refused:[]}
  for(let i=0;i<3;i++){runs.shipped.push(await visit('?cover=b',size,line,false));runs.refused.push(await visit('?cover=b',size,line,true))}
  const m=(set,key)=>median(runs[set].map(r=>r[key]??0))
  const own=size[0]<size[1]?'bTall':'b'
  cost.push({line,screen:size.join('×'),coverB_ms:m('shipped',own),coverB_withoutA_ms:m('refused',own),later_ms:m('shipped',own)-m('refused',own),
    play_ms:m('shipped','play'),play_withoutA_ms:m('refused','play'),playLater_ms:m('shipped','play')-m('refused','play'),
    load_ms:m('shipped','load'),load_withoutA_ms:m('refused','load'),bytes:m('shipped','total').toLocaleString('en'),bytesWithoutA:m('refused','total').toLocaleString('en')})
}
console.table(cost)
console.log(about)
await browser.close();web.close()
