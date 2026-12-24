// The re-check, V18-13. The repository's own pad check (tests/pad.mjs of the fixed head) with one
// line more: how often the page read the pad during the round of 정글 비트 and how long it paused
// between two readings. A direction is held for 70 ms; a page that pauses longer never sees it.
// Usage: ROUND_ONLY=1 [SLOWER=4] [FRAME_EVERY=6] [SOUND_CLOCK=0.98] [START_HELD=1] node 13-pad-rounds.mjs SUPPORT_FOLDER
// SLOWER=4 gives the page a quarter of the processor, as on a machine four times as slow.
// FRAME_EVERY=3 draws only every third picture while the page stays idle in between.
// SOUND_CLOCK=0.97 lets the clock of the stage's sound run 3 in 100 slower than the clock on the wall.
// START_HELD=1 keeps the button that starts the round down until the round has begun.
// With FRAME_EVERY or START_HELD it also tells how many of the 24 directions reached the stage.
// A standard gamepad is the only input: into the photo studio and into both stages of
// the playground, around inside them, and back out one step at a time. The pad is a
// stand-in that the page reads through navigator.getGamepads, as it reads a real one.
// Build first with python3 scripts/offline.py. Run with node tests/pad.mjs, about two
// minutes. A folder as the first argument receives pictures of the screens.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
const support=path.resolve(process.argv[2])
const {launch,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')

const pictures=null
if(pictures)fs.mkdirSync(pictures,{recursive:true})
const finished={format:'jungle-7',current:29,unlocked:5,complete:true,s:Array.from({length:30},(_,n)=>1+n%3),f:Array(30).fill(0),
  t:Array(30).fill(20),opts:{cinema:false,quality:'low'}}
const buttons={A:0,B:1,X:2,Y:3,Start:9,Up:12,Down:13,Left:14,Right:15}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const web=await serve(support)
let about

async function visit(browser,name){
  const context=await browser.newContext({viewport:{width:1280,height:720}})
  const page=await context.newPage(),errors=watch(page)
  // The stage counts its beats on the clock of its sound. Keep hold of that clock, and with
  // SOUND_CLOCK=0.97 let it run that much slower than the clock on the wall.
  await page.addInitScript(rate=>{
    if(window===top||!window.AudioContext)return
    const Real=window.AudioContext
    window.AudioContext=class extends Real{
      constructor(...given){super(...given);window.heard=this;this.born=super.currentTime}
      get wallTime(){return super.currentTime}
      get currentTime(){return this.born+(super.currentTime-this.born)*rate}
    }
  },+(process.env.SOUND_CLOCK||1))
  // FRAME_EVERY=3 draws only every third picture, in the page and in the stage, while the page
  // itself stays idle in between: a machine that is slow at drawing, not at computing.
  await page.addInitScript(every=>{
    if(every<2)return
    const next=window.requestAnimationFrame.bind(window),waiting=new Map()
    let count=0,id=0
    window.requestAnimationFrame=f=>{waiting.set(++id,f);return id}
    window.cancelAnimationFrame=n=>{waiting.delete(n)}
    const pump=time=>{
      if(++count%every===0){const run=[...waiting.values()];waiting.clear();for(const f of run)f(time)}
      next(pump)
    }
    next(pump)
  },+(process.env.FRAME_EVERY||1))
  // A slower machine: the page gets a share of the processor only.
  if(process.env.SLOWER)await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate',{rate:+process.env.SLOWER})
  await page.addInitScript(save=>{
    if(window!==top)return
    localStorage.jungleV7??=save
    const pad={connected:true,mapping:'standard',id:'Stand-in standard pad',index:0,axes:[0,0,0,0],
      buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0})),timestamp:0}
    window.polls=0
    navigator.getGamepads=()=>{polls++;pad.timestamp=performance.now();return [pad,null,null,null]}
    window.button=(i,on)=>{pad.buttons[i].pressed=on;pad.buttons[i].value=+on}
    window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()})
    window.scores=[]
    addEventListener('message',e=>{if(e.data?.channel==='jungle17'&&e.data.kind==='score')scores.push(e.data)})
    // No key, no click and no touch may reach the page in this check.
    window.others=[]
    for(const kind of ['keydown','keyup','pointerdown','touchstart'])addEventListener(kind,e=>{if(e.isTrusted)others.push(kind)},true)
  },JSON.stringify(finished))
  // This browser's copy of the tile game shows where the runner is.
  await page.route(/\/arcade\/zone\.html(\?.*)?$/,async route=>{
    const response=await route.fetch(),body=await response.text(),mark='function controls(){'
    assert.equal(body.split(mark).length,2,'The tile game has no place for the probe')
    await route.fulfill({response,body:body.replace(mark,'window.runner=()=>({x:p.x,s:p.s,air:p.air,phase,paused});'+mark)})
  })
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  const stage=()=>page.frames().find(f=>f!==page.mainFrame())
  const set=(button,on)=>page.evaluate(([i,on])=>button(i,on),[buttons[button],on])
  const frames=n=>page.evaluate(n=>frames(n),n)
  // Six frames down and six frames up, as in the first evaluation.
  const tap=(button,down=6)=>page.evaluate(async([i,down])=>{button(i,true);await frames(down);button(i,false);await frames(6)},[buttons[button],down])
  const main=()=>page.evaluate(()=>({polls,title:document.querySelector('#modal').hidden?'':document.querySelector('#panel h2')?.textContent||'',
    choice:document.activeElement?.textContent?.trim()||'',stage:!!document.querySelector('#arcade')}))
  const inner=()=>stage().evaluate(()=>{
    const el=document.activeElement,layer=id=>{const o=document.getElementById(id);return !!o&&!o.hidden}
    return {choice:el===document.body?'':el.id,ring:el!==document.body&&el.matches(':focus-visible'),
      layers:['home','live','result','overlay','studio','photoBox','modal'].filter(layer).join(' '),run:window.runner?.()}
  })
  // Move the choice of the main game until it rests on the wanted button, then A.
  async function pick(label,test){
    const found=()=>page.evaluate(test=>new RegExp(test).test(document.activeElement?.textContent?.trim()||''),test.source)
    for(let i=0;i<40&&!await found();i++)await tap('Down')
    assert(await found(),name+': the pad never reached '+label)
    await tap('A')
  }
  async function ready(){
    await page.waitForFunction(()=>document.querySelector('#arcade iframe'))
    await stage().waitForFunction(()=>document.querySelector('#loading')?.hidden)
    await frames(4)
  }
  // Move the choice inside the stage. The order in which it met the buttons is returned.
  async function reach(id,limit=14){
    const met=[]
    for(let i=0;i<limit&&(await inner()).choice!==id;i++){await tap('Down');met.push((await inner()).choice)}
    const now=await inner()
    assert.equal(now.choice,id,name+': the pad never reached '+id+' inside, it met '+met.join(' '))
    assert(now.ring,name+': the chosen '+id+' shows no ring')
    return met
  }
  // Once around all that can be chosen, from where the choice is. A failure tells what the stage shows.
  async function round(expected,sorted){
    const all=[]
    for(let i=0;i<14;i++){await tap('Down');const at=(await inner()).choice;if(at===all[0])break;all.push(at)}
    if(sorted)all.sort()
    if(all.join(' ')!==expected)assert.fail(name+': the pad can choose "'+all.join(' ')+'", not "'+expected+'" · '+await describe())
  }
  const describe=()=>stage().evaluate(()=>'chosen '+(document.activeElement?.id||document.activeElement?.tagName)+' · loading '+
    (loading.hidden?'gone':'on show')+' · '+[...document.querySelectorAll('button:enabled,select:enabled,a[href]')].map(o=>{
      const r=o.getBoundingClientRect(),top=r.width&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
      return r.width?o.id+(top&&o.contains(top)?'':' under '+(top?top.id||top.tagName:'nothing')):''}).filter(Boolean).join(', ')+
    ' · focus '+document.hasFocus()+' · '+innerWidth+'×'+innerHeight).then(text=>main().then(m=>text+' · main '+JSON.stringify(m)+' · faults '+JSON.stringify(errors)))
  // The main game reads the pad in its loop. A loop that has stopped reads nothing.
  async function alive(where){
    const before=(await main()).polls
    await frames(12)
    assert((await main()).polls>=before+10,name+': the pad is not read '+where+' · faults '+JSON.stringify(errors))
  }
  // Nobody leaves the buttons alone while a stage loads: a direction goes down and up with every frame.
  const fidget=on=>page.evaluate(on=>{
    window.fidgeting=on
    let down=false
    const next=()=>{if(!fidgeting){button(13,false);return}button(13,down=!down);requestAnimationFrame(next)}
    if(on)next()
  },on)
  const shot=file=>pictures&&page.screenshot({path:path.join(pictures,file+'.png')})
  async function done(){
    assert.deepEqual(errors,[],name)
    assert.deepEqual(await page.evaluate(()=>others),[],name+': something else than the pad was used')
    await context.close()
  }
  return {page,stage,set,frames,tap,main,inner,pick,ready,reach,round,alive,fidget,shot,done}
}

