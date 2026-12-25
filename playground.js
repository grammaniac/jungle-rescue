// Arcade records are intentionally independent of campaign saves, imports and retries.
const records={beat:0,normal:0,rush:0}
function remember(key,points){
 if(!Object.hasOwn(records,key)||!Number.isSafeInteger(points)||points<=records[key])return false
 records[key]=points
 return true
}
export function arcadeRecords(){
 try{
   const saved=JSON.parse(localStorage.jungleArcade||'{}')
   for(const key of Object.keys(records))remember(key,saved?.[key])
 }catch{}
 return {...records}
}
export function festivalName(level){
 return ['세 번의 노크','물장구와 하울링','설원의 듀엣','다래와 엄마','강 위의 무도회','숲의 대축제'][level/5-1]
}

async function loadPage(game,signal){
 if(globalThis.JungleArcade){
   const binary=atob(globalThis.JungleArcade[game])
   const bytes=new Uint8Array(binary.length)
   for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i)
   return new TextDecoder().decode(bytes)
 }
 const version=document.getElementById('release').textContent.slice(2)
 const response=await fetch('arcade/'+game+'.html?v='+version,{signal})
 if(!response.ok)throw Error('Arcade build unavailable')
 return response.text()
}

// The main game reads the gamepad, and a stage takes keys. Its buttons come here as the
// keys they stand for: the directions, A as Space, B and Start as Escape.
const padKeys={KeyW:['KeyW','w'],KeyA:['KeyA','a'],KeyS:['KeyS','s'],KeyD:['KeyD','d'],Space:['Space',' '],KeyJ:['Escape','Escape'],Start:['Escape','Escape']}
// A pad has no Tab and presses no button by itself. With a key that the stage leaves
// alone it does what a browser does: a direction moves the choice, A presses it.
function choose(doc,code){
 const view=doc.defaultView
 // What lies under another layer cannot be chosen. What is scrolled out of sight can.
 const open=o=>{
   const r=o.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
   if(!r.width||!r.height)return false
   if(x<0||y<0||x>=view.innerWidth||y>=view.innerHeight)return true
   const top=doc.elementFromPoint(x,y)
   return !!top&&o.contains(top)
 }
 const nodes=[...doc.querySelectorAll('button:enabled,select:enabled,a[href]')].filter(open)
 const el=doc.activeElement,i=nodes.indexOf(el)
 if(code==='Space'){
   if(i>=0&&el.tagName!=='SELECT')el.click()
   return
 }
 if(!nodes.length)return
 const dir=code==='KeyW'||code==='KeyA'?-1:1
 if(i>=0&&el.tagName==='SELECT'&&(code==='KeyA'||code==='KeyD')){
   const next=Math.min(el.options.length-1,Math.max(0,el.selectedIndex+dir))
   if(next!==el.selectedIndex){el.selectedIndex=next;el.dispatchEvent(new view.Event('change',{bubbles:true}))}
   return
 }
 nodes[i<0?0:(i+dir+nodes.length)%nodes.length].focus()
}

// Only the active child may send a score. No progress writes or campaign controls
// are shared with either game. Drop its entire scene and audio context on exit.
export function openArcade(game,options,returnToGame){
 const portal=document.createElement('dialog')
 portal.id='arcade'
 portal.innerHTML='<div><b>밀림의 심장</b><p>무대를 준비하고 있어요…</p><button class="action">돌아가기</button></div>'
 const frame=document.createElement('iframe')
 frame.title=game==='beat'?'정글 비트':'타일 러시'
 frame.allow='autoplay; fullscreen'
 const ctrl=new AbortController()
 const close=()=>{
   if(ctrl.signal.aborted)return
   ctrl.abort()
   window.removeEventListener('message',receive)
   portal.close()
   portal.remove()
   returnToGame()
 }
 function receive(event){
   if(!frame.contentWindow||event.source!==frame.contentWindow||event.data?.channel!=='jungle17')return
   const {kind,score,key}=event.data
   if(kind==='leave')return close()
   if(kind!=='score'||!(game==='beat'?key==='beat':['rush','normal'].includes(key)))return
   arcadeRecords()
   if(remember(key,score)){
     try{localStorage.jungleArcade=JSON.stringify(records)}catch{}
   }
 }
 portal.querySelector('button').onclick=close
 portal.oncancel=e=>{e.preventDefault();close()}
 document.body.append(portal)
 portal.showModal()
 window.addEventListener('message',receive)
 const {beat:best,normal,rush}=arcadeRecords()
 const config={...options,best,normal,rush}
 loadPage(game,ctrl.signal).then(html=>{
   if(ctrl.signal.aborted)return
   const marker='/*JUNGLE_CONFIG*/null'
   if(!html.includes(marker))throw Error('Incompatible arcade page')
   frame.onload=()=>frame.focus()
   frame.srcdoc=html.replace(marker,JSON.stringify(config))
   portal.replaceChildren(frame)
 }).catch(error=>{
   if(ctrl.signal.aborted)return
   console.error(error)
   portal.querySelector('p').textContent='무대를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.'
 })
 // One call for each press and each release of the pad, never for a button held down.
 // It comes from the loop of the main game, which has to go on whatever a stage does.
 // B and Start are the same key for a stage, Escape. Pressed together they are one
 // press of it, not a pause and its end: the key is down while either of them is.
 const held=new Map()
 function pad(button,down){
   const [code,key]=padKeys[button]||[]
   if(!code||ctrl.signal.aborted)return
   const fingers=held.get(code)||held.set(code,new Set()).get(code)
   if(down){
     const other=fingers.size&&!fingers.has(button)
     fingers.add(button)
     if(other)return
   }else{
     fingers.delete(button)
     if(fingers.size)return
   }
   const doc=frame.isConnected&&frame.contentDocument
   if(!doc){
     // Before the stage is there, the one button on show leads back.
     if(down&&(code==='Space'||code==='Escape'))close()
     return
   }
   try{
     // A page that is still being read has nothing to press yet.
     const target=doc.activeElement||doc.body
     if(!target)return
     const event=new doc.defaultView.KeyboardEvent(down?'keydown':'keyup',{code,key,bubbles:true,cancelable:true})
     if(target.dispatchEvent(event)&&down&&code!=='Escape')choose(doc,code)
   }catch(error){console.error(error)}
 }
 // The pad is gone in the middle of a game. The stage takes the break it takes when its
 // window is left: that way of its own only stops a game, it resumes and leaves nothing.
 function rest(){
   held.clear()
   const view=!ctrl.signal.aborted&&frame.isConnected&&frame.contentDocument?.defaultView
   if(!view)return
   try{view.dispatchEvent(new view.Event('blur'))}catch(error){console.error(error)}
 }
 return {pad,rest}
}
