// A standard gamepad is the only input: into the photo studio and into both stages of
// the playground, around inside them, and back out one step at a time. The pad is a
// stand-in that the page reads through navigator.getGamepads, as it reads a real one.
// It also goes away and comes back, in both stages and in the main game, with buttons down.
// Build first with python3 scripts/offline.py. Run with node tests/pad.mjs, about two
// minutes. A folder as the first argument receives pictures of the screens.
// node tests/pad.mjs '' clock plays one round by the clock of Node instead, with short
// presses, and only tells what became of each press: a measurement of the machine, which
// passes whatever it finds.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {allow,launch,onTheWay,serve,tools,watch} from './support/browser.mjs'

const pictures=process.argv[2]&&path.resolve(process.argv[2]),measuring=process.argv[3]==='clock'
assert(!process.argv[3]||measuring,'The second argument can only be clock')
if(pictures)fs.mkdirSync(pictures,{recursive:true})
const finished={format:'jungle-7',current:29,unlocked:5,complete:true,s:Array.from({length:30},(_,n)=>1+n%3),f:Array(30).fill(0),
  t:Array(30).fill(20),opts:{cinema:false,quality:'low'}}
const buttons={A:0,B:1,X:2,Y:3,Start:9,Up:12,Down:13,Left:14,Right:15}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const web=await serve()
let about

