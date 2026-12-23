// Watch both demonstrations in the real page, then play a real round. Build first
// with python3 scripts/offline.py. Two browsers run side by side in about a minute.
import assert from 'node:assert/strict'
import {launch,serve,tools,watch} from './support/browser.mjs'

const beats=[0,2,4,6,8,10,12,14,16,17,20,21,24,25,28,29,32,33,34,35,36,37,38,39]
const moves='031230213012130212033210',arrows=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight']
const finished={format:'jungle-7',current:29,unlocked:5,complete:true,
  s:Array(30).fill(3),f:Array(30).fill(0),t:Array(30).fill(20),opts:{cinema:false,quality:'low'}}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))

const web=await serve()
let about
async function visit(name,save,card,demonstration){
  const browser=await launch()
  try{
    about??=tools(browser)
    const page=await browser.newPage({viewport:{width:480,height:300}})
    const errors=watch(page)
    await page.addInitScript(save=>{
      if(window!==top)return
      if(save)localStorage.jungleV7??=save
      window.scores=[]
      addEventListener('message',e=>{if(e.data?.channel==='jungle17'&&e.data.kind==='score')scores.push(e.data)})
    },save&&JSON.stringify(save))
    await page.goto(web.url)
    const campaign=()=>page.evaluate(()=>{const {jungleArcade,...rest}=localStorage;return JSON.stringify(rest)})
    const saved=()=>page.evaluate(()=>[scores.length,JSON.parse(localStorage.jungleArcade||'{}').beat||0])
    await page.click('#playground')
    await page.click('#panel button:has-text("'+card+'")')
    const before=await campaign()
    const show=page.frameLocator('#arcade iframe')
    if(demonstration)await show.locator(demonstration).click({timeout:20000})
    await show.locator('#outcome:has-text("SHOW TIME")').waitFor({timeout:60000})
    assert.deepEqual(await saved(),[0,0],name+' wrote a score')
    console.log('watched '+name+': 0 records')

    // The start button and the chart share one clock. Press real keys on it.
    await show.locator('#again').click()
    const start=performance.now()
    for(const [i,at] of beats.entries()){
      await wait(start+(at+4)/1.8*1000-performance.now())
      await page.keyboard.press(arrows[moves[i]])
    }
    await show.locator('#outcome:not(:has-text("SHOW TIME"))').waitFor({timeout:20000})
    const result=await show.locator('#stats').textContent(),points=+result.match(/[\d,]+/)[0].replace(/,/g,'')
    assert(points>0,'The real round did not score')
    assert.deepEqual(await saved(),[1,points],name+': a new best must be saved exactly once')
    assert.equal(await campaign(),before,name+' changed the campaign save')
    console.log('played after '+name+': '+result.trim()+' · saved once')
    await show.locator('#badge').click()
    await page.locator('#panel:has-text("최고 '+points.toLocaleString('ko-KR')+'점")').waitFor({timeout:20000})
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
try{
  await Promise.all([
    visit('the ordinary demonstration',null,'정글 비트','#show'),
    visit('the finale',finished,'06 숲의 대축제',null)
  ])
}finally{web.close()}
console.log(about)
console.log('PASS: two demonstrations wrote no record, each real round saved its new best exactly once, campaign saves unchanged')
