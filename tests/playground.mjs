// Check the shipping entry point, save isolation, and the actual two built child
// modules. There is no browser, WebGL context or audio device in this test.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {runGame} from './support/game-vm.mjs'
import {openArcade as openGame,arcadeRecords} from '../playground.js'

const noop=()=>{}
let launch
const el=()=>({style:{},classList:{add:noop,toggle:noop,remove:noop},focus:noop,
  setAttribute:noop,getContext:noop,children:[],append(child){this.children.push(child)},
  querySelector:el,set innerHTML(v){this.body=v;this.children=[]},get innerHTML(){return this.body}})
const nodes={},doc={createElement:el,getElementById:id=>nodes[id]??=el(),addEventListener:noop,querySelectorAll:()=>[]}
const previous={jungleChapter:'3',jungleStage:'18',jungleEnd:'false',
  jungleStars:JSON.stringify({s:Array.from({length:30},(_,i)=>i<18?2:0),t:Array(30).fill(0)})}
runGame({document:doc,window:{},localStorage:{...previous},matchMedia:()=>({matches:false}),
 navigator:{},requestAnimationFrame:noop,addEventListener:noop,assert,console,
 openArcade:(game,cfg,close)=>{launch={game,cfg};close()},readLaunch:()=>launch},function test(){
   menu()
   $('playground').onclick()
   const choices=()=>Array.from($('panel').children).filter(b=>b.id!=='close')
   assert.deepEqual([...choices().map(b=>b.className)].join(','),'arcadeCard dance,arcadeCard rush,chapter encore,chapter encore,chapter encore')
   for(const [i,key] of ['beat','zone','beat','beat','beat'].entries()){
     choices()[i].onclick()
     assert.equal(readLaunch().game,key)
     assert.equal(readLaunch().cfg.festival,Math.max(0,(i-1)*5))
     assert.equal(mode,'menu')
     assert.equal(current,18)
     assert.equal(stars[17],2)
   }
   for(L=4;L<=24;L+=5){
     stageEnd()
     const btn=choices()[1]
     assert.match(btn.innerHTML,/함께 춤추기/)
     btn.onclick()
     assert.equal(readLaunch().cfg.festival,L+1)
     assert.equal(mode,'won')
     assert.equal(choices()[1],btn)
   }
   L=29;complete=true
   endingCard();choices()[0].onclick()
   assert.equal(readLaunch().cfg.festival,30)
   assert.equal(readLaunch().cfg.complete,true)
   menu();playground()
   assert.equal(choices().length,8)
 })

