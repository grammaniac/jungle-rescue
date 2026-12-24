// The re-check, V18-12. A check waits for the game, the game arrives late, the check gives up.
// What does the person who runs the check get to read: the reason alone, or a second
// error on top of it that comes from the probe's own request being cut off?
// The game's main file is held back for 2.2 seconds; the check waits 0.9 seconds.
// With fault the change of a file is wrong itself and fails while the page is open: that
// failure has to be heard, whatever is done about the one above.
// Usage: node 12-late-game.mjs GAME_FOLDER SUPPORT_FOLDER [plain | probe | probe-close | fault]
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2]),how=process.argv[4]||'probe'
const {launch,probe}=await import(support+'/tests/support/browser.mjs')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf','.mp3':'audio/mpeg','.svg':'image/svg+xml'}
const server=http.createServer((request,response)=>{
  const name=decodeURIComponent(new URL(request.url,'http://x').pathname),file=path.join(game,name==='/'?'index.html':name)
  if(!file.startsWith(game)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){response.writeHead(404);response.end();return}
  const send=()=>{response.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(file).pipe(response)}
  if(name==='/game.js')setTimeout(send,2200);else send()
})
await new Promise(done=>server.listen(0,'127.0.0.1',done))
const url='http://127.0.0.1:'+server.address().port+'/'
const heard=[]
process.on('unhandledRejection',e=>{heard.push('UNHANDLED: '+String(e.message||e).split('\n')[0])})
process.on('uncaughtException',e=>{heard.push('UNCAUGHT: '+String(e.message||e).split('\n')[0])})
const browser=await launch(),context=await browser.newContext(),page=await context.newPage()
if(how==='fault'){
  const {onTheWay}=await import(support+'/tests/support/browser.mjs')
  if(!onTheWay){console.log('fault | this support folder has no onTheWay');process.exit(2)}
  await page.route(/\/game\.js(\?.*)?$/,onTheWay(page,async()=>{throw Error('the change of the file is wrong itself')}))
}else if(how!=='plain')await probe(page,'window.probed=true')
let reason='nothing went wrong'
try{
  await page.goto(url,{timeout:900,waitUntil:'load'})
  await page.waitForSelector('#play:not([disabled])',{timeout:900})
}catch(e){reason=String(e.message).split('\n')[0]}
// A check that fails ends here: the page, the browser and the site are closed.
if(how==='probe-close')await context.close()
await browser.close();server.close()
await new Promise(done=>setTimeout(done,3000))
console.log(how+' | the check gave up with: '+reason)
console.log(how+' | beside it the process heard: '+(heard.length?heard.join(' · '):'nothing'))
process.exit(heard.length?3:0)
