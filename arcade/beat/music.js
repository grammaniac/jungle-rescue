// "Sunbird" — 108 BPM. Times in the sequencer are sixteenths, notes are MIDI.
function createJam(){
  const beat=60/108, step=beat/4, clock=()=>performance.now()/1000
  const hz=n=>440*2**((n-69)/12)
  let knockIntro=false,howling=false,howlBuffer,loadingHowl
  let ctx,out,song,echo,noise,playing=false,muted=false,held=0,zero=0,wall=0,next=0
  function gain(parent,value){
    const g=ctx.createGain()
    g.gain.value=value
    g.connect(parent)
    return g
  }
  function init(){
    if(ctx)return
    try{
      ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
      out=gain(ctx.destination,muted?0:.78)
      noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.33),ctx.sampleRate)
      const a=noise.getChannelData(0)
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
    }catch{ctx=null}
  }
  function sound(bus,t,type,f,vol,len,to=f,attack=.003,wet=false){
    const amp=gain(bus,0)
    if(wet)amp.connect(echo)
    const a=amp.gain
    a.setValueAtTime(0,t)
    a.linearRampToValueAtTime(vol,t+attack)
    a.exponentialRampToValueAtTime(.0001,t+len)
    let src
    if(type==='noise'){
      src=ctx.createBufferSource()
      src.buffer=noise
      const b=ctx.createBiquadFilter()
      b.type='bandpass';b.Q.value=.84;b.frequency.value=f
      src.connect(b);b.connect(amp)
    }else{
      src=ctx.createOscillator()
      src.type=type
      src.frequency.setValueAtTime(f,t)
      if(f!==to)src.frequency.exponentialRampToValueAtTime(to,t+Math.min(.085,len*.7))
      src.connect(amp)
    }
    src.start(t);src.stop(t+len+.005)
  }
  const tone=(...args)=>sound(song,...args)
  function mallet(t,n,v){
    const f=hz(n)
    tone(t,'sine',f,v,.53,f,.002,true)
    tone(t,'sine',f*4.03,v*.32,.119)
    tone(t,'triangle',2*f,v*.17,.19)
  }
  // Dm9, G13, Cmaj9, A7. The second turnaround takes a detour via Bb.
  const chords=[
    [38,53,60,64,69],[31,53,59,64,69],[36,52,59,62,67],[33,55,61,64,69],
    [38,53,60,64,69],[31,53,59,64,69],[34,53,57,62,65],[33,55,61,64,70]
  ]
  const hooks=[
    {0:74,3:77,6:81,9:79,10:77,14:74},
    {2:71,5:74,6:76,10:79,12:76},
    {0:72,3:76,6:79,9:81,11:79,14:76},
    {2:73,6:76,10:69,14:73},
    {0:74,3:77,6:81,8:84,11:81,14:77},
    {0:79,6:76,9:74,11:71,14:74},
    {0:77,3:74,6:72,10:69,12:72},
    {0:73,3:76,6:81,10:79,11:76,14:73}
  ]
  function play(i,t){
    if(i<0){
      // The calf knocks twice, hesitates, then knocks again. Duri replies.
      if(knockIntro&&[-16,-14,-10,-7,-5,-2].includes(i)){
        const f=i<-8?174:261
        tone(t,'sine',f*1.75,.4,.17,f)
        tone(t,'triangle',f*2,.124,.088,f*1.7)
        tone(t,'noise',1120,.18,.05)
      }else if(!knockIntro&&i%4===0){
        tone(t,'sine',i===-4?1280:860,.23,.115)
        tone(t,'noise',3260,.12,.052)
      }
      return
    }
    // The same Denali field recording as the boardwalk. Scheduling it
    // through the song bus keeps the howl in sync with mute and pause.
    if(i%32===14&&howling&&howlBuffer){
      const call=ctx.createBufferSource()
      call.buffer=howlBuffer
      call.connect(gain(song,.48));call.start(t)
    }
    const s=i%16,bar=Math.floor(i/16)%16,j=bar%8
    const [root,...keys]=chords[j],fill=j%4===3&&s>=12
    // Kick, double clap, shakers, and a pair of tuned hand drums.
    if(s===0||s===10||s===(bar%2?7:6)||s===8&&bar>=8){
      tone(t,'sine',144,.44,.39,48)
      tone(t,'noise',1650,.145,.046)
    }
    if(s===4||s===12){
      tone(t,'triangle',220,.12,.17,165)
      tone(t,'noise',1300,.32,.108)
      tone(t+.014,'noise',2050,.31,.212)
    }
    if(s%2===0||bar>=8||s===15)
      tone(t,'noise',s%4===2?8100:6200,s%4===2?.118:s%2?.045:.068,s===14?.21:.088)
    if(fill||s===3||s===9||s===14){
      const f=fill?[294,392,294,220][s-12]:s===9?294:220
      tone(t,'sine',f*1.45,fill?.145:.094,.205,f)
      tone(t,'noise',950,.08,.05)
    }
    const bass=s===0?root:s===3?root+12:s===6?root+7:s===8?root:
      s===11?root+12:s===14?chords[(j+1)%8][0]-1:null
    if(bass!==null){
      const f=hz(bass),len=s%8===0?.59:.34
      tone(t,'sine',f*1.045,.265,len,f,.009)
      tone(t,'triangle',2*f,.075,len*.75)
    }
    if(s===2||s===10||s===13&&!fill)
      keys.forEach((n,k)=>tone(t+.006*k,'triangle',hz(n),.049,.24))
    const n=hooks[j][s]
    if(n)mallet(t,n,s%2?.128:.169)
    // A whistled response above the marimba on even-numbered bars.
    if((bar>=8||j%2)&&!fill&&(s===1||s===7||s===11)){
      const f=hz(keys[s===1?2:s===7?3:1]+12)
      tone(t,'sine',f*.91,.079,.47,f,.047,true)
      tone(t,'sine',f*1.9,.012,.25,f*2,.032)
    }
  }
  // Anchor the chart and the sound to the same clock. In a suspended
  // browser the chart remains playable silently until sound is available.
  function now(){
    if(!playing)return held
    return ((ctx?.state==='running'?ctx.currentTime-zero:clock()-wall)/beat)
  }
  function tick(){
    if(!playing||!ctx||ctx.state!=='running')return
    const at=ctx.currentTime
    next=Math.max(next,Math.ceil((at-zero-.055)/step))
    while(zero+next*step<at+.32){
      const t=zero+next*step+(next>0&&next%2?.016:0)
      play(next++,Math.max(at+.003,t))
    }
  }
  function stop(){
    held=now();playing=false
    if(song){
      song.gain.setTargetAtTime(0,ctx.currentTime,.013)
      song=null
    }
  }
  function start(b=0,intro=knockIntro,wolf=howling){
    knockIntro=intro;howling=wolf
    stop();init()
    held=b;playing=true
    wall=clock()-b*beat
    if(!ctx)return
    if(howling&&globalThis.wolfHowl&&!loadingHowl){
      loadingHowl=fetch(globalThis.wolfHowl)
        .then(response=>response.arrayBuffer()).then(data=>ctx.decodeAudioData(data))
        .then(buffer=>{howlBuffer=buffer}).catch(()=>{loadingHowl=null})
    }
    song=gain(out,1)
    echo=ctx.createDelay(.5)
    echo.delayTime.value=step*3
    echo.connect(gain(song,.155))
    zero=ctx.currentTime-b*beat
    next=Math.ceil(b*4-1e-6)
    if(ctx.state!=='running'){
      const active=song
      ctx.resume().then(()=>{
        if(song!==active)return
        zero=ctx.currentTime-(clock()-wall)
        tick()
      }).catch(()=>{})
    }else tick()
  }
  // Some browsers wait for a gesture inside the finale iframe. Resume
  // the same transport, letting the scheduled zero follow elapsed time.
  function unlock(){
    if(playing&&ctx?.state==='suspended')ctx.resume().catch(()=>{})
  }
  function mute(on){
    muted=!!on
    if(out)out.gain.setTargetAtTime(muted?0:.78,ctx.currentTime,.012)
  }
  function fx(kind){
    if(!ctx||muted)return
    const t=ctx.currentTime+.002
    if(kind==='landing'){
      sound(song,t+.39,'sine',116,.38,.4,41)
      sound(song,t+.405,'noise',436,.23,.19)
      return
    }
    if(kind==='splash'){
      sound(song,t,'noise',3370,.18,.26)
      sound(song,t+.088,'sine',480,.08,.16,1280)
      return
    }
    if(kind==='miss'){
      sound(out,t,'triangle',311,.16,.36,95)
      sound(out,t+.085,'sine',124,.15,.35,67)
      return
    }
    const ns=kind==='win'?[74,77,81,84,88,93]:kind==='end'?[81,77,74]:
             kind==='perfect'?[86,93]:[81]
    ns.forEach((n,i)=>{
      const at=t+i*(ns.length>2?.102:.04)
      sound(out,at,'sine',hz(n),.107,.42)
      sound(out,at,'triangle',hz(n)*2,.023,.16)
    })
  }
  return {start,stop,tick,now,mute,fx,unlock}
}