async function visit(browser,name){
  const context=await browser.newContext({viewport:{width:1280,height:720}})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(save=>{
    if(window!==top)return
    localStorage.jungleV7??=save
    const pad={connected:true,mapping:'standard',id:'Stand-in standard pad',index:0,axes:[0,0,0,0],
      buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0})),timestamp:0}
    window.polls=0
    let plugged=true
    // A check can move a button at the very moment in which the page reads the pad.
    window.atReading=null
    navigator.getGamepads=()=>{polls++;pad.timestamp=performance.now();atReading?.();return [plugged?pad:null,null,null,null]}
    window.button=(i,on)=>{pad.buttons[i].pressed=on;pad.buttons[i].value=+on}
    // Pulled out and put back. Its buttons stay as they were.
    window.plug=on=>{plugged=on}
    window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()})
    window.scores=[]
    addEventListener('message',e=>{if(e.data?.channel==='jungle17'&&e.data.kind==='score')scores.push(e.data)})
    // No key, no click and no touch may reach the page in this check.
    window.others=[]
    for(const kind of ['keydown','keyup','pointerdown','touchstart'])addEventListener(kind,e=>{if(e.isTrusted)others.push(kind)},true)
  },JSON.stringify(finished))
  // This browser's copy of the tile game shows where the runner is.
  await page.route(/\/arcade\/zone\.html(\?.*)?$/,onTheWay(page,async route=>{
    const response=await route.fetch(),body=await response.text(),mark='function controls(){'
    assert.equal(body.split(mark).length,2,'The tile game has no place for the probe')
    await route.fulfill({response,body:body.replace(mark,'window.runner=()=>({x:p.x,s:p.s,air:p.air,phase,paused});'+mark)})
  }))
  // And its copy of the rhythm stage tells the beat it is at, on the clock that it judges by.
  await page.route(/\/arcade\/beat\.html(\?.*)?$/,onTheWay(page,async route=>{
    const response=await route.fetch(),body=await response.text(),mark='function strike(n){'
    assert.equal(body.split(mark).length,2,'The rhythm stage has no place for the probe')
    await route.fulfill({response,body:body.replace(mark,'window.pulse=()=>({beat:jam.now(),phase,hits,cursor});'+mark)})
  }))
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  const stage=()=>page.frames().find(f=>f!==page.mainFrame())
  const set=(button,on)=>page.evaluate(([i,on])=>button(i,on),[buttons[button],on])
  const frames=n=>page.evaluate(n=>frames(n),n)
  // Six frames down and six frames up, as in the first evaluation.
  const tap=(button,down=6)=>page.evaluate(async([i,down])=>{button(i,true);await frames(down);button(i,false);await frames(6)},[buttons[button],down])
  // Two buttons that go down in the same reading of the pad, and up in the same one.
  const both=(one,other)=>page.evaluate(async([a,b])=>{button(a,true);button(b,true);await frames(6);button(a,false);button(b,false);await frames(6)},[buttons[one],buttons[other]])
  const plug=async on=>{await page.evaluate(on=>plug(on),on);await frames(8)}
  // The pad goes away and comes back with these buttons down: never let go, or pressed to
  // wake it. Half a second later they are let go. The look is taken after each of the two.
  async function back(held,look){
    await plug(false)
    for(const button of held)await set(button,true)
    await plug(true);await frames(30)
    const came=await look()
    for(const button of held)await set(button,false)
    await frames(12)
    return [came,await look()]
  }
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
  return {page,context,stage,set,frames,tap,both,plug,back,main,inner,pick,ready,reach,round,alive,fidget,shot,done}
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
  // B and Start are both the way back. In one reading of the pad they are one step of it,
  // not a pause and its end.
  await p.both('B','Start');assert.equal((await p.inner()).layers,'live','B and Start at once are no step at all')
  await p.both('Start','B');assert.equal((await p.inner()).layers,'live overlay','B and Start at once paused the round and went on with it')
  await p.tap('Start');assert.equal((await p.inner()).layers,'live')
  // The pad goes away in the middle of the round. The round stops, as the main game does.
  await p.set('Right',true);await p.frames(3);await p.plug(false)
  assert.equal((await p.inner()).layers,'live overlay','The round went on without its pad')
  // It comes back, goes and comes again: a round that rests is not woken by that.
  await p.set('Right',false);await p.plug(true);await p.plug(false);await p.plug(true)
  assert.deepEqual(await p.inner().then(i=>[i.layers,i.choice]),['live overlay','continue'],'A pad that came or went changed the round that rests')
  // It comes back with a button down. Nobody pressed that now: the round rests on, and
  // letting go of the button is no press either.
  const resting=()=>p.inner().then(i=>i.layers+' · '+i.choice)
  for(const held of [['B'],['Start'],['A'],['B','Start']]){
    assert.deepEqual(await p.back(held,resting),['live overlay · continue','live overlay · continue'],
      held.join(' and ')+' down while the pad came back went on with the round that rests')
  }
  // A pause that B made itself, and B never let go (V18-15). Pressed anew, B is one step
  // again, and the next press the next step.
  await p.tap('Start');assert.equal((await p.inner()).layers,'live')
  await p.set('B',true);await p.frames(6);assert.equal((await p.inner()).layers,'live overlay')
  await p.plug(false);await p.plug(true);await p.frames(30)
  assert.equal((await p.inner()).layers,'live overlay','B held through a pad that went and came back went on with the round')
  await p.set('B',false);await p.frames(12);assert.equal((await p.inner()).layers,'live overlay','Letting go of B went on with the round')
  await p.tap('B');assert.equal((await p.inner()).layers,'live','B pressed anew after the pad came back did nothing')
  await p.tap('B');assert.equal((await p.inner()).layers,'live overlay')
  await p.reach('abandon');await p.tap('A');assert.equal((await p.inner()).layers,'home')
  // On the first screen there is nothing to stop, and nothing is left.
  await p.plug(false);await p.plug(true)
  assert((await p.main()).stage,'The stage was left when the pad went away')
  assert.equal((await p.inner()).layers,'home','Something came over the first screen when the pad went away')

  // A whole round on the direction pad. A thumb in time with the music: each direction
  // goes down in the reading of the pad that comes nearest to its beat, on the clock by
  // which the stage itself judges, and it stays down for two readings. So the round does
  // not depend on how fast this machine draws, or on a second clock outside the page.
  // The round follows the clock of the stage, so a clock that stands still would be
  // waited for without end. It gets the limit that every other wait here has.
  let limit
  const late=new Promise((_,fail)=>{limit=setTimeout(async()=>fail(new assert.AssertionError({message:'The round on the direction pad did not come to its end in '+
    allow()/1000+' s. The stage is at '+JSON.stringify(await p.stage().evaluate(()=>pulse()).catch(String))})),allow())})
  const round=await Promise.race([late,p.page.evaluate(([beats,moves,arrows,A])=>new Promise(done=>{
    const stage=document.querySelector('#arcade iframe').contentWindow,log=[],gaps=[]
    let i=0,held=-1,start=2,pace=0,last,seen,first,before
    button(A,true)
    atReading=()=>{
      // A starts the round. The first reading sees it down, the second sees it let go.
      if(start){if(!--start)button(A,false);return}
      const {beat,phase,hits}=stage.pulse(),now=performance.now()
      if(phase!=='live')return
      first??=[beat,now]
      if(seen){gaps.push(now-seen);pace=pace?pace*.8+(beat-last)*.2:beat-last}
      seen=now;last=beat
      if(held>=0&&++held>1){
        button(arrows[moves[i]],false)
        log[i].hit=hits>before;held=-1;i++
        if(i===beats.length){atReading=null;done({log,gaps,clock:[first,[beat,now]]});return}
        // The same direction again has to be seen let go first.
        if(moves[i]===moves[i-1])return
      }
      if(held<0&&beat>=beats[i]-pace/2){
        button(arrows[moves[i]],true)
        before=hits;held=0;log.push({at:beats[i],read:beat})
      }
    }
  }),[beats,moves,arrows.map(name=>buttons[name]),buttons.A])]).finally(()=>clearTimeout(limit))
  await p.stage().waitForFunction(()=>!result.hidden)
  const stats=(await p.stage().evaluate(()=>stats.textContent)).trim(),hits=+stats.match(/성공 (\d+)/)[1]
  const told=tell(round)
  assert(hits>=12,'The direction pad hit '+hits+' of 24 steps\n'+told.table)
  assert.equal(hits,round.log.filter(press=>press.hit).length,'The stage counts '+hits+' steps, the presses that it took make another number\n'+told.table)
  // However slow this machine is, a direction that the game read in time has to count:
  // within 0.35 beats of its own, where the stage takes one up to 0.43 beats away. Half
  // of the steps are enough for the line above, and half of them are up and down.
  const lost=round.log.filter(press=>Math.abs(press.read-press.at)<.35&&!press.hit)
  assert(!lost.length,'The game read '+lost.length+' directions in time for their beats and the stage did not take them\n'+told.table)
  const scores=await p.page.evaluate(()=>scores)
  assert.equal(scores.length,1,'The round by pad was saved '+scores.length+' times')
  await p.shot('beat-2-result')
  await p.tap('B');assert.equal((await p.inner()).layers,'home')
  await p.tap('B');assert.deepEqual(await p.main().then(m=>[m.stage,m.title]),[false,'정글 놀이터'])
  await p.done()
  console.log('PASS: 정글 비트 by pad alone: in, pause and back, a round on the direction pad ('+stats+'), a pad that comes back with a button down ends no pause, and out')
  console.log('      '+told.line)
}

