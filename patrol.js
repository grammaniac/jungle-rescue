// The guard's pose, warning and detection all follow the same game clock.
// Only the last part of a howl is dangerous. Keep the original reaction time.
const duration=1.42
function smooth(x){
 x=Math.min(1,Math.max(0,x))
 return x*x*(3-2*x)
}
export function patrolCycle(t,stage,fed,forewarned){
 const period=stage===21?3.8:4.6
 const phase=t%period,patrol=period-duration
 const age=phase-patrol
 const u=Math.min(1,phase/patrol)
 return {
   cycle:Math.floor(t/period),age,howling:age>=0,
   warning:forewarned&&age<0&&phase>period-2.25,
   detects:phase>period-(fed?.74:1.03),
   // Finish the sweep before calling so Tom can see the raised muzzle.
   side:Math.cos(2*Math.PI*u),stride:Math.abs(Math.sin(2*Math.PI*u)),
   lift:smooth(age/.19)*smooth((duration-age)/.21)
 }
}

// Decode once per audio context. Never start a sound from a load callback.
// This also prevents stale warnings after a restart, pause or tab switch.
export function guardAudio(context,output,fetchClip){
 let buffer,pending,attempt,source,played
 function preload(cycle){
   if(buffer||pending||attempt===cycle)return
   attempt=cycle
   pending=fetchClip().then(async res=>{
     if(!res.ok)return
     buffer=await context.decodeAudioData(await res.arrayBuffer())
   }).catch(()=>{}).finally(()=>{pending=null})
 }
 function stop(){
   if(source){source.stop();source.disconnect();source=null}
   played=undefined
 }
 function sync(cue,speed){
   if(!cue.howling){
     if(played!==undefined)stop()
     preload(cue.cycle)
     return
   }
   if(!buffer||played===cue.cycle)return
   stop()
   played=cue.cycle
   const channel=context.createBufferSource(),gain=context.createGain()
   channel.buffer=buffer
   // A resumed warning plays only the time remaining, including speed assist.
   channel.playbackRate.value=speed*buffer.duration/duration
   gain.gain.value=.53
   channel.connect(gain).connect(output)
   source=channel
   channel.onended=()=>{channel.disconnect();gain.disconnect();if(source===channel)source=null}
   channel.start(0,buffer.duration*cue.age/duration)
 }
 return {sync,stop}
}
