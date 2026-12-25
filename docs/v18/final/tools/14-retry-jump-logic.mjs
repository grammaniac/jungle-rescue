// V18-14. 탐험 (explore), 1-2, the log. After a fall and "다시 도전" the game puts Tom at a
// safe point and waits: "준비되면 이동하거나 행동 버튼을 누르세요". Does one jump end that wait,
// take Tom off and land him, with nothing else pressed? And does a key that was never
// let go still end nothing (V18-01)?
// The game's own code runs here without a browser, one frame after the other, so the
// moment of every press and release is exact.
// Usage: node 14-retry-jump-logic.mjs GAME_FOLDER
import vm from 'node:vm'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
const folder=path.resolve(process.argv[2]),file=pathToFileURL(path.join(folder,'game.js'))
const source=fs.readFileSync(file,'utf8'),imports={}
for(const [,names,from] of source.matchAll(/^import (.+) from '([^']+)'/gm)){
  const mod=await import(new URL(from,file))
  if(names.startsWith('* as '))imports[names.slice(5)]=mod
  else for(const binding of names.slice(1,-1).split(',')){
    const [key,alias=key]=binding.trim().split(/\s+as\s+/)
    imports[alias]=mod[key]
  }
}
const noop=()=>{},nodes={},listeners={},buttons={}
function element(){
  const active=new Set()
  return {style:{},getContext:noop,append:noop,setAttribute(k,v){this[k]=v},focus(){document.activeElement=this},
    classList:{add:k=>active.add(k),toggle:(k,v)=>v?active.add(k):active.delete(k),remove:k=>active.delete(k),contains:k=>active.has(k)}}
}
// The buttons of the touch controls, as the page has them.
const html=fs.readFileSync(path.join(folder,'index.html'),'utf8')
for(const [tag,k] of html.matchAll(/<button [^>]*data-k="([^"]+)"/g)){
  const id=tag.match(/ id="([^"]+)"/)?.[1],b=buttons[k]=element()
  b.dataset={k}
  if(id)nodes[id]=b
}
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:(k,f)=>listeners[k]=f,querySelectorAll:()=>Object.values(buttons),elementFromPoint:()=>null}
const rows=[]
const context={...imports,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),navigator:{},
  requestAnimationFrame:noop,addEventListener:(k,f)=>listeners[k]=f,listeners,buttons,rows}
