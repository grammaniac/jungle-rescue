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
}
