// The title and the first chapter share one music cue. Playback uses the
// AudioContext clock so background suspension also pauses the playhead.
export function createOpening(ctx, bus, load){
 let buffer=null,loading=false,failed=false
 let source=null,envelope=null,offset=0,start=0
 let active=false,audible=false,paused=false
 const position=()=>source?(offset+ctx.currentTime-start)%buffer.duration:offset
 function fade(seconds){
   if(!source)return
   const now=ctx.currentTime,vol=envelope.gain
   offset=position()
   vol.cancelScheduledValues(now)
   vol.setValueAtTime(Math.min(1,(now-start)/.12),now)
   vol.linearRampToValueAtTime(0,now+seconds)
   source.stop(now+seconds)
   source=envelope=null
 }
 async function prepare(){
   loading=true
   try{
     buffer=await ctx.decodeAudioData(await load())
   }catch{
     failed=true
   }finally{loading=false}
   // The player might already have skipped the intro. Only the next
   // sync with the current screen may start this decoded buffer.
 }
 function sync(onTitle,canHear){
   active=onTitle
   audible=canHear
   if(!active||!audible||paused){
     fade(active?.07:.85)
     if(!active&&!paused)offset=0
     return
   }
   if(source||loading||failed)return
   if(!buffer){prepare();return}
   source=ctx.createBufferSource()
   envelope=ctx.createGain()
   const node=source,gain=envelope
   node.buffer=buffer;node.loop=true
   node.connect(gain).connect(bus)
   node.onended=()=>{node.disconnect();gain.disconnect()}
   start=ctx.currentTime
   gain.gain.setValueAtTime(0,start)
   gain.gain.linearRampToValueAtTime(1,start+.12)
   node.start(start,offset)
 }
 function toggle(){
   if(failed){failed=false;paused=false}
   else paused=!paused
   sync(active,audible)
 }
 function state(){
   if(failed)return 'retry'
   if(paused)return 'paused'
   if(!audible)return 'quiet'
   if(loading)return 'loading'
   return source?'playing':'ready'
 }
 return {sync,toggle,state,position}
}