function verify(){
  renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
  cam=new T.PerspectiveCamera(55,16/9,.08,115)
  quality='low';cinema=false;difficulty='explore'
  const sent={Space:' ',KeyE:'e',KeyW:'w',KeyD:'d'}
  const event=(code,more)=>({code,key:sent[code],preventDefault(){},target:{},...more})
  const press=code=>listeners.keydown(event(code)),lift=code=>listeners.keyup(event(code))
  const repeat=code=>listeners.keydown(event(code,{repeat:true}))
  const frame=()=>loop(last+1000/60)
  const frames=n=>{while(n--)frame()}
  const finger=id=>({pointerId:id,pointerType:'touch',clientX:50,clientY:50,preventDefault(){}})
  const touchDown=(k,id=7)=>buttons[k].onpointerdown(finger(id))
  const touchUp=(k,id=7)=>{buttons[k].onpointerup?.(finger(id));buttons[k].onlostpointercapture?.(finger(id))}
  // The buttons of the last dialog.
  const dialog=modal
  let choices=[]
  modal=(label,title,info,actions,close)=>{choices=actions;return dialog(label,title,info,actions,close)}
  let jumps=0
  {const leap=takeOff;takeOff=()=>{const before=travel;leap();if(!before&&travel)jumps++}}
  // Onto the log with W until Tom is in the water, then the new try.
  function fallAndRetry(beyond,held=[]){
    launch(0,1);frames(3)
    if(type!=='log')throw Error('1-2 is not the log here: '+type)
    // The second safe point lies beyond the first thorn vine.
    if(beyond){s=hurdles[0]+1;x=0;frame()}
    for(const code of held)press(code)
    press('KeyW')
    for(let i=0;i<3000&&mode==='play';i++)frame()
    if(mode!=='death')throw Error('Tom did not fall from the log, the game is at '+mode)
    if(!held.includes('KeyW'))lift('KeyW')
    for(let i=0;i<600&&mode==='death';i++)frame()
    const retry=choices.find(([name])=>/^다시 도전/.test(name))
    if(mode!=='retry'||!retry)throw Error('No new try is offered, the game is at '+mode)
    retry[1]()
    for(let i=0;i<120&&mode!=='play';i++)frame()
    if(mode!=='play'||!field.waitingForInput)throw Error('The game does not wait after the new try: '+mode)
    frames(2)
    jumps=0
  }
  const now=()=>(field.waitingForInput?'waits':'goes on')+', '+travel.toFixed(2)+' s of the jump left, height '+y.toFixed(2)+', button "'+$('jumpLabel').textContent+'"'
  // One jump input, and what follows with nothing else pressed.
  function jumpCase(name,beyond,input,after=()=>{}){
    fallAndRetry(beyond)
    const from=s,clock0=t
    input()
    const right=now()
    let top=0,airborne=0
    const watch=n=>{while(n--){frame();top=Math.max(top,y);if(y>0)airborne++}}
    watch(1);after();watch(23)
    const at24=now()
    watch(46)
    const at70=now()
    const landed=top>1&&travel===0&&y===0&&!field.waitingForInput&&mode==='play'&&$('jumpLabel').textContent==='점프'
    const verdict=landed&&jumps===1?'—':landed?'JUMPED '+jumps+' TIMES':top>0?'DID NOT LAND':'STAYS ON THE GROUND'
    rows.push([name+(beyond?' · beyond the first thorn vine':' · before the log'),right,at24,at70,
      'highest '+top.toFixed(2)+', '+airborne+' frames in the air, '+(t-clock0).toFixed(2)+' s of the game went by, '+jumps+' jump'+(jumps===1?'':'s')+', Tom moved '+(s-from).toFixed(2),verdict])
    for(const k of ['Space','KeyE'])lift(k)
  }
  // A key that stayed down through the fall and goes on repeating is no sign of being ready.
  function repeatCase(name,code){
    fallAndRetry(false,[code])
    const from=s,clock0=t
    let top=0
    for(let i=0;i<12;i++){repeat(code);frame();top=Math.max(top,y);frame();top=Math.max(top,y)}
    const quiet=field.waitingForInput&&!jumps&&top===0&&s===from&&mode==='play'
    const right=now(),stood=t-clock0,during=jumps
    // Let go and pressed anew, the same key is a sign.
    lift(code);frame();press(code);frames(2);lift(code)
    let again=0;for(let i=0;i<70;i++){frame();again=Math.max(again,y)}
    const fresh=!field.waitingForInput&&mode==='play'
    rows.push([name,right,'',now(),'highest '+top.toFixed(2)+' and '+stood.toFixed(2)+' s of the game during 12 repeats, '+during+' jump'+(during===1?'':'s')+'; pressed anew: '+(fresh?'the wait ends':'THE WAIT GOES ON')+(code==='KeyW'?'':', highest '+again.toFixed(2)),
      quiet&&fresh?'—':quiet?'A NEW PRESS DOES NOT END THE WAIT':'A REPEAT ENDED THE WAIT'])
    lift(code);lift('KeyW')
  }
  for(const beyond of [false,true]){
    jumpCase('the 점프 button of the screen, one click',beyond,()=>{$('jumpNow').onclick()})
    jumpCase('Space, down for three frames',beyond,()=>press('Space'),()=>{frames(2);lift('Space')})
    jumpCase('Space, down and up within one frame',beyond,()=>{press('Space');lift('Space')})
    jumpCase('E, down for three frames',beyond,()=>press('KeyE'),()=>{frames(2);lift('KeyE')})
    jumpCase('E, down and up within one frame',beyond,()=>{press('KeyE');lift('KeyE')})
    jumpCase('the touch button 점프, a finger for three frames',beyond,()=>touchDown('Space'),()=>{frames(2);touchUp('Space')})
    jumpCase('the touch button 점프, down and up within one frame',beyond,()=>{touchDown('Space');touchUp('Space')})
  }
  repeatCase('Space held through the fall, twelve repeats','Space')
  repeatCase('E held through the fall, twelve repeats','KeyE')
  repeatCase('W held through the fall, twelve repeats','KeyW')
}
vm.runInNewContext(source.replace(/^import .*$/gm,'')+'\n;('+verify.toString()+')()',context,{filename:'game.js'})
let commit='unknown'
try{
  const git=(...a)=>execFileSync('git',['-C',folder,...a],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()
  commit=git('rev-parse','--short=10','HEAD')+(git('status','--porcelain','--untracked-files=no')?' + local edits':'')
}catch{}
console.log('input | right after it | 24 frames later | 70 frames later | on the way | not as expected')
for(const r of rows)console.log(r.join(' | '))
const wrong=rows.filter(r=>r.at(-1)!=='—').length
console.log(wrong+' of '+rows.length+' cases are not as expected')
console.log('Node '+process.version+' · the game\'s own code without a browser, 60 frames a second · commit '+commit)
process.exit(wrong?1:0)
