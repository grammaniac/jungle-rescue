function playGame(room){
 const tracks=createTracks(),keys=new Set()
 const hold=(id,fn)=>{$(id).onclick=e=>{e.currentTarget.blur();fn()}}
 let rush=false,p=newRun(),phase='home',paused=false,muted=false,auto=false
 let aim=null,ptr=null,queued=false,saved=0
 let elapsed=0,stamp=performance.now(),carry=0,finishAt=-1,cheerTill=0,cheerAt,record=0,menuAction
 const fixed=1/120
 function refreshMode(){
    const name=rush?'극악':'보통',line=rush?'빠른 속도 · 32구간':'기본 속도 · 16구간'
    text('modeName',name);text('modeText',name+' · '+line);text('modeHint',line)
    $('mode').setAttribute('aria-pressed',rush)
    record=window.JUNGLE[rush?'rush':'normal']||0
    text('record',record.toLocaleString('en-US'))
 }
 function text(id,value){
   let el=$(id)
   if(el.textContent!==value)el.textContent=value
 }
 function resetInputs(){
   keys.clear();aim=null;ptr=null;queued=false
 }
 function show(playing){
   $('intro').hidden=$('brand').hidden=$('help').hidden=$('best').hidden=playing
   $('hud').hidden=$('scorebox').hidden=$('pause').hidden=!playing
   $('modal').hidden=true
   $('jump').hidden=$('hint').hidden=$('touchhint').hidden=auto
   $('demoExit').hidden=!auto
   text('record',record.toLocaleString('en-US'))
   $('view').style.cursor=playing&&!auto?'crosshair':'default'
   resetInputs()
 }
 function start(exhibition){
   phase='game';paused=false;auto=exhibition;p=newRun(rush)
   carry=0;finishAt=-1;cheerTill=-1;saved=-1
   show(true)
   tracks.start();tracks.tick(0)
   stamp=performance.now()
   room.draw(p,p.seconds,false)
   hud()
 }
 function intro(){
   tracks.stop();phase='home';paused=false;auto=false;p=newRun();show(false)
 }
 function panel(title,primary,action,isResult=false){
   $('modal').hidden=false
   text('cardTitle',title);text('continue',primary)
   $('guide').hidden=isResult;$('summary').hidden=!isResult
   $('exit').hidden=phase==='home'
   menuAction=action
   $('continue').focus({preventScroll:true})
 }
 function resume(){
   $('modal').hidden=true;$('continue').blur()
   if(paused){
     paused=false;stamp=performance.now();tracks.start();tracks.tick(p.seconds)
   }
 }
 function pause(){
   if(phase!=='game'||paused||p.done)return
   keys.clear();ptr=null;queued=false;p.buffer=0;paused=true;tracks.stop()
   panel('일시 정지','계속하기',resume)
 }
 function end(){
   phase='result'
   if(!auto&&p.score>record){
     record=p.score
     const key=rush?'rush':'normal'
     window.JUNGLE[key]=record
     window.reportBest(record,key)
   }
   $('summary').innerHTML='<strong>'+p.score.toLocaleString('en-US')+'점</strong>착지 '+p.hits+' / '+p.total+'　최대 콤보 '+p.top+'<br>붉은 구역 통과 '+p.clears+'회　하트 '+p.hearts+'개'
   panel(auto?'시범 종료':p.won?(p.hearts===5?'퍼펙트!':'도전 성공!'):'하트 소진',auto?'직접 도전':'다시 도전',()=>start(false),true)
 }
 function cheer(label,color){
   text('pop',label);$('pop').style.color=color
   cheerTill=elapsed+.71
   cheerAt=room.project(p.x,p.z,2.35)
 }
 function event(kind){
   if(kind==='switch'){if(aim===stops[p.n])aim=null;return}
   if(kind==='retry'||kind==='clear')return
   if(kind==='hit')aim=null
   if(kind==='win'||kind==='lose'){
     finishAt=elapsed;tracks.stop()
     if(p.won)room.burst(p,p.seconds)
   }
   if(kind==='goal'){
     cheer('+'+p.last,'#64ffae');room.burst(p,p.seconds)
   }
   if(kind==='hit')cheer('−1 ♥','#ff7e96')
   tracks.fx(kind)
 }
 function hud(){
   const n=p.n+1
   if(saved!==p.score*1000+n*10+p.hearts){
     text('score',String(p.score).padStart(4,'0'))
     $('life').innerHTML='♥'.repeat(p.hearts)+'<span>'+'♥'.repeat(5-p.hearts)+'</span>'
     $('round').innerHTML=String(n).padStart(2,'0')+' <small>/ '+p.total+'</small>'
     $('combo').innerHTML='<b>×'+p.chain+'</b>COMBO'
     $('combo').hidden=p.chain<2
     saved=p.score*1000+n*10+p.hearts
   }
   const left=p.hits/p.total
   $('fill').style.transform='scaleX('+left+')'
   $('fill').style.background=p.hit>0?'#ff5e7b':'var(--mint)'
   $('shock').style.opacity=p.hit*1.6
   $('jump').classList.toggle('pressed',p.air>=0)
   $('label').hidden=p.seconds>2.2
   if(!$('label').hidden)text('label',p.s<-.5?String(Math.ceil(-p.s*2)-1):p.s<0?'준비':'GO!')
   $('pop').hidden=elapsed>=cheerTill
   if(!$('pop').hidden){
      $('pop').style.left=clamp(cheerAt[0],72,innerWidth-72)+'px'
      $('pop').style.top=max(72,cheerAt[1]-42*(.71+elapsed-cheerTill))+'px'
      $('pop').style.opacity=clamp((cheerTill-elapsed)*5,0,1)
   }
   const cue=!p.rush&&jumpWindow(p,auto?guide(p):controls())
   $('jump').classList.toggle('prompt',cue)
   $('cue').hidden=!cue
   if(cue){
     const [x,y]=room.project(p.x,p.z,2.27)
     $('cue').style.left=clamp(x,50,innerWidth-50)+'px'
     $('cue').style.top=max(80,y)+'px'
   }
   let msg=p.caught?'안전지대 도착!':p.until?'다시 출발':auto?(rush?'극악  ·  시범 플레이':'보통  ·  시범 플레이'):''
   $('boardmsg').hidden=!msg||p.done
   text('boardmsg',msg)
 }
 function key(...list){return +list.some(k=>keys.has(k))}
 function controls(){return {target:aim,x:key('ArrowRight','KeyD')-key('ArrowLeft','KeyA'),z:key('ArrowDown','KeyS')-key('ArrowUp','KeyW'),jump:queued}}
 function frame(ms){
   const dt=clamp((ms-stamp)/1000,0,.25);stamp=ms
   if(!paused){
     elapsed+=dt
     if(phase==='game'){
        if(!p.done){
          carry+=dt
          while(carry+1e-8>=fixed&&!p.done){
            const input=auto?guide(p):controls()
            stepRun(p,fixed,input,event)
            queued=false;carry-=fixed
          }
          if(!p.done)tracks.tick(p.seconds)
        }else if(elapsed-finishAt>.83)end()
        hud()
     }
     room.draw(p,phase==='home'?elapsed:p.done?elapsed-finishAt+p.seconds:p.seconds,phase==='home')
   }
   requestAnimationFrame(frame)
 }
 function jump(){
    if(phase==='game'&&!paused&&!auto&&!p.done&&p.s>=-.05)queued=true
 }
 function aimAt(e){
   const target=stops[p.n+1+(p.caught&&p.n+1<p.total?1:0)],pt=room.pickFloor(e.clientX,e.clientY)
   const [sx,sy]=room.project(...target,.89)
   if(pt&&(Math.hypot(e.clientX-sx,e.clientY-sy)<29||dist(target,pt)<1.62))aim=target
   else aim=pt
 }
 const view=$('view')
 view.onpointerdown=e=>{
   if(auto||paused||phase!=='game'||p.done||e.button!==0)return
   e.preventDefault();ptr=e.pointerId;view.setPointerCapture(ptr);aimAt(e)
 }
 view.onpointermove=e=>{if(ptr===e.pointerId)aimAt(e)}
 view.onlostpointercapture=e=>{if(ptr===e.pointerId)ptr=null}
 $('jump').onpointerdown=e=>{e.preventDefault();jump()}
 $('jump').onclick=e=>{if(!e.detail)jump()}
 document.addEventListener('contextmenu',e=>e.preventDefault())
 document.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return
   // A key held down sends repeats, and a repeat is no press: it steers nothing, and it
   // presses no button that has come under it, such as 계속하기 or 다시 도전.
   if(e.repeat){if(e.code==='Space'||e.key==='Enter')e.preventDefault();return}
   const k=e.code
   if(!$('modal').hidden){
     if(k==='Escape'){e.preventDefault();phase==='result'?intro():resume()}
     return
   }
   if(phase==='game'){
     if(k==='Escape'||k==='KeyP'){pause();return}
     if(auto)return
     if(k==='Space'){e.preventDefault();jump();return}
     if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyW','KeyS','KeyD'].includes(k)){
       e.preventDefault();aim=null;keys.add(k)
     }
   }else if(k==='Enter'||k==='Space'){
     if(document.activeElement?.tagName==='BUTTON')return
     e.preventDefault();start(false)
   }else if(k==='Escape')window.leaveGame()
 })
 document.addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 hold('demo',()=>start(true));hold('start',()=>start(false));hold('demoExit',()=>start(false))
 hold('exit',intro);hold('continue',()=>menuAction())
 hold('pause',pause);hold('help',()=>panel('게임 방법','알겠어요',resume))
 hold('audio',()=>{
   muted=!muted;tracks.mute(muted)
   $('audio').setAttribute('aria-label',muted?'소리 켜기':'음소거')
   $('wave').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 9q3 3 0 6M19 5q7 7 0 14')
 })
 hold('mode',()=>{rush=!rush;refreshMode();tracks.fx('tap')})
 hold('leave',window.leaveGame)
 if(window.JUNGLE.muted)$('audio').click()
 refreshMode();intro();frame(stamp);$('loading').hidden=true
}
try{playGame(makeRoom())}catch(e){
 console.error(e)
 $('loading').textContent='무대를 열지 못했습니다. WebGL 2를 지원하는 최신 브라우저에서 실행해 주세요.'
 const back=document.createElement('button')
 back.className='secondary';back.textContent='돌아가기';back.onclick=window.leaveGame
 $('loading').appendChild(back)
}
