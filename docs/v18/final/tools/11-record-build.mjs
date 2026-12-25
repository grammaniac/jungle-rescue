// What does the record of a try say about the game that made it? In a real browser.
// One fresh visitor for each way of opening the game: the page as it is, the page with
// ?cover=b, and the two single files if they are built. The visitor agrees to the record,
// tries the first stage, leaves it and saves the record to a file with the game's own
// button. A last visitor has records of an older game in the browser.
// Usage: node 11-record-build.mjs GAME_FOLDER SUPPORT_FOLDER [SHOTS_FOLDER]
//   GAME_FOLDER     the game to look at, built with python3 scripts/offline.py (and --cover b)
//   SUPPORT_FOLDER  a folder whose tests/support/browser.mjs is used
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]),shots=process.argv[4]&&path.resolve(process.argv[4])
const {launch,serve,tools,watch}=await import(pathToFileURL(path.join(support,'tests/support/browser.mjs')).href)
const version=fs.readFileSync(path.join(game,'index.html'),'utf8').match(/id="release">V ([\d.]+)/)[1]
// Two tries as a game before V18.0 left them in the browser: no version, no cover.
const older=[{stage:1,area:'숲의 입구',difficulty:'adventure',device:'keyboard',result:'clear',reason:'',seconds:41,pauses:0,gems:0,hits:0,calls:0,callsByAnimal:{},friends:0,rescuesByAnimal:{},
  legs:[{leg:1,area:'숲의 입구',seconds:41,result:'clear',gems:0,hits:0,calls:0,callsByAnimal:{},friends:0,rescuesByAnimal:{},hazards:[]}]},
  {stage:2,area:'통나무 다리',difficulty:'adventure',device:'keyboard',result:'fail',reason:'가시덩굴',seconds:12,pauses:0,gems:0,hits:1,calls:0,callsByAnimal:{},friends:0,rescuesByAnimal:{},
  legs:[{leg:1,area:'통나무 다리',seconds:12,result:'fail',gems:0,hits:1,calls:0,callsByAnimal:{},friends:0,rescuesByAnimal:{},hazards:[{reason:'가시덩굴',seconds:12}]}]}]
const web=await serve(game),browser=await launch()
const rows=[],say=value=>value===undefined?'(not there)':JSON.stringify(value)
async function visit(name,url,{earlier,shot}={}){
  const context=await browser.newContext({viewport:{width:800,height:450},acceptDownloads:true}),page=await context.newPage(),errors=watch(page)
  if(earlier)await page.addInitScript(list=>{localStorage.junglePlaytestV1??=list;localStorage.junglePlaytestEnabled??='yes'},JSON.stringify(earlier))
  const button=text=>page.click('#panel button:has-text("'+text+'")')
  const leave=async()=>{while(await page.isVisible('#modal'))await page.click('#close')}
  try{
    await page.goto(url);await page.waitForSelector('#play:not([disabled])')
    const cover=await page.evaluate(()=>document.documentElement.dataset.cover||'a')
    await page.click('#chapters');await button('플레이 테스트 기록')
    if(!earlier){await button('동의하고 기록 시작')}
    await leave()
    // A new visitor sees the opening film first. It is skipped, as a player would.
    await page.click('#play');await page.click('#skip')
    await page.waitForSelector('#pause',{state:'visible'});await page.click('#pause');await button('메인 화면')
    await page.click('#chapters');await button('플레이 테스트 기록')
    if(shots&&shot)await page.screenshot({path:path.join(shots,shot+'.png')})
    const lines=await page.evaluate(()=>[...document.querySelectorAll('#panel .testNote div')].map(d=>d.textContent).filter(t=>/표지/.test(t)))
    const [file]=await Promise.all([page.waitForEvent('download'),button('JSON 파일 저장')])
    const told=JSON.parse(fs.readFileSync(await file.path(),'utf8')),stored=await page.evaluate(()=>JSON.parse(localStorage.junglePlaytestV1))
    rows.push([name,'cover '+cover.toUpperCase(),stored.map(a=>say(a.version)+' · '+say(a.cover)).join(', '),say(told.exportedBy),file.suggestedFilename(),
      told.builds?told.builds.map(b=>b.version+'/'+b.cover+': '+b.summary.attempts).join(', '):'(not there)',lines.join(' / ')||'(not there)',errors.length?errors.join('; '):'none'])
  }catch(error){rows.push([name,'','could not be read: '+String(error.message).split('\n')[0],'','','','',errors.join('; ')])}
  await context.close()
}
await visit('the page',web.url,{shot:'11-record-cover-a'})
await visit('the page with ?cover=b',web.url+'?cover=b',{shot:'11-record-cover-b'})
for(const name of ['Jungle-V'+version+'.html','Jungle-V'+version+'-cover-b.html']){
  const file=path.join(game,'dist',name)
  if(fs.existsSync(file))await visit('the single file '+name,pathToFileURL(file).href)
  else rows.push(['the single file '+name,'','not built','','','','',''])
}
await visit('the page, after two tries of an older game',web.url,{earlier:older,shot:'11-record-older'})
console.log(['how the game was opened','what its first screen shows','version · cover of each stored try','the file says it was written by','name of the file','tries for each game in the file','rows on the screen','faults'].join(' | '))
for(const row of rows)console.log(row.join(' | '))
console.log(tools(browser)+' · the game says it is V '+version)
await browser.close();web.close()
