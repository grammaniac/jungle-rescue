// V18-15. A stand-in standard pad is the only input. A game is paused, the pad goes away
// and comes back with a button down. Does the pause hold until a button is pressed anew?
//   in the playground: 정글 비트 and 타일 러시, paused with B or with Start, or stopped by the
//     pad going away; the pad comes back with B, with Start, with A or with a direction down
//   in the main game: 1-2, stopped by the pad going away; the pad comes back with B, Start or A down
//   two pads: 1-2 is played with the first one, a second one has a button down, the first one goes away
// After each: the button is let go (nothing may happen), and pressed anew (that must work, once).
// Build first with python3 scripts/offline.py in GAME_FOLDER.
// Usage: node 15-pad-returns.mjs GAME_FOLDER SUPPORT_FOLDER [only: beat zone main other first]
import assert from 'node:assert/strict'
import path from 'node:path'
const game=path.resolve(process.argv[2]),support=path.resolve(process.argv[3]||process.argv[2]),only=process.argv.slice(4)
const want=name=>!only.length||only.includes(name)
const {launch,probe,serve,tools,watch}=await import(support+'/tests/support/browser.mjs')
const finished={format:'jungle-7',current:29,unlocked:5,complete:true,s:Array.from({length:30},(_,n)=>1+n%3),f:Array(30).fill(0),
  t:Array(30).fill(20),opts:{cinema:false,quality:'low'}}
const buttons={A:0,B:1,Start:9,Up:12,Down:13,Left:14,Right:15}
const web=await serve(game),browser=await launch(),about=tools(browser,game)
const rows=[]
async function visit(inner){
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
    // A second pad, in the second place of the list, for the part with two pads.
    const other={connected:true,mapping:'standard',id:'Second stand-in standard pad',index:1,axes:[0,0,0,0],
      buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0})),timestamp:0}
    window.plugged=true;window.pluggedOther=false
    navigator.getGamepads=()=>{pad.timestamp=other.timestamp=performance.now();return [plugged?pad:null,pluggedOther?other:null,null,null]}
    window.button=(i,on)=>{pad.buttons[i].pressed=on;pad.buttons[i].value=+on}
    window.buttonOther=(i,on)=>{other.buttons[i].pressed=on;other.buttons[i].value=+on}
    window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()})
  },JSON.stringify(finished))
  await page.route(/\/arcade\/zone\.html(\?.*)?$/,async route=>{
    const response=await route.fetch(),body=await response.text(),mark='function controls(){'
    assert.equal(body.split(mark).length,2,'The tile game has no place for the probe')
    await route.fulfill({response,body:body.replace(mark,'window.runner=()=>({x:p.x,s:p.s,phase,paused,held:[...keys].join(" ")});'+mark)})
  })
  if(inner)await probe(page,inner)
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  const stage=()=>page.frames().find(f=>f!==page.mainFrame())
  const frames=n=>page.evaluate(n=>frames(n),n)
  const set=(names,on)=>page.evaluate(([list,on])=>{for(const i of list)button(i,on)},[names.map(n=>buttons[n]),on])
  const tap=async(names,down=6)=>{await set(names,true);await frames(down);await set(names,false);await frames(6)}
  const plug=on=>page.evaluate(on=>{plugged=on},on)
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
  const inside=()=>stage().evaluate(()=>{
    const on=id=>{const o=document.getElementById(id);return !!o&&!o.hidden}
    return {layers:['home','live','result','overlay','modal'].filter(on).join(' ')||'run',run:window.runner?.(),keys:keysSeen.splice(0).join(' ')}
  })
  return {context,page,errors,stage,frames,set,tap,plug,pick,ready,inside}
}

