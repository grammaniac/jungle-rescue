function game(stage){
 const jam=createJam(), beats=[0,2,4,6,8,10,12,14,16,17,20,21,24,25,28,29,32,33,34,35,36,37,38,39]
 const bloopers=new Map([[2,'나만 반대로!'],[6,'엇, 내 코!'],[10,'지금이야?'],[14,'코가 길어서…'],[19,'어? 잠깐!'],[22,'마지막은 꼭!']])
 const dirs=['left','up','down','right'],colors=['#60efd2','#ffe269','#ff9779','#9dc8ff']
 const labels=['왼쪽','위','아래','오른쪽'],turns=[-90,0,180,90]
 const steps=['03123021','30121302','12033210']
 const arrow=d=>'<svg aria-hidden="true" viewBox="0 0 28 28" style="transform:rotate('+turns[d]+'deg)"><path d="M14 24V5M4 15L14 5L24 15"/></svg>'
 const keymap={ArrowLeft:0,KeyA:0,ArrowUp:1,KeyW:1,ArrowDown:2,KeyS:2,ArrowRight:3,KeyD:3}
 const pads=dirs.map((_,n)=>{
   const btn=document.createElement('button')
   btn.className='pad';btn.style.setProperty('--c',colors[n]);btn.setAttribute('aria-label',labels[n])
   btn.innerHTML=arrow(n)+'<span>'+('AWSD'[n])+'</span>'
   btn.onpointerdown=e=>{e.preventDefault();strike(n)}
   btn.onclick=e=>{if(!e.detail)strike(n)}
   $('pads').appendChild(btn);return btn
 })
 const cfg=window.JUNGLE||{}
 const names=['두리','천산갑','뿔새','산양','콩이','나무늘보','보글','물왕도마뱀','사슴','서리','과일박쥐','독수리','표범','바위너구리','눈표범','말레이곰','안경원숭이','맥','비단털원숭이','다래','홍학','새끼 하마','구름표범','바다거북','물소','어미 코끼리','모루','흑표범','고릴라','Julia','다래 엄마']
 const chapters={
   5:[[0,4],'콩이가 코로 세 번 두드리면 두리가 답해요.'],
   10:[[6,9],'보글의 물장구에 서리가 노래해요.'],
   15:[[14,12],'새침한 눈표범도 결국 박자를 타요.'],
   20:[[19,30],'다래의 동작을 엄마가 한 박자 늦게 따라 해요.'],
   25:[[21,20],'새끼 하마가 뛰면 무대가 들썩여요!'],
   30:[[0,29],'Julia와 스물아홉 친구가 모두 모였어요.']
 }
 const festival=Object.hasOwn(chapters,cfg.festival)?Number(cfg.festival):0
 const finished=Boolean(cfg.complete||festival===30)
 let pair=(chapters[festival]?.[0]||[0,4]).slice()
 let finale=festival===30
 const available=names.map((_,id)=>id).filter(id=>id===0||id===4||finished||pair.includes(id)||cfg.stars?.[id===30?19:id]>0)
 let best=Number(cfg.best)||0,phase='home',muted=Boolean(cfg.muted),auto=false,chart=[],cursor=0,points=0,combo=0,peak=0,hits=0,perfects=0
 let suspended=false,resumeAt=0,startAt=-4,heroShot='groove',shotT=-5
 let time=0,prev=performance.now(),heroIndex=-1,loopIndex=-1
 let audience=[],until=0,lastCheer=-4,mark=-99,stepSeries=0
 const headline=()=>{
   const chapter=chapters[festival]
   $('banner').textContent=finale?'JUNGLE FINALE':festival?'CHAPTER 0'+festival/5+'  ·  ENCORE':'JUNGLE BEAT'
   $('sub').textContent=finale?chapters[30][1]:chapter&&chapter[0].join()===pair.join()?chapter[1]:names[pair[0]]+' × '+names[pair[1]]+'  ·  24번의 동작, 18번 맞히면 성공!'
 }
 function cast(all=false){
   finale=all
   stage.setCast(pair,all)
   headline()
 }
 function openStudio(){
   home()
   cast(false)
   $('studio').hidden=false
   $('home').hidden=true
   document.querySelector('header').hidden=true
   $('first').focus({preventScroll:true})
 }
 function closeStudio(){
   $('studio').hidden=true
   $('home').hidden=false
   document.querySelector('header').hidden=false
   $('best').focus({preventScroll:true})
 }
 function picture(portrait=false,all=false){
   try{
     const data=stage.snapshot(portrait,all)
     $('preview').src=data
     $('save').href=data
     $('save').download='Jungle-Beat-'+(all?'Reunion':portrait?'Wallpaper':'Friends')+'.png'
     $('photoBox').hidden=false
     $('studio').inert=true
     $('save').focus({preventScroll:true})
   }catch(error){
     console.error(error)
     $('chooseHint').textContent='이번 사진이 흔들렸어요. 잠시 뒤 다시 찍어 주세요.'
   }
 }
 function closePicture(){
   $('photoBox').hidden=true
   $('preview').removeAttribute('src');$('save').removeAttribute('href')
   $('studio').inert=false
   $('photo').focus({preventScroll:true})
 }
 function exit(){
   jam.stop()
   window.leaveGame()
 }
 // Opened from the family photo, the studio leads straight back to it.
 const leaveStudio=cfg.photo?exit:closeStudio
 const control=(id,fn)=>$(id).onclick=e=>{e.currentTarget.blur();fn()}
 function display(which){
   phase=which
   for(const id of ['home','live','result'])$(id).hidden=id!==phase
   for(const id of ['badge','help'])$(id).hidden=phase==='live'
   for(const id of ['topscore','pause'])$(id).hidden=phase!=='live'
   $('exitText').textContent=cfg.photo?'사진으로':festival&&!cfg.replay?'본편으로':'놀이터'
   $('record').textContent=best.toLocaleString('en-US')
   $('best').setAttribute('aria-label','친구 선택 및 사진 촬영. 최고 점수 '+best+'점')
   $('overlay').hidden=true
   $('pads').inert=auto
   suspended=false
 }
 function sound(){
   $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(muted?'M16 9l6 6m0-6-6 6':'M16 9q3 3 0 6M19 5q7 7 0 14')+'"/></svg>'
   $('sound').setAttribute('aria-label',muted?'소리 켜기':'소리 끄기');jam.mute(muted)
 }
 function home(){
   jam.stop();display('home');loopIndex=-1;headline()
 }
 function overlay(){
   if(suspended||phase!=='live'&&!$('overlay').hidden)return
   if(phase==='live'){
     resumeAt=jam.now()
     suspended=true;jam.stop();$('pads').inert=true
   }
   $('continue').textContent=suspended?'계속하기':'알겠어요'
   $('abandon').hidden=!suspended
   $('skip').hidden=!suspended
   $('overlay').hidden=false
   $('panelTitle').textContent=suspended?'잠깐 쉬어 가요':'박자 맞추는 법'
   $('continue').focus({preventScroll:true})
 }
 function closePanel(){
   $('overlay').hidden=true
   $('continue').blur()
   if(suspended){
     suspended=false;$('pads').inert=auto
     startAt=Math.max(-4,Math.min(resumeAt,beats[cursor]??40)-2)
     jam.start(startAt)
     mark=-99;lastCheer=-4;until=-10
   }
 }
 function run(isDemo){
   auto=isDemo;display('live')
   $('live').classList.toggle('finale',finale&&auto)
   $('credit').hidden=!(auto&&finale)
   $('thanks').textContent='세 번째 노크'
   $('guests').textContent='Tom × Julia'
   $('meter').replaceChildren();$('dots').replaceChildren()
   const row=steps.join('')
   chart=beats.map((at,i)=>{
     const dir=+row[i],note=document.createElement('div'),dot=document.createElement('i')
     $('meter').appendChild(dot);note.className='cue';note.hidden=true
     note.innerHTML=arrow(dir);note.style.setProperty('--c',colors[dir]);$('dots').appendChild(note)
     return {at,dir,dot,note}
   })
   mark=-99;combo=points=hits=peak=perfects=cursor=0;heroIndex=-1;heroShot='groove';shotT=-10;lastCheer=-10;until=-10;audience=[]
   $('reaction').hidden=true
   $('praise').textContent=''
   $('hint').textContent=auto?'자동 공연  ·  이번엔 누가 틀릴까?':'금빛 원에 맞춰 같은 화살표를 누르세요'
   $('hint').hidden=false
   $('live').classList.toggle('watching',auto)
   $('pads').inert=auto
   $('score').textContent=auto?'공연 중':'0'
   $('hits').textContent='0 / 24'
   startAt=-4
   jam.start(startAt,pair.includes(4)&&!finale,pair.includes(9)&&!finale)
   update(startAt)
 }
 function cheer(txt,color='#ffe169'){
   lastCheer=time
   $('praise').innerHTML=txt;$('praise').style.color=color
 }
 function message(text,n){
   const el=$('reaction')
   el.hidden=false;el.textContent=text;el.style.left=(n===0?29:71)+'%';until=time+.92
 }
 function flash(d){
   pads[d].classList.add('pushed');setTimeout(()=>pads[d].classList.remove('pushed'),113)
 }
 function judge(n,stamp,spontaneous=false){
   const {at,dir,dot,note}=chart[cursor]
   const delta=Math.abs(stamp-at)/1.8
   const success=n===dir&&delta<=.237,perfect=success&&delta<=.096
   note.hidden=true;dot.className=success?'yes':'no'
   heroShot=success?dirs[dir]:'miss';shotT=time
   if(success){
      hits++;combo++;peak=max(peak,combo)
      if(perfect)perfects++
      points+=(perfect?100:65)+min(combo-1,10)*5
      jam.fx(perfect?'perfect':'good')
      if(auto&&bloopers.has(cursor))cheer('어어?','#ffb795')
      else cheer((perfect?'완벽!':'나이스!')+(combo>=2?'<small>×'+combo+'</small>':''),perfect?'#ffe274':'#88ffe9')
      if([8,16,24].includes(combo))stage.celebrate(time)
   }else{
      combo=0;jam.fx('miss')
      cheer(spontaneous?'아차!':n!==dir?'반대야!':'아쉽다!','#ffb795')
      if(time>until+.58){
         const banter=['어디 가?','왼발부터!','다시 맞춰 봐!','한 박자만!','같이 가자!','나도 헷갈려…']
         message(banter[stepSeries%banter.length],stepSeries++%2)
      }
   }
   cursor++
   $('hits').textContent=hits+' / 24'
   if(!auto)$('score').textContent=points.toLocaleString('en-US')
 }
 function update(b){
   jam.tick()
   // The two friends keep dancing even on a miss. In the short exhibition
   // each of them gets a turn getting the moves comically wrong.
   while(heroIndex+1<chart.length&&b>=chart[heroIndex+1].at){
     const i=++heroIndex,n=chart[i]
     const oops=auto&&bloopers.has(i)
     if(!finale&&pair.includes(21)&&n.dir===1)jam.fx('landing')
     if(!finale&&pair.includes(6)&&n.dir===2)jam.fx('splash')
     const which=(i>>2)%2
     audience=[0,1].map(j=>[oops&&j===which?'miss':dirs[n.dir],time+j*.024])
     if(auto&&cursor===i){
       const foe=[4,8,12,17,23].includes(i)
       if(!foe)flash(n.dir)
       judge(foe?-1:n.dir,n.at,foe)
       if(oops)message(![4,25].includes(pair[which])&&[6,14].includes(i)?'한 박자만!':bloopers.get(i),which)
       if(i===23)message('토오옴…',0)
     }
   }
   while(cursor<chart.length&&b>chart[cursor].at+.237*1.8)judge(-1,b,true)
   if(cursor===chart.length&&b>=40.2){end();return}
   const next=chart[cursor]
   for(let i=cursor;i<chart.length;i++){
     const el=chart[i],pct=17+(el.at-b)*21.5
     if(pct>112){el.note.hidden=true;continue}
     el.note.hidden=false
     el.note.style.left=pct+'%'
     el.dot.className=i===cursor?'current':''
   }
   const diff=next?next.at-b:9
   pads.forEach((el,i)=>el.classList.toggle('lit',next?.dir===i&&diff<.44))
   $('aim').style.transform='translate(-50%,-50%) scale('+(1+.065*Math.cos(b*2*PI))+')'
   if(auto&&finale&&b>=0){
     const wave=clamp(Math.floor(b/5),0,7)
     const lines=['주연  ·  Tom과 Julia','첫 번째 노크  ·  처음 만난 친구들','두 번째 노크  ·  물길을 건너','세 번째 노크  ·  다시 만난 가족','축하 공연  ·  정글 비트','음악  ·  Sunbird','스물아홉 번의 구조','마지막 주인공  ·  함께해 준 당신']
     $('thanks').textContent=lines[wave]
     $('guests').textContent=stage.groups[wave].map(id=>names[id]).join(' · ')
   }
   $('hint').hidden=!auto&&b>3
   $('reaction').hidden=time>until
   const pre=Math.ceil(-b)
   if(pre>0&&pre!==mark&&cursor===0){
     mark=pre
     cheer(pre===4?'준비!':String(pre))
   }
   if(lastCheer<0&&b>=0&&cursor===0)cheer('시작!')
   const age=time-lastCheer
   $('praise').style.opacity=clamp(1-(age-.4)/.22,0,1)
   $('praise').style.transform='translateY('+(-age*8)+'px) rotate(-3deg) scale('+(1+.12*Math.max(0,1-age*6))+')'
 }
 function strike(n){
   if(phase!=='live'||suspended||auto)return
   const b=jam.now()
   update(b);flash(n)
   if(cursor===chart.length)return
   const d=chart[cursor].at-b
   if(d>.237*1.8){
     if(b>-.84&&time-lastCheer>.34)cheer('조금만 더!','#fff9dd')
     return
   }
   judge(n,b)
 }
 function end(){
    jam.stop()
    const win=!auto&&hits>=18
    jam.fx(win?'win':'end')
    if(win)stage.celebrate(time)
    if(auto)audience=[['right',time],['left',time]]
    display('result')
    heroShot=win||auto&&finale?'win':'miss';shotT=time
    if(!auto&&points>best){
      best=points
      window.reportBest(points)
    }
    $('outcome').textContent=auto?'SHOW TIME':win?'STAGE CLEAR':'ONE MORE TRY'
    $('final').textContent=auto&&finale?'멋진 무대!':auto?'다시 한 번!':hits===24?'완벽한 무대!':win?'도전 성공!':'아쉽다!'
    $('stats').innerHTML=auto&&finale?'우리의 마지막 춤을 사진으로 남겨요.':auto?'셋이 다 맞추기는 어렵네. 이번엔 직접 해 볼까요?':'<b>'+points.toLocaleString('en-US')+'점</b>　성공 '+hits+'/24　최대 콤보 '+peak
    $('again').textContent=auto?'직접 도전':'다시 도전'
    loopIndex=-1
 }
 function frame(now){
   const dt=max(0,min(.11,(now-prev)/1000));prev=now
   if(!suspended){
     time+=dt
     const b=phase==='live'?jam.now():time*1.8
     if(phase==='live')update(b)
     else if(phase==='home'||phase==='result'&&heroShot!=='win'&&time-shotT>1){
       const i=Math.floor(b)
       if(i!==loopIndex){
         loopIndex=i
         const g=['left','groove','right','up','right','left','down','groove','up','groove','left','right']
         heroShot=g[i%g.length];shotT=time
         audience=[[i%6===2?'miss':heroShot,time+.06],[i%6===5?'miss':heroShot,time+.10]]
       }
     }
     const team=audience.map(([dir,start])=>[dir,time-start])
     stage.draw(time,b,heroShot,time-shotT,team[0]?team:[['groove',2],['groove',2]],phase==='live')
   }
   requestAnimationFrame(frame)
 }
 cast(finale)
 for(const [i,key] of ['first','second'].entries()){
   const el=$(key)
   for(const id of available)el.add(new Option(names[id],id))
   el.value=pair[i]
   el.onchange=()=>{
     const id=Number(el.value)
     if(pair[1-i]===id){
       pair[1-i]=pair[i]
       $(i?'first':'second').value=pair[i]
     }
     pair[i]=id
     cast(false)
   }
 }
 $('chooseHint').textContent=finished?'스물아홉 친구와 Julia를 모두 초대할 수 있어요.':'본편에서 구조하면 더 많은 친구를 초대할 수 있어요.'
 $('allPhoto').hidden=$('reunion').hidden=!finished
 control('badge',exit);control('skip',exit)
 control('best',openStudio);control('photoEnd',openStudio);control('done',leaveStudio)
 control('closePhoto',closePicture)
 control('photo',()=>picture());control('wallpaper',()=>picture(true));control('allPhoto',()=>picture(false,true))
 control('reunion',()=>{closeStudio();cast(true);run(true)})
 control('go',()=>run(false));control('show',()=>run(true));control('sound',()=>{muted=!muted;sound()})
 control('pause',overlay);control('help',overlay);control('continue',closePanel)
 control('back',home);control('abandon',home);control('again',()=>run(false))
 addEventListener('pointerdown',jam.unlock)
 addEventListener('keydown',e=>{
   jam.unlock()
   if(e.altKey||e.ctrlKey||e.metaKey)return
   // A key held down sends repeats, and a repeat is no press: it starts nothing here,
   // and it presses no button that has come under it either.
   if(e.repeat){if(e.code==='Space'||e.key==='Enter')e.preventDefault();return}
   const k=e.code
   if(!$('photoBox').hidden){if(k==='Escape')closePicture();return}
   if(!$('studio').hidden){if(k==='Escape')leaveStudio();return}
   if(!$('overlay').hidden){
     if(k==='Escape'||k==='Space'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();closePanel()}
     return
   }
   if(k==='Space'&&document.activeElement?.tagName==='BUTTON')return
   if(phase==='live'&&k in keymap){e.preventDefault();strike(keymap[k])}
   else if(phase==='live'&&(k==='Escape'||k==='Space')){e.preventDefault();overlay()}
   else if(phase!=='live'&&(k==='Space'||k==='Enter')&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();run(false)}
   else if(phase==='result'&&k==='Escape')home()
   else if(phase==='home'&&k==='Escape')exit()
 })
 const leave=()=>{if(phase==='live'&&!suspended)overlay()}
 addEventListener('blur',leave)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
 sound();home()
 if(finale)run(true)
 if(cfg.photo){
   $('allPhoto').className='action';$('allPhoto').textContent='전원 기념사진'
   $('done').className='pill';$('done').textContent='사진으로'
   openStudio();$('allPhoto').focus({preventScroll:true})
 }
 frame(prev)
 $('loading').hidden=true
}
try{game(makeStage())}catch(e){
 console.error(e)
 $('loading').textContent='3D 무대를 열지 못했어요. WebGL 2를 지원하는 브라우저에서 열어 주세요.'
 const back=document.createElement('button')
 back.className='action';back.textContent='돌아가기';back.onclick=()=>window.leaveGame()
 $('loading').appendChild(back)
}
