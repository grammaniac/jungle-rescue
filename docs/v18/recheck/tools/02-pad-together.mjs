// The re-check, follow-up of V18-02. A stand-in standard pad is the only input.
// (a) B and Start go down in the same frame during a run of 타일 러시 and of 정글 비트.
// (b) The pad is unplugged during a run.
// Build first with python3 scripts/offline.py in GAME_FOLDER.
// Usage: node 02-pad-together.mjs GAME_FOLDER SUPPORT_FOLDER
import assert from 'node:assert/strict'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2])
const {launch,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const finished={format:'jungle-7',current:29,unlocked:5,complete:true,s:Array.from({length:30},(_,n)=>1+n%3),f:Array(30).fill(0),
  t:Array(30).fill(20),opts:{cinema:false,quality:'low'}}
const buttons={A:0,B:1,Start:9,Up:12,Down:13,Left:14,Right:15}
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const rows=[]
async function visit(){
  const context=await browser.newContext({viewport:{width:1280,height:720}})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(save=>{
    if(window!==top){
      window.keysSeen=[]
      for(const kind of ['keydown','keyup'])addEventListener(kind,e=>keysSeen.push((kind==='keydown'?'+':'-')+e.code),true)
      return
    }
    localStorage.jungleV7??=save
    const pad={connected:true,mapping:'standard',id:'Stand-in standard pad',index:0,axes:[0,0,0,0],
      buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0})),timestamp:0}
    window.plugged=true
    navigator.getGamepads=()=>{pad.timestamp=performance.now();return plugged?[pad,null,null,null]:[null,null,null,null]}
    window.button=(i,on)=>{pad.buttons[i].pressed=on;pad.buttons[i].value=+on}
    window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()})
  },JSON.stringify(finished))
  await page.route(/\/arcade\/zone\.html(\?.*)?$/,async route=>{
    const response=await route.fetch(),body=await response.text(),mark='function controls(){'
    assert.equal(body.split(mark).length,2,'The tile game has no place for the probe')
    await route.fulfill({response,body:body.replace(mark,'window.runner=()=>({x:p.x,s:p.s,phase,paused,held:[...keys].join(" ")});'+mark)})
  })
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  const stage=()=>page.frames().find(f=>f!==page.mainFrame())
  const frames=n=>page.evaluate(n=>frames(n),n)
  const set=(names,on)=>page.evaluate(([list,on])=>{for(const i of list)button(i,on)},[names.map(n=>buttons[n]),on])
  const tap=async(names,down=6)=>{await set(names,true);await frames(down);await set(names,false);await frames(6)}
  async function pick(test){
    const found=()=>page.evaluate(test=>new RegExp(test).test(document.activeElement?.textContent?.trim()||''),test.source)
    for(let i=0;i<40&&!await found();i++)await tap(['Down'])
    assert(await found(),'the pad never reached '+test);await tap(['A'])
  }
  async function ready(){
    await page.waitForFunction(()=>document.querySelector('#arcade iframe'))
    await stage().waitForFunction(()=>document.querySelector('#loading')?.hidden)
    await frames(4)
  }
  const inner=()=>stage().evaluate(()=>{
    const on=id=>{const o=document.getElementById(id);return !!o&&!o.hidden}
    return {layers:['home','live','result','overlay','modal'].filter(on).join(' ')||'run',run:window.runner?.(),keys:keysSeen.splice(0).join(' ')}
  })
  return {context,page,errors,stage,frames,set,tap,pick,ready,inner}
}

// (a) 타일 러시
for(const [name,press] of [['B alone',['B']],['Start alone',['Start']],['B and Start in the same frame',['B','Start']]]){
  const v=await visit()
  await v.pick(/^정글 놀이터/);await v.pick(/^타일 러시/);await v.ready()
  await v.tap(['A']);await v.stage().waitForFunction(()=>runner().phase==='game'&&runner().s>=0);await v.inner()
  await v.tap(press)
  const after=await v.inner()
  rows.push({where:'타일 러시, in a run',pressed:name,'keys that reached the stage':after.keys,after:after.layers==='modal'?'paused':after.layers+(after.run.paused?' (paused)':' (running)'),
    verdict:after.run.paused?'—':'NOT PAUSED',faults:v.errors.length})
  await v.context.close()
}
// (a) 정글 비트
for(const [name,press] of [['Start alone',['Start']],['B and Start in the same frame',['B','Start']]]){
  const v=await visit()
  await v.pick(/^정글 놀이터/);await v.pick(/^정글 비트/);await v.ready()
  await v.tap(['A']);await v.stage().waitForFunction(()=>!document.getElementById('live').hidden);await v.frames(10);await v.inner()
  await v.tap(press)
  const after=await v.inner()
  rows.push({where:'정글 비트, in a round',pressed:name,'keys that reached the stage':after.keys,after:/overlay/.test(after.layers)?'paused':after.layers+' (running)',
    verdict:/overlay/.test(after.layers)?'—':'NOT PAUSED',faults:v.errors.length})
  await v.context.close()
}
// (b) The pad is unplugged with a direction held, in a run of each stage.
for(const name of ['타일 러시','정글 비트']){
  const v=await visit()
  await v.pick(/^정글 놀이터/);await v.pick(new RegExp('^'+name));await v.ready()
  await v.tap(['A'])
  if(name==='타일 러시')await v.stage().waitForFunction(()=>runner().phase==='game'&&runner().s>=0)
  else await v.stage().waitForFunction(()=>!document.getElementById('live').hidden)
  await v.frames(6);await v.set(['Right'],true);await v.frames(6);await v.inner()
  await v.page.evaluate(()=>{plugged=false});await v.frames(12)
  const after=await v.inner()
  const paused=name==='타일 러시'?after.run.paused:/overlay/.test(after.layers)
  rows.push({where:name+', in a run',pressed:'Right held, then the pad is unplugged','keys that reached the stage':after.keys,
    after:(paused?'paused':'goes on')+(after.run?' · keys held in the stage: "'+after.run.held+'"':''),verdict:paused?'—':'NOT PAUSED',faults:v.errors.length})
  await v.context.close()
}
await browser.close();web.close()
for(const r of rows)console.log(Object.values(r).join(' | '))
console.log(rows.filter(r=>r.verdict!=='—').length+' of '+rows.length+' cases are not paused')
console.log(about)