// The path of the first evaluation: 동물 도감 → 우리들의 사진 → 전원 기념사진 and back.
async function studio(browser){
  const p=await visit(browser,'studio')
  await p.pick('동물 도감',/^동물 도감/);await p.pick('우리들의 사진',/^우리들의 사진/)
  assert.equal((await p.main()).title,'우리들의 사진')
  // A stays down from the card until the studio stands. It chooses nothing in there.
  for(let i=0;i<40&&!/^전원 기념사진/.test((await p.main()).choice);i++)await p.tap('Down')
  await p.set('A',true);await p.ready();await p.frames(40)
  assert.deepEqual([(await p.inner()).layers,(await p.inner()).choice],['studio',''],'A held on the way in did something in the studio')
  await p.set('A',false);await p.frames(6)
  await p.alive('while the studio is open')

  // Every control of the studio can be reached, and nothing else.
  await p.round('first second photo wallpaper allPhoto reunion done')
  await p.shot('studio-1-choice')
  // Left and right change a value, as in the menus of the main game.
  await p.reach('first')
  const pair=()=>p.stage().evaluate(()=>[first.selectedIndex,second.selectedIndex])
  const [a,b]=await pair()
  await p.tap('Right');assert.deepEqual(await pair(),[a+1===b?a+2:a+1,b].map((n,i)=>i?n:n),'Right did not choose the next friend')
  await p.tap('Left');await p.tap('Left',40)
  assert.equal((await pair())[0],Math.max(0,a-1)===b?a:Math.max(0,a-1),'A direction held down went on by itself')
  assert.equal((await p.inner()).choice,'first')

  // A takes the picture. Only what lies on top can be chosen then, and B closes it.
  await p.reach('photo');await p.tap('A')
  await p.stage().waitForFunction(()=>!photoBox.hidden);await p.frames(6)
  await p.round('closePhoto save',true)
  await p.shot('studio-2-picture')
  await p.tap('B');assert.equal((await p.inner()).layers,'studio')
  // B held down for a long time goes back one step, and each new press one more.
  await p.tap('B',50)
  assert.deepEqual(await p.main().then(m=>[m.stage,m.title,m.choice.slice(0,7)]),[false,'우리들의 사진','전원 기념사진'])
  await p.shot('studio-3-back')
  await p.tap('B',50);assert.equal((await p.main()).title,'동물 도감')
  await p.tap('B');assert.equal((await p.main()).title,'')
  await p.done()
  console.log('PASS: the photo studio by pad alone: seven controls, both friends, a picture, and B back to the photo, the album and the main screen one press at a time')
}

