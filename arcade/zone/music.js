// "Voltage Relay" — original 120 BPM score, F# minor. Each bar is two
// seconds. One count-in bar, then 16 rounds with two bars per round.
// Optional offline context and clock support video rendering with the same mix.
function createTracks(context=null, timeSource=null){
  const offline=!!context?.startRendering, now=()=>timeSource?timeSource():ctx.currentTime
  const hz=n=>440*2**((n-69)/12), grid=.125
  let ctx=context, master, white, bus, amp, slap, lead, rhythm, running=false, muted=false, zero=null, next
  function gain(target,v){
    const g=ctx.createGain()
    g.gain.value=v;g.connect(target)
    return g
  }
  function init(){
    if(master)return true
    try{
      if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
      const limiter=ctx.createDynamicsCompressor()
      limiter.threshold.value=-8;limiter.knee.value=6;limiter.ratio.value=5
      limiter.attack.value=.002;limiter.release.value=.135
      limiter.connect(ctx.destination)
      master=gain(limiter,muted?0:.92)
      white=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
      let seed=17
      const data=white.getChannelData(0)
      for(let n=0;n<data.length;n++){
        seed=(Math.imul(1664525,seed)+1013904223)>>>0
        data[n]=seed/2147483648-1
      }
      return true
    }catch{master=null;return false}
  }
  function wire(node,dest,type,f,q=.7){
    const b=ctx.createBiquadFilter()
    b.type=type;b.frequency.value=f;b.Q.value=q
    node.connect(b);b.connect(dest)
    return b
  }
  function driver(out,vol,pan,cut){
    // Soft overdrive into a dark, slightly panned speaker.
    const d=ctx.createWaveShaper()
    d.curve=Float32Array.from({length:1025},(_,i)=>Math.tanh(3.4*(i/512-1)))
    const p=ctx.createStereoPanner()
    p.pan.value=pan;p.connect(gain(out,vol))
    wire(d,p,'lowpass',cut,.61)
    return d
  }
  function beginBus(){
    bus=gain(master,.86)
    slap=ctx.createDelay(1)
    slap.delayTime.value=.375
    wire(slap,gain(bus,.21),'lowpass',1900)
    amp=gain(bus,1)
    amp.connect(slap)
    lead=driver(amp,.137,.17,2950)
    rhythm=driver(bus,.118,-.26,1530)
  }
  function voice(to,t,w,f,v,len,end=f,attack=.003,hold=0,slide=.072){
    const env=gain(to,0),a=env.gain
    a.setValueAtTime(0,t);a.linearRampToValueAtTime(v,t+attack)
    if(hold>0)a.linearRampToValueAtTime(v*.73,t+attack+hold)
    a.exponentialRampToValueAtTime(.00007,t+len)
    let src
    if(w==='noise'){
      src=ctx.createBufferSource();src.buffer=white
      const b=wire(src,env,'bandpass',f,.8)
      if(end!==f){
        b.frequency.setValueAtTime(f,t)
        b.frequency.exponentialRampToValueAtTime(end,t+len*.86)
      }
    }else{
      src=ctx.createOscillator()
      src.type=w
      src.frequency.setValueAtTime(f,t)
      if(end!==f)src.frequency.exponentialRampToValueAtTime(end,t+Math.min(len*.9,slide))
      src.connect(env)
    }
    src.start(t);src.stop(t+len+.01)
  }
  const drum=(...args)=>voice(bus,...args)
  function kick(t,v){
    drum(t,'sine',158,v,.38,46,.002,.039,.045)
    drum(t,'triangle',290,.11,.085,76,.002)
    drum(t,'noise',2340,.105,.041)
  }
  function snare(t,v){
    drum(t,'sine',252,.24*v,.18,174,.001,.008,.032)
    drum(t,'noise',1230,.36*v,.185)
    drum(t+.01,'noise',3760,.29*v,.251,1680,.002,.013)
  }
  function chug(t,n,open){
    const f=hz(n),len=open?.48:.175
    for(const ratio of [1,1.498,2.008])
      voice(rhythm,t,'sawtooth',f*ratio*1.018,.18,len,f*ratio,.004,open?.143:.034,.022)
  }
  function solo(t,n,len,bend){
    const f=hz(n)
    voice(lead,t,'triangle',bend?f*.892:f*1.014,.49,len,f,.007,len*.41,bend?.07:.018)
    voice(lead,t,'sawtooth',f*1.004,.085,len*.85,f,.007,len*.28)
    voice(amp,t,'sine',f*2,.022,len*.67)
  }
  // Two-bar call, response, then an altered turnaround. Entries are MIDI
  // pitches placed on a sixteenth grid. Bars 9 and 25 move into a higher riff.
  const roots=[30,26,33,28,30,26,28,25]
  const lines=[
    [ {0:66,3:69,6:73,10:76,12:73}, {2:69,6:66,9:62,12:64},
      {0:69,3:73,6:76,10:81,13:76}, {2:71,6:68,10:64,14:68},
      {0:66,3:69,6:73,9:76,11:78}, {0:81,6:78,10:74,13:73},
      {0:71,4:76,7:73,10:71,12:68}, {0:68,3:65,6:61,11:65,14:68} ],
    [ {0:78,6:73,9:76,10:78,14:81}, {0:81,4:78,7:76,10:74},
      {0:73,3:76,6:81,10:83,13:81}, {0:80,5:76,8:71,11:76},
      {0:78,3:76,6:73,9:69,12:73}, {0:74,4:78,8:81,11:78,14:74},
      {0:76,3:71,6:76,9:80,12:83}, {0:80,3:77,6:73,10:77,12:80,14:85} ]
  ]
  function schedule(i,t){
    const s=i%16
    if(i<16){
      if(s%4===0){
        drum(t,'sine',s===12?1450:950,.21,.16)
        drum(t,'noise',2600,.135,.07)
        drum(t,'triangle',185,.13,.23,92)
      }
      if(s===12)drum(t,'noise',480,.09,.48,5800,.36)
      return
    }
    const bar=((i>>4)-1)%32,j=bar%8,part=bar>>3,root=roots[j]
    const fill=(j===7&&s>=8)||(j===3&&s>=12)
    if(s===0||s===8||(!fill&&(s===6||s===14&&bar%2||s===10&&part===3)))kick(t,.47)
    if(s===4||s===12)snare(t,1)
    if(fill){
      const f=[220,196,165,147,131,110,98,82][s-8]
      drum(t,'sine',f*1.5,.24,.245,f,.003,.015,.027)
      drum(t,'noise',1300,.09,.102)
      if(part>=2&&s%2)snare(t,.47)
    }
    if(!s&&bar%4===0)drum(t,'noise',8300,.194,.91,3400,.004,.06)
    if(s%2===0||part>=2||s===15)
      drum(t,'noise',s%4===2?9000:6300,s%4===2?.129:s%2?.045:.082,s===14?.216:.096)
    if(!fill&&(s%2===0||s===3&&part>0||s===11)){
      const n=s===14?roots[(j+1)%8]-1:s===2||s===10?root+12:s===6?root+7:root
      const f=hz(n)
      drum(t,'sine',f*1.015,.235,.29,f,.009,.086,.04)
      drum(t,'triangle',2*f,.104,.24,2*f,.005,.061)
    }
    if(!fill&&(s===0||s===3||s===6||s===10||s===12&&part||s===15&&part===3))
      chug(t,root+12,s===0||s===10&&j%2)
    if(part>=1&&s%2===1&&!fill){
      const major=j>0&&j<7&&j!==4
      const f=hz(root+36+[0,7,12,major?4:3][(s>>1)%4])
      voice(amp,t,'triangle',f,.048,.18,f,.008)
    }
    const n=lines[part%2][j][s]
    if(n){
      const len=fill?.23:s===0||s===6?.425:.262
      solo(t,n,len,s===0||s===10)
      if(part===3)voice(amp,t,'triangle',hz(n-5),.064,len,hz(n-5),.012,len*.42)
    }
    if(j===7&&s===10)drum(t,'noise',560,.085,.74,7000,.58)
  }
  function tick(seconds){
    if(!running||(!offline&&ctx.state!=='running')||!Number.isFinite(seconds))return
    const at=now()
    if(zero===null||Math.abs(at-zero-seconds)>.115){
      if(zero!==null){bus.gain.setTargetAtTime(0,at,.01);beginBus()}
      zero=at-seconds
      next=Math.max(0,Math.ceil((seconds-.046)/grid))
    }
    const horizon=offline?ctx.length/ctx.sampleRate:seconds+.35
    while(next*grid<horizon){
      const off=next++*grid
      if(off>=seconds-.055)schedule(next-1,Math.max(at+.002,zero+off))
    }
  }
  function start(){
    stop()
    if(!init())return
    if(!offline&&ctx.state!=='running')ctx.resume().catch(()=>{})
    beginBus();zero=null;running=true
  }
  function stop(){
    running=false
    if(bus){bus.gain.setTargetAtTime(0,now(),.012);bus=null}
  }
  function mute(on){
    muted=!!on
    if(master)master.gain.setTargetAtTime(muted?0:.92,now(),.011)
  }
  function fx(kind,at){
    if(muted||!init())return
    if(!offline&&ctx.state!=='running')ctx.resume().catch(()=>{})
    const t=(at??now())+.002
    const s=(type,f,v,len,end,slide)=>voice(master,t,type,f,v,len,end,.002,0,slide)
    if(kind==='jump'){
      s('triangle',368,.122,.31,1120,.151);s('noise',1150,.061,.19,6500)
    }else if(kind==='land'){
      s('sine',172,.191,.153,64,.045);s('noise',750,.124,.111,310)
    }else if(kind==='hit'){
      s('noise',1950,.39,.385,290);s('sawtooth',294,.146,.37,51,.24)
      s('sine',116,.277,.386,39,.136)
    }else{
      const notes=kind==='win'?[66,69,73,78,81,85,90]:kind==='lose'?[73,72,69,66,54]:kind==='goal'?[78,85,90]:[85]
      notes.forEach((n,j)=>{
        const f=hz(n),last=j===notes.length-1
        const when=t+j*(kind==='lose'?.154:kind==='win'?.091:.052)
        const len=kind==='tap'?.109:last?.62:.23
        voice(master,when,'triangle',f,.133,len,kind==='lose'?f*.85:f,.005,len*.11)
        voice(master,when,'sine',2*f,.034,len*.78)
      })
    }
  }
  return {start,stop,mute,tick,fx}
}
