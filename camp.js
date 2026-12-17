// Save data is portable across the hosted game, offline file and desktop app.
export const actions=['KeyW','KeyS','KeyA','KeyD','ShiftLeft','Space','KeyE','KeyJ','KeyR','KeyQ']
export const names=['앞으로','뒤로','왼쪽','오른쪽','질주','점프 · 회피','잡기 · 구조','반격','퍼즐 초기화','정글의 심장']
export function validKey(code){
 return typeof code==='string'&&/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft)$/.test(code)
}
export function readProfile(p){
 const int=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max
 const list=(v,check)=>Array.isArray(v)&&v.length===30&&v.every(check)
 if(p?.format!=='jungle-7'||!int(p.current,29)||!int(p.unlocked,5)||
    p.current>=5*(p.unlocked+1)||typeof p.complete!=='boolean'||
    !list(p.s,v=>int(v,3))||!list(p.f,v=>int(v,1e9))||
    !list(p.t,v=>Number.isFinite(v)&&v>=0&&v<=1e7))throw Error('Invalid jungle profile')
 // Copy only known fields. A bad optional setting must never invalidate progress.
 const opts={}
 for(const k of ['cinema','lightning','muted','easy','calm','buzz','large']){
   if(typeof p.opts?.[k]==='boolean')opts[k]=p.opts[k]
 }
 for(const k of ['volume','music','ambient','effects']){
   const v=p.opts?.[k]
   if(Number.isFinite(v)&&v>=0&&v<=1)opts[k]=v
 }
 if(['adventure','explore','survival'].includes(p.opts?.difficulty))opts.difficulty=p.opts.difficulty
 if(['auto','low','high'].includes(p.opts?.quality))opts.quality=p.opts.quality
 let keys=p.opts?.bindings
 // Migrate nine-button saves without stealing a custom Q binding.
 if(Array.isArray(keys)&&keys.length===actions.length-1){
   const extra=['KeyQ',...actions,'KeyF'].find(k=>!keys.includes(k))
   keys=keys.concat(extra)
 }
 if(Array.isArray(keys)&&keys.length===actions.length&&keys.every(validKey)&&new Set(keys).size===keys.length)opts.bindings=keys.slice()
 const b=p.bonds
 const bonds=b&&typeof b==='object'?{
   spent:int(b.spent,63)?b.spent:0,badges:int(b.badges,63)?b.badges:0,
   gold:int(b.gold,63)?b.gold:0,
   secrets:int(b.secrets,7)?b.secrets:0,enabled:b.enabled!==false,
   charm:[0,4,6,9,19,26].includes(b.charm)&&p.s[b.charm]?b.charm:-1,
   next:Array.isArray(b.next)&&b.next.length===6&&b.next.every(v=>int(v,4))?b.next.slice():Array(6).fill(0)
 }:undefined
 const h=p.hearts
 const hearts=h&&typeof h==='object'?{
   count:int(h.count,3)?h.count:1,found:int(h.found,511)?h.found:0,
   used:int(h.used,63)?h.used:0,medals:int(h.medals,63)?h.medals:0,
   misses:list(h.misses,v=>int(v,5))?h.misses.slice():Array(30).fill(0)
 }:undefined
 return {...(hearts?{hearts}:{}),...(bonds?{bonds}:{}),format:p.format,current:p.current,unlocked:p.unlocked,complete:p.complete,
   s:p.s.slice(),f:p.f.slice(),t:p.t.slice(),opts}
}
export function journal(storage,desktop){
 let last=null,backup=null,queue=Promise.resolve()
 function decode(raw){try{return JSON.stringify(readProfile(JSON.parse(raw)))}catch{return null}}
 try{
   last=decode(storage.jungleV7)
   backup=decode(storage.junglePrevious)
 }catch{}
 const recovered=!last&&!!backup
 last=last||backup
 function write(p,onError){
   const data=JSON.stringify(readProfile(p))
   if(last===data)return
   if(last)backup=last
   last=data
   if(desktop){
     queue=queue.then(()=>desktop.save(data)).catch(onError)
   }
   try{
     if(backup)storage.junglePrevious=backup
     storage.jungleV7=data
   }catch{if(!desktop)onError()}
 }
 return {write,recovered,load:()=>last&&JSON.parse(last),previous:()=>backup&&JSON.parse(backup)}
}

// Map standard gamepads to the logical controls, independent of key remapping.
export function controllerState(p){
 const button=i=>!!p.buttons[i]?.pressed
 const x=p.axes[0]||0,y=p.axes[1]||0
 const keys=new Set()
 if(x<-.32||button(14))keys.add('KeyA')
 if(x>.32||button(15))keys.add('KeyD')
 if(y<-.32||button(12))keys.add('KeyW')
 if(y>.32||button(13))keys.add('KeyS')
 if(button(7)||button(5))keys.add('ShiftLeft')
 if(button(0))keys.add('Space')
 if(button(2))keys.add('KeyE')
 if(button(1))keys.add('KeyJ')
 if(button(3))keys.add('KeyR')
 if(button(4))keys.add('KeyQ')
 if(button(9))keys.add('Start')
 return keys
}
