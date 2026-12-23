// Runs in the page before the game. Time, randomness and sound advance only when
// frame() is called, so a slow software renderer still yields a smooth film and the
// same key presses always lead to the same picture.
(()=>{
  const now=performance.now.bind(performance),later=setTimeout.bind(window),channel=new MessageChannel()
  const epoch=Date.UTC(2026,0,1),rate=48000,seconds=window.filmSeconds||150
  let time=0,id=0,waiting=0,wake
  const frames=new Map(),timers=new Map(),motions=new Map()
  performance.now=()=>time
  const RealDate=Date
  window.Date=class extends RealDate{
    constructor(...args){if(args.length)super(...args);else super(epoch+time)}
    static now(){return epoch+time}
  }
  window.requestAnimationFrame=f=>{frames.set(++id,f);return id}
  window.cancelAnimationFrame=n=>{frames.delete(n)}
  const timer=repeat=>(f,ms=0,...args)=>{
    timers.set(++id,{f,args,at:time+Math.max(1,ms),every:repeat?Math.max(1,ms):0});return id
  }
  window.setTimeout=timer(false);window.setInterval=timer(true)
  window.clearTimeout=window.clearInterval=n=>{timers.delete(n)}
  let seed=20260101
  Math.random=()=>{seed=seed*16807%2147483647;return seed/2147483647}

  // Wait for files between frames. Loading time never appears in the film.
  function track(promise){
    waiting++
    const done=()=>{waiting--}
    promise.then(done,done)
    return promise
  }
  const load=window.fetch.bind(window)
  window.fetch=(...args)=>track(load(...args).then(async r=>
    new Response(await r.arrayBuffer(),{status:r.status,headers:r.headers})))
  const source=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src')
  Object.defineProperty(HTMLImageElement.prototype,'src',{...source,set(url){
    track(new Promise(done=>{for(const e of ['load','error'])this.addEventListener(e,done,{once:true})}))
    source.set.call(this,url)
  }})
  channel.port1.onmessage=()=>wake()
  const nap=()=>new Promise(done=>{wake=done;channel.port2.postMessage(0)})
  async function settle(){
    const limit=now()+30000
    for(let quiet=0;quiet<4;quiet=waiting?0:quiet+1){
      if(waiting)await new Promise(done=>later(done,4))
      else await nap()
      if(now()>limit)throw Error('A file did not finish loading')
    }
  }

  // The game sees a running AudioContext. It is rendered offline, one frame at a time.
  const Offline=window.OfflineAudioContext
  const {suspend,resume}=Offline.prototype
  let sound=null,start=0,rendered=null
  window.AudioContext=class extends Offline{
    constructor(){super(2,rate*seconds,rate);if(!sound){sound=this;start=time}}
    get state(){return 'running'}
    resume(){return Promise.resolve()}
    suspend(){return Promise.resolve()}
    close(){return Promise.resolve()}
    decodeAudioData(...args){return track(super.decodeAudioData(...args))}
  }
  async function listen(ms){
    if(!sound)return
    const at=Math.ceil(Math.min(seconds-.1,(time-start+ms)/1000)*rate/128)*128/rate
    if(at<=sound.currentTime)return
    const stopped=suspend.call(sound,at)
    if(rendered)await resume.call(sound);else rendered=sound.startRendering()
    await stopped
  }

  const draw=WebGL2RenderingContext.prototype
  let visible=true
  for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
    const real=draw[name]
    draw[name]=function(...args){if(visible)real.apply(this,args)}
  }
  function animate(){
    for(const a of document.getAnimations()){
      if(!motions.has(a)){motions.set(a,time);a.pause()}
      const age=time-motions.get(a)
      if(age>=a.effect.getComputedTiming().endTime){a.finish();motions.delete(a)}
      else a.currentTime=age
    }
  }
  window.film={
    settle,
    // Drawing can be skipped to reach a later scene quickly. The game cannot tell.
    async frame(ms,picture=true){
      await listen(ms)
      time+=ms;visible=picture
      for(const [n,t] of [...timers]){
        while(timers.has(n)&&t.at<=time){
          if(t.every)t.at+=t.every;else timers.delete(n)
          t.f(...t.args)
        }
      }
      const queue=[...frames.values()]
      frames.clear()
      for(const f of queue)f(time)
      await settle();animate()
    },
    press(type,code){
      const key={Space:' ',Enter:'Enter',Escape:'Escape'}[code]||code.replace(/^Key/,'').toLowerCase()
      const target=document.activeElement||document.body
      target.dispatchEvent(new KeyboardEvent(type,{code,key,bubbles:true,cancelable:true}))
    },
    // Return 16-bit stereo from the first frame of the film.
    async sound(){
      const out=new Int16Array(Math.round(time/1000*rate)*2)
      if(rendered){
        resume.call(sound)
        const buffer=await rendered,first=Math.round(start/1000*rate)
        for(const c of [0,1]){
          const data=buffer.getChannelData(c)
          for(let i=first;i*2+c<out.length&&i-first<data.length;i++)out[i*2+c]=Math.max(-1,Math.min(1,data[i-first]))*32767
        }
      }
      const bytes=new Uint8Array(out.buffer)
      let text=''
      for(let i=0;i<bytes.length;i+=32768)text+=String.fromCharCode(...bytes.subarray(i,i+32768))
      return {rate,data:btoa(text)}
    }
  }
})()