// What became of the presses of a round: how far from its beat each one was read, and
// how the two clocks and the readings of the pad went meanwhile.
function tell({log,gaps,clock:[[beat0,time0],[beat1,time1]]}){
  const ms=beats=>Math.round(beats/1.8*1000),signed=n=>(n<0?'':'+')+n,sorted=[...gaps].sort((a,b)=>a-b)
  const late=press=>ms(press.read-press.at),read=log.filter(press=>'read' in press)
  const worst=read.reduce((a,b)=>Math.abs(late(b))>Math.abs(late(a))?b:a,read[0])
  const table=log.map(press=>'  beat '+String(press.at).padStart(2)+('down' in press?' · pressed '+signed(ms(press.down-press.at))+' ms from it':'')+
    ' · '+('read' in press?'read '+signed(late(press))+' ms from it'+('after' in press?', '+Math.round(press.after)+' ms after it went down':''):'never read')+
    ' · '+(press.hit?'taken':'not taken')).join('\n')
  const line=log.length+' directions, '+(worst?'the farthest read '+Math.abs(late(worst))+' ms from its beat':'none of them read')+', '+log.filter(press=>press.hit).length+' taken · the pad was read every '+
    Math.round(sorted[sorted.length>>1])+' ms, at the longest after '+Math.round(sorted.at(-1))+' ms · the stage counted '+(beat1-beat0).toFixed(1)+' beats in '+
    ((time1-time0)/1000).toFixed(2)+' s of the page, '+((beat1-beat0)/(time1-time0)*1000).toFixed(3)+' a second for its 1.800'
  return {table,line}
}