const beats=[0,2,4,6,8,10,12,14,16,17,20,21,24,25,28,29,32,33,34,35,36,37,38,39]
const moves='031230213012130212033210',arrows=['Left','Up','Down','Right']
async function dance(browser){
  const p=await visit(browser,'정글 비트')
  await p.pick('정글 놀이터',/^정글 놀이터/);await p.pick('정글 비트',/^정글 비트/);await p.ready()
  await p.alive('in 정글 비트')
  await p.round('badge help sound go best show')
  // B leaves the first screen, once, and A on the same card comes back.
  await p.tap('B',50)
  assert.deepEqual(await p.main().then(m=>[m.stage,m.title,/^정글 비트/.test(m.choice)]),[false,'정글 놀이터',true])
  await p.tap('A');await p.ready()
  // With nothing chosen A is the stage's own Space: the round starts. Start pauses it.
  await p.tap('A');assert.equal((await p.inner()).layers,'live')
  await p.tap('Start',50);assert.deepEqual(await p.inner().then(i=>[i.layers,i.choice,i.ring]),['live overlay','continue',true])
  // The buttons behind the panel cannot be chosen.
  await p.round('abandon continue skip',true)
  await p.shot('beat-1-pause')
  await p.tap('Start');assert.equal((await p.inner()).layers,'live')
  await p.tap('B');assert.equal((await p.inner()).layers,'live overlay')
  await p.reach('abandon');await p.tap('A');assert.equal((await p.inner()).layers,'home')

  // A whole round on the direction pad, on the clock that the start button shares.
  await p.page.evaluate(()=>{window.reads=[];const read=navigator.getGamepads;navigator.getGamepads=()=>{reads.push(performance.now());return read()}})
  // How many of the directions reach the stage at all.
  await p.stage().evaluate(()=>{window.told=0;addEventListener('keydown',e=>{if(/^Key[WASD]$/.test(e.code))told++},true)})
  await p.set('A',true)
  // START_HELD=1 keeps A down until the round has begun, so that a machine which draws
  // slowly cannot lose the press that starts it. The round's clock then starts a little late.
  if(process.env.START_HELD)await p.stage().waitForFunction(()=>!live.hidden)
  const start=performance.now();await wait(80);await p.set('A',false)
  const clocks=()=>p.stage().evaluate(()=>window.heard?[heard.state,heard.wallTime,performance.now()/1000]:['none',0,performance.now()/1000])
  await wait(600);const first=await clocks()
  // A press of 80 ms can fall between two readings of the pad as well. Then no round begins.
  if(await p.stage().evaluate(()=>live.hidden)){
    console.log('START | the round did not begin: the press of 80 ms on A was not read by the game')
    if(process.env.ROUND_ONLY){await p.done();return}
  }
  for(const [i,at] of beats.entries()){
    await wait(start+(at+4)/1.8*1000-performance.now())
    await p.set(arrows[moves[i]],true);await wait(70);await p.set(arrows[moves[i]],false)
  }
  await p.stage().waitForFunction(()=>!result.hidden)
  const stats=(await p.stage().evaluate(()=>stats.textContent)).trim(),hits=+stats.match(/성공 (\d+)/)[1]
  const last=await clocks()
  console.log('CLOCKS | the sound of the stage is '+last[0]+' | its clock went on by '+(last[1]-first[1]).toFixed(2)+' s while the clock of the page went on by '+(last[2]-first[2]).toFixed(2)+' s'+(process.env.SOUND_CLOCK?' | the stage was told '+process.env.SOUND_CLOCK+' of that':''))
  const reads=await p.page.evaluate(()=>reads),gaps=reads.slice(1).map((v,i)=>v-reads[i]).sort((a,b)=>a-b)
  console.log('HEARD | the stage was told of '+await p.stage().evaluate(()=>told)+' of 24 directions')
  console.log('ROUND | hits '+hits+' of 24 | the pad was read '+reads.length+' times in '+((reads.at(-1)-reads[0])/1000).toFixed(1)+' s | pause between two readings: middle '+gaps[gaps.length>>1].toFixed(0)+' ms, 95 in 100 below '+gaps[Math.floor(gaps.length*.95)].toFixed(0)+' ms, longest '+gaps.at(-1).toFixed(0)+' ms | a direction is held for 70 ms')
  if(process.env.ROUND_ONLY){await p.done();return}
  const scores=await p.page.evaluate(()=>scores)
  assert.equal(scores.length,1,'The round by pad was saved '+scores.length+' times')
  await p.shot('beat-2-result')
  await p.tap('B');assert.equal((await p.inner()).layers,'home')
  await p.tap('B');assert.deepEqual(await p.main().then(m=>[m.stage,m.title]),[false,'정글 놀이터'])
  await p.done()
  console.log('PASS: 정글 비트 by pad alone: in, pause and back, a round on the direction pad ('+stats+'), and out')
}

