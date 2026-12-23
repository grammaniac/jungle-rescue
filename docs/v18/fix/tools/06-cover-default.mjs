// After the fix of V18-06: the default page must not show its own cover any later than before.
// Usage: node 06-cover-default.mjs GAME_FOLDER SUPPORT_FOLDER
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const {launch,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const line={offline:false,downloadThroughput:1.6e6/8,uploadThroughput:750e3/8,latency:150}
async function visit(query,[width,height]){
  const touch=width<1000
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const page=await context.newPage(),errors=watch(page),cdp=await context.newCDPSession(page)
  await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',line)
  const asked=[]
  cdp.on('Network.requestWillBeSent',e=>{if(/cover[\w-]*\.webp/.test(e.request.url))asked.push([e.request.url.split('/').pop().split('?')[0],e.initiator.type,Math.round(e.timestamp*1000)])})
  let first=0
  cdp.on('Network.requestWillBeSent',e=>{first||=Math.round(e.timestamp*1000)})
  await page.goto(web.url+query,{waitUntil:'commit'})
  await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>/cover[\w-]*\.webp/.test(e.name)&&e.responseEnd),null,{timeout:120000})
  const done=await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>/cover[\w-]*\.webp/.test(e.name)).map(e=>[e.name.split('/').pop().split('?')[0],Math.round(e.startTime),Math.round(e.responseEnd)]))
  await context.close()
  return {asked:asked.map(a=>a[0]+' by '+a[1]+' at +'+(a[2]-first)+' ms').join(', '),done:done.map(d=>d[0]+' '+d[1]+'→'+d[2]).join(', ')}
}
for(const size of [[390,844],[1280,720]])for(const query of ['','?cover=b'])for(let i=0;i<3;i++){
  const v=await visit(query,size);console.log(size.join('×').padEnd(9),(query||'(default)').padEnd(10),v.asked.padEnd(48),'| start→end ms:',v.done)
}
console.log(about)
await browser.close();web.close()