// The round as a measurement: pressed by the clock of Node, 70 ms each, as a player with
// a stopwatch and no ears would. What it tells is about the machine: whether a short
// press falls between two readings of the pad, and whether the clock of the stage's sound
// keeps step with the clock outside. It judges nothing.
async function measure(browser){
  const p=await visit(browser,'정글 비트, measured')
  await p.pick('정글 놀이터',/^정글 놀이터/);await p.pick('정글 비트',/^정글 비트/);await p.ready()
  await p.page.evaluate(A=>{
    const stage=document.querySelector('#arcade iframe').contentWindow,set=button
    window.downs=[];window.heard=[];window.spans=[];window.first={}
    // When a button went down, when the stage heard of it, and what it made of it. Beats
    // are told by the clock of the stage, the time between the two by the clock of the page.
    button=(i,on)=>{
      if(on&&i===A)first.down=performance.now()
      else if(on&&stage.pulse().phase==='live')downs.push({beat:stage.pulse().beat,time:performance.now()})
      set(i,on)
    }
    stage.addEventListener('keydown',e=>{
      if(!/^Key[WASD]$/.test(e.code)){first.read??=performance.now();return}
      const key={read:stage.pulse().beat,time:performance.now(),before:stage.pulse().hits};heard.push(key)
      setTimeout(()=>{key.hit=stage.pulse().hits>key.before})
    },true)
    let seen
    atReading=()=>{const {beat,phase}=stage.pulse(),now=performance.now();if(phase==='live'){if(seen)spans.push([now-seen,beat,now]);seen=now}}
  },buttons.A)
  // The A that starts the round stays down until the stage has it. Where the pad is read
  // seldom, the 80 ms it used to get are not always enough, and then there would be no
  // round to measure. The beats are counted from the press, as they were.
  await p.set('A',true);const start=performance.now()
  await p.stage().waitForFunction(()=>pulse().phase==='live');await p.set('A',false)
  for(const [i,at] of beats.entries()){
    await wait(start+(at+4)/1.8*1000-performance.now())
    await p.set(arrows[moves[i]],true);await wait(70);await p.set(arrows[moves[i]],false)
  }
  await p.stage().waitForFunction(()=>!result.hidden)
  const stats=(await p.stage().evaluate(()=>stats.textContent)).trim()
  const {downs,heard,spans,first}=await p.page.evaluate(()=>({downs,heard,spans,first}))
  assert(downs.length===beats.length&&spans.length>1,'The round did not run: '+downs.length+' presses went down in it')
  // A press was read if the stage heard a direction before the next one went down.
  const log=beats.map((at,i)=>{
    const key=heard.find(key=>key.time>=downs[i].time&&(i+1===downs.length||key.time<downs[i+1].time))
    return {at,down:downs[i].beat,...key&&{read:key.read,hit:key.hit,after:key.time-downs[i].time}}
  })
  const taken=+stats.match(/성공 (\d+)/)[1],told=tell({log,gaps:spans.map(([gap])=>gap),clock:[spans[0].slice(1),spans.at(-1).slice(1)]})
  console.log('MEASURED, not judged: by the clock of Node and with presses of 70 ms the stage took '+taken+' of 24 steps ('+stats+')')
  console.log('      the A that starts the round was read '+Math.round(first.read-first.down)+' ms after it went down, and it used to be held for 80 · '+
    log.filter(press=>'read' in press).length+' of 24 presses were read by the game at all')
  console.log('      '+told.line)
  console.log(told.table)
  await p.page.evaluate(()=>{atReading=null});await p.context.close()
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
  // B and Start at once are one step back here too: the run is paused and stays so.
  await p.both('B','Start');assert.deepEqual(await p.inner().then(i=>[i.layers,i.run.paused]),['modal',true],'B and Start at once paused the run and went on with it')
  await p.both('Start','B');assert.deepEqual(await p.inner().then(i=>[i.layers,i.run.paused]),['',false])
  // Without its pad the run stops, and the direction that was held is let go.
  await p.set('Right',true);await p.frames(3);await p.plug(false)
  assert.deepEqual(await p.inner().then(i=>[i.layers,i.run.paused]),['modal',true],'The run went on without its pad')
  await p.set('Right',false);await p.plug(true);await p.plug(false);await p.plug(true)
  assert.deepEqual(await p.inner().then(i=>[i.layers,i.choice,i.run.paused]),['modal','continue',true],'A pad that came or went changed the run that rests')
  // As in the other stage: what is down when the pad comes back is no press.
  const halted=()=>p.inner().then(i=>i.layers+' · '+i.choice+' · '+(i.run.paused?'paused':'running'))
  for(const held of [['B'],['Start'],['A'],['B','Start']]){
    assert.deepEqual(await p.back(held,halted),['modal · continue · paused','modal · continue · paused'],
      held.join(' and ')+' down while the pad came back went on with the run that rests')
  }
  await p.tap('B');assert.deepEqual(await p.inner().then(i=>[i.layers,i.run.paused]),['',false],'B pressed anew after the pad came back did nothing')
  await p.set('B',true);await p.frames(6);assert.deepEqual(await p.inner().then(i=>[i.layers,i.run.paused]),['modal',true])
  await p.plug(false);await p.plug(true);await p.frames(30)
  assert.deepEqual(await p.inner().then(i=>[i.layers,i.run.paused]),['modal',true],'B held through a pad that went and came back went on with the run')
  await p.set('B',false);await p.frames(12);assert.deepEqual(await p.inner().then(i=>[i.layers,i.choice,i.run.paused]),['modal','continue',true],'Letting go of B went on with the run')
  await p.reach('exit');await p.tap('A');assert.equal((await p.inner()).run.phase,'home')
  await p.plug(false);await p.plug(true)
  assert((await p.main()).stage,'The stage was left when the pad went away')
  assert.equal((await p.inner()).run.phase,'home','Something began on the first screen when the pad went away')
  await p.tap('B');assert.deepEqual(await p.main().then(m=>[m.stage,m.title]),[false,'정글 놀이터'])
  await p.alive('after the last way out')
  await p.done()
  console.log('PASS: 타일 러시 by pad alone: in three times with a restless thumb, a level chosen, steering, a jump, pause and back, a pad that comes back with a button down ends no pause, and out')
}