// The playground. How the game came to rest, and what is down when the pad comes back.
const stages={beat:'정글 비트',zone:'타일 러시'}
const rests=[
  ['paused with B, B never let go',['B'],['B']],
  ['paused with Start, Start never let go',['Start'],['Start']],
  ['paused with B, let go; back with Start down',['B'],['Start'],true],
  ['stopped by the pad going away; back with B down',[],['B']],
  ['stopped by the pad going away; back with Start down',[],['Start']],
  ['stopped by the pad going away; back with A down',[],['A']],
  ['stopped by the pad going away; back with B and Start down',[],['B','Start']],
  ['stopped by the pad going away; back with Right down',[],['Right']]
]
for(const [id,name] of Object.entries(stages))if(want(id))for(const [how,pauseWith,backWith,letGo] of rests){
  const v=await visit()
  await v.pick(/^정글 놀이터/);await v.pick(new RegExp('^'+name));await v.ready()
  await v.tap(['A'])
  if(id==='zone')await v.stage().waitForFunction(()=>runner().phase==='game'&&runner().s>=0)
  else await v.stage().waitForFunction(()=>!document.getElementById('live').hidden)
  await v.frames(10);await v.inside()
  const paused=async()=>{const o=await v.inside();return {on:id==='zone'?o.run.paused:/overlay/.test(o.layers),keys:o.keys,at:o.run?+o.run.s.toFixed(3):null}}
  // To rest.
  if(pauseWith.length){await v.set(pauseWith,true);await v.frames(6);if(letGo){await v.set(pauseWith,false);await v.frames(6)}}
  await v.plug(false);await v.frames(12)
  const rest=await paused()
  // The pad is away. What will be down when it is back goes down now, or stays down.
  await v.set(Object.keys(buttons),false);await v.set(backWith,true)
  await v.plug(true);await v.frames(12)
  const back=await paused()
  await v.frames(30)
  const later=await paused()
  // Let go: nothing may happen.
  await v.set(backWith,false);await v.frames(12)
  const free=await paused()
  // Pressed anew, B goes on with the game: one press, one step.
  await v.tap(['B']);const again=await paused()
  await v.tap(['B']);const twice=await paused()
  const held=rest.on&&back.on&&later.on&&free.on
  rows.push({where:name,how,'at rest':rest.on?'paused':'NOT PAUSED','the pad is back':(back.on?'paused':'GOES ON')+(back.keys?' · the stage got '+back.keys:' · the stage got no key'),
    'half a second later':(later.on?'paused':'goes on')+(later.at===null?'':', Tom from '+rest.at+' to '+later.at),
    'the button is let go':(free.on?'paused':'goes on')+(free.keys?' · the stage got '+free.keys:''),
    'B pressed anew':(again.on?'STILL PAUSED':'goes on')+' · '+again.keys,'and once more':(twice.on?'paused':'NOT PAUSED')+' · '+twice.keys,
    verdict:!rest.on?'NEVER AT REST':!held?'THE PAUSE ENDS BY ITSELF':again.on||!twice.on?'A NEW PRESS DOES NOT WORK ONCE':'—',faults:v.errors.length})
  await v.context.close()
}

// The main game. 1-2 is played with the pad, the pad goes away: the game pauses. It comes back with a button down.
const inner=`
window.go=(n,leg)=>{launch(n,leg);forest.optics.draw=()=>{}}
window.look=()=>({mode,type,at:+s.toFixed(2),pad:padActive,dialog:$('modal').hidden?'':$('panel').querySelector('h2')?.textContent||'dialog',left:+(travel||0).toFixed(2)})`
if(want('main'))for(const backWith of [['B'],['Start'],['A'],['Right']]){
  const v=await visit(inner)
  const look=()=>v.page.evaluate(()=>look())
  await v.page.evaluate(()=>go(0,1));await v.frames(6)
  // The pad is what is played with.
  await v.tap(['Left'],3);await v.frames(4)
  const playing=await look()
  await v.plug(false);await v.frames(12)
  const rest=await look()
  await v.set(Object.keys(buttons),false);await v.set(backWith,true)
  await v.plug(true);await v.frames(12)
  const back=await look()
  await v.frames(30)
  const later=await look()
  await v.set(backWith,false);await v.frames(12)
  const free=await look()
  // Pressed anew, Start goes on with the game.
  await v.tap(['Start']);const again=await look()
  const held=rest.mode==='pause'&&back.mode==='pause'&&later.mode==='pause'&&free.mode==='pause'
  rows.push({where:'the main game, 1-2',how:'stopped by the pad going away; back with '+backWith.join(' and ')+' down','at rest':rest.mode==='pause'?'paused':'NOT PAUSED ('+rest.mode+(playing.pad?'':', the pad was not taken for the input')+')',
    'the pad is back':back.mode==='pause'?'paused':'GOES ON ('+back.mode+')','half a second later':later.mode==='pause'?'paused':later.mode+', Tom at '+later.at+(later.left?', in a jump':''),
    'the button is let go':free.mode==='pause'?'paused':free.mode,'Start pressed anew':again.mode==='play'?'goes on':'STILL '+again.mode,'and once more':'',
    verdict:rest.mode!=='pause'?'NEVER AT REST':!held?'THE PAUSE ENDS BY ITSELF':again.mode!=='play'?'A NEW PRESS DOES NOT WORK':'—',faults:v.errors.length})
  await v.context.close()
}