async function tiles(browser){
  const p=await visit(browser,'타일 러시')
  await p.pick('정글 놀이터',/^정글 놀이터/)
  // In with a restless thumb: the stage and the main game both come through it, three times.
  for(let i=0;i<3;i++){
    for(let j=0;j<40&&!/^타일 러시/.test((await p.main()).choice);j++)await p.tap('Down')
    await p.set('A',true);await p.frames(1);await p.fidget(true);await p.set('A',false)
    await p.ready();await p.fidget(false);await p.frames(8)
    await p.alive('after a stage that was loaded with a restless thumb')
    assert.equal((await p.inner()).run.phase,'home','A direction started the run')
    await p.tap('Start');assert.deepEqual(await p.main().then(m=>[m.stage,m.title]),[false,'정글 놀이터'])
  }
  await p.pick('타일 러시',/^타일 러시/);await p.ready()
  await p.round('leave help audio start demo mode')
  await p.shot('zone-1-choice')
  // B and Start leave the first screen as they leave the other stage.
  await p.tap('Start',50)
  assert.deepEqual(await p.main().then(m=>[m.stage,m.title]),[false,'정글 놀이터'])
  await p.pick('타일 러시',/^타일 러시/);await p.ready()
  const mode=()=>p.stage().evaluate(()=>modeName.textContent)
  const first=await mode()
  await p.reach('mode');await p.tap('A',50);assert.notEqual(await mode(),first,'A did not press the chosen button')
  await p.reach('mode');await p.tap('A');assert.equal(await mode(),first,'A held down pressed the button more than once')

  // In the run the directions steer and A jumps. They move no choice there.
  await p.tap('A');assert.equal((await p.inner()).run.phase,'game')
  await p.stage().waitForFunction(()=>runner().s>=0)
  const from=(await p.inner()).run
  await p.set('Right',true);await p.frames(12);const moved=(await p.inner()).run
  await p.set('Right',false);await p.frames(3);const rest=(await p.inner()).run;await p.frames(8)
  assert(moved.x>from.x+.5,'Right did not move the runner: '+from.x+' → '+moved.x)
  assert.equal((await p.inner()).run.x,rest.x,'The runner went on after the release')
  assert.equal((await p.inner()).choice,'','A direction chose a button during the run')
  await p.set('A',true);await p.frames(3);assert((await p.inner()).run.air>=0,'A did not jump');await p.set('A',false)
  await p.shot('zone-2-run')
  await p.tap('Start',50);assert.deepEqual(await p.inner().then(i=>[i.layers,i.choice,i.run.paused]),['modal','continue',true])
  await p.round('continue exit',true)
  await p.tap('B');assert.deepEqual(await p.inner().then(i=>[i.layers,i.run.paused]),['',false])
  await p.tap('Start');await p.reach('exit');await p.tap('A');assert.equal((await p.inner()).run.phase,'home')
  await p.tap('B');assert.deepEqual(await p.main().then(m=>[m.stage,m.title]),[false,'정글 놀이터'])
  await p.alive('after the last way out')
  await p.done()
  console.log('PASS: 타일 러시 by pad alone: in three times with a restless thumb, a level chosen, steering, a jump, pause and back, and out')
}