// The main game. It pauses when the pad that it is played with goes away, and it rests
// until a button is pressed anew: what is down when the pad comes back is no press.
async function journey(browser){
  const p=await visit(browser,'the main game')
  await p.pick('최종 미션 다시 하기',/^최종 미션 다시 하기/)
  await p.page.waitForFunction(()=>document.querySelector('#menu').hidden&&!document.querySelector('#hud').hidden)
  await p.frames(12);await p.tap('Right',10)
  const paused=()=>p.main().then(m=>m.title+' · '+m.choice),resting='일시 정지 · 계속하기'
  assert.equal((await p.main()).title,'','The game is not in play')
  await p.plug(false);assert.equal(await paused(),resting,'The main game went on without its pad')
  await p.plug(true);await p.plug(false);await p.plug(true)
  assert.equal(await paused(),resting,'A pad that came or went changed the game that rests')
  for(const held of [['B'],['Start'],['A'],['B','Start'],['Down']]){
    assert.deepEqual(await p.back(held,paused),[resting,resting],held.join(' and ')+' down while the pad came back '+(held[0]==='Down'?'moved the choice':'went on with the game'))
  }
  await p.shot('main-1-rests')
  // Pressed anew, Start goes on with the game. Then it pauses, is never let go, and the pad goes and comes back.
  await p.tap('Start');assert.equal((await p.main()).title,'','Start pressed anew after the pad came back did nothing')
  await p.set('Start',true);await p.frames(6);assert.equal(await paused(),resting)
  await p.plug(false);await p.plug(true);await p.frames(30)
  assert.equal(await paused(),resting,'Start held through a pad that went and came back went on with the game')
  await p.set('Start',false);await p.frames(12);assert.equal(await paused(),resting,'Letting go of Start went on with the game')
  await p.tap('B');assert.equal((await p.main()).title,'','B pressed anew did not go on with the game')
  await p.tap('Start');assert.equal(await paused(),resting)
  await p.done()
  console.log('PASS: the main game by pad: it pauses when the pad goes away and rests until a button is pressed anew, whatever is down when the pad comes back')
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
  about=tools(browser)
  console.log(about)
  // One at a time: the round is played in time.
  if(measuring)await measure(browser)
  else{await studio(browser);await dance(browser);await tiles(browser);await journey(browser);await missing(browser)}
}finally{await browser.close();web.close()}