// A gamepad while a stage is open. The main game goes on reading it and hands each press
// and each release over once. A button held on the way in or out belongs to neither side.
const joy={mapping:'standard',connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))}
const sent=[],shut=[],parts={close:{...el(),click(){shut.push(1)}}}
let leaveStage
runGame({document:{...doc,getElementById:id=>parts[id]??=el()},window:{},localStorage:{...previous},matchMedia:()=>({matches:false}),
 navigator:{getGamepads:()=>[joy]},requestAnimationFrame:noop,addEventListener:noop,assert,console,joy,sent,shut,
 openArcade:(game,cfg,close)=>{leaveStage=close;return {pad:(k,down)=>sent.push(k+(down?' down':' up')),rest:()=>sent.push('rest')}},leave:()=>leaveStage()},function test(){
   let now=0,sounds=0
   // What went to the stage since the last look.
   const went=()=>sent.splice(0).join(', ')
   // Under a stage the whole loop runs, as in the page. The menu behind it needs a real screen, so only the pad is read there.
   const tick=(n=1)=>{while(n--)mode==='arcade'?loop(now+=16):pollPad()}
   const hold=(i,on)=>{joy.buttons[i].pressed=on;tick()}
   const wake=audio;audio=()=>{sounds++}
   menu();playground()
   launchArcade('beat');assert.equal(mode,'arcade')
   hold(1,true);tick(40);assert.equal(sent.join(', '),'KeyJ down','B held down went to the stage more than once')
   hold(1,false);assert.equal(went(),'KeyJ down, KeyJ up')
   // Two at once, the stick, and Start. The sound of the main game stays asleep.
   joy.buttons[14].pressed=joy.buttons[0].pressed=true;tick(3)
   joy.buttons[14].pressed=joy.buttons[0].pressed=false;tick(3)
   assert.equal(went(),'KeyA down, Space down, KeyA up, Space up')
   joy.axes[0]=.9;tick(5);joy.axes[0]=0;tick()
   hold(9,true);hold(9,false)
   assert.equal(went(),'KeyD down, KeyD up, Start down, Start up')
   assert(padActive);assert.equal(sounds,0,'The pad woke the sound of the main game under the stage')
   // B leaves the stage. Still down, it does not close the playground as well.
   hold(1,true);leave();assert.equal(mode,'menu');tick(40)
   assert.equal(went()+' · closed '+shut.length,'KeyJ down · closed 0','One long B went back two steps')
   hold(1,false);hold(1,true);hold(1,false);assert.equal(shut.length,1)
   // A button that is down on the way in presses nothing inside.
   joy.buttons[0].pressed=true;padKeys=new Set(['Space'])
   launchArcade('zone');tick(40);assert.equal(went(),'')
   hold(0,false);assert.equal(went(),'Space up')
   // Unplugged inside: what was held is let go and the stage is told to rest, once. It is not left.
   hold(14,true);navigator.getGamepads=()=>[];tick(40)
   assert.equal(went(),'KeyA down, KeyA up, rest');assert(!padActive);assert.equal(mode,'arcade')
   // A pad that was not played with stops nothing when it goes.
   joy.buttons[14].pressed=false;navigator.getGamepads=()=>[joy];tick(3);navigator.getGamepads=()=>[];tick(40)
   assert.equal(went(),'');assert.equal(mode,'arcade')
   audio=wake
 })
console.log('PASS: a gamepad while a stage is open: each press and release handed over once, nothing for a button held on the way in or out')

// Take the version from the page, as the game does. The arcade is asked for by that name.
const index=fs.readFileSync('index.html','utf8')
const version=index.match(/<span id="release">V ([\d.]+)</)[1]
assert.equal(version,index.match(/game\.js\?v=([\d.]+)/)[1])
let receive,frame,closed=0
const localStorage={...previous},asked=[]
Object.assign(globalThis,{document:{getElementById:()=>({textContent:'V '+version}),body:{append:noop},
  createElement:tag=>tag==='dialog'?{showModal:noop,remove:noop,close:noop,querySelector:el,replaceChildren:f=>frame=f}:{contentWindow:{}}},
  window:{addEventListener:(k,f)=>receive=f,removeEventListener:()=>receive=null},localStorage,
  fetch:async url=>{asked.push(url);return {ok:true,text:async()=>fs.readFileSync(url.split('?')[0],'utf8')}}})