// Two pads. 1-2 is played with the first one. A second one is there with a button down, and
// the first one goes away. The game that was played with the first one has to stop, and the
// button of the second one was not pressed now.
if(want('other'))for(const held of ['B','Start','A']){
  const v=await visit(inner)
  const look=()=>v.page.evaluate(()=>look())
  const second=(name,on)=>v.page.evaluate(([i,on])=>buttonOther(i,on),[buttons[name],on])
  await v.page.evaluate(()=>go(0,1));await v.frames(6)
  await v.tap(['Left'],3);await v.frames(4)
  // The second pad appears with the button down. The first one is still there and is the one that is read.
  await second(held,true);await v.page.evaluate(()=>{pluggedOther=true});await v.frames(12)
  const beside=await look()
  await v.plug(false);await v.frames(12)
  const rest=await look()
  await v.frames(30)
  const later=await look()
  await second(held,false);await v.frames(12)
  const free=await look()
  await second('Start',true);await v.frames(6);await second('Start',false);await v.frames(6)
  const again=await look()
  const quiet=beside.mode==='play'&&!beside.left,held2=rest.mode==='pause'&&later.mode==='pause'&&free.mode==='pause'
  rows.push({where:'the main game, 1-2, two pads',how:'played with the first pad; a second pad has '+held+' down; the first pad goes away',
    'at rest':quiet?'goes on beside the second pad':'THE SECOND PAD ACTS ('+beside.mode+(beside.left?', in a jump':'')+')',
    'the pad is back':rest.mode==='pause'?'paused':'GOES ON ('+rest.mode+(rest.left?', in a jump':'')+')','half a second later':later.mode==='pause'?'paused':later.mode+', Tom at '+later.at+(later.left?', in a jump':''),
    'the button is let go':free.mode==='pause'?'paused':free.mode,'Start pressed anew':again.mode==='play'?'goes on':'STILL '+again.mode,'and once more':'',
    verdict:!quiet?'THE SECOND PAD ACTS BESIDE THE FIRST':!held2?(rest.mode==='pause'?'THE PAUSE ENDS BY ITSELF':'THE GAME DOES NOT STOP WHEN ITS PAD GOES'):again.mode!=='play'?'A NEW PRESS DOES NOT WORK':'—',faults:v.errors.length})
  await v.context.close()
}

// The first time a pad is seen. Its first press may be the one that makes the browser show it:
// that press has to work, as it did before.
if(want('first')){
  const context=await browser.newContext({viewport:{width:1280,height:720}})
  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(save=>{
    localStorage.jungleV7??=save
    const pad={connected:true,mapping:'standard',id:'Stand-in standard pad',index:0,axes:[0,0,0,0],
      buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0})),timestamp:0}
    window.plugged=false
    navigator.getGamepads=()=>plugged?[pad,null,null,null]:[null,null,null,null]
    window.button=(i,on)=>{pad.buttons[i].pressed=on;pad.buttons[i].value=+on}
    window.frames=n=>new Promise(done=>{const next=()=>n--?requestAnimationFrame(next):done();next()})
  },JSON.stringify(finished))
  await page.goto(web.url);await page.waitForSelector('#play:not([disabled])')
  const frames=n=>page.evaluate(n=>frames(n),n)
  await frames(6)
  const chosen=()=>page.evaluate(()=>document.activeElement===document.body?'nothing':document.activeElement?.textContent?.trim().replace(/\s+/g,' ').slice(0,14)||'')
  const before=await chosen()
  // No pad was ever there. It appears with Down already pressed.
  await page.evaluate(()=>{button(13,true);plugged=true});await frames(6)
  const first=await chosen()
  await page.evaluate(()=>button(13,false));await frames(6)
  rows.push({where:'the main screen',how:'a pad is seen for the first time, with Down pressed','at rest':'chosen: "'+before+'"','the pad is back':'chosen: "'+first+'"',
    'half a second later':'','the button is let go':'','B pressed anew':'','and once more':'',verdict:first&&first!==before?'—':'THE FIRST PRESS OF A NEW PAD IS LOST',faults:errors.length})
  await context.close()
}
await browser.close();web.close()
console.log('where | how the game came to rest and what is down when the pad is back | at rest | the pad is back | half a second later | the button is let go | pressed anew | and once more | not as expected | faults')
for(const r of rows)console.log(Object.values(r).join(' | '))
const wrong=rows.filter(r=>r.verdict!=='—'||r.faults).length
console.log(wrong+' of '+rows.length+' cases are not as expected')
console.log(about)
process.exit(wrong?1:0)