// A stage that does not arrive shows one button. The pad presses it.
async function missing(browser){
  for(const button of ['A','B','Start']){
    const context=await browser.newContext({viewport:{width:960,height:540}}),page=await context.newPage()
    await page.addInitScript(()=>{
      const pad={connected:true,mapping:'standard',id:'Stand-in standard pad',index:0,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
      navigator.getGamepads=()=>[pad,null,null,null]
      window.tap=i=>new Promise(done=>{let n=12;pad.buttons[i].pressed=true;const next=()=>{if(n===6)pad.buttons[i].pressed=false;n--?requestAnimationFrame(next):done()};next()})
    })
    await page.route(/\/arcade\/beat\.html(\?.*)?$/,route=>route.fulfill({status:503,body:''}))
    await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
    const at=()=>page.evaluate(()=>[!!document.querySelector('#arcade'),document.querySelector('#modal').hidden?'':document.querySelector('#panel h2').textContent])
    for(let i=0;i<20&&!await page.evaluate(()=>document.activeElement?.id==='playground');i++)await page.evaluate(()=>tap(13))
    await page.evaluate(()=>tap(0));await page.evaluate(()=>tap(0))
    await page.waitForFunction(()=>/불러오지 못했어요/.test(document.querySelector('#arcade p')?.textContent||''))
    // A direction is no way out, the button is.
    await page.evaluate(()=>tap(13));assert.deepEqual(await at(),[true,'정글 놀이터'])
    await page.evaluate(i=>tap(i),buttons[button]);assert.deepEqual(await at(),[false,'정글 놀이터'],button+' did not lead back from a stage that is missing')
    await context.close()
  }
  console.log('PASS: A, B and Start lead back from a stage that could not be loaded')
}

const browser=await launch()
try{
  about=tools(browser,support)
  console.log(about)
  // One at a time: the round is played on a clock.
  if(process.env.ROUND_ONLY)await dance(browser)
  else{await studio(browser);await dance(browser);await tiles(browser);await missing(browser)}
}finally{await browser.close();web.close()}