for(const channel of ['web','offline']){
 if(channel==='offline'){
   const html=fs.readFileSync('dist/Jungle-V'+version+'.html','utf8')
   globalThis.JungleArcade=JSON.parse(html.match(/globalThis\.JungleArcade=(\{[^\n]+\});/)[1])
 }
 for(const game of ['beat','zone']){
   frame=null
   openGame(game,{festival:0,muted:true,stars:[1]},()=>closed++)
   await new Promise(resolve=>setImmediate(resolve))
   assert(frame?.srcdoc)
   const src=frame.srcdoc.split(/<script type="module">/)[1].split('</script>')[0]
   assert(!/\/\*JUNGLE_CONFIG\*\/|DISPLAYFONT|from '\.\//.test(src))
   // Parse and link every module, stopping just before it would ask for a GPU.
   const start=src.indexOf(game==='beat'?'try{game(makeStage())}':'try{playGame(makeRoom())}')
   assert(start>0)
   await import('data:text/javascript;base64,'+Buffer.from(src.slice(0,start)).toString('base64'))
   assert.equal(window.JUNGLE.muted,true)
   const send=(key,score,source=frame.contentWindow)=>receive({source,data:{channel:'jungle17',kind:'score',key,score}})
   for(const key of game==='beat'?['beat']:['normal','rush']){
     const value={beat:1800,normal:155,rush:233}[key]
     send(key,3200,{})
     send(key,NaN);send(key,-10);send(key,value);send(key,value-5)
     assert.equal(arcadeRecords()[key],value)
   }
   receive({source:frame.contentWindow,data:{channel:'jungle17',kind:'leave'}})
   assert.equal(receive,null)
 }
}
assert.equal(closed,4)
assert.deepEqual(asked,['beat','zone'].map(game=>'arcade/'+game+'.html?v='+version))
const {jungleArcade,...unchanged}=localStorage
assert.deepEqual(unchanged,previous)
assert.deepEqual(JSON.parse(jungleArcade),{beat:1800,normal:155,rush:233})
console.log('PASS: V16.3 save, six celebrations, real web and offline modules, session return and isolated best scores')

// The pad inside a stage, on a stand-in page. What the stage leaves alone moves the choice
// or presses it, as a browser does with Tab, the arrows and Space.
const heard=[],pressed=[],changed=[],settle=()=>new Promise(resolve=>setImmediate(resolve))
let taken=()=>false,covered=()=>false,left=0
const view={innerWidth:800,innerHeight:600,KeyboardEvent:class{constructor(type,init){Object.assign(this,init,{type})}},Event:class{constructor(type){this.type=type}}}
const part=(id,tagName,x,y,more)=>({id,tagName,x,y,contains(o){return o===this},click(){pressed.push(id)},focus(){page.activeElement=this},
  getBoundingClientRect(){return {left:this.x-30,top:this.y-10,width:60,height:20}},
  dispatchEvent(e){if(e.type==='change'){changed.push(this.selectedIndex);return true}heard.push(e.type+' '+e.code+' '+JSON.stringify(e.key));return !taken(e)},...more})
const body=part('body','BODY',400,300)
const shown=[part('leave','BUTTON',40,20),part('friend','SELECT',300,80,{options:[0,1,2],selectedIndex:0}),part('go','BUTTON',400,500),part('save','A',400,700)]
const page={defaultView:view,activeElement:body,body,
  querySelectorAll(list){assert.equal(list,'button:enabled,select:enabled,a[href]');return shown},
  elementFromPoint:(x,y)=>covered(x,y)?{}:shown.find(o=>Math.abs(o.x-x)<=30&&Math.abs(o.y-y)<=10)||body}
const enter=()=>openGame('beat',{festival:0,muted:true,stars:[1]},()=>left++)
// Before the stage is there a direction is no way out. A, B and Start are, pressed once.
for(const [n,button] of ['Space','KeyJ','Start'].entries()){
  const stage=enter()
  for(const k of ['KeyW','KeyA','KeyS','KeyD','KeyE','ShiftLeft'])stage.pad(k,true)
  stage.pad(button,false);assert.equal(left,n)
  stage.pad(button,true);stage.pad(button,true);assert.equal(left,n+1)
  await settle()
}
frame=null
const stage=enter()
await settle();assert(frame?.srcdoc)
frame.isConnected=true
// Whatever goes wrong in here is reported, not thrown.
const report=console.error,faults=[]
console.error=fault=>faults.push(fault)
// A page that is still being read has nothing to press, and that is no fault.
frame.contentDocument={defaultView:view,activeElement:null,body:null}
for(const [k,down] of [['Space',false],['KeyS',true],['Space',true],['KeyJ',true]])stage.pad(k,down)
assert.deepEqual([heard,left,faults],[[],3,[]])
frame.contentDocument=page
const at=()=>page.activeElement.id
stage.pad('KeyS',true);assert.deepEqual([heard.splice(0),at()],[['keydown KeyS "s"'],'leave'])
stage.pad('KeyS',false);assert.deepEqual([heard.splice(0),at()],[['keyup KeyS "s"'],'leave'])
stage.pad('KeyD',true);assert.equal(at(),'friend')
// On a list left and right change the value, within its ends. A does not press a list.
for(let i=0;i<3;i++)stage.pad('KeyD',true)
assert.deepEqual([shown[1].selectedIndex,changed.splice(0)],[2,[1,2]])
stage.pad('KeyA',true);stage.pad('Space',true)
assert.deepEqual([shown[1].selectedIndex,changed.splice(0),pressed,at()],[1,[1],[],'friend'])
stage.pad('KeyS',true);stage.pad('Space',true);assert.deepEqual([at(),pressed.splice(0)],['go',['go']])
// What is scrolled out of sight can be chosen, and the choice goes round.
stage.pad('KeyS',true);assert.equal(at(),'save')
stage.pad('KeyS',true);assert.equal(at(),'leave')
stage.pad('KeyW',true);assert.equal(at(),'save')
// What lies under another layer cannot be chosen.
covered=(x,y)=>y<200
stage.pad('KeyS',true);assert.equal(at(),'go')
stage.pad('KeyW',true);assert.equal(at(),'save')
stage.pad('KeyS',true);assert.equal(at(),'go')
covered=()=>false
// A key that the stage uses moves no choice and presses nothing.
heard.length=0;taken=e=>e.type==='keydown'
stage.pad('KeyS',true);stage.pad('Space',true)
assert.deepEqual([at(),pressed,heard.splice(0)],['go',[],['keydown KeyS "s"','keydown Space " "']])
taken=()=>false
// B and Start are Escape and nothing more. The other buttons of the pad are not sent.
stage.pad('KeyJ',true);stage.pad('KeyJ',false);stage.pad('Start',true)
for(const k of ['KeyE','KeyR','KeyQ','ShiftLeft'])stage.pad(k,true)
assert.deepEqual([heard.splice(0),at(),pressed],[['keydown Escape "Escape"','keyup Escape "Escape"','keydown Escape "Escape"'],'go',[]])
// B and Start together are one press of Escape: a second one would end the pause that the
// first began. The key stays down while either button is, whichever goes first.
stage.pad('Start',false);heard.length=0
for(const [first,second] of [['KeyJ','Start'],['Start','KeyJ']]){
  stage.pad(first,true);stage.pad(second,true);assert.deepEqual(heard.splice(0),['keydown Escape "Escape"'],first+' and '+second+' at once')
  stage.pad(first,false);assert.deepEqual(heard.splice(0),[],'Escape came up while '+second+' was still down')
  stage.pad(second,false);assert.deepEqual(heard.splice(0),['keyup Escape "Escape"'])
  stage.pad(second,true);stage.pad(second,false);assert.deepEqual(heard.splice(0),['keydown Escape "Escape"','keyup Escape "Escape"'],'The next press alone')
}
// A pad that is gone: the stage hears what it hears when its window is left, once.
// What was held on the pad is forgotten with it.
const breaks=[];view.dispatchEvent=e=>breaks.push(e.type)
stage.pad('KeyJ',true);stage.rest();assert.deepEqual(breaks.splice(0),['blur'])
stage.pad('Start',true);stage.pad('Start',false)
assert.deepEqual(heard.splice(0),['keydown Escape "Escape"','keydown Escape "Escape"','keyup Escape "Escape"'],'A button of the pad that is gone still holds Escape')
// With nothing chosen A presses nothing.
page.activeElement=body;stage.pad('Space',true);assert.deepEqual(pressed,[])
// A fault in a stage is reported. It does not reach the loop of the main game.
assert.deepEqual(faults,[])
frame.contentDocument={activeElement:body,body};stage.pad('KeyS',true)
console.error=report
assert.equal(faults.length,1)
// After the stage has gone nothing is sent.
frame.contentDocument=page;heard.length=0
receive({source:frame.contentWindow,data:{channel:'jungle17',kind:'leave'}});stage.pad('Space',true)
assert.deepEqual([heard,left],[[],4])
console.log('PASS: the pad inside a stage: keys first, then the choice, a value or a press, nothing under another layer, nothing while the page is read')
