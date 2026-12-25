import {guardAudio,patrolCycle} from './patrol.js?v=18.0'
import {encounterStep,carePose} from './encounter.js?v=18.0'
import {analogStick,walkStep,hopPosition,crosswind,cliffLaunch} from './movement.js?v=18.0'
import {retryPlan,stageRewards} from './progress.js?v=18.0'
import {playPulse,impactSound,animalCall} from './sound.js?v=18.0'
import {viewportFov,obstacleView} from './camera.js?v=18.0'
import {routes,skills,expedition} from './expedition.js?v=18.0'
import {createChorus,knocks,knock} from './chorus.js?v=18.0'
import {wildfire} from './wildfire.js?v=18.0'
import {drums} from './drums.js?v=18.0'
import {danceTom} from './arcade/beat/pose.js?v=18.0'
import {openArcade,arcadeRecords,festivalName} from './playground.js?v=18.0'
import {survey} from './survey.js?v=18.0'
import {ascent} from './ascent.js?v=18.0'
import {pursuit} from './pursuit.js?v=18.0'
import {epilogue} from './epilogue.js?v=18.0'
import {welcome} from './duri.js?v=18.0'
import {familyCrowd,familyFaces,familyPhoto,friendCount,portrait} from './family.js?v=18.0'
import {fieldJournal} from './journal.js?v=18.0'
import {makeHead} from './portrait.js?v=18.0'
import {createExplorer,posePortrait} from './explorer.js?v=18.0'
import * as Heart from './heart.js?v=18.0'
import {createOpening} from './opening.js?v=18.0'
import {orangutan,contactCloud} from './canopy.js?v=18.0'
import {swimPath,mouth,buoy} from './wild.js?v=18.0'
import {actions,names,validKey,readProfile,journal,controllerState} from './camp.js?v=18.0'
import {makeVine} from './vine.js?v=18.0'
import {sampleMotion} from './motion.js?v=18.0'
import * as T from './three.js?v=18.0'
import {createForest} from './forest.js?v=18.0'
import {story,fieldNotes} from './story.js?v=18.0'
const $=id=>document.getElementById(id), {sin,cos,PI,sqrt,abs,min,max,random}=Math
const clamp=(x,l,h)=>max(l,min(x,h)),num=n=>String(n).padStart(2,'0')
const icons={
 beat:'<path d="M9 17V6l12-3v13M9 10l12-3"/><ellipse cx="6" cy="18" rx="3" ry="2.4"/><ellipse cx="18" cy="16" rx="3" ry="2.4"/>',
 play:'<path fill="currentColor" d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z"/>',
 map:'<path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6l-6 6"/>',
 keys:'<rect x="1" y="5" width="22" height="14" rx="2"/><path d="M5 9h.2M9 9h.2M13 9h.2M17 9h.2M5 12h.2M9 12h.2M13 12h.2M17 12h.2M8 15h8"/>',
 full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 close:'<path d="M5 5l14 14M5 19L19 5"/>',
 gear:'<path d="M4 7h9m6 0h1M4 17h1m6 0h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z"/>'
}
const icon=n=>'<svg viewBox="0 0 24 24">'+icons[n]+'</svg>'
const chapters=['숲에 남은 세 번의 노크','울음이 멎는 늪','절벽에 새긴 신호','붉은 숲의 포효','강을 거슬러 가는 밤','새벽의 감시탑']
const levels=[
['나무 위의 우리','긴팔원숭이','log'],['검은 물 위의 한 줄','천산갑','rope'],['두 개의 저울','뿔새','weight'],['흰 바위의 끝','산양','cliff'],['무너지는 잔교','코끼리','run'],
['엇갈린 두 줄','나무늘보','rope'],['물속의 숨구멍','수달','swim'],['이빨 사이로','물왕도마뱀','croc'],['갈대밭의 숨바꼭질','사슴','stealth'],['마지막 울음','회색늑대','croc'],
['메아리의 방','과일박쥐','echo'],['바람이 쉬는 틈','독수리','cliff'],['빈 광차의 무게','표범','weight'],['부서지는 손잡이','바위너구리','cliff'],['폭포 뒤의 승강기','눈표범','rope'],
['어미의 올가미','말레이곰','fight'],['잠든 숲의 북','안경원숭이','echo'],['붉은 깃의 마취침','맥','fight'],['꿀빛 나무 꼭대기','비단털원숭이','bounce'],['다래가 기다린다','새끼 오랑우탄','fight'],
['수면에 비친 달','홍학','stealth'],['떠내려가는 집','새끼 하마','raft'],['번개가 비춘 세 줄','구름표범','rope'],['두 번 잠기는 방','바다거북','weight'],['역류하는 이빨','물소','croc'],
['땅이 울리는 길','어미 코끼리','echo'],['불길보다 먼저','붉은판다','run'],['시계추 아래의 절벽','흑표범','cliff'],['스물아홉 번째 우리','고릴라','rope'],['세 번째 노크','Julia','rope']]
let L=0,mode='menu',phase=0,unlocked=0,complete=false,current=0,stars=Array(30).fill(0),best=Array(30).fill(0),fails=Array(30).fill(0)
try{unlocked=Math.floor(clamp(+localStorage.jungleChapter||0,0,5));complete=localStorage.jungleEnd==='true'
 // Older saves only know the chapter, so they resume at its first stage.
 current=localStorage.jungleStage===undefined?unlocked*5:Math.floor(clamp(+localStorage.jungleStage||0,0,29))
 unlocked=max(unlocked,current/5|0)
 let d=JSON.parse(localStorage.jungleStars||'null');if(d&&d.s.length===30&&d.t.length===30){stars=d.s.map(v=>clamp(v|0,0,3));best=d.t.map(v=>clamp(+v||0,0,1e7));if(Array.isArray(d.f)&&d.f.length===30)fails=d.f.map(v=>v?1:0)}}catch{}
function save(){commit();try{localStorage.jungleChapter=unlocked;localStorage.jungleEnd=complete;localStorage.jungleStage=current;localStorage.jungleStars=JSON.stringify({s:stars,t:best,f:fails})}catch{}}
function button(id,i,t,fn){let b=$(id);b.innerHTML=icon(i)+t;b.onclick=fn;b.disabled=false}
button('chapters','map','챕터 선택 · 연습',chapterList)
button('tips','keys','조작법',instructions)
button('album','star','동물 도감',album)
button('playground','beat','정글 놀이터',playground)
button('opts','gear','설정',settings)
const rate=n=>'★'.repeat(n)+'☆'.repeat(3-n)
button('full','full','',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice('이 브라우저는 전체 화면을 지원하지 않습니다.')}})
$('full').title='전체 화면';$('pause').title='일시 정지'
button('pause','pause','',pause)
// A bond comes from a saved star. Only recovery is consumed, never the bond.
// spent and badges use one bit per chapter. next tracks consecutive wins.
const friends={
 0:['두리','정글의 곡예사','첫 덩굴을 놓치면 손을 잡아 줍니다.','두리가 손을 잡았어요!'],
 4:['콩이','생명의 코','줄을 갈아타다 빠지거나 악어 수로에서 떨어지면 건져 줍니다.','콩이가 코로 건져 줬어요!'],
 6:['보글','물속의 친구','숨이 다하면 공기를 주고, 뗏목이 부딪히면 바위를 넘겨 줍니다.','보글이가 길을 열어 줬어요!'],
 9:['서리','늑대의 눈','경비 늑대가 움직임을 살피기 전에 미리 알려 줍니다.','서리가 귀를 세웠어요.'],
 19:['다래','가족의 힘','어미가 전투에서 마지막 일격을 막고 29단계에서 줄을 잡아 줍니다.','다래의 엄마가 달려왔어요!'],
 26:['모루','행운의 꼬리','절벽이나 부러지는 가지에서 떨어지면 끌어 올려 줍니다.','모루가 꼬리를 내밀었어요!']
}
const encounters=[
 [7,'뚝','그물 풀어 주기','수로 첫 줄의 왼쪽 악어가 입을 닫아 줍니다.'],
 [8,'갈대숲의 늑대','먹이 건네기','경비 늑대가 움직임을 알아채기까지 조금 더 여유가 생깁니다.'],
 [15,'숲의 어른','손바닥 맞대기','오랑우탄 가족이 다음 위기부터 지켜 줍니다.']
]
const newBonds=()=>({spent:0,badges:0,gold:0,next:Array(6).fill(0),secrets:0,charm:-1,enabled:true})
let bonds=newBonds(),aid=null,meeting=null,earned=false
const chapter=()=>Math.floor(L/5)
const chapterBit=()=>1<<chapter()
const active=()=>!practice&&difficulty!=='survival'&&bonds.enabled
const hasSecret=i=>!!(bonds.secrets&(1<<i))
const reunion=()=>bonds.secrets===7&&Object.keys(friends).every(n=>stars[n])
// Jungle Heart. The wallet belongs to the profile. The effect and found
// objects belong to one course, including just one of the four final gates.
let wallet=Heart.fresh(),magic=null,cache=null,medal=false,friendGift=false
const jade=new T.MeshBasicMaterial({color:0x43ffce})
function heartKit(){
 return {T,world,group,mesh,gem,gold,jade,glimmer,box,stick,coarse,oval,batch,beast,garbage,
   leader:()=>orangutan({T,world,group,oval,batch,mesh},0)}
}
function heartGuide(){
 const back=mode==='pause'?pause:album
 const progress=Heart.sites.filter((_,i)=>wallet.found&(1<<i)).length
 const list=Heart.sites.map(([n,,,,hint],i)=>'<div><b>'+num(n)+'　'+(wallet.found&(1<<i)?'◆ 발견':'◇')+'</b>　'+hint+'</div>').join('')
 const awards=chapters.map((_,i)=>(wallet.medals&(1<<i)?'◆ ':'◇ ')+num(i+1)).join('　')
 modal('HEART OF THE JUNGLE','정글의 심장','<p>보유 '+wallet.count+' / 3　·　숨은 보석 '+progress+' / 9</p>'+
 (difficulty==='survival'?'<p>생존 모드에서는 보석을 얻거나 쓸 수 없습니다.</p>':'')+
 '<p>장애물 앞이나 통과 중에 '+say('Q')+' 또는 보석 버튼을 누르세요. 탐색·동행·등반·추격 구간은 현재 구간을 바로 통과하고, 기존 장애물에서는 앞으로 이동하면 숲이 길을 엽니다. 마지막 미션에서는 한 관문에만 적용됩니다.</p>'+
 '<div class="bonds">'+list+'</div><p>보석이 가득 차면 보물은 그 자리에 남습니다. 같은 단계에서 다섯 번 실패하고 보석이 없으면 친구가 하나를 선물합니다.</p>'+
 '<p>숲의 개척자 · 보석 없이 챕터 완료<br>'+awards+'</p>',[['돌아가기',back]],back)
}
function heartHUD(){
 const button=$('heart')
 button.hidden=mode!=='play'||difficulty==='survival'||(!trek&&s>=end)||trek?.leg.kind==='epilogue'||!!trek?.help
 button.disabled=!!magic||!!aid
 const label=magic?'발동 중':practice?'무료 체험':wallet.count+' / 3'
 button.setAttribute('aria-label','정글의 심장　'+label)
 button.classList.toggle('lit',!!magic)
 button.classList.toggle('empty',!practice&&!wallet.count&&!magic)
 $('heartCount').textContent=label
 $('heartKey').textContent=padActive?'LB':touch?'사용':keyLabel(bindings[actions.indexOf('KeyQ')])
}
$('heart').onclick=()=>{if(mode==='play'){audio();focusGame();useHeart()}}
// A browser makes no click for a second finger while the first one holds the stick.
// These two buttons are needed exactly then.
for(const id of ['pause','heart'])$(id).onpointerup=e=>{
 if(!e.isPrimary&&document.elementFromPoint(e.clientX,e.clientY)?.closest('#'+id))$(id).click()
}
function treasureStep(dt){
 if(!cache||cache.claimed||mode!=='play')return
 const c=cache,dist=Math.hypot(x-c.x,s-c.s)
 const near=dist<1.14&&state==='walk'&&s<(type==='rope'?2.45:3.3)
 if(!near){c.hold=0;c.near=false;return}
 if(!c.near){note(1046,1318,.09,.21);note(1568,1760,.06,.28,.15)}
 c.near=true
 if(wallet.count>=3){hint='보석 3개 보유 중 · 보물은 여기에 남아요';return}
 let done=false
 if(c.kind==='jump'){
   hint='Space　빛나는 보석을 향해 점프'
   done=y>.48&&travel>0
 }else if(c.kind==='mine'){
   c.hold=key('KeyE')?c.hold+dt:0
   hint='E　누르고 발굴하기　'+Math.floor(100*min(1,c.hold/.85))+'%'
   if(c.hold>0&&Math.floor(c.hold*5)>Math.floor((c.hold-dt)*5))chips(c.x,.94,c.s,7)
   done=c.hold>=.85
 }else if(c.kind==='chest'){
   if(act()){c.taps++;note(260+110*c.taps,394+82*c.taps,.17,.18)}
   hint='E　세 번 두드리기　'+'◆'.repeat(c.taps)+'◇'.repeat(3-c.taps)
   done=c.taps===3
 }else{
   hint=c.kind==='guide'?'E　두리가 가리킨 곳을 살펴보기':'E　잎사귀 들추기'
   done=act()
 }
 if(done&&Heart.collect(wallet,c.id)){
   commit();c.claimed=true;c.base.visible=false;heartHUD()
   hint='Q　정글의 심장 사용'
   msg('정글의 심장 획득　◆　'+wallet.count+' / 3',2)
   for(const [i,f] of [659,988,1318,1568].entries())note(f,f,.14,.54,i*.09)
 }
}
function useHeart(){
 if(difficulty==='survival'||mode!=='play'||magic||aid||(!trek&&s>=end))return
 if(trek&&(trek.leg.kind==='epilogue'||trek.rest||trek.help||trek.ready))return
 if(!practice&&!wallet.count){
   msg('보석이 없습니다　·　일시 정지에서 보물 단서 보기')
   return
 }
 if(trek){
   if(!practice){
     recordEvent('gem');wallet.count--;wallet.used|=chapterBit();commit()
   }
   trek.help=group(world,x,y,s)
   for(let j=0;j<16;j++){
     const a=PI*j/8
     mesh(trek.help,gem,j%2?jade:gold,cos(a)*1.13,j%3*.46,sin(a)*1.13,.18,.41,.18)
   }
   glimmer(trek.help,5,0x26ffb4)
   trek.release=t;clearPlayInput();$('heart').hidden=true
   trek.p.hint='정글의 심장　·　친구들이 길을 엽니다'
   chord()
   return
 }
 // A final pair surfaces from below to span the gap at the first bank.
 if(type==='croc'){
   for(let j=0;j<2;j++){
     croc(5.37,j)
     const o=objects.at(-1)
     pos(o.p,j?1.6:-1.6,-1.88,5.37)
     o.tag.visible=false
   }
   objects.unshift(...objects.splice(-2))
 }
 stopPatrol()
 const show=Heart.awakening(heartKit(),type,end,L,hero,calm)
 magic={age:0,start:s,fromY:y,fromX:x,show,
   props:objects.map(o=>({p:(o.p||o).position?.clone(),yaw:(o.p||o).rotation?.y,jaw:o.jaw?.rotation.x})),
   boards:plats.map(p=>p.position.clone())}
 if(!practice){
   recordEvent('gem');wallet.count--;wallet.used|=chapterBit()
   commit()
 }
 // Cancel a pending landing, attack or fall before it can consume an animal rescue.
 setTouchRun(false)
 travel=run=lock=guard=jumpBuffer=vy=timer=combo=0
 hop=null;change('walk');edge.clear()
 if(bout){
   idx=objects.length;bout.near=bout.stop=bout.pending=0
   if(bout.mother)bout.mother.visible=false
   for(const animal of objects)for(const knot of animal.bindings||[])knot.visible=false
 }
 if(type==='cliff'&&field.rim){field.rim.position.y=0;field.rim.rotation.z=0}
 if(type==='swim'){
   $('touchAct').textContent=pads.E='구조'
   for(const ring of objects)ring.visible=false
 }
 $('jumpNow').hidden=$('gauge').hidden=true
 $('prompt').classList.remove('now')
 $('meter').textContent=''
 if(cache)cache.base.visible=false
 heartHUD()
 msg(L===26?'정글의 심장　·　불을 잠재우는 비':'정글의 심장　·　'+Heart.titles[type],2.2)
 // The title's D minor call, harmonised over a rising fifth.
 for(const [i,f] of [293.66,440,587.33,698.46,880].entries()){
   note(f,f,.14,1.46,i*.146,'triangle',0,'music')
   note(f/2,f/2,.13,2.11,i*.146,'sine',0,'music')
 }
 noise(230,.39,1.15);rumblePad()
 if(type==='fight')roar(1)
 if(L===26)noise(1960,.54,3.15,.2,.5)
}
function guideVines(){
 // Each vine moves its grip to meet the next, keeping the rendered fingers
 // attached during a transfer. Holding forward drives the swing.
 idx=clamp(Math.floor((s-4)/10),0,objects.length-1)
 for(let i=0;i<objects.length;i++){
   const o=objects[i],d=clamp(s-o.z,-5,5)
   o.Z=o.z+d;o.X=0;o.angle=Math.asin(d/7.29)
   o.Y=8.85-Math.sqrt(7.29**2-d*d)
   o.grip.set(o.X,o.Y,-o.Z)
 }
 if(s>=4&&s<end){changeIfNeeded('swing');return objects[idx].Y-2.14}
 changeIfNeeded('walk')
 return 0
}
function changeIfNeeded(next){if(state!==next)change(next)}
function heartCourse(dt){
 const m=magic
 m.age+=dt
 const u=ease(m.age/.87),crossed=s>=end
 const forward=key('KeyW'),speed=key('ShiftLeft')?7.4:5.25
 const walking=forward&&m.age>.72
 if(walking){
   s=min(end+2.25,s+speed*dt)
   anim+=speed*dt*2.3
 }
 x=m.fromX*(1-u)
 hero.moving=walking
 const span=ease((s-3)/1.2)*(1-ease((s-end+.93)/1.03))
 let lift=0
 switch(type){
 case 'rope':
   lift=guideVines()
   break
 case 'croc':
   // One pair per row, facing upstream. The nose of each row touches
   // the next one's back. Close the jaws before Tom reaches the water.
   for(let j=0;j<objects.length;j++){
     const o=objects[j],a=m.props[j],d=j%2?1:-1
     const turn=ease((m.age-.037*(j>>1))/.79)
     o.open=o.warn=o.tag.visible=false
     o.jaw.rotation.x=a.jaw*(1-ease(m.age/.28))
     o.tail.rotation.y=.08*sin(t*2.4+j)
     const X=a.p.x*(1-turn)+d*.51*turn
     const row=j>>1
     const Z=-a.p.z*(1-turn)+(5.37+row*(end-7.48)/goal)*turn
     const Y=a.p.y*(1-turn)+(-.36+.029*sin(t*3+j))*turn
     pos(o.p,X,Y,Z);o.p.rotation.set(0,a.yaw*(1-turn),0)
     Object.assign(o.pose,{x:X,s:Z,stroke:0,yaw:o.p.rotation.y})
     if(m.age-dt<.52+.037*(j>>1)&&m.age>=.52+.037*(j>>1))forest.flow.disturb(X,Z,-.19,.78)
   }
   lift=span*(.116+.03*sin(2.094*s))
   break
 case 'cliff':
   lift=.26*sin(PI*clamp((s-3.45)/(end-2.89),0,1))
   objects.forEach(p=>{p.position.x=8*u;p.visible=u<1})
   break
 case 'weight':case 'echo':
   if(m.bridge===undefined)m.bridge=target.position.y
   target.position.y=m.bridge*(1-u)
   idx=route.length
   break
 case 'fight':
   for(let j=0;j<objects.length;j++){
     const o=objects[j],a=m.props[j],d=j%2?1:-1
     if(o.parent!==world)continue
     const flee=ease((m.age-.23)/1.46)
     if(o.fled!==undefined){o.visible=false;continue}
     pos(o,a.p.x*(1-flee)+d*6.5*flee,0,-a.p.z+3*flee)
     o.rotation.y=a.yaw+d*1.55*flee
     o.pose?.(t,0,1,1,0,0);o.visible=flee<1
   }
   break
 case 'raft':
   pos(target,x,-.14,clamp(s,4,end-.5));sub=s<4?0:s<end?1:2
   objects.forEach((o,j)=>o.position.x=m.props[j].p.x*(1+1.47*u))
   break
 case 'swim':
   lift=span*(-1.61+.05*sin(t*6))
   break
 case 'log':
   lift=1.04*span
   break
 case 'bounce':
   objects.forEach(o=>o.position.y=-.39*u)
   lift=.092*span
   break
 case 'run':case 'stealth':
   if(fire){fire.scale.y=max(.001,1-u);fire.visible=u<1}
   plats.forEach((p,j)=>{
     const a=m.boards[j]
     p.position.x=a.x*(1-u);p.position.y=a.y*(1-u)-.24*u
   })
   if(type==='stealth'){
     const wolf=objects[0]
     wolf.position.x=m.props[0].p.x*(1-u)-2.8*u
     wolf.position.z=-6;wolf.rotation.y=1.18
   }
   lift=.092*span
   break
 }
 y=m.fromY*(1-u)+lift*u
 if(!crossed&&s>=end){heartHUD();note(587,880,.13,.33)}
 if(s<end){
   hint='W　앞으로 이동하세요'
   if(meeting&&s>=end-5&&meeting.i===2){
     // Keep the off-path encounter reachable before the cage.
     m.detour=clamp((m.detour||0)+(+key('KeyD')-key('KeyA'))*dt*4,-3,0)
     x=m.detour*(1-ease((s-end+1.9)/1.9))
     // The guardian stays behind for the optional encounter.
     if(!meeting.root.visible&&objects[0].fled===undefined)objects[0].fled=t-1
     visit(dt)
   }
 }else{
   const near=nearCage()
   hint=near?'E　'+(L===29&&phase<3?'다음 관문으로':levels[L][1]+' 구출'):'W　황금 표식의 우리로 이동하세요'
   if(near&&act()){openCage();return}
 }
 $('prompt').hidden=false
 touchLayout()
 $('prompt').textContent=say(hint)
}


const difficulties={
 explore:['탐험','실패하면 가까운 지점부터 다시 도전합니다. 숨을 더 오래 참고 천천히 움직입니다.'],
 adventure:['모험','실패한 구간부터 다시 도전합니다. 단계 처음부터 다시 시작할 수도 있습니다.'],
 survival:['생존','실패하면 챕터 첫 단계로 돌아갑니다. 속도가 빨라지고 보석과 자동 구조가 잠깁니다.']
}
let difficulty='adventure'
const modeLabel=()=>difficulties[difficulty][0]
const modeGuide=()=>difficulties[difficulty][1]
// Speed assist in older saves remains independent of checkpoint rules.
const pace=()=>difficulty==='survival'?1.08:min(easy?.8:1,difficulty==='explore'?.82:1)
function selectDifficulty(name){
 if(mode!=='menu'||!Object.hasOwn(difficulties,name)||name===difficulty)return
 difficulty=name
 // A survival badge requires five clears under the same rules. Changing
 // modes must never refund a used rescue or erase an earned award.
 bonds.next.fill(0)
 saveOpts()
}
function beginAttempt(n){
 if(practice)return
 current=max(current,n);unlocked=max(unlocked,n/5|0);save()
}
function recordDefeat(){
 if(practice)return L
 const {survival,retry,resume}=retryPlan(L,current,difficulty)
 fails[L]++
 friendGift=!survival&&Heart.rememberLoss(wallet,L)
 if(survival)restartChapter(L)
 else bonds.next[chapter()]=0
 current=resume
 save()
 return retry
}
function replayChapter(n,intro=false){
 const first=n-n%5
 if(!practice){
   // Only rewind the chapter whose rescue and medal flags we are resetting.
   if(Math.floor(current/5)===Math.floor(n/5))current=first
   restartChapter(first)
   save()
 }
 if(intro)campaign(first)
 else launch(first)
}
function restartChapter(n){
 if(!practice){
   const i=n/5|0
   wallet.used&=~(1<<i)
   bonds.spent&=~(1<<i);bonds.next[i]=0
 }
}
function finishStage(){
 const i=chapter()
 const reward=stageRewards(L,bonds,wallet,difficulty)
 bonds.next[i]=reward.next
 if(!reward.complete)return
 medal=reward.medal
 earned=reward.earned
 if(medal)wallet.medals|=chapterBit()
 if(earned)bonds.badges|=chapterBit()
 if(reward.gold)bonds.gold|=chapterBit()
 restartChapter(L)
}
function bondPanel(){
 const back=mode==='pause'?pause:album
 const list=Object.entries(friends).map(([n,[name,title,desc]])=>stars[n]?
   '<div><b>'+name+' · '+title+'</b><br>'+desc+'</div>':'<div>'+num(+n+1)+'단계　'+levels[n][1]+' 구출 시 공개</div>').join('')
 const quests=encounters.map(([n,name,task,perk],i)=>'<div><b>'+num(n+1)+'　'+name+'</b>　'+(hasSecret(i)?'✓<br>'+perk:'<br>'+(i===2?'올가미를 푼 뒤':'출발지 왼쪽')+' · '+task)+'</div>').join('')
 const badges=chapters.map((_,i)=>bonds.badges&(1<<i)?'◆ '+num(i+1):'◇ '+num(i+1)).join('　')
 const gold=chapters.map((_,i)=>bonds.gold&(1<<i)?'★ '+num(i+1):'☆ '+num(i+1)).join('　')
 modal('FOREST FRIENDS','숲의 인연','<p>자동 구조는 챕터마다 한 번입니다. 챕터를 처음부터 시작하면 회복됩니다.<br>연습과 생존에서는 발동하지 않습니다. 도감에서 키링을 고르세요.</p><div class="bonds">'+list+quests+'</div><p>혼자 힘으로 · 구조 도움 없이 챕터 다섯 단계 연속 완료 · 보석 미사용<br>'+badges+'<br>생존 배지 · 생존으로 챕터 전 단계 연속 완료<br>'+gold+'<br><small>여섯 친구와 세 번의 숨은 만남을 모아 특별 엔딩을 여세요.</small></p>',
 [['동물의 도움　'+(bonds.enabled?'켜짐':'꺼짐'),()=>{bonds.enabled=!bonds.enabled;commit();bondPanel();if(mode==='pause')bondStatus()}],['돌아가기',back]],back)
}
function bondStatus(){
 const hud=$('bond'),used=bonds.spent&chapterBit()
 hud.hidden=!active()||!Object.keys(friends).some(n=>stars[n])
 hud.textContent=used?'◇  구조 기회 소진':'◆  구조 기회 1회'
 hud.classList.toggle('spent',!!used)
}
function helper(){
 if(!active()||(bonds.spent&chapterBit()))return
 if(type==='rope'){
   if(L===28&&stars[19])return 19
   if(state==='walk'&&stars[0])return 0
   if(stars[4])return 4
 }
 if(type==='croc'&&stars[4])return 4
 if((type==='swim'||type==='raft')&&stars[6])return 6
 if(type==='fight'&&(stars[19]||hasSecret(2)))return 19
 if((type==='cliff'||type==='bounce')&&stars[26])return 26
}
function intervene(){
 const n=helper()
 if(n===undefined)return false
 recordEvent('friend','',n);bonds.spent|=chapterBit()
 commit();bondStatus()
 const animal=n===19?orangutan({T,world,group,oval,batch,mesh},1):beast(world,0,0,n)
 const vine=type==='rope'?objects[idx]:null
 const rock=type==='raft'?objects.find(o=>abs(s+o.position.z)<.99&&abs(x-o.position.x)<2.08):null
 const dest=vine?[vine.X,vine.Y-2.14,vine.Z]:
   type==='croc'?[0,0,3.38]:
   type==='raft'?[x,0,rock?min(end-1,-rock.position.z+1.1):s]:
   type==='cliff'?[0,0,-.55]:
   type==='bounce'?[0,0,3.24]:[x,y,s]
 aid={animal,n,from:[x,y,s],dest,elapsed:0,side:x>0?-1:1}
 if(vine&&n!==4||n===26){
   // A separate thin vine for the helper, never a second grab target.
   const line=aid.line=group(animal)
   const grip=n===0?1.46:n===26?.97:2.39
   stick(line,0x365721,0,grip,0,0,12,0,.068)
   for(let i=1;i<=6;i++)giftLeaf(line,0,grip+i*.71,0,.71)
   batch(line)
 }
 if(n===6&&type==='swim'){
   aid.bubbles=group(animal)
   for(let i=0;i<8;i++)oval(aid.bubbles,matAir,.14*cos(i*3),.97+i*.1,.5+.15*sin(i),.07,.08,.07)
 }
 hero.moving=false;hop=null;travel=vy=run=0
 clearPlayInput();change('aid')
 $('gauge').hidden=true;$('meter').textContent='';$('prompt').hidden=false
 $('prompt').classList.remove('now')
 $('prompt').textContent=type==='swim'?'보글이가 공기 방울을 가져왔어요!':friends[n][3]
 $('toast').classList.toggle('gift',true)
 msg(friends[n][0]+'의 보은  ·  '+friends[n][1],1.28)
 voice(n);note(392,587,.17,.26);note(587,784,.12,.43,.21)
 if(forest.flow)impact(x,max(4.1,s),.72)
 advanceAid(0)
 return true
}
// Freeze obstacle time, including the exact vine grip, throughout the catch.
function advanceAid(dt){
 const a=aid,{animal,n,from,dest}=a
 a.elapsed+=dt
 const u=min(1,a.elapsed/1.18),pull=ease((u-.18)/.72),arc=sin(PI*pull)
 x=from[0]+(dest[0]-from[0])*pull
 y=from[1]+(dest[1]-from[1])*pull+arc*(calm?.15:n===4?.14:type==='fight'?0:type==='swim'?.46:1.12)
 s=from[2]+(dest[2]-from[2])*pull
 if(type==='raft')pos(target,x,y-.17,s)
 const side=a.side,reach=1-ease(u/.29)+ease((u-.76)/.24)
 const height=n===4?-1.08-y+.16*arc:n===0?1.13:n===6?.18:n===26?1.2:0
 const offset=n===4?2.39:n===0?1.31:n===19?1.91:1.16
 pos(animal,x+side*(offset+reach*2.6),y+height,s+.06)
 if(a.bubbles)a.bubbles.position.y=.21*sin(8*u)
 animal.rotation.y=-side*1.34
 if(u<1)return
 world.remove(animal)
 fauna=fauna.filter(actor=>actor!==animal)
 aid=null;$('toast').classList.remove('gift');clearPlayInput()
 change('walk')
 if(type==='rope'){
   change('swing')
   const vine=objects[idx]
   x=vine.X;s=vine.Z;y=vine.Y-2.14
 }
 if(type==='croc'||type==='bounce'){idx=0;target=null;timer=0}
 if(type==='swim'){timer=0;lock=.65}
 if(type==='fight'){life=1;timer=guard=lock=bout.stop=0;bout.dodged=false;bout.buffer=0}
 msg('이번 챕터의 구조 기회를 사용했습니다',1.7)
}
function catchPose(){
 const {animal,n,side,elapsed}=aid
 const w=ease(elapsed/.28)*(1-ease((elapsed-.89)/.28))
 const arm=side<0?0:2
 const raised=n===0||n===26
 hero.limbs[arm].rotation.set(.19,0,side*(raised?1.99:n===4?.97:1.38))
 hero.bends[arm].rotation.x=.23
 const hand=hero.bends[arm].localToWorld(palm.set(0,-.415,0))
 if(n===4||n===0||n===26){
   const joint=n===4?animal.trunk:n===0?animal.arms[0]:animal.tailBone
   const aim=joint.parent.worldToLocal(hand).sub(joint.position)
   const rest=n===4?frameAim.set(0,-.719,.47):n===0?frameAim.set(-.292,-.833,.32):frameAim.set(0,.32,-.92)
   joint.scale.setScalar(1+w*(clamp(aim.length()/rest.length(),.81,1.45)-1))
   joint.quaternion.slerp(frameRotation.setFromUnitVectors(rest.normalize(),aim.normalize()),w)
   if(n===0){
     const free=animal.arms[1]
     free.rotation.x=2.86
     const hold=animal.worldToLocal(free.localToWorld(frameSubject.set(.292,-.833,.32)))
     aid.line.position.set(hold.x,hold.y-1.46,hold.z)
   }
 }
}
function charm(actor,n){
 const anchor=actor.charm=group(actor.body,.245,.98,-.154)
 const ring=new T.TorusGeometry(.062,.012,6,18)
 garbage.push(ring)
 mesh(anchor,ring,0xffce57,0,-.055,0)
 const mini=beast(anchor,0,0,n,true)
 mini.position.y=-.35;mini.rotation.y=.28
 mini.scale.setScalar(.138/sizes[n])
}
function giftLeaf(root,X,Y,Z,r){
 const leaf=group(root,X,Y,Z);leaf.scale.setScalar(r)
 for(const a of [-1,1]){
   oval(leaf,a===1?0x88c937:0x487e1e,a*.105,.065,0,.31,.122,.106).rotation.z=a*.56
   stick(leaf,0xffd55e,0,0,.059,a*.205,.135,.059,.012)
 }
 return leaf
}

// Three optional encounters sit outside the timed course.
function placeMeeting(){
 if(practice)return
 const i=encounters.findIndex(([n])=>n===L)
 if(i<0||hasSecret(i))return
 const z=i===2?end-3:1.75
 const root=group(world,-2.54,0,z)
 const token=mesh(root,gem,glow,0,i===2?2.62:1.68,0,.19,.35,.19)
 const prop=group(root)
 if(i===0){
   croc(0,0)
   const baby=objects.pop()
   root.add(baby.p);baby.p.position.set(0,.27,0);baby.p.scale.setScalar(.57)
   baby.p.rotation.y=.55
   for(let j=-3;j<=3;j++)for(const a of [-1,1])
     stick(prop,0xeec279,-.58,.68,j*.27,.58,.68,j*.27+a*.47,.032)
   for(const a of [-1,1])stick(prop,0xaf7843,a*.55,0,-.85,a*.55,.74,-.85,.08)
 }else if(i===1){
   const wolf=beast(root,0,0,9)
   wolf.rotation.y=.92
   for(const a of [-1,0,1])oval(prop,0xff9532,.63+a*.13,.13,-.26,.23,.24,.22)
 }else root.visible=false
 meeting={root,token,prop,i,z}
}
function visit(dtVisit){
 if(!meeting||aid||mode!=='play')return
 const {root,token,prop,i,z}=meeting
 if(i===2){
   if(objects[idx]||t-objects[0].fled<1.16)return
   if(!root.visible){
     const elder=objects[0]
     delete elder.fled;elder.visible=true;root.visible=true
     root.add(elder);elder.position.set(0,0,0);elder.rotation.y=.73
   }
   const elder=objects[0]
   elder.pose(t,0,0,1,0,0)
   const {arms,skull}=elder.joints
   arms[1].shoulder.rotation.x=-.75
   arms[1].elbow.rotation.x=-1.49
   skull.rotation.x=hasSecret(i)?.24:.075*sin(3*t)
 }
 if(hasSecret(i)){
   root.position.x-=2.8*dtVisit
   if(root.position.x< -7){root.visible=false;meeting=null}
   return
 }
 token.rotation.y=2*t
 if(state!=='walk'||abs(s-z)>1.75||abs(x+2.54)>1.62)return
 const [,name,task,perk]=encounters[i]
 hint='E　'+name+' · '+task
 if(!act())return
 bonds.secrets|=1<<i;commit()
 token.visible=prop.visible=false
 chord();msg(name+'의 보답　·　'+perk,3.4)
 hint='고마워요, Tom!'
}
function protectedHead(o){
 return active()&&hasSecret(0)&&o===objects[0]
}
function bondEnding(){
 return reunion()?'숲이 보낸 답장':'밀림에 돌아온 평화'
}
function galleryCharm(){
 const b=$('equip')
 b.hidden=!friends[selected]
 b.textContent=bonds.charm===selected?'키링 해제':'키링 달기'
}
$('equip').onclick=()=>{
 if(!friends[selected]||!stars[selected])return
 bonds.charm=bonds.charm===selected?-1:selected;commit();galleryCharm()
 note(525,786,.16,.26)
}

function menu(){
 recordEvent('exit','메인 화면');journey=trek=null;afterIntro=-1
 practice=false;drillRetry=null
 mode='menu';$('menu').hidden=false;$('modal').hidden=true;$('hud').hidden=$('pause').hidden=true
 button('play','play',complete&&current===29?'최종 미션 다시 하기':current?'이어하기 · STAGE '+num(current+1):'게임 시작',()=>prepareStage(()=>campaign(current)))
}
let resumeButton=null,awayPause=false
function modal(label,title,info,actions,close){
 resumeButton=null;awayPause=false
 pending=-1
 $('modal').hidden=false;$('panel').scrollTop=0;$('snapshot').hidden=true
 $('panel').innerHTML='<div class="rule"><i></i>'+label+'<i></i></div><h2>'+title+'</h2>'+info
 function add(cls,text,fn){let b=document.createElement('button');b.className=cls;b.innerHTML=text;b.onclick=fn;$('panel').append(b);return b}
 if(close){let b=add('',icon('close'),close);b.id='close';b.title='닫기'}
 let first
 actions.forEach(([label,fn,c],i)=>{let b=add(c||'action'+(!i?' primary':''),label,fn);b.disabled=!fn;if(!i)first=b})
 return first
}
function dismiss(){resumeButton=null;awayPause=false;pending=-1;$('modal').hidden=true}
function playground(){
 const scores=arcadeRecords(),fmt=v=>v?v.toLocaleString('ko-KR')+'점':'—'
 const unlockedShows=[5,10,15,20,25,30].filter(n=>complete||stars[n-1]>0||n<=unlocked*5)
 const badge=(glyph,title,line,best)=>'<i>'+glyph+'</i><span><b>'+title+'</b><small>'+line+'</small><em>'+best+'</em></span>'
 const tiles='<svg viewBox="0 0 48 40" aria-hidden="true"><path fill="#ff7457" d="M10 3h12v12H10zm16 0h12v12H26zM2 19h12v12H2zm16 0h12v12H18z"/><path fill="#81ffd4" d="M34 19h12v12H34z"/></svg>'
 const choices=[
   [badge(icon('beat'),'정글 비트','친구들과 춤추기 · 단체 사진','최고 '+fmt(scores.beat)),()=>launchArcade('beat'),'arcadeCard dance'],
   [badge(tiles,'타일 러시','붉은 바닥을 뛰어넘어 초록 칸으로','보통 '+fmt(scores.normal)+'　극악 '+fmt(scores.rush)),()=>launchArcade('zone'),'arcadeCard rush'],
   ...unlockedShows.map(n=>['<b>'+num(n/5)+'</b> '+festivalName(n)+'<small>'+(n===30?'엔딩 크레딧':'다시 공연')+'</small>',()=>launchArcade('beat',n),'chapter encore'])
 ]
 modal('JUNGLE PLAYGROUND','정글 놀이터','<p>본편에서 구한 친구들이 무대에 합류해요.<br>'+(unlockedShows.length?'챕터 공연 '+unlockedShows.length+' / 6　·　언제든 다시 볼 수 있어요.':'5단계를 마치면 첫 챕터 공연이 열려요.')+'</p>',choices,dismiss)
}
let portal=null
function launchArcade(game,festival=0,back){
 if(mode==='arcade')return
 const previous=mode
 mode='arcade'
 clearPlayInput()
 ac?.suspend?.()?.catch(()=>{})
 const opened=openArcade(game,{stars:stars.slice(),complete,festival,replay:previous==='menu',muted:muted||!volume,photo:!!back},()=>{
   mode=previous;portal=null
   clearPlayInput()
   if(!document.hidden)ac?.resume?.()?.catch(()=>{})
   if(back)back()
   else if(previous==='menu')playground()
   $('panel').querySelector('button:not(#close)')?.focus({preventScroll:true})
 })
 if(mode==='arcade')portal=opened
}
function chapterList(){
 if(practice)menu()
 modal('CHAPTERS','챕터 선택','<p>'+modeLabel()+'　·　'+modeGuide()+'<br>챕터를 선택하면 첫 단계부터 다시 시작합니다.</p>',[['구간 연습　·　전 30단계와 최종 관문',()=>practiceList(),'chapter'],['여정 지도　·　친구의 능력',()=>routeMap(Math.floor(current/5),chapterList),'chapter'],['플레이 테스트 기록',()=>openJournal(chapterList),'chapter'],...chapters.map((t,i)=>['<b>'+num(i+1)+'</b> '+t+'<small>'+(i<=unlocked?num(i*5+1)+' – '+num(i*5+5)+'　★ '+stars.slice(i*5,i*5+5).reduce((a,b)=>a+b,0)+'/15':'잠김')+'</small>',i<=unlocked?()=>prepareStage(()=>replayChapter(i*5,true)):null,'chapter'])],dismiss)}
const friendName=n=>friends[n]?.[0]||levels[n][1]
// Small portraits only. The 3D stage for the full photo loads when it is asked for.
function familyPanel(back){
 const all=()=>launchArcade('beat',0,()=>familyPanel(back)),found=friendCount(stars)
 const note=complete?'전원 기념사진은 3D 무대에서 찍고 PNG로 저장할 수 있어요.':found===29?'마지막 우리에서 Julia를 구하면 전원 기념사진이 열려요.':'어두운 자리는 아직 만나지 못한 친구예요. 본편에서 구하면 사진에 들어와요.'
 modal('FAMILY PHOTO','우리들의 사진',familyPhoto(stars,complete,friendName)+'<p>'+note+'</p>',
   complete?[['전원 기념사진',all],['돌아가기',back]]:[['돌아가기',back],['전원 기념사진　·　잠김',null]],back)
}
// Beside the rescue message, and only for a friend who was not in the photo before.
let joined=-1
// The two who meet stand in the middle, so the badge keeps to the side of the message.
// Without room there it goes above the buttons on a phone held sideways, beside the
// stick's switch on a short upright one and above the message on a tall one.
function placeJoined(){
 const box=$('joined'),r=$('prompt').getBoundingClientRect?.()
 if(joined<0||!r)return
 const verbs=$('verbs').getBoundingClientRect(),low=$('moveToggle').getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight
 let left=r.right+12,top=(r.top+r.bottom-h)/2
 if(left+w+12>=(verbs.width?verbs.left:innerWidth)){
   if(verbs.width&&innerWidth>innerHeight){left=verbs.right-w;top=verbs.top-h-8}
   else if(low.top>r.bottom&&low.right+w+12<=innerWidth&&r.top-h-6<innerHeight*.58){left=low.right+8;top=(low.top+low.bottom-h)/2}
   else{left=max(8,(innerWidth-w)/2);top=r.top-h-6}
 }
 box.style.left=left+'px';box.style.top=top+'px'
}
function showJoined(n){
 joined=n
 $('joined').innerHTML=n<0?'':'<span class="disc">'+portrait(n)+'</span><span>'+friendName(n)+' 합류　·　<span class="count">'+friendCount(stars)+'/29</span></span>'
 $('joined').classList.toggle('on',n>=0)
 placeJoined()
}
// An instant photo lies in the free space beside the dialog, above it on a tall
// screen, or pinned over its corner. The dialog and its buttons keep their places.
function placeSnapshot(){
 const box=$('snapshot'),r=$('panel').getBoundingClientRect?.()
 if(box.hidden||!r)return
 const side=innerWidth-r.right,beside=side>=84,above=!beside&&r.top>=106
 const w=beside?min(side-24,214):above?min(r.top-48,214):58
 box.style.width=w+'px';box.classList.toggle('small',w<86)
 const h=box.offsetHeight
 box.style.left=(beside?r.right+(side-w)/2:above?(innerWidth-w)/2:min(r.right-w+8,innerWidth-w-6))+'px'
 box.style.top=(beside?(innerHeight-h)/2:above?(r.top-h)/2:max(6,r.top-14))+'px'
}
function showSnapshot(open){
 const box=$('snapshot')
 box.innerHTML=familyCrowd(stars,complete,friendName)+'<b>우리들의 사진</b>'
 box.onclick=open;box.hidden=false;placeSnapshot()
}
function album(){
 let saved=stars.filter(Boolean).length,sum=stars.reduce((a,b)=>a+b,0)
 modal('RESCUED','동물 도감','<p>구출 '+saved+' / 30　·　★ '+sum+' / 90<br><small>구조한 동물을 눌러 사진과 키링을 만나 보세요.<br>★ 구조 성공　★ 실패 없이　★ 목표 시간 안에</small></p><div class="album"><button class="animal tomCard ourPhoto" id="ourPhoto">'+familyFaces(stars)+'<span><b>우리들의 사진</b><small>'+friendCount(stars)+' / 29</small></span></button><button class="animal tomCard" id="tomCard"><b>Tom</b> 탐험가 사진관 <small>· 전신과 얼굴</small></button>'+(stars[7]?'<button class="animal tomCard" id="crocCard"><b>악어 뚝</b> 야생 관찰 <small>· 코끝에 나비</small></button>':'')+'<button class="animal gemGuide" id="gemGuide">정글의 심장　·　숨은 보석과 단서　›</button><button class="animal friendBook" id="friendBook">숲의 인연　·　보상과 배지 보기　›</button>'+levels.map(([,name],i)=>stars[i]?'<button class="animal" id="animal'+i+'"><b>'+num(i+1)+'</b> '+(friends[i]?.[0]||name)+'<small>'+rate(stars[i])+'<br>최단 '+best[i].toFixed(1)+'초</small></button>':'<div class="locked"><b>'+num(i+1)+'</b> ???<small>미구출</small></div>').join('')+'</div>',[['확인',dismiss]],dismiss)
 if(stars[7])$('crocCard').onclick=()=>gallery(-2)
 $('tomCard').onclick=()=>gallery(-1)
 $('ourPhoto').onclick=()=>familyPanel(album)
 $('friendBook').onclick=bondPanel
 $('gemGuide').onclick=heartGuide
 for(let n=0;n<30;n++)if(stars[n]){
   $('animal'+n).onclick=n<29?()=>gallery(n):()=>notice('Julia의 신호는 세 번의 노크였습니다. 감시탑에서 마지막 우리를 열었습니다.')
 }
}
// Portraits are separate from the scored stages. Tom's studio is not a rescue.
let exhibit,fieldAssets,fieldTime=0,angle=0,drag=null,selected=0
const studio={paused:false,clean:false,detail:false,tall:false,view:0,width:0,height:0}
// This portrait never registers a platform, consumes a random number or
// touches the timed jaw movement of the crocodiles in the channel.
function observeCroc(p,jaw,tail){
 const root=group(world),fly=group(jaw,0,.84,-1.31),parts=[]
 fly.name='butterfly';jaw.name='jaw'
 root.add(p);p.position.y=.59
 oval(fly,0x23182a,0,0,0,.045,.053,.21)
 oval(fly,0xffcb55,0,.014,-.089,.057,.053,.056)
 for(const side of [-1,1]){
   const eye=group(jaw,side*.382,.304,-.617)
   oval(eye,0xffc344,0,0,0,.186,.168,.153)
   const pupil=group(eye,0,0,-.073)
   pupil.name='pupil'
   oval(pupil,0x140e0b,0,0,0,.057,.135,.043)
   oval(pupil,0xfffbe0,.009,.034,-.018,.021,.027,.014)
   const wing=group(fly)
   for(const j of [-1,1]){
     const w=j===1?1:.72
     oval(wing,0x171838,.123*w*side,0,-j*.064,.27*w,.021,.168*w)
     oval(wing,j===1?0x22caff:0x3169ff,.111*w*side,0,-j*.064,.213*w,.025,.132*w)
     oval(wing,0xfef7b1,.175*w*side,0,-j*.077,.036,.029,.048)
   }
   batch(wing)
   stick(fly,0x241624,0,.013,-.09,.063*side,.081,-.135,.009)
   parts.push({eye,pupil,wing,side})
 }
 root.signature='코끝에 나비가 앉자 두 눈이 모인다. 에취!'
 root.pose=time=>{
   const t=time%5
   const ramp=(a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
   const land=ramp(0,1.42)-ramp(2.81,3.26)
   const stare=ramp(.82,1.86)-ramp(2.77,3.26)
   const inhale=ramp(2.12,2.78)-ramp(2.78,2.96)
   const sneeze=ramp(2.77,2.95)-ramp(2.95,3.38)
   p.rotation.x=-.077*inhale+.094*sneeze
   jaw.rotation.x=-.035-.29*inhale+.024*sneeze
   tail.rotation.y=.119*sin(2*PI*t/5)+.22*sneeze
   fly.position.set(.62*cos(t*2*PI/5)*(1-land),.284+(.53+.09*sin(4*PI*t))*(1-land),1.31+.15*sneeze)
   for(const {eye,pupil,wing,side} of parts){
     eye.scale.y=1-.93*sneeze
     pupil.position.x=side*(.016-.076*stare)
     pupil.position.z=.075-.018*stare
     wing.rotation.z=side*(.61+.49*sin(12*PI*t)*(1-.76*land))
   }
 }
 return root
}
function gallery(n){
 const tom=n===-1,wild=n===-2
 if(!tom&&!(wild?stars[7]:n>=0&&n<29&&stars[n]))return
 if(!setupRenderer())return
 const rebuild=mode!=='gallery'
 if(rebuild)disposeScene()
 else{
   world.remove(exhibit)
   garbage.splice(fieldAssets).forEach(g=>g.dispose())
 }
 selected=n;fieldTime=angle=0;drag=null
 studio.detail=false
 mode='gallery';dismiss();$('menu').hidden=$('hud').hidden=$('pause').hidden=true
 $('gallery').hidden=false
 if(rebuild){
   world=new T.Scene();world.background=new T.Color(0xfcede0)
   world.fog=new T.FogExp2(0x88d3c8,.028)
   world.add(new T.HemisphereLight(0xfff5d5,0xaec499,1.9))
   forest=createForest(T,world,0,15,lowDetail(),garbage,'log',quality,pipeline)
   fieldAssets=garbage.length
 }
 fauna=[]
 exhibit=tom?explorer():wild?croc(0,0,true):beast(world,0,0,n)
 measurePortrait(tom)
 if(tom){
   groundShadow(exhibit,0,0,1.48,.81).position.y=.041
   for(const a of [-1,1]){
     const contact=groundShadow(exhibit,a*.415,a*.071,.27,.53)
     contact.position.y=.04
     contact.rotation.order='YXZ';contact.rotation.y=-a*.48
   }
 }else if(wild)groundShadow(exhibit,0,.63,1.89,4.12)
 else groundShadow(exhibit,0,0,tom?1.56:sizes[n]*1.57,tom?1.25:sizes[n]*1.87)
 $('specimen').textContent=tom?'Tom':wild?'악어 뚝':levels[n][1]
 $('specimenNo').textContent=tom?'HEART OF THE JUNGLE':wild?'WILDLIFE    /    STAGE 08':'Nº '+num(n+1)+'    /    '+rate(stars[n])+'    ·    '+best[n].toFixed(1)+'초'
 galleryCharm()
 $('fieldNote').textContent=tom?'어깨 너머로 세 번의 노크가 들린다.':wild?'물길의 파수꾼 뚝도 나비 앞에서는 속수무책이다.':friends[n]?friends[n][0]+' · '+friends[n][1]+' — '+friends[n][2]:fieldNotes[n]
 $('call').hidden=tom||wild
 $('detail').hidden=!tom
 $('detail').textContent='얼굴 보기'
 $('prev').hidden=$('next').hidden=tom||wild||stars.slice(0,29).filter(Boolean).length<2
 cleanPortrait(false);pausePortrait(false)
 chooseFrame(rebuild?cam.aspect<1:studio.tall)
 $('back').focus?.({preventScroll:true})
 displayAnimal(0)
}
// Compose against the envelope of a gesture, including wings and tails. A
// small profile by viewing angle keeps the framing stable while poses change.
function measurePortrait(tom){
 studio.height=tom?2.1:max(selected===-2?1.65:sizes[selected]*1.3,new T.Box3().setFromObject(exhibit).max.y)
 const v=new T.Vector3(),pitch=tom?.036:.14
 const profile=Array.from({length:24},(_,i)=>{
   const a=i*PI/12
   return {x:cos(a),z:sin(a),wide:0,tall:0,left:0,right:0}
 })
 for(let i=0;i<(tom?1:16);i++){
   fieldTime=i*5/16
   if(tom)posePortrait(exhibit,fieldTime)
   else exhibit.pose(fieldTime)
   exhibit.updateMatrixWorld()
   exhibit.traverse(o=>{
     if(!o.isMesh||o.geometry.type==='PlaneGeometry')return
     const g=o.geometry
     if(!g.boundingBox)g.computeBoundingBox()
     const a=g.boundingBox.min,b=g.boundingBox.max
     for(let j=0;j<8;j++){
       v.set(j&1?a.x:b.x,j&2?a.y:b.y,j&4?a.z:b.z).applyMatrix4(o.matrixWorld)
       const up=v.y-studio.height*(tom?.5:.46)
       for(const p of profile){
         const side=v.x*p.x+v.z*p.z,near=v.z*p.x-v.x*p.z
         const z=(near+pitch*up)*Math.tan(PI/8)
         const span=abs(up-pitch*near)+z
         p.wide=max(p.wide,span,abs(side)*9/16+z)
         p.tall=max(p.tall,span)
         p.left=min(p.left,side-z*9/16)
         p.right=max(p.right,side+z*9/16)
       }
     }
   })
 }
 fieldTime=0
 studio.profile=profile
}
function portraitSpan(yaw,tom){
 const i=(yaw*12/PI%24+24)%24,a=Math.floor(i),f=i-a
 const p=studio.profile[a],q=studio.profile[(a+1)%24]
 const mix=k=>p[k]*(1-f)+q[k]*f
 if(!studio.tall)return {center:0,span:tom?1.31:max(studio.height*.76,1.1*mix('wide'))}
 const center=clamp((mix('left')+mix('right'))*.5,-.18*studio.height,.18*studio.height)
 const width=max(center-mix('left'),mix('right')-center)
 return {center,span:max(tom?1.31:studio.height*.76,1.1*mix('tall'),1.1*width*16/9)}
}
function chooseFrame(tall){
 studio.tall=tall
 studio.view=0
 $('frameTall').setAttribute('aria-pressed',String(tall))
 $('frameWide').setAttribute('aria-pressed',String(!tall))
}
function pausePortrait(stopped){
 studio.paused=stopped
 $('posePlay').textContent=stopped?'재생':'멈춤'
 $('posePlay').setAttribute('aria-pressed',String(stopped))
}
function cleanPortrait(hide){
 studio.clean=hide
 $('gallery').classList.toggle('clean',hide)
 $('tools').hidden=hide
 $('spin').setAttribute('aria-label',hide?'화면을 탭해 메뉴 열기':'드래그해 돌려 보기')
 if(hide)$('spin').focus?.({preventScroll:true})
}
function drawPortrait(output=false){
 const tom=selected===-1,detail=tom&&studio.detail
 const frame=studio.tall?9/16:16/9
 const visible=output?frame:cam.aspect
 const cropH=min(1,visible/frame),cropW=min(1,frame/visible)
 if(!output&&studio.view!==visible){
   $('photoFrame').style.width=cropW*100+'%'
   $('photoFrame').style.height=cropH*100+'%'
   studio.view=visible
 }
 const yaw=angle+(detail?PI-.17:tom?-.09:.39)
 exhibit.rotation.y=yaw
 const height=tom?2.1:studio.height
 const focus=detail?1.58:height*(tom?.5:.46)
 // Fit the subject to the selected print ratio. Compose the rest of the
 // screen by extending the same frustum, without stretching or cropping.
 const {center,span}=detail?{center:0,span:.66}:portraitSpan(yaw,tom)
 const distance=span/Math.tan(PI/8)
 const aspect=cam.aspect,fov=cam.fov
 try{
   cam.aspect=visible
   cam.fov=360/PI*Math.atan(Math.tan(PI/8)/cropH)
   cam.updateProjectionMatrix()
   cam.position.set(center,focus+distance*(tom?.036:.14),distance)
   cam.lookAt(center,focus,0)
   forest.optics.draw(renderer,cam,forest.water,distance,0)
 }finally{
   cam.aspect=aspect;cam.fov=fov;cam.updateProjectionMatrix()
 }
}
function displayAnimal(dt){
 if(!studio.paused)fieldTime+=dt
 forest.clock.value=fieldTime
 if(selected===-1)posePortrait(exhibit,fieldTime)
 else exhibit.pose(fieldTime)
 drawPortrait()
}
function browse(delta){
 if(selected<0)return
 for(let j=1;j<29;j++){
   const n=(selected+delta*j+29)%29
   if(stars[n]){gallery(n);break}
 }
}
function closeGallery(){
 drag=null;cleanPortrait(false);$('gallery').hidden=true;disposeScene();menu();album()
}
$('back').onclick=closeGallery
$('prev').onclick=()=>browse(-1)
$('next').onclick=()=>browse(1)
$('call').onclick=()=>{if(selected>=0){audio();voice(selected);$('fieldNote').textContent=fieldNotes[selected]}}
$('posePlay').onclick=()=>pausePortrait(!studio.paused)
$('poseReplay').onclick=()=>{
 fieldTime=0;pausePortrait(false)
 if(exhibit.signature)$('fieldNote').textContent=exhibit.signature
}
$('detail').onclick=()=>{
 studio.detail=!studio.detail;angle=0
 $('detail').textContent=studio.detail?'전신 보기':'얼굴 보기'
}
$('cleanView').onclick=()=>cleanPortrait(true)
$('frameTall').onclick=()=>chooseFrame(true)
$('frameWide').onclick=()=>chooseFrame(false)
$('portrait').onclick=()=>{
 if(mode!=='gallery')return
 const size=renderer.getSize(new T.Vector2()),pixelRatio=renderer.getPixelRatio()
 const w=studio.tall?1080:1920,h=studio.tall?1920:1080
 try{
   // Capture before WebGL clears its drawing buffer, inside the tap gesture.
   renderer.setDrawingBufferSize(w,h,1)
   drawPortrait(true)
   const link=document.createElement('a')
   link.download='Jungle-'+(selected===-1?'Tom':selected===-2?'Ttuk':num(selected+1))+'-'+w+'x'+h+'.png'
   link.href=$('view').toDataURL('image/png')
   if(!link.href.startsWith('data:image/png'))throw Error('Image unavailable')
   link.click()
 }catch{
   $('fieldNote').textContent='사진을 저장하지 못했습니다. 메뉴를 숨기고 화면을 캡처해 보세요.'
 }finally{
   renderer.setDrawingBufferSize(size.x,size.y,pixelRatio)
   drawPortrait()
 }
}
$('spin').onpointerdown=e=>{
 drag={start:e.clientX,last:e.clientX}
 $('spin').setPointerCapture?.(e.pointerId)
}
$('spin').onpointermove=e=>{
 if(drag===null)return
 angle+=(e.clientX-drag.last)*.014;drag.last=e.clientX
}
$('spin').onpointerup=()=>{
 if(studio.clean&&drag&&abs(drag.start-drag.last)<6)cleanPortrait(false)
 drag=null
}
$('spin').onpointercancel=$('spin').onlostpointercapture=()=>drag=null
$('spin').onkeydown=e=>{
 if(studio.clean&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();cleanPortrait(false);$('cleanView').focus?.()}
}

let reel=0,shot=0,line=-1,baseView,baseAim
const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
// Give the browser a paint before synchronous level construction.
function prepareStage(load){
 if(!window.requestAnimationFrame)return load()
 if(mode==='loading')return
 const previous=mode
 mode='loading';$('loading').hidden=false
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
   mode=previous
   try{load()}finally{$('loading').hidden=true}
 }))
}
function enterStage(n){
 start(n)
 if(mode!=='play'||!cinema||(n%5!==0&&n!==29))return
 reel=n===29?6:n/5
 baseView=cam.position.clone()
 baseAim=cam.getWorldDirection(new T.Vector3()).multiplyScalar(8).add(baseView)
 beginScene('intro',reel===6?'마지막 신호':chapters[reel])
}
function beginScene(kind,title){
 mode=kind;line=-1;shot=0;marker.visible=false
 keys.clear();edge.clear()
 $('hud').hidden=$('pause').hidden=true
 $('scene').hidden=false
 $('sceneName').textContent=title
 $('sceneNo').textContent=kind==='epilogue'?'EPILOGUE':reel===6?'FINALE':'CHAPTER  '+num(reel+1)
 $('skip').focus?.({preventScroll:true})
 direct(0)
}
function scoreLine(){
 const notes=[[196,294,370],[147,220,261],[165,247,330],[130,195,233],[110,165,220],[196,294,392],[147,220,294],[196,247,294]][reel]
 if(!line||reel===7){
   notes.forEach((hz,i)=>note(hz,hz,.086,2.7,i*.25,'sine',i*.42-.42,'music'))
 }else note(notes[2]*1.5,notes[2]*1.5,.074,2.6,0,'triangle',0,'music')
}
function direct(dt){
 const outro=mode==='epilogue'
 const lines=outro&&reunion()?story[reel].concat('똑, 똑… 똑. 이번에는 숲 전체가 대답했다.'):story[reel]
 const per=3.55
 const old=shot
 shot+=dt
 if(shot>=lines.length*per){endScene();return}
 const i=Math.floor(shot/per)
 // The title recording already contains the three knocks and the D minor call.
 const scored=reel===0&&['loading','playing'].includes(opening?.state())
 if(i!==line){
   line=i;$('caption').textContent=lines[i];if(!scored)scoreLine()
 }
 for(const at of [.13,.46,.94])if(!scored&&old<at&&shot>=at&&[0,2,6,7].includes(reel)){
   noise(580,.66,.15,0,1.5,.25);note(270,132,.34,.16)
 }
 forest.clock.value=shot
 $('filmProgress').style.width=100*shot/(lines.length*per)+'%'
 const q=ease(shot/per-i),z=-end-4.4
 for(const a of fauna)a.pose(shot+a.position.x*.35)
 animateExplorer(dt,shot)

 if(outro){
   hero.rotation.y=PI+.12;hero.neck.rotation.y=.07*sin(shot*1.7);hero.body.position.y=.05
   hero.limbs[0].rotation.x=hero.limbs[2].rotation.x=-.14
   hero.bends[0].rotation.x=hero.bends[2].rotation.x=.39
   captive.neck.rotation.y=.12*sin(shot*1.51);captive.neck.rotation.z=.059*sin(shot)
   captive.rotation.y=PI+.1;for(const limb of captive.limbs)limb.rotation.x=0
   captive.limbs[0].rotation.x=2.67+.17*sin(shot*5)
   captive.limbs[0].rotation.z=-.62+.184*sin(shot*4)
   if(i===3){
     const trunk=field.reunited.trunk
     trunk.rotation.x=-.14-1.14*ease(q*3)+.09*sin(q*23)
     trunk.rotation.z=-.43
     cam.position.set(-2.75+q,1.86,z+5.78)
     cam.lookAt(-1.28,1.14,z+1.59)
     for(const beat of [.55,.9,1.59])if(old<3*per+beat&&shot>=3*per+beat)note(318,108,.23,.24)
   }else if(i===0){
     cam.position.set(.87-q,1.78,z+4.59+.57*q)
     cam.lookAt(.21,1.41,z+2.1)
   }else{
     const u=ease((shot-per)/(2*per))
     cam.position.set(-2.2+3.9*u,2.26+3.1*u,z+(cam.aspect<1?8.3:6.9)+4*u)
     cam.lookAt(0,1.18,z+1.86)
   }
 }else{
   const sign=reel%2?-1:1
   if(!i){
     // First reveal the captive or the final tower, then trace the path back.
     cam.position.set(sign*(1.9-2.15*q),1.45+2*q,z+4.65+q*2.7)
     cam.lookAt(0,1.22+.54*q,z)
   }else{
     const eye=frameEye.set(-sign*2.15,5.85,-end*.56+1)
     cam.position.copy(eye.lerp(baseView,q))
     const aim=frameAim.set(0,.92,-end*.79).lerp(baseAim,q)
     cam.lookAt(aim)
   }
 }
 if(!outro&&reel===3){
   // Pose on the cinematic clock only. Gameplay always starts at phase zero.
   const ape=objects[0],phase=2.8*ease((shot-.45)/3.25)
   ape.pose(shot,phase,0,1,0,0)
   if(old<1.59&&shot>=1.59)roar(1)
   const retreat=ease((shot-per)/per)
   const eye=frameEye.set(-.77-1.29*ease(shot/per),1.54+.42*retreat,-5.45+1.25*ease(shot/per))
   cam.position.copy(eye.lerp(baseView,retreat))
   cam.lookAt(frameAim.set(-1.55,1.78,-8.82).lerp(baseAim,retreat))
 }
 // Start the first chapter with the same silhouette as the title art.
 if(!outro&&reel===0&&!calm){
   const retreat=ease((shot-3.55)/3.45)
   posePortrait(hero,shot)
   cam.position.copy(frameEye.set(.91-1.21*ease(shot/3.55),1.12+.44*ease(shot/3.55),2.57+.64*ease(shot/3.55)).lerp(baseView,retreat))
   cam.lookAt(frameAim.set(.087,1.107,0).lerp(baseAim,retreat))
 }else hero.finish(shot,outro?.1:.49,outro?.72:.08)
 if(calm){
   if(outro){cam.position.set(0,2.4,z+7.1);cam.lookAt(0,1.2,z+1.86)}
   else{cam.position.copy(baseView);cam.lookAt(baseAim)}
 }
 forest.optics.draw(renderer,cam,forest.water,!calm&&i===0?(outro?3.7:reel===0?cam.position.length():5.7):0,s/end)
}
let chorus=null
function beginChorus(){
 mode='chorus';hero.moving=false;hero.speed=0;hero.turn=0;marker.visible=false
 $('hud').hidden=$('pause').hidden=true
 $('scene').hidden=false;$('sceneNo').textContent='FINALE'
 $('sceneName').textContent='우리들의 신호'
 $('skip').focus?.({preventScroll:true})
 const count=fauna.length
 chorus=createChorus({T,world,end,hero,captive,shadow,group,mesh,beast,groundShadow,gem,glimmer,garbage,voice,note,noise,calm,croc})
 // These actors are animated on the film clock and removed with the film.
 fauna.length=count
 playChorus(0)
}
function playChorus(dt){
 if(!chorus)return
 t+=dt;forest.clock.value=t
 animateExplorer(dt,t)
 const frame=chorus.update(dt,cam,t)
 if(frame.done){endScene();return}
 $('caption').textContent=frame.caption
 $('filmProgress').style.width=100*frame.progress+'%'
 forest.optics.draw(renderer,cam,forest.water,frame.focus,1)
}
function endScene(){
 if(mode==='chorus'){
   chorus.close();chorus=null
   $('scene').hidden=true;$('hud').hidden=$('pause').hidden=false
   clearPlayInput();mode='rescue';x=1.14;s=end+1.9;y=0
   change('rescue');chord();focusGame();render(.02);return
 }
 const outro=mode==='epilogue'
 if(!outro&&mode!=='intro')return
 $('scene').hidden=true
 keys.clear();edge.clear()
 if(outro){
   if(journey&&cinema){enterTrek({name:'숲의 답장',kind:'epilogue',length:20});return}
   endingCard();return
 }
 if(afterIntro>=0){const n=afterIntro;afterIntro=-1;launch(n);return}
 mode='play';marker.visible=true;$('hud').hidden=$('pause').hidden=false
 cam.position.copy(baseView);focusGame();render(1)
}
$('skip').onclick=endScene
function farewell(){
 // Keep the completed save even if the tab closes during the final shot.
 complete=true;save()
 if(!cinema){endingCard();return}
 cage.visible=false
 world.add(captive)
 pos(captive,.66,0,end+2.4)
 pos(hero,-.69,0,end+2.4)
 hero.turn=0;hero.speed=0
 groundShadow(world,.66,end+2.4,1.31,.8)
 shadow.visible=true;pos(shadow,-.69,.075,end+2.4)
 for(const [n,X,Z,scale] of [[4,-2.6,3.4,.91],[9,2.42,3.15,1],[19,1.41,1.48,.91],[0,-1.67,1.42,1.05],[26,.09,1.15,.79]]){
   const friend=beast(world,X,end+Z,n)
   if(n===4)field.reunited=friend
   groundShadow(world,X,end+Z,1.72*scale,1.51*scale)
   friend.rotation.y=-X*.11;friend.scale.setScalar(scale)
 }
 if(reunion()){
   beast(world,-1.14,end+3.91,6)
   const elder=orangutan({T,world,group,oval,batch,mesh},1)
   pos(elder,2.67,0,end+3.98);elder.rotation.y=-.54
   elder.pose(1,0,0,1,0,0)
 }
 reel=7;beginScene('epilogue',reunion()?'숲이 보낸 답장':'세 번째 노크')
}
function endingCard(){
 $('hud').hidden=$('pause').hidden=true
 mode='won'
 modal('THE END',bondEnding(),'<p>'+(reunion()?'특별 엔딩 · 숲의 인연<br>“우리 신호를 기억한 친구들이 이렇게 많았구나.”<br>':'')+(medal?'◆ 숲의 개척자 · 보석 없이 완료<br>':'')+(earned?'◆ 혼자 힘으로 · 명예 배지 획득<br>':'')+'야생동물 29마리와 Julia를 모두 구했습니다.　★ '+stars.reduce((a,b)=>a+b,0)+' / 90<br>두 사람은 수송선을 멈추고 숲으로 돌아갑니다.</p>',[['Julia와 숲의 대축제 · 엔딩 크레딧',()=>launchArcade('beat',30)],['챕터 다시 보기',()=>{menu();chapterList()}],['동물 도감',()=>{menu();album()}],['메인 화면',menu]])
}

function instructions(){
 const back=mode==='pause'?pause:dismiss
 modal('CONTROLS','조작법',(touch?[['조이스틱','이동 · 방향키로 전환 가능'],['질주','달리기 · 절벽에서는 한 번 눌러 유지'],['점프','점프 · 회피 · 악어 도약'],['잡기','구조 · 덩굴 · 7단계 숨쉬기'],['진정 반격','동물 진정 · 밀렵꾼 반격'],['Ⅱ','일시 정지 · 화면 오른쪽 위']]:[['W A S D','이동 · 방향키도 사용 가능'],['Shift','누르고 달리기'],['Space','점프 · 회피 · 악어 도약'],['E','1단계 점프 · 구조 · 덩굴 · 숨쉬기'],['J','동물 진정 · 밀렵꾼 반격'],['Esc','일시 정지']]).map(([a,b])=>'<div class="row"><span>'+a.split(' ').map(k=>'<kbd>'+say(k)+'</kbd>').join('')+'</span>'+b+'</div>').join('')+(touch?'<p>조이스틱을 밀어 이동하고 위쪽 전환 버튼으로 방향키를 선택할 수 있습니다. 앞으로 이동하며 질주를 한 번 누르고 점프로 밀어도 됩니다.</p>':'')+'<p>탐색 구간에서 표식 곁으로 이동한 뒤 '+(touch&&!padActive?'[사용]':say('E'))+'로 조사하세요. 친구의 표식에서는 '+(touch&&!padActive?'[호출]':say('J'))+'로 호출하세요.</p><p>패드　왼쪽 스틱 이동 · RT 질주 · A 점프<br>X 잡기 · B 진정 / 반격 · Y 초기화 · Start 일시 정지<br>수영 중에는 숨쉬기 버튼을 누른 채 원을 지나세요.<br>회피 후 16·18단계에서는 진정, 20단계에서는 반격하세요.<br>정글의 심장　'+say('Q')+' · 화면 보석 버튼 · 패드 LB<br>'+modeLabel()+'　·　'+modeGuide()+'</p>',[['확인',back]],back)}
function clearPlayInput(){
 keys.clear();edge.clear();jumpBuffer=0
 if(hasJumpCue()){trek.p.queued=trek.p.jumpLead=0;showJumpCue('')}
 fingersDown.clear();releaseStick();setTouchRun(false)
 if(type==='swim')field.buffer=0
 if(bout)bout.buffer=0
}
function restartFromPause(){
 if(practice)repeatDrill()
 else if(difficulty==='survival')replayChapter(L)
 else launch(L)
}
function pause(away=false){
 if(!['play','pause'].includes(mode))return
 if(mode==='play')recordEvent('pause')
 howlTrack?.stop()
 mode='pause';clearPlayInput()
 const info=away===true?'<p>조작 키를 누르면 바로 이어집니다.<br>Enter로 동작 없이 계속할 수 있습니다.</p>':''
 const restart=practice?'다시 연습':difficulty==='survival'?'챕터 처음부터':'단계 처음부터'
 resumeButton=modal('PAUSED','일시 정지','<p>'+modeLabel()+'　·　'+num(L+1)+' · '+levels[L][0]+'</p>'+info,
   [['계속하기',resume],...(trek?.leg.kind==='epilogue'?[['엔딩 건너뛰기',endingCard]]:[]),['여정 지도',()=>routeMap()],['정글의 심장 · 보물 단서',heartGuide],['숲의 인연',bondPanel],['조작법',instructions],['설정',settings],['플레이 테스트 기록',()=>openJournal(pause)],[restart,()=>prepareStage(restartFromPause)],['메인 화면',menu]],resume)
 awayPause=away===true
 if(!awayPause)resumeButton.focus?.({preventScroll:true})
}
function resume(){
 if(mode!=='pause'||document.hidden)return
 recordEvent('resume');clearPlayInput();dismiss();mode='play';focusGame()
}

function notice(msg){modal('NOTICE','안내','<p>'+msg+'</p>',[['확인',dismiss]],dismiss)}
// Layered, locally synthesized jungle ambience.
let buses,ac,master,hiss,muted=false,beat=0,volume=1,easy=false,quality='auto'
try{if(['high','low'].includes(localStorage.jungleQuality))quality=localStorage.jungleQuality;muted=localStorage.jungleMute==='true';easy=localStorage.jungleEasy==='true';if(localStorage.jungleVolume!==undefined)volume=clamp(+localStorage.jungleVolume||0,0,1)}catch{}
function saveOpts(){refreshOptions();commit();try{localStorage.jungleFlash=lightning;localStorage.jungleCinema=cinema;localStorage.jungleQuality=quality;localStorage.jungleMute=muted;localStorage.jungleEasy=easy;localStorage.jungleVolume=volume}catch{}}
const level=()=>muted?0:.53*volume
function settings(){
 const back=mode==='pause'?pause:dismiss
 const choices=Object.entries(difficulties).map(([key,[label]])=>'<option value="'+key+'">'+label+'</option>').join('')
 const rules='<label class="row"><span>난이도<small id="rules"></small>'+(mode==='menu'?'':'<small>메인 화면 설정에서 변경할 수 있습니다.</small>')+'</span><select id="difficulty">'+choices+'</select></label>'
 modal('SETTINGS','설정',rules+'<label class="row"><span>그래픽 품질<small>재질과 반사는 다음 단계부터 적용</small></span><select id="quality"><option value="auto">자동</option><option value="high">높음 · 4K 재질</option><option value="low">절전</option></select></label><label class="row">챕터 영상<input id="cinema" type="checkbox"></label><label class="row">번개 빛 효과<input id="lightning" type="checkbox"></label><label class="row">음량<input id="vol" type="range" min="0" max="100" value="'+Math.round(volume*100)+'"></label>'+[['music','음악',music],['ambient','밀림 환경음',ambient],['effects','효과음',effects]].map(([id,name,value])=>'<label class="row">'+name+'<input type="range" id="'+id+'" min="0" max="100" value="'+Math.round(value*100)+'"></label>').join('')+'<label class="row"><span>속도 도움<small>게임 속도를 80%로 늦춥니다. 생존에서는 꺼집니다.</small></span><input id="easy" type="checkbox"'+(easy?' checked':'')+'></label>',[['조작과 접근성',options],...(mode==='menu'?[['기록 관리',records]]:[]),['확인',back]],back)
 function showRules(){
   $('difficulty').value=difficulty
   $('rules').textContent=modeGuide()
   $('easy').disabled=difficulty==='survival'
   $('easy').checked=easy&&!$('easy').disabled
 }
 $('difficulty').disabled=mode!=='menu'
 $('difficulty').onchange=e=>{selectDifficulty(e.target.value);showRules()}
 showRules()
 $('music').oninput=e=>{music=+e.target.value/100;saveOpts()}
 $('ambient').oninput=e=>{ambient=+e.target.value/100;saveOpts()}
 $('effects').oninput=e=>{effects=+e.target.value/100;saveOpts()}
 $('cinema').checked=cinema
 $('cinema').onchange=e=>{cinema=e.target.checked;saveOpts()}
 $('lightning').checked=lightning
 $('lightning').onchange=e=>{lightning=e.target.checked;saveOpts()}
 $('quality').value=quality
 $('quality').onchange=e=>{quality=e.target.value;frameScale=1;samples=elapsed=0;saveOpts();if(renderer?.setSize)resize()}
 $('vol').oninput=e=>{volume=e.target.value/100;master?.gain.setTargetAtTime(level(),ac.currentTime,.05);saveOpts()}
 $('vol').onchange=()=>note(440,440,.2,.25)
 $('easy').onchange=e=>{easy=e.target.checked;saveOpts()}
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let practice=false,bindings=actions.slice(),calm=reduced,buzz=true,large=false,music=.56,ambient=.81,effects=1
let store,book,saveTimer,padActive=false
try{store=localStorage}catch{}
function initBook(){
 book=journal(store,window.tomDesk)
 const profile=book.load()
 if(profile)restore(profile)
 if(book.recovered)saveWarning('이전 저장 기록을 복구했습니다.')
}
function snapshot(){
 return {format:'jungle-7',current,unlocked,complete,bonds,hearts:wallet,s:stars,t:best,f:fails,
   opts:{cinema,lightning,muted,easy,difficulty,quality,volume,music,ambient,effects,calm,buzz,large,bindings}}
}
function restore(p){
 current=p.current;unlocked=p.unlocked;complete=p.complete
 stars=p.s;best=p.t;fails=p.f;bonds=p.bonds||newBonds();wallet=p.hearts||Heart.fresh()
 const o={...snapshot().opts,difficulty:'adventure',...p.opts}
 ;({cinema,lightning,muted,easy,difficulty,quality,volume,music,ambient,effects,calm,buzz,large,bindings}=o)
 refreshOptions()
}
function refreshOptions(){
 document.body?.classList.toggle('large',large)
 document.body?.classList.toggle('calm',calm)
 if(master)master.gain.setTargetAtTime(level(),ac.currentTime,.05)
 if(buses)for(const [b,v] of [[buses.music,music],[buses.ambient,ambient],[buses.fx,effects]])b.gain.setTargetAtTime(v,ac.currentTime,.06)
 soundIcon()
}
function saveWarning(text){
 $('saveWarning').hidden=false;$('saveWarning').textContent=text
 if(typeof setTimeout==='function'){
   clearTimeout(saveTimer);saveTimer=setTimeout(()=>$('saveWarning').hidden=true,5000)
 }
}
function commit(){
 book.write(snapshot(),()=>saveWarning('저장하지 못했습니다. 설정에서 기록 파일을 내보내세요.'))
}
function records(){
 const old=book.previous()
 modal('TOM   /   JULIA','기록 관리','<p>'+modeLabel()+'　·　이어하기　STAGE '+num(current+1)+'　·　★ '+stars.reduce((a,b)=>a+b,0)+'<br>웹과 PC 사이의 진행 상황과 설정을 파일로 옮깁니다.</p>',[
   ['기록 파일 내보내기',()=>{
     const a=document.createElement('a')
     a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}))
     a.download='Jungle-'+new Date().toISOString().slice(0,10)+'.json'
     a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   }],
   ['기록 파일 가져오기',()=>$('import').click()],
   ['이전 기록 복구'+(old?'　·　STAGE '+num(old.current+1):''),old?()=>confirmProfile(old):null],
   ['돌아가기',settings]],settings)
}
function confirmProfile(p){
 modal('RESTORE','기록을 교체할까요?','<p>'+difficulties[p.opts.difficulty||'adventure'][0]+'　·　STAGE '+num(p.current+1)+'　·　★ '+p.s.reduce((a,b)=>a+b,0)+'<br>현재 진행 상황과 설정이 바뀝니다.</p>',[
   ['이 기록 사용',()=>{commit();restore(p);save();saveOpts();if(renderer?.setSize)resize();menu()}],['취소',records]],records)
}
$('import').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{
   if(file.size>16384)throw Error()
   const data=readProfile(JSON.parse(await file.text()))
   if(mode==='menu')confirmProfile(data)
 }catch{notice('유효한 V7 이후 기록 파일이 아닙니다. 기존 기록은 유지됩니다.')}
}
function options(){
 const back=settings
 modal('CONTROLS','조작과 접근성',[
   ['large','큰 안내 글자',large],['calm','카메라 움직임 줄이기',calm],['buzz','진동',buzz]
 ].map(([id,name,value])=>'<label class="row">'+name+'<input type="checkbox" id="'+id+'" '+(value?'checked':'')+'></label>').join('')+
 '<p>버튼을 선택하고 영문 키, 숫자, Shift 또는 Space를 누르세요. 겹치는 키는 서로 바뀝니다.</p><div class="keygrid">'+actions.map((a,i)=>'<button id="bind'+i+'">'+names[i]+' <kbd>'+keyLabel(bindings[i])+'</kbd></button>').join('')+'</div>',
 [['기본 키로 초기화',()=>{bindings=actions.slice();saveOpts();options()}],['완료',back]],back)
 $('large').onchange=e=>{large=e.target.checked;saveOpts()}
 $('calm').onchange=e=>{calm=e.target.checked;saveOpts()}
 $('buzz').onchange=e=>{buzz=e.target.checked;saveOpts()}
 actions.forEach((a,i)=>$('bind'+i).onclick=()=>{
   pending=i;$('bind'+i).textContent='새 키 입력 · Esc 취소'
 })
}
let pending=-1
function bindKey(e){
 e.preventDefault()
 const k=e.code==='ShiftRight'?'ShiftLeft':e.code
 if(k==='Escape'){pending=-1;options();return}
 if(!validKey(k))return
 const index=bindings.indexOf(k)
 if(index>=0)bindings[index]=bindings[pending]
 bindings[pending]=k;pending=-1;saveOpts();options()
}
function keyLabel(code){return code.replace(/^Key|^Digit/,'').replace('ShiftLeft','Shift')}
let drillFull=false,drillGate=-1,drillArea=-1,drillRetry=null
const gates=['덩굴','악어 수로','절벽','Julia의 신호']
function practiceList(chapter=0){
 const first=chapter*5
 const help=difficulty==='survival'?'생존에서는 보석을 쓸 수 없습니다.':'보석을 무료로 써 볼 수 있습니다.'
 const regions=['숲','늪지대','절벽','붉은 숲','밤의 강','감시탑']
 modal('FIELD TRAINING','구간 연습','<p>'+modeLabel()+'　·　'+help+'<br>진행과 별점은 바뀌지 않습니다.</p><div id="ranges">'+regions.map((label,i)=>'<button id="range'+i+'" aria-pressed="'+(i===chapter)+'">'+label+'</button>').join('')+'</div>',
 levels.slice(first,first+5).map(([title],i)=>[num(first+i+1)+'　'+title,()=>practiceChoice(first+i)]),chapterList)
 for(let i=0;i<regions.length;i++)$('range'+i).onclick=()=>{practiceList(i);$('range'+i).focus()}
}
function practiceChoice(n){
 const train=(full,gate=-1)=>()=>prepareStage(()=>startDrill(n,full,gate))
 const actions=[['단계 처음부터',train(true)]]
 if(n===29)gates.forEach((name,i)=>actions.push([num(i+1)+' 관문　·　'+name,train(false,i)]))
 else actions.push(['장애물부터',train(false)])
 routes[n].forEach((leg,i)=>{
   if(typeof leg!=='number')actions.push([num(i+1)+' 구간　·　'+leg.name,()=>prepareStage(()=>startDrill(n,false,-1,i))])
 })
 modal('FIELD TRAINING',num(n+1)+'　'+levels[n][0],'<p>연습을 시작할 위치를 선택하세요.</p>',actions,()=>practiceList(Math.floor(n/5)))
}
function startDrill(n,full,gate=-1,area=-1,retry=null){
 drillArea=area
 practice=true;drillFull=full;drillGate=gate
 // Single obstacle drills have no journey. Keep the campaign return point
 // with the drill selection so it survives repeats, never a new selection.
 drillRetry=retry
 clock=0
 if(full||area>=0)launch(n,max(0,area))
 else start(n,max(0,gate))
}
function practiceFailedSection(retry=null){
 if(trek)startDrill(L,false,-1,journey.i,retry)
 else startDrill(L,false,L===29?phase:-1,-1,retry)
}
function repeatDrill(){startDrill(L,drillFull,drillGate,drillArea,drillRetry)}
function drillResult(cleared){
 mode='retry'
 const detail=drillArea>=0?routes[L][drillArea].name+' 통과':drillGate<0?levels[L][1]+' 구출':gates[drillGate]+' 통과'
 const point=drillRetry
 const actions=[[drillFull?'단계 처음부터 연습':'같은 구간 연습',()=>prepareStage(repeatDrill)]]
 if(!cleared&&drillFull)actions.unshift(['이 구간 연습',()=>prepareStage(()=>practiceFailedSection())])
 if(point)actions.push(['본편 재도전 · '+sectionNumber(point)+'부터',()=>prepareStage(()=>retrySection(point))])
 modal('FIELD TRAINING',cleared?'연습 성공':'다시 해 보세요','<p>'+ (cleared?detail+'　·　'+(journey?.time??clock).toFixed(1)+'초':resetMsg)+'</p>',[...actions,
   ['연습 단계 선택',()=>practiceList(Math.floor(L/5))],['메인 화면',menu]],menu)
}

function soundIcon(){button('sound',muted?'mute':'sound','',()=>{muted=!muted;master?.gain.setTargetAtTime(level(),ac.currentTime,.05);saveOpts();soundIcon()});$('sound').title=muted?'소리 켜기':'소리 끄기'}
soundIcon()
function env(src,v,len,d=0,pan=0,bus='fx'){
 let g=ac.createGain(),p=ac.createStereoPanner(),now=ac.currentTime+d;p.pan.value=pan
 g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(v,now+min(.05,len*.15));g.gain.exponentialRampToValueAtTime(.0001,now+len)
 src.connect(g).connect(p).connect(buses?.[bus]||master);return now
}
function note(a,b,v=.15,len=.22,d=0,type='sine',pan=0,bus='fx'){
 if(!ac)return;let o=ac.createOscillator(),s=env(o,v,len,d,pan,bus);o.type=type;o.frequency.setValueAtTime(a,s);o.frequency.exponentialRampToValueAtTime(b,s+len*.82);o.start(s);o.stop(s+len)}
function noise(freq,vol,dur,delay=0,q=1,pan=0,bus='fx'){
 if(!ac)return;let n=ac.createBufferSource(),f=ac.createBiquadFilter();n.buffer=hiss;n.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;n.connect(f)
 let t=env(f,vol,dur,delay,pan,bus);n.start(t);n.stop(t+dur)}
let ambiences=[],nextStorm=0,bolt=-10,rumble=-1

let lightning=!reduced,cinema=!reduced
try{
 lightning=localStorage.jungleFlash===undefined?!reduced:localStorage.jungleFlash==='true'
 cinema=localStorage.jungleCinema===undefined?!reduced:localStorage.jungleCinema==='true'
}catch{}
let fieldRecording,howlTrack
async function loadFieldRecording(){
 if(typeof fetch!=='function'||!ac.decodeAudioData)return
 try{
   const res=await fetch('assets/amazon.mp3')
   if(!res.ok)return
   const clip=await ac.decodeAudioData(await res.arrayBuffer())
   const channel=ac.createBufferSource()
   channel.loop=true;channel.buffer=clip
   fieldRecording=ac.createGain()
   fieldRecording.gain.value=.27
   channel.connect(fieldRecording).connect(buses?.ambient||master);channel.start()
 }catch{ /* Local synthesis continues if audio decoding is unavailable. */ }
}
function soundscape(){
 loadFieldRecording()
 for(const [freq,q] of [[410,.5],[1250,.69],[4800,.68],[3100,.74],[177,1.5]]){
   const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain(),pan=ac.createStereoPanner()
   src.buffer=hiss;src.loop=true;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q
   gain.gain.value=0;src.connect(filter).connect(gain).connect(pan).connect(buses?.ambient||master)
   src.start(0,ambiences.length*.61)
   ambiences.push([gain.gain,pan.pan])
 }
}
function mixScene(){
 const live=forest&&['play','rescue','intro','epilogue','chorus','gallery'].includes(mode)
 const rain=live?forest.rainRate:0
 const time=live?forest.clock.value:0,bank=mode==='gallery'?15:end
 if(fieldRecording)fieldRecording.gain.setTargetAtTime(live?.47-rain*.24:.16,ac.currentTime,.45)
 for(let i=0;i<ambiences.length;i++){
   const [gain,pan]=ambiences[i]
   let side=i%2?-.71:.71,v=0
   if(live&&i<2&&forest.falls){
     const source=audioPosition.set(i?-5.75:5.87,.3,i?-bank-4:1-bank).applyMatrix4(cam.matrixWorldInverse)
     side=clamp(source.x/max(1,source.length())*1.5,-1,1)
     v=(i?.43:.92)/(1+.019*source.lengthSq())
   }else if(i===2||i===3)v=rain*(.15+.036*sin(time+i*2))
   else if(live&&i===4){
     v=(mode!=='gallery'&&type==='cliff'?.36:.09)+rain*.39;side=.74*sin(time*.71)
   }
   gain.setTargetAtTime(v,ac.currentTime,.13)
   pan.setTargetAtTime(side,ac.currentTime,.11)
 }
}
function weather(time){
 if(forest.storm&&mode==='play'&&time>=nextStorm){
   bolt=time;rumble=time+.78+abs(sin(time))*.79;nextStorm=time+5.9+2*sin(time*.79)
 }
 const age=time-bolt
 forest.flash.value=lightning&&forest.storm&&age>=0?.65*Math.exp(-age*4.1)*min(1,age*12):0
 sun.intensity=(L>=20&&L<25?2:2.35)+forest.flash.value*3
 if(rumble>=0&&time>=rumble){
   rumble=-1
   const pan=.74*sin(bolt)
   noise(111,1.48,2.82,0,.46,pan);noise(290,.79,1.57,.12,.53,-pan)
   note(84,38,.39,1.42,.02,'triangle',pan)
 }
}
// A repeating three-note call, answered by a wooden mallet over a low drone.
// Schedule notes on the audio clock so the rhythm survives uneven render times.
let pulseAt=0,pulseIndex=0
function soundtrack(){
 if(!ac||mode!=='play'||muted||!music){pulseAt=0;return}
 const danger=hasJumpCue()||state==='hang'||state==='swing'||(type==='run'&&timer>0)||type==='fight'||type==='croc'
 const root=[146.83,110,130.81,98,123.47,146.83][Math.floor(L/5)]
 const tick=danger?.218:.286
 if(pulseAt<ac.currentTime)pulseAt=ac.currentTime+.028
 while(pulseAt<ac.currentTime+.32){
   const i=pulseIndex++%32,delay=pulseAt-ac.currentTime
   playPulse(i,delay,root,type,danger,note,noise)
   pulseAt+=tick
 }
}
function deckShake(){
 noise(310,.52,.24,0,1.3)
 note(270,94,.095,.28,0,'triangle')
 noise(1640,.23,.13,.14)
}

let opening=null,themeDisplay=''
const themeButton=$('theme')
const themeLabels={ready:'오프닝 듣기',playing:'일시 정지',paused:'이어 듣기',loading:'불러오는 중',retry:'다시 불러오기',quiet:'소리 설정'}
function inOpening(){
 return mode==='menu'||mode==='intro'&&reel===0||mode==='loading'&&!$('menu').hidden
}
function syncTheme(){
 const audible=!muted&&music>0&&volume>0
 opening?.sync(inOpening(),audible)
 if(mode!=='menu')return
 const state=!audible?'quiet':opening?.state()||'ready'
 const seconds=Math.floor(opening?.position()||0)
 const stamp=state+seconds
 if(themeDisplay===stamp)return
 themeDisplay=stamp
 const label=themeLabels[state],playing=state==='playing'||state==='loading'
 themeButton.setAttribute('aria-label','오프닝 음악 세 번의 노크 · '+label)
 $('themeIcon').innerHTML=icon(playing?'pause':state==='quiet'?'mute':'play')
 $('themeLabel').textContent=label
 $('themeTime').textContent=playing||seconds?Math.floor(seconds/60)+':'+num(seconds%60):'1:30'
 $('themeBar').style.width=(seconds/90*100)+'%'
}
themeButton.onclick=()=>{
 if(muted||!music||!volume){
   if(muted)notice('오른쪽 위의 스피커로 음소거를 해제한 뒤 다시 눌러 주세요.')
   else settings()
   return
 }
 const existing=opening?.state()
 audio()
 if(!opening){notice('이 브라우저에서는 오프닝 음악을 재생할 수 없습니다.');return}
 if(['playing','loading','paused','retry'].includes(existing))opening.toggle()
 syncTheme()
}


function audio(){
 if(ac){if(ac.state==='suspended'||ac.state==='interrupted')ac.resume()?.catch(()=>{});return}
 if(!window.AudioContext||!window.AudioContext.prototype.createStereoPanner)return
 ac=new AudioContext();master=ac.createGain();master.gain.value=level();master.connect(ac.destination)
 buses={music:ac.createGain(),ambient:ac.createGain(),fx:ac.createGain()}
 for(const b of Object.values(buses))b.connect(master)
 refreshOptions()
 opening=createOpening(ac,buses.music,async()=>{
   const response=await fetch('assets/opening.mp3')
   if(!response.ok)throw Error('Opening soundtrack unavailable')
   return response.arrayBuffer()
 })
 syncTheme()
 setInterval(soundtrack,105)
 hiss=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);let a=hiss.getChannelData(0)
 for(let j=0;j<a.length;j++)a[j]=random()*2-1
 for(let [freq,v,q] of [[380,.24,.55],[5700,.037,3],[130,.38,2]]){
 let s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=hiss;s.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=v;s.connect(f).connect(g).connect(buses.ambient);s.start()}
 soundscape()
 setInterval(()=>{
 if(document.hidden)return
 mixScene()
 if(muted)return
 beat++;if(!fieldRecording&&beat%12===1){let pan=random()*1.8-.9,h=1400+random()*1100;for(let i=0;i<3;i++)note(h+i*230,i===2?h*.72:h*1.35,.056,.24,i*.17,'sine',pan,'ambient')}
 if(beat%5===2)for(let i=0;i<4;i++)note(4620,4740,.009,.065,i*.09,'sine',-.6,'ambient')
 if(mode!=='play')return
 if(beat%7===0&&type==='croc'){
   const source=objects[idx*2]?.p
   if(source)noise(385,.37,.71,0,1.6,clamp((source.position.x-x)*.44,-1,1))
 }

 },255)
}
document.addEventListener('pointerdown',e=>{
 if(!themeButton.contains(e.target))audio()
},true)
function chord(){[392,494,587,784].forEach((f,i)=>note(f,f,.21,.85,i*.12))}
function crash(){note(145,25,.8,.86);noise(160,1.8,1);noise(1100,.4,.5)}
function splash(){noise(480,.8,1);noise(2600,.3,.8,.1);note(170,65,.3,.48)}
function scream(){noise(650,.47,1.5);for(let j=0;j<4;j++)note(535+j*530,140+j*132,.18/(j+1),1.4,.07,'triangle')}
const dust=$('motes'),ctx=dust.getContext('2d'),motes=Array.from({length:72},()=>[random(),random(),random(),random()])
function fireflies(t){
 if(dust.width!==innerWidth||dust.height!==innerHeight){dust.width=innerWidth;dust.height=innerHeight}
 ctx.clearRect(0,0,innerWidth,innerHeight)
 for(let [x,y,s,p] of motes){ctx.globalAlpha=.22+.65*(sin(t*1.8+p*36)+1)/2;ctx.fillStyle='#ffdf72';ctx.shadowBlur=5;ctx.shadowColor='#ffb922';ctx.beginPath();ctx.arc(x*innerWidth+sin(t*.5+p*200)*16,(y*innerHeight+innerHeight-t*(4+s*10)%innerHeight)%innerHeight,s*1.8+.5,0,PI*2);ctx.fill()}
}
// Scene coordinates use positive course distance towards the horizon (-Z).
let forest,software=false,renderer,world,cam,land,hero,cage,door,captive,marker,water,mist,shadow,fire,sun
let seed=1
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rand()*a.length)]
const cube=new T.BoxGeometry(),coarse=new T.DodecahedronGeometry(.5),ball=new T.SphereGeometry(.5,14,10),compact=new T.SphereGeometry(.5,9,7),gem=new T.OctahedronGeometry(.5),tube=new T.CylinderGeometry(.5,.5,1,9),cone=new T.CylinderGeometry(.22,.5,1,8)
const mats=new Map()
function mat(c){if(c===undefined)throw Error(L);if(typeof c==='object')return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,flatShading:false,roughness:1}));return mats.get(c)}
function pos(o,x,y,s){o.position.set(x,y,-s);return o}
function group(parent,x=0,y=0,s=0){let g=pos(new T.Group(),x,y,s);parent.add(g);return g}
function mesh(parent,geo,c,x,y,s,w=1,h=1,l=1){let o=pos(new T.Mesh(geo,mat(c)),x,y,s);if(!o.material.transparent)o.layers.enable(1);o.scale.set(w,h,l);parent.add(o);return o}
const box=(p,...a)=>mesh(p,cube,...a),oval=(p,...a)=>mesh(p,p===land||p.userData.coarse?coarse:forest?.lite?compact:ball,...a)
function stick(p,c,x,y,z,X,Y,Z,r,taper=false){
 let v=new T.Vector3(X-x,Y-y,z-Z),o=mesh(p,taper?cone:tube,c,(x+X)/2,(y+Y)/2,(z+Z)/2,r,v.length(),r)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
}
const pipeline={}
let garbage=[]
// Merge geometry in the joint's local frame. Retain smooth vertex normals,
// material classes and shared indices so highlights travel across moving limbs.
function batch(root){
 if(!root.children.length)return
 const vertices=[],normals=[],colors=[],finish=[],indices=[]
 const v=new T.Vector3(),c=new T.Color()
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert()
 let creature=false
 for(let a=root;a;a=a.parent)if(a.userData.wild)creature=a
 root.traverse(o=>{
   if(!o.isMesh)return
   const m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)
   const nm=new T.Matrix3().getNormalMatrix(m)
   const g=o.geometry,a=g.attributes.position,b=g.index,n=g.attributes.normal
   const start=vertices.length/3
   c.copy(o.material.color).convertLinearToSRGB()
   let k=root.userData.scenery||root===land||root===door||root===cage?0:1
   if(creature)k=creature.userData.pelt?3:1
   else if(k&&c.r>.58&&c.g>.29&&c.b>.16&&c.g<c.r*.79)k=2
   if(root.userData.scales&&c.b<c.g&&c.g>c.r)k=5
   if((c.r>.91&&c.g>.59)||(creature&&c.r<.17&&c.g<.11))k=4
   k=o.userData.surface??k
   for(let j=0;j<a.count;j++){
     v.fromBufferAttribute(a,j).applyMatrix4(m);vertices.push(v.x,v.y,v.z)
     v.fromBufferAttribute(n,j).applyNormalMatrix(nm);normals.push(v.x,v.y,v.z)
     const tone=g.attributes.shade?.getX(j)??1
     colors.push(c.r*tone,c.g*tone,c.b*tone);finish.push(k)
   }
   for(let j=0;j<(b||a).count;j++)indices.push(start+(b?b.getX(j):j))
   // Short tapered tufts follow the ellipsoid normal and lean down in gravity.
   // Only near, fur-bearing animals get geometric strands.
   if(k===3&&creature.userData.strands&&g===ball&&o.scale.length()>.58){
     const axis=new T.Vector3(),dir=new T.Vector3(),q=new T.Vector3()
     const count=Math.min(4700,Math.floor(o.scale.lengthSq()*1230))
     for(let j=0;j<count;j++){
       const y=1-2*(j+.5)/count,r=sqrt(1-y*y),a=j*2.39996
       const jitter=.5+.5*sin(87.83*j)
       v.set(r*cos(a),y,r*sin(a))
       q.copy(v).multiplyScalar(.497).applyMatrix4(m)
       dir.copy(v).applyNormalMatrix(nm)
       axis.set(dir.z,0,-dir.x).normalize().multiplyScalar(.004+jitter*.005)
       const first=vertices.length/3
       for(let z=0;z<3;z++){
         let brightness=z===2?1.05+jitter*.14:.78+.15*jitter
         v.copy(q)
         if(z===2){
           v.addScaledVector(dir,.013+.023*jitter)
           v.y-=.019+jitter*.008
           v.z-=.01
         }else v.addScaledVector(axis,z===0?1:-1)
         vertices.push(v.x,v.y,v.z);normals.push(dir.x,dir.y,dir.z)
         colors.push(c.r*brightness,c.g*brightness,c.b*brightness)
         finish.push(3);indices.push(first+z)
       }
     }
   }
 })
 root.clear()
 const g=new T.BufferGeometry();g.setIndex(indices)
 for(const [name,values,size] of [['position',vertices,3],['normal',normals,3],['dye',colors,3],['finish',finish,1]])
   g.setAttribute(name,new T.Float32BufferAttribute(values,size))
 const merged=new T.Mesh(g,forest.optics.cloth)
 merged.layers.enable(1);root.add(merged);garbage.push(g)
}
// Elliptical cross sections give the explorer a continuous silhouette.
function sculpt(parent,color,rows,segments=20){
 const verts=[],indices=[]
 rows.forEach(([y,rx,rz,dz=0],j)=>{
   for(let k=0;k<segments;k++){
     const a=k*PI*2/segments
     verts.push(rx*cos(a),y,dz+rz*sin(a))
     if(j){
       const i=(j-1)*segments+k,next=(j-1)*segments+(k+1)%segments
       indices.push(i,i+segments,next,next,i+segments,next+segments)
     }
   }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setIndex(indices);g.computeVertexNormals()
 mesh(parent,g,color,0,0,0)
 return g
}
const leafGeom=new T.BufferGeometry()
leafGeom.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.46,.28,-.36,0,.48,-.48,.46,.28,-.36,-.31,.22,-.78,0,.37,-.76,.31,.22,-.78,0,.08,-1],3));leafGeom.setIndex([0,1,2,0,2,3,1,4,2,4,5,2,2,5,6,2,6,3,4,7,5,5,7,6]);leafGeom.computeVertexNormals()
const greens=[0x14614a,0x329541,0x82bd37,0x086347,0x67a92d,0x20873a]
function fern(x,y,s,size,n=9){
 for(let i=0;i<n;i++){let o=mesh(land,leafGeom,pick(greens),x,y,s,size*(.24+rand()*.38),size*(.6+rand()),size*(.6+rand()*.65));o.rotation.order='YXZ';o.rotation.y=i*2.4;o.rotation.x=rand()*.85}
 if(rand()<.28)for(let i=0;i<5;i++){let o=mesh(land,gem,i>2?0xffaf16:0xf13b17,x,y+size*(.5+i*.12),s,.24*size,.52*size,.23*size);o.rotation.z=i%2?.65:-.65}
}
const gold=new T.MeshBasicMaterial({color:0xffd546}),glow=new T.MeshBasicMaterial({color:0xfffac1}),dark=0x382017
function landscape(){
 seed=47+L*155+phase
 world=new T.Scene();let night=L>=20&&L<25
 world.background=new T.Color(night?0x4975a0:0xffedb0)
 world.fog=new T.FogExp2(night?0x285478:[0x88d3c8,0x6dbca5,0x9cbacc,0xf9b56b,0x285478,0xffcd82][L/5|0],night?.036:.028)
 world.add(new T.HemisphereLight(night?0x99cfff:0xfff5d5,0xb1a588,night?1.55:1.9))
 sun=new T.DirectionalLight(night?0x8ebaff:0xffe199,night?2:2.35);pos(sun,-12,21,4);world.add(sun)
 land=group(world)
 forest=createForest(T,world,L,end,lowDetail(),garbage,['survey','drums'].includes(trek?.leg.kind)?'delta':trek?.leg.team||trek?.leg.kind==='wildfire'?'partner':type,quality,pipeline)
 water=forest.water
 let geo=new T.BufferGeometry(),points=[]
 for(let i=0;i<340;i++)points.push(rand()*22-11,rand()*10,-rand()*(end+17))
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));let pm=new T.PointsMaterial({color:0xffef77,size:.063,transparent:true,opacity:.85})
 mist=new T.Points(geo,pm);world.add(mist);garbage.push(geo,pm)
}
// Chapter one. Static objects share the terrain batch.
let field={}
function glimmer(parent,scale,color){
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{tint:{value:new T.Color(color)}},
   vertexShader:'varying vec2 q; void main(){q=position.xy*2.;gl_Position=projectionMatrix*(modelViewMatrix*vec4(0.,0.,0.,1.)+vec4(position.xy*'+scale.toFixed(2)+',0.,0.));}',
   fragmentShader:'uniform vec3 tint;varying vec2 q;void main(){float d=length(q);gl_FragColor=vec4(tint,pow(max(0.,1.-d),2.)*.81);}'})
 const plane=new T.PlaneGeometry(1,1)
 garbage.push(plane,mat)
 return mesh(parent,plane,mat,0,0,0)
}
function fieldDetails(){
 field={wings:[]}
 if(type==='cliff')buildRim()
 if(L>4)return
 // Blue morphos scatter as Tom approaches. Separate left and right wings.
 for(let i=0;i<7;i++){
   const p=group(world),wings=[]
   for(const side of [-1,1]){
     const wing=group(p)
     for(const row of [-1,1]){
       const o=mesh(wing,gem,row>0?0x21bfee:0x246297,.087*side,0,row*.055,row>0?.2:.136,.029,.155)
       o.rotation.y=side*row*.36
       mesh(wing,gem,0xffe69b,.141*side,.01,row*.066,.043,.024,.031)
     }
     batch(wing);wings.push(wing)
   }
   field.wings.push({p,wings})
 }
 if(L===0){
   // Lashings mark the two clear stretches beyond the thorn clusters.
   for(const z of [4.35,9.4,13.45])for(const offset of [-.108,0,.108]){
     mesh(land,tube,offset?0x976128:0xf0bd54,0,-.55,z+offset,1.38,.076,1.38).rotation.x=PI/2
   }
   for(const d of [-1,1])for(const z of [5,9,13.1]){
     const a=1.52*d
     stick(land,0x4a3219,a,-1.44,z,a,.44,z,.155)
     for(let j=0;j<4;j++)mesh(land,tube,0xb7864a,a,.11+j*.06,z,.195,.049,.195)
     mesh(land,gem,0x47cca8,a,.51,z,.17,.3,.17)
   }
   const ring=new T.RingGeometry(.24,.292,32)
   garbage.push(ring)
   field.foot=mesh(world,ring,glow,0,.16,0)
   field.foot.rotation.x=-PI/2
 }else if(L===1){
   field.grip=glimmer(world,1.72,0xffd25a)
   for(const side of [-1,1]){
     for(let k=0;k<21;k++){
       const a=k*4.62,rad=2.65+1.64*sin(k*3.51)
       const xx=side*(2.34+rad*.61),z=5.45+k*.36
       mesh(land,tube,0x426b31,xx,-.77,z,.66,.038,.54).rotation.y=a
       if(k%4)continue
       for(let j=0;j<7;j++){
         const petal=oval(land,j%2?0xfbac9a:0xfce8bb,xx+.095*sin(j*.9),-.65,z+.095*cos(j*.9),.096,.22,.12)
         petal.rotation.set(.76*cos(j*.9),0,-.76*sin(j*.9))
       }
     }
   }
 }else if(L===2){
   // A working brass balance above the channel. Left cups show the
   // player's selection, the right holds the target counterweight.
   const z=7.3
   field.beam=scenery(0,3.83,z)
   stick(land,0x775032,-4.6,4.59,z,4.6,4.59,z,.45)
   stick(land,0xa98745,0,4.6,z,0,3.82,z,.19)
   for(const d of [-1,1]){
     const a=d*4.36
     mesh(land,tube,0x646655,a,1.58,z,1.1,5.57,1.1)
     for(let j=0;j<4;j++)mesh(land,tube,0xc49949,a,3.74+j*.24,z,1.29,.096,1.29)
     stick(field.beam,0xde9b38,0,0,0,2.55*d,0,0,.137)
     for(const k of [-1,1])stick(field.beam,0xa97432,2.36*d,0,0,2.36*d+.58*k,-1.23,0,.032)
     mesh(field.beam,tube,0xdf9835,2.36*d,-1.25,0,1.37,.135,1.37)
   }
   mesh(field.beam,gem,0x42cba0,0,0,-.114,.52,.67,.47)
   batch(field.beam)
 }
}
function moveDetails(){
 if(!field.wings)return
 for(let i=0;i<field.wings.length;i++){
   const {p,wings}=field.wings[i],z=1.45+i*1.62
   const a=t*1.28+i*3.5,flight=calm?0:ease((s-z+3.3)/3.2)
   pos(p,(i%2?1:-1)*(1.95+.57*cos(a)+flight*1.68),.84+.24*sin(1.52*a)+flight*2.03,z+.54*sin(a))
   p.rotation.y=a;wings[0].rotation.z=sin(t*18+i)*1.1;wings[1].rotation.z=-wings[0].rotation.z
 }
 if(field.foot){
   field.foot.visible=travel>0&&s>4&&s<end&&mode==='play'
   pos(field.foot,x,.174,s)
 }
 if(field.beam){
   const w=weights(),total=on.reduce((n,v,i)=>n+(v?w[i]:0),0)
   field.beam.rotation.z=idx===route.length?0:clamp((total-route[idx])*.065,-.24,.24)
 }
 if(field.grip){
   field.grip.visible=!!combo&&state==='walk'&&s<end&&mode==='play'
   field.grip.position.copy(objects[0].grip)
 }
 if(field.beacon){
   const shift=(L===13||L===27)&&state==='hang'
   pos(field.beacon,shift?-1.36:clamp(x,-1.72,1.72),-.24,end-.68)
   field.beacon.visible=(shift&&x>-.85)||(run>=4&&s<4.2&&abs(x)<1.72&&!objects[0]?.blocked)
 }
}

function explorer(){
 return createExplorer({T,world,group,mesh,oval,stick,batch,skinMaterial:forest.optics.cloth,garbage,makeHead,giftLeaf,leaf:!!stars[4]})
}
// The rescue partner has an independent neck, hands and jacket silhouette.
function guide(parent,x,s){
 const p=group(parent,x,0,s),b=group(p),head=group(p,0,1.61)
 const skin=0xc8875e,hair=0x542812,shirt=0xe0b569,leather=0x4c2d20,green=0x0d8274
 p.body=b;p.neck=head;p.limbs=[]
 sculpt(head,skin,[[-.016,.049,.074,-.07],[.027,.107,.12,-.058],[.113,.16,.164,-.033],
  [.19,.171,.169,-.024],[.249,.17,.16,-.02],[.29,.135,.129]],24)
 oval(b,skin,0,1.578,.018,.196,.276,.201)
 oval(head,hair,0,.26,-.021,.406,.376,.405)
 oval(head,hair,0,.192,-.176,.284,.29,.269)
 oval(head,skin,0,.131,.188,.05,.095,.064)
 oval(head,0xac6051,0,.113,.209,.052,.038,.033)
 oval(head,0x922e28,0,.066,.199,.098,.021,.017)
 sculpt(b,shirt,[[.883,.263,.197],[.987,.222,.162],[1.083,.218,.17],[1.178,.223,.165],
  [1.31,.276,.203,-.021],[1.42,.309,.192],[1.495,.352,.143],[1.542,.171,.128],[1.55,.105,.123]])
 mesh(b,tube,leather,0,.993,0,.49,.092,.365)
 box(b,0xbf8741,0,.991,.184,.15,.082,.029)
 box(b,leather,0,.991,.199,.098,.047,.012)
 oval(b,0x423525,0,.903,0,.555,.344,.402)
 for(let i=0;i<4;i++)oval(b,leather,0,1.075+.067*i,.176+.013*i,.023,.023,.023)
 for(let i=0;i<3;i++){
   const scarf=new T.TorusGeometry(.131+.009*i,.037,7,24)
   const o=mesh(b,scarf,i===1?0x006d65:green,0,1.541-i*.024,.02,1.37,1,1)
   o.rotation.x=PI/2-.16;o.rotation.y=i*.074
 }
 for(const a of [-1,1]){
   oval(head,skin,a*.152,.113,.009,.055,.126,.086)
   oval(head,0xf9c04e,a*.161,.052,.026,.036,.077,.042)
   oval(head,0xffead6,a*.071,.162,.177,.088,.044,.026)
   oval(head,0x30211a,a*.071,.162,.191,.044,.046,.022)
   oval(head,0xffffe2,a*.063,.172,.205,.014,.014,.012)
   oval(head,hair,a*.073,.209,.173,.101,.019,.022).rotation.z=a*.082
   for(let j=0;j<6;j++){
     const strand=oval(head,j%2?hair:0x693619,a*(.115+j*.011),.324-.02*j,.096-.024*j,.112,.249,.195)
     strand.rotation.z=a*(.81-.091*j)
   }
   oval(head,hair,a*.163,.171,.015,.065,.27,.14)
   stick(b,green,0,1.372,.23,a*.165,1.547,.114,.074)
   stick(b,0x95572f,a*.235,1.478,.09,a*.176,1.096,.121,.034)
   box(b,0xab7131,a*.143,1.284,.198,.128,.126,.026)
   box(b,shirt,a*.143,1.321,.209,.145,.063,.026)
   oval(b,leather,a*.143,1.305,.227,.022,.022,.016)
   const arm=group(p,a*.321,1.438,0),leg=group(p,a*.129,.859,0)
   p.limbs.push(arm,leg)
   sculpt(arm,shirt,[[-.31,.094,.097],[-.259,.106,.105],[-.225,.096,.103],[-.091,.104,.117],[0,.108,.115],[.056,.084,.081],[.077,.036,.04]],16)
   mesh(arm,tube,0xdfcc96,0,-.28,0,.221,.094,.232)
   sculpt(arm,skin,[[-.627,.055,.052,-.071],[-.525,.068,.068,-.043],[-.411,.084,.082,-.012],[-.303,.071,.076]],16)
   mesh(arm,tube,leather,0,-.58,.059,.139,.051,.154)
   oval(arm,skin,0,-.677,.079,.108,.151,.144)
   oval(arm,skin,-a*.046,-.69,.116,.048,.106,.078)
   for(let j=0;j<4;j++)oval(arm,skin,0,-.756,.025+.031*j,.054,.124,.031)
   sculpt(leg,0x534832,[[-.562,.089,.088],[-.44,.112,.114],[-.38,.106,.111],[-.27,.119,.128],[-.116,.137,.167],[.04,.123,.147]])
   mesh(leg,tube,leather,0,-.627,0,.198,.325,.22)
   mesh(leg,tube,0x7d4a26,0,-.498,0,.213,.075,.229)
   oval(leg,leather,0,-.77,.056,.206,.169,.365)
   for(const limb of [arm,leg])batch(limb)
 }
 mesh(b,gem,0xffcb5b,0,1.391,.248,.083,.113,.042)
 batch(b);batch(head)
 return p
}
function human(parent,x,s,look){
 if(look===true)return guide(parent,x,s)
 let foe=look==='foe'
 let p=group(parent,x,0,s),skin=foe?0xc98f6b:0xb96136,hair=foe?0x2b2118:0x241719,top=foe?0x66704a:skin
 p.body=group(p);p.limbs=[]
 let b=p.body
 mesh(b,cone,top,0,1.19,0,.76,.69,.47).rotation.z=PI
 oval(b,top,0,1.4,0,.88,.47,.53);oval(b,skin,0,1.78,0,.48,.56,.48)
 oval(b,hair,0,1.91,-.04,.56,.45,.55)
 for(let i=-2;i<=2;i++)oval(b,hair,i*.104,1.72,-.16,.19,.59-abs(i)*.06,.24).rotation.z=i*.12
 box(b,0x573020,0,1.24,-.245,.115,.89,.065).rotation.z=-.77
 box(b,0xdf9c40,.08,1.33,-.293,.14,.14,.04).rotation.z=-.77
 oval(b,0x552d20,0,.86,0,.71,.46,.54)
 mesh(b,tube,foe?0x3a2c1c:0xd8320d,0,.99,0,.68,.16,.54)
 p.sash=box(b,foe?0x3a2c1c:0xf14b12,-.39,.9,-.24,.16,.68,.07);p.sash.rotation.z=-.68
 for(let a of [-1,1]){
 let arm=group(b,a*.425,1.45,0),leg=group(b,a*.177,.84,0)
 p.limbs.push(arm,leg)
 oval(arm,top,0,-.12,0,.315,.42,.32);oval(arm,skin,0,-.4,.046,.235,.48,.24)
 mesh(arm,tube,0x4e2a18,0,-.54,.072,.23,.186,.23)
 oval(arm,skin,0,-.71,.08,.21,.27,.22)
 mesh(leg,cone,0x512f1c,0,-.16,0,.43,.48,.37).rotation.z=PI
 oval(leg,foe?0x4b5236:skin,0,-.52,0,.236,.62,.26);oval(leg,0x593318,0,-.76,.075,.27,.22,.44)
 }
 return p
}
let fauna=[]
// Every rescued species gets its own silhouette on top of the shared body.
const sizes=[.9,.85,.8,1,1.3,.95,.8,.85,1.05,1,.75,.95,1.05,.7,1.05,1.15,.6,1.1,.6,.8,.9,1.15,1,.9,1.3,1.38,.8,1.05,1.3]
function beast(parent,x,s,n,distant=false,patrol=false){
 let p=group(parent,x,0,s),c=[0xb56b2e,0x93694c,0xf0511d,0xc99a61,0x87919c,0x9e6648,0x875132,0x477e41,0xca8032,0x667078,0x624033,0x885831,0xe7a339,0x8a6443,0xbabcc1,0x402b21,0x996137,0x48454b,0xdd9e43,0xbd4816,0xff7c8a,0x878198,0xbf8838,0x438949,0x5a4532,0x74828a,0xdf4a19,0x30251e,0x423b36][n],g=group(p),is=(...l)=>l.includes(n)
 let bird=is(2,10,11,20),ele=is(4,25),cat=is(12,14,22,27),pale=0xf3ead2,ink=0x24170e
 g.scale.setScalar(sizes[n]);if(n===7)g.scale.y*=.72;if(n===20)g.position.y=.55
 p.userData.wild=true
 p.userData.pelt=!bird&&!ele&&!is(1,7,21,23,24)
 p.userData.strands=p.userData.pelt&&!distant&&!forest.lite&&(mode==='gallery'||parent===cage)
 const primate=is(0,5,16,18,19,28),bones=[],legs=[],wings=[]
 // Author the meshes in a shared coordinate system, then bake each rigid part around its joint.
 function pivot(X,Y,Z){
   const part=group(g,X,Y,Z),shape=group(part,-X,-Y,-Z)
   shape.userData.coarse=distant;bones.push(shape);shape.joint=part
   return shape
 }
 const body=pivot(0,.4,0),face=pivot(0,.91,-.25),eyes=pivot(0,1.1,-.8),tail=pivot(0,.58,.439)
 const focus=!distant&&(mode==='gallery'||parent===cage)
 const heroAnimal=is(0,4,6,9,19,26),apeKid=is(0,19)
 const ears=[],tailRings=[],paws=[]
 let snout,leaf,drop,jaw,throat,howlSide=0
 // Separate the iris, dark upper lid and two highlights, all in the blinking joint.
 function eye(a,X,Y,Z,W,H){
   const side=a*X
   oval(eyes,0x271914,side,Y,Z,W,H,.092)
   oval(eyes,n===9?0xc58434:0x824422,side,Y-.011,Z-.018,W*.84,H*.86,.086)
   oval(eyes,0x160f14,side-a*.003,Y+.007,Z-.036,W*.73,H*.72,.075)
   oval(eyes,0xfffdf2,side-.017,Y+.028,Z-.074,W*.31,H*.26,.027)
   if(focus)oval(eyes,0xffdeac,side+.024,Y-.027,Z-.072,.016,.016,.015)
 }
 function ear(a,X,Y,Z){
   const panel=pivot(X,Y,Z)
   ears.push([panel,a])
   if(ele){
     const right=n===4&&a===1
     oval(panel,c,a*.596,1.158,-.39,.83,right?.846:.96,.249).rotation.z=-a*.19
     oval(panel,0xa57171,a*.637,1.157,-.491,.597,right?.618:.735,.111).rotation.z=-a*.258
     oval(panel,0xcb8c7e,a*.6,1.141,-.522,.353,.451,.079)
     if(right)oval(panel,0x8393aa,.771,1.429,-.488,.389,.194,.166).rotation.z=-.51
   }else if(n===9||n===26){
     const wolf=n===9,shade=wolf?0x343844:pale
     const h=wolf?.493:.36
     mesh(panel,cone,shade,a*.33,1.412,-.357,.376,h,.309).rotation.z=-a*.35
     mesh(panel,cone,wolf?0x8d5955:0x5e2b1a,a*.346,1.417,-.45,.244,h*.71,.18).rotation.z=-a*.35
     oval(panel,shade,a*.398,1.412+h*.417,-.357,.196,.201,.163)
     if(wolf&&(parent===cage||mode==='gallery'||L===29)&&a<0)oval(panel,pale,-.42,1.637,-.385,.185,.209,.171).rotation.z=.35
   }else{
     const X=a*(n===6?.424:.438),Y=n===6?1.253:1.099
     oval(panel,c,X,Y,-.366,.31,.315,.211)
     oval(panel,apeKid?0x903f32:0x44211d,X,Y,-.424,.202,.197,.118)
   }
 }
 oval(body,c,0,.58,0,ele?1.15:n===6?.766:.96,n===9?1:.9,cat||ele||is(9,6)?1.38:1.14)
 if(n!==20)oval(face,c,0,1,-.42,apeKid||n===26?1.02:n===6?.987:.91,apeKid?.981:n===6?.808:.87,.78)
 if(apeKid){
   // The gibbon wears a pale wreath; Darae's peach face has tufts of russet hair.
   oval(face,n===0?0xffe0a3:0x913617,0,1.035,-.621,.923,.838,.446)
   oval(face,n===0?0x4a2d25:0xf3a774,0,1.042,-.68,.807,.71,.399)
   oval(face,n===0?0xad6740:0xf7b684,0,.912,-.814,.528,.342,.23)
   for(let k=-2;k<=2;k++)oval(face,k%2?c:n===0?0xd18038:0xf26b1c,k*.043,1.465-.011*k*k,-.404,.108,.281,.132).rotation.z=-.39+.125*k
 }else if(n===6){
   oval(face,0xf4ce99,0,.979,-.674,.898,.531,.326)
   oval(body,0xf2d59f,0,.61,-.511,.641,.718,.356)
 }else if(n===9){
   if(patrol){
     // Only the guard has a hinged jaw. Keep the nose on the skull and
     // span the opening with a dark palate anchored at the same hinge.
     jaw=pivot(0,.85,-.655);throat=pivot(0,.85,-.655)
     face.joint.name='wolfNeck';jaw.joint.name='wolfJaw'
     oval(face,0xaeb9b7,0,.946,-.809,.434,.248,.591)
     oval(face,pale,0,.891,-.91,.384,.121,.351)
     oval(face,0x212024,0,1.002,-1.065,.237,.146,.17)
     oval(face,0x27222e,0,.847,-.911,.348,.047,.345)
     oval(throat,0x321824,0,.85,-.798,.308,.061,.316)
     for(const side of [-1,1]){
       // A small ivory canine and the eyelid drawn behind each iris.
       mesh(face,cone,pale,.123*side,.821,-.961,.047,.081,.051).rotation.x=PI
       for(const sign of [-1,1])stick(face,0x201b24,.203*side,1.087,-.788,.203*side+.063*sign,1.109,-.775,.023)
     }
     oval(jaw,pale,0,.783,-.868,.329,.115,.399)
     oval(jaw,0x2d1928,0,.822,-.881,.323,.051,.374)
     oval(jaw,0xd16366,0,.844,-.9,.221,.045,.279)
   }else{
     oval(face,0xaeb9b7,0,.93,-.764,.413,.283,.52)
     oval(face,0x212024,0,.978,-.995,.235,.146,.132)
     oval(face,pale,0,.832,-.91,.338,.122,.212)
   }
   oval(body,0xdedacb,0,.71,-.535,.714,.795,.371)
 }else if(n===26){
   oval(face,pale,0,.949,-.762,.511,.358,.249)
   oval(body,0x3c201e,0,.532,-.334,.884,.716,.692)
 }else if(n!==20&&!ele)oval(face,n===2?0xff9a1c:bird?0xffbc23:0xe8b27c,0,.89,-.73,n===21?.86:.53,n===21?.5:.31,bird?(n===2?.95:.63):n===21?.5:.29)
 for(let a of [-1,1]){
 if(apeKid){
   ear(a,a*.385,1.067,-.36)
   eye(a,.171,1.086,-.85,.173,.187)
   oval(face,n===0?0xffcb84:0xc3502d,a*.186,1.241,-.799,.146,.044,.047).rotation.z=-a*.211
   oval(face,0x522a21,a*.047,.984,-.92,.05,.031,.025).rotation.z=a*.31
   oval(face,0xf78c66,a*.248,.945,-.837,.147,.062,.043)
 }else if(ele){
   ear(a,a*.351,1.21,-.36)
   oval(face,c,a*.212,1.078,-.665,.306,.286,.276)
   oval(face,0x58606b,a*.231,1.105,-.758,.19,.17,.094)
   eye(a,.231,1.099,-.784,.158,.175)
   oval(face,0x525369,a*.229,1.239,-.688,.167,.038,.051).rotation.z=-a*.239
   for(let k=0;k<3;k++)oval(face,0xd99788,a*(.253+.033*k),.983+.021*sin(k*3),-.744+.021*k,.034,.034,.029)
 }else if(n===6||n===26){
   ear(a,a*.359,1.226,-.36)
   if(n===26){
     oval(face,0x7c311d,a*.22,1.035,-.694,.251,.339,.127).rotation.z=a*.39
     oval(face,pale,a*.349,1.028,-.643,.195,.439,.152).rotation.z=-a*.55
     oval(face,pale,a*.185,1.24,-.693,.19,.093,.071).rotation.z=-a*.27
   }
   eye(a,.205,1.092,-.795,.137,.156)
   oval(face,pale,a*.104,.943,-.823,.273,.187,.177)
   oval(face,n===26?0xcc5737:0xec9875,a*.303,.961,-.764,.136,.056,.03)
   for(let m=0;m<3;m++)stick(face,pale,a*.164,.93,-.869,a*.49,.97-m*.073,-.884,.009)
 }else if(n===9){
   ear(a,a*.292,1.259,-.369)
   for(let j=0;j<3;j++)oval(face,j===2?0xc0c7c2:0x7b8a98,a*(.329+.039*j),1.04-.084*j,-.486,.179,.45,.247).rotation.z=a*.739
   oval(face,0x323c4b,a*.202,1.097,-.717,.236,.204,.111)
   eye(a,.203,1.097,-.782,.128,.139)
   oval(face,pale,a*.199,1.234,-.706,.199,.065,.068).rotation.z=a*.29
   for(let j=0;j<4;j++)oval(body,j%2?pale:0x9caaae,a*(.082+.059*j),.668+.05*j,-.631,.172,.652,.154).rotation.z=-a*.37
 }else if(n!==20){
   if(primate||is(13,15))oval(face,n===5?0x482d1d:n===28?0x30261f:pale,a*.19,1.087,-.695,.34,.347,.209)
   if(n!==16)eye(a,.19,1.1,-.798,.128,.151)
   if(!bird&&!is(17,7,23,1)){
     oval(face,n===28?0x593f35:0xffdaae,a*.102,.905,-.813,.267,.216,.19)
     if(cat)for(let m=0;m<3;m++)stick(face,pale,a*.164,.92,-.869,a*.49,.97-m*.073,-.884,.012)
   }
   if(n===10||cat){
     mesh(face,cone,c,a*.298,1.398,-.36,.356,.34,.24).rotation.z=-a*.27
     mesh(face,cone,0x944c3c,a*.302,1.389,-.438,.21,.236,.132).rotation.z=-a*.27
   }else if(!bird&&!is(1,7,23))oval(face,n===18?pale:c,a*(n===18?.5:.4),1.2,-.36,is(16,18)?.38:n===21?.18:.26,n===16?.45:.35,.24)
 }
 if(bird){
   const wing=pivot(a*.35,.82,0)
   wings.push(wing)
   oval(wing,n===11?0x543221:n===10?0x3d1f16:c,a*.55,.68,0,.34,.63,1.15)
   for(let j=0;j<6;j++)oval(wing,n===20?0x25201e:n===2?0x292325:0x46271b,a*(.53+.042*j),.57-j*.034,.52-j*.134,.16,.22,.88).rotation.x=.32
 }
 if(is(3,8))stick(face,0xe0c99d,a*.25,1.21,-.34,a*.39,1.82,-.23,.105,true)
 if(n===8)for(let k of [.35,.7])stick(face,0xe0c99d,a*(.25+.14*k),1.21+.61*k,-.32,a*(.5+.2*k),1.5+.6*k,-.5,.07,true)
 if(n===24)stick(face,0x3b3129,a*.28,1.3,-.34,a*.95,1.62,-.3,.17,true)
 if(n===25)stick(face,pale,a*.2,.82,-.78,a*.3,.42,-1.1,.09,true)
 for(const z of [-.28,.28]){
   if((bird||primate)&&z<0||n===23)continue
   if(n===6&&z<0){
     const paw=pivot(a*.302,.692,-.297)
     oval(paw,c,a*.315,.451,-.386,.197,.575,.238).rotation.x=-.35
     oval(paw,0x562d20,a*.29,.216,-.533,.203,.205,.205)
     for(let k=-1;k<=1;k++)oval(paw,0xac6234,a*(.29+k*.051),.145,-.566,.063,.132,.079)
     paws.push([paw,a])
     continue
   }
   const leg=pivot(a*(bird?.16:.26),.46,z)
   legs.push([leg,a*(z<0?-1:1)])
   const ankle=bird?a*.16:a*.26,coat=n===26?0x41271d:c
   const toe=n===20?-.55/sizes[n]:0
   stick(leg,bird?0xf59b55:coat,ankle,.47,z,ankle,toe+.09,z-.08,bird?.072:ele?.326:.21)
   if(!bird)oval(leg,coat,ankle,.32,z,.31,.46,.32)
   oval(leg,bird?0xe6853a:is(3,8,24)?ink:ele?0x74737b:coat,ankle,toe+.096,z-.134,bird?.13:.29,.174,.38)
   if(!bird&&!is(3,8,24))for(let k=-1;k<=1;k++)oval(leg,ele?pale:0x583924,ankle+k*.069,toe+.071,z-.28,.064,.068,.075)
 }
 if(primate){
   const arm=pivot(a*.378,.957,-.12)
   legs.push([arm,-a])
   const r=n===28?.39:is(16,18)?.15:.254
   stick(arm,c,a*.38,.96,-.12,a*.63,.53,-.25,r)
   oval(arm,c,a*.59,.62,-.21,r*1.27,.52,r*1.24)
   stick(arm,c,a*.63,.54,-.25,a*.67,.14,-.39,r)
   oval(arm,n===5?pale:apeKid?0x67352a:ink,a*.67,.124,-.44,r,.20,r*1.22)
   if(apeKid){
     for(let k=-1;k<=1;k++)oval(arm,0x74392a,a*(.672+.065*k),.078,-.532,.078,.154,.098)
     oval(arm,0x582a1d,a*.578,.161,-.549,.085,.158,.111).rotation.z=-a*.43
   }
 }
 if(cat&&n!==27)for(let j=0;j<4;j++)oval(body,n===14?0x4d5157:0x2a1c12,a*(.45-.1*(j%2)),.62+.22*(j%2),-.3+j*.22,.14,.16,.16)
 if(n===16){oval(face,0xffd23a,a*.21,1.12,-.76,.3,.3,.12);oval(eyes,ink,a*.21,1.12,-.836,.155,.155,.077);oval(eyes,pale,a*.19,1.161,-.88,.056,.056,.026)}

 if(n===23){
   const fin=pivot(a*.38,.38,-.22);wings.push(fin)
   oval(fin,c,a*.66,.36,-.2,.7,.12,.42)
   oval(body,c,a*.364,.19,.53,.39,.16,.52)
 }
 }
 if(n===4){
   leaf=pivot(-.34,1.446,-.541)
   giftLeaf(leaf,-.34,1.446,-.541,1.03)
   for(let j=-1;j<=1;j++)oval(face,0x48423c,.049*j,1.411,-.48,.069,.245,.063).rotation.z=.21*j-.25
 }
 if(apeKid||is(6,26)){
   const Z=apeKid?-.927:-.898
   for(const a of [-1,1]){
     stick(face,0x592824,0,.863,Z,a*.069,.867,Z+.004,.016)
     stick(face,0x592824,a*.069,.867,Z+.004,a*.106,.894,Z,.015)
   }
 }
 if(n===6&&focus){
   drop=pivot(0,1.067,-.979)
   oval(drop,0x78eee8,0,1.067,-.979,.097,.109,.097)
   oval(drop,0xffffff,-.016,1.09,-1.012,.033,.035,.036)
 }
 if(ele){
   snout=pivot(0,1.01,-.747)
   oval(face,c,0,1.022,-.726,.367,.384,.295)
   for(let j=0;j<12;j++){
     const f=j/11
     oval(snout,c,0,1.014-.72*f,-.772-.21*f-.17*f**5,.308-.159*f,.215-.067*f,.23-.072*f)
   }
   for(const side of [-1,1])oval(snout,0x50505d,side*.036,.291,-1.217,.036,.05,.03)
 }else if(n===17){
   snout=pivot(0,.968,-.84)
   for(let j=0;j<4;j++)oval(snout,c,0,.96-.09*j,-.87-.03*j-.018*(j-4)**2*.27,.302-j*.017,.25,.24)
 }
 // Tails: long for cats and small monkeys, bushy for wolf and red panda, thick for the swimmers and reptiles.
 if(cat&&n!==14||is(16,18))stick(tail,c,0,.7,.5,.3,cat?1.25:.3,1.55,is(16,18)?.09:.17,true)
 if(n===26&&focus){
   // Each ring follows the preceding section around the hip, then up across the muzzle.
   for(let j=0;j<12;j++){
     const ring=pivot(0,.58,.439)
     const width=.345+.171*sin(PI*j/13)
     oval(ring,j===11?0xffdfa3:j%2?0x822f14:0xe96421,0,.58,.439,width,width,.415)
     tailRings.push(ring)
   }
 }else if(is(9,14,26))for(let j=0;j<4;j++)oval(tail,n===26&&j%2?0x5a2412:j===3?pale:c,0,.72+j*.06,.62+j*.24,.42-j*.04,.42-j*.04,.4)
 if(n===6)oval(tail,c,0,.41,.91,.47,.167,1.36).rotation.x=.22
 if(is(1,7))stick(tail,c,0,.45,.4,0,.14,n===6?1.55:2,.85,true)
 if(n===1)for(let j=0;j<6;j++)for(let k=-2;k<=2;k++){
 const part=j>3?tail:body
 mesh(part,gem,(j+k)%2?0xb48856:0x734937,k*.174,1.037-abs(j-1)*.089-k*k*.039,-.27+j*.208,.31,.233,.429)
 }
 if(n===2)oval(face,0xffd13d,0,1.14,-.78,.2,.24,.56)
 if(n===11)oval(face,pale,0,1.27,-.4,.72,.4,.66)
 if(n===15)oval(body,0xf2c46a,0,.72,-.52,.52,.2,.2)
 if(n===17){oval(body,pale,0,.68,.2,1,.88,.8)}
 if(n===20){stick(face,c,0,1.1,-.45,0,1.6,-.62,.2);oval(face,c,0,1.66,-.66,.4,.38,.42);for(const a of [-1,1])oval(face,ink,a*.128,1.71,-.79,.061,.064,.056);oval(face,ink,0,1.55,-.93,.16,.2,.32);oval(face,0xfb89a2,0,.8,-.36,.3,.39,.38)}
 if(n===23)oval(body,0x2f6e3c,0,.78,.06,1.3,.6,1.42)
 if(n===28)oval(body,0xb9bcc0,0,.88,.28,.8,.5,.7)

 if(!bird&&!ele&&!apeKid&&!is(9,17,23,7,1))oval(face,cat?0x573126:ink,0,.994,-.886,.176,.123,.096)
 if(n===23)for(let j=0;j<6;j++)oval(body,0x846732,.359*cos(j*PI/3),1.005,.39*sin(j*PI/3),.35,.1,.366)
 if(n===7)for(let i=0;i<9;i++)mesh(body,gem,0xb2bc47,0,1.063-i*.026,-.28+i*.122,.166,.19,.21)
 if(n===8||n===13)for(let j=0;j<7;j++)for(let a of [-1,1])oval(body,pale,a*.405,.79+.059*sin(j*2),-.26+j*.09,.078,.065,.08)
 if(distant){batch(p);return p}
 for(let part of bones)batch(part)
 face.joint.attach(eyes.joint)
 if(snout)face.joint.attach(snout.joint)
 for(const [ear] of ears)face.joint.attach(ear.joint)
 for(const part of [leaf,drop,jaw,throat])if(part)face.joint.attach(part.joint)
 p.signature=[
   'Tom을 따라 이마를 닦다가 두 눈까지 가려 버려요.','고개를 숙여 등 비늘을 자랑해요.','부리를 두 번 까딱이고 날개를 활짝 펴요.',
   '앞발로 땅을 고르며 한 번 더 뛰어오를 준비를 해요.','두 번 톡톡, 살짝 망설이다 한 번 더. 접힌 귀가 팔랑여요.',
   '천천히 한 팔을 들어 인사를 건네요.','두 볼을 씻고 코끝에 남은 물방울을 바라봐요.','몸을 낮추고 긴 꼬리로 파도를 그려요.',
   '귀를 쫑긋 세우고 소리 나는 곳을 찾아요.','돌아보니 왼쪽 귀가 하얀 서리예요.','양 날개를 번갈아 펼쳐 몸을 풀어요.',
   '날개를 펴고 기류를 살펴요.','허리를 낮추고 앞발을 쭉 뻗어요.','두 앞발을 모으고 꾸벅 인사해요.',
   '고개를 갸웃하며 꼬리를 살랑여요.','앞발로 가슴의 황금빛 무늬를 가려요.','눈을 동그랗게 뜨고 주위를 살펴요.',
   '코를 쭉 뻗어 낯선 냄새를 맡아요.','두 팔을 뻗으며 반갑게 맞아 줘요.','수줍게 볼을 감싸다 한 손을 흔들어요.',
   '고개를 갸웃하고 날개를 살짝 펴요.','턱을 치켜들고 콧구멍을 내밀어요.','꼬리를 세우고 주위를 살펴요.',
   '앞지느러미로 물살을 가르듯 저어요.','큰 뿔을 내밀며 고개를 힘차게 흔들어요.','아기에게 화답하듯 귀를 흔들고 코를 들어요.',
   '꼬리에 숨어 있다가 한쪽 눈을 빼꼼 내밀어요.','발소리를 죽이고 몸을 낮춰요.','양팔로 가슴을 번갈아 두드려요.'
 ][n]
 p.species=n;p.trunk=snout?.joint;p.tailBone=tail.joint;p.head=face.joint
 if(n===0)p.arms=legs.filter(([arm])=>arm.joint.position.y>.8).map(([arm])=>arm.joint)
 const ray=new T.Vector3(),tip=new T.Vector3(),turn=new T.Quaternion()
 p.pose=(time,move=0)=>{
   const call=jaw?clamp(p.howl||0,0,1):0
   if(jaw)move*=1-call
   const u=time+n*.63,cycle=sin(time*(bird?12:ele?6:10))
   const gallery=mode==='gallery',free=p===captive&&mode==='rescue'
   const greet=p.greetedAt!==undefined
   const scene=gallery?fieldTime%5:free&&n?clamp((st-.78)*2.08,0,2.55):greet?clamp((t-p.greetedAt)*2.4,0,2.55):0
   const pulse=(a,b,d,e)=>ease((scene-a)/(b-a))*(1-ease((scene-d)/(e-d)))
   const beat=pulse(.15,.82,1.53,2.41),late=pulse(.39,1.12,1.75,2.47)
   const breath=sin(u*3.6),look=sin(u*1.6)*sin(u*.69)*(1-.91*beat)
   if(free&&heroAnimal)move*=1-.93*beat
   g.position.y=(n===20?.55:0)+.015*(1+breath)+move*abs(cycle)*(bird?.092:.069)
   body.joint.scale.y=1+breath*.027
   face.joint.rotation.y=.36*look
   face.joint.rotation.x=.064*breath+(n===9?.29*Math.max(0,sin(u*1.7))**6:.025)+move*.093*cycle
   eyes.joint.scale.y=1-.91*max(0,cos((u+.47)*2.1))**92*(gallery?ease((fieldTime-.25)/.31):1)
   if(snout)snout.joint.rotation.x=.24*sin(u*2.8)+.42*move+
     (ele&&p===captive&&mode==='rescue'?.36*max(0,sin((st-.61)*20.27))**3:0)
   tail.joint.rotation.y=(cat?.62:.33)*sin(u*3.2)
   tail.joint.rotation.x=.123*sin(u*3.8)
   for(const [leg,sign] of legs)leg.joint.rotation.x=sign*(move*.59*cycle+(primate?.16:.038)*breath)
   const nod=.5-.5*cos(4*PI*scene/2.4)
   const tilt=sin(scene*5.43)*beat
   face.joint.rotation.z=.099*tilt
   for(const [part,a] of ears){
     const flutter=ele?.36:.23
     part.joint.rotation.y=a*(.089*sin(u*3+a*.54)+flutter*tilt)
     part.joint.rotation.z=a*(.05+.042*sin(u*2.32+a*.55)+.12*late)
   }
   if(leaf)leaf.joint.rotation.z=.075*sin(4*u)+.28*tilt
   if(ele&&free){
     const unfold=ease((st-2.76)/.115)*(1-ease((st-2.875)/.125))
     for(const [part,a] of ears)part.joint.rotation.y+=a*.53*unfold
     if(leaf)leaf.joint.rotation.z+=.41*sin(18*(st-2.76))*ease((st-2.76)/.19)
   }
   if(ele&&(gallery||greet)){
     const taps=pulse(.14,.37,.4,.62)+pulse(.63,.86,.9,1.08)+pulse(1.6,1.94,2,2.33)
     snout.joint.rotation.x=-.23-.94*beat+.43*taps
     face.joint.rotation.z=.17*pulse(.98,1.33,1.56,1.92)
   }
   if(n===0||n===19){
     for(const [arm,sign] of legs)if(arm.joint.position.y>.8){
       const wave=n===19&&sign===1
       const hand=wave?late:sign<0?beat:late
       arm.joint.rotation.y=arm.joint.rotation.z=0
       if(hand>0){
         const a=-sign
         const height=wave?.48+.17*sin(scene*14):n===0?.122:-.063
         const target=wave?-.17:n===0?.228:.061
         const goal=face.joint.localToWorld(tip.set(a*(.378-target),height+.047,.644))
         g.worldToLocal(goal).sub(arm.joint.position)
         const rest=ray.set(a*.292,-.833,.32)
         arm.joint.quaternion.slerp(turn.setFromUnitVectors(rest.normalize(),goal.normalize()),hand)
       }
     }
     face.joint.rotation.z=.154*tilt
   }
   if(n===6){
     const wash=pulse(.11,.73,1.12,1.64),peek=pulse(1.11,1.63,2.01,2.36)
     for(const [paw,a] of paws){
       paw.joint.rotation.x=-wash*(1.84+.279*sin(scene*14+a*.51))+.12*sin(3*u)
       paw.joint.rotation.y=-a*wash*.11
       paw.joint.scale.setScalar(1+.23*wash)
     }
     if(drop){
       drop.joint.visible=gallery||free
       drop.joint.position.y=.157+.05*wash+.28*pulse(1.87,2.11,2.12,2.37)
       drop.joint.scale.setScalar(.68+.51*peek)
     }
     eyes.joint.scale.x=1-.15*peek
     eyes.joint.scale.y*=1-.82*wash
     face.joint.rotation.x+=.13*wash-.22*peek
   }
   if(n===9){
     face.joint.rotation.y-=1.28*beat
     face.joint.rotation.x-=.31*late
     tail.joint.rotation.y+=.48*tilt
     if(jaw){
       // Plant the paws and turn towards the path. Hold that direction
       // even when the patrol crosses the centre of the boardwalk.
       if(!call)howlSide=0
       else if(!howlSide)howlSide=p.position.x>0?-1:1
       const open=ease((call-.14)/.86),voice=sin(time*16)
       g.rotation.y=howlSide*.74*call
       body.joint.rotation.x=-.135*call
       body.joint.scale.y+=call*(.098+.018*voice)
       face.joint.position.y=.91+.123*call
       face.joint.rotation.y*=1-call
       face.joint.rotation.x=face.joint.rotation.x*(1-call)-call*(1.09+.026*breath)
       jaw.joint.rotation.x=open*(.58+.024*voice)
       throat.joint.rotation.x=jaw.joint.rotation.x*.5
       throat.joint.scale.y=1+open*2.36
       eyes.joint.scale.y*=1-.9*open
       eyes.joint.position.z=.55-.133*open
       tail.joint.rotation.x+=.28*call
       for(const [ear] of ears)ear.joint.rotation.x=-.30*open
     }
   }
   for(let j=0;j<tailRings.length;j++){
     const f=j/11,ring=tailRings[j].joint,wrap=pulse(.15+.03*j,.59+.026*j,1.48,2.34)
     const peek=pulse(1.06,1.31,1.81,2.2)
     const angle=f*3.47
     const X=-.73*sin(angle),Y=.58-.24*sin(angle)+.36*f+.335*f*wrap-.257*f*peek,Z=.243-.792*cos(angle)
     ring.position.set(.94*sin(f*1.8+.23*sin(u))*(1-wrap)*f+wrap*X,
       (.58+.29*f+.183*f*sin(u*2.16))*(1-wrap)+wrap*Y,
       (-.479-1.66*f)*(1-wrap)+wrap*Z)
   }
   if(n===26)face.joint.rotation.z=-.31*pulse(1.06,1.38,1.78,2.32)
   if(is(1,3,12,13,24,27)){
     face.joint.rotation.x+=.34*beat
     body.joint.scale.y-=.18*beat
     if(n===24)face.joint.rotation.y=.39*tilt
     if(n!==1)for(const [leg] of legs)if(leg.joint.position.z>0)leg.joint.rotation.x+=.45*beat
   }
   if(primate&&!apeKid)for(const [leg,sign] of legs)if(leg.joint.position.y>.8){
     leg.joint.rotation.x-=n===5?(sign>0?2.6*late:0):n===28?beat*(1.17+.35*sign*tilt):1.9*beat
     leg.joint.rotation.y=-sign*beat*.49
   }
   if(is(7,14,22))tail.joint.rotation.y+=.77*tilt
   if(is(8,16,22))face.joint.rotation.y+=.83*tilt
   if(n===15)for(const [leg] of legs)if(leg.joint.position.z>0)leg.joint.rotation.x-=2.65*beat
   if(n===17)snout.joint.rotation.x-=.96*beat
   if(n===21)face.joint.rotation.x-=.36*beat
   if(bird)face.joint.rotation.x+=.25*nod*beat
   wings.forEach((wing,j)=>wing.joint.rotation.z=(j?1:-1)*(.078+.072*breath+move*(.84+.72*cycle)+(j?late:beat)*(n===23?.78*nod:1.22)))
 }
 fauna.push(p);p.pose(0);return p
}
// A short synthesized call for each rescued animal.
function voice(n){animalCall(n,note,noise)}
function groundShadow(parent,X,Z,w,d){
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:'varying vec2 q; void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 q;void main(){gl_FragColor=vec4(.011,.034,.017,.68*(1.-smoothstep(.09,1.,dot(q,q))));}'})
 const geo=new T.PlaneGeometry(w,d),o=new T.Mesh(geo,mat)
 o.rotation.x=-PI/2;pos(o,X,.062,Z);parent.add(o)
 garbage.push(geo,mat)
 return o
}
function cageBuild(){
 cage=group(world,0,0,end+4.4);door=group(cage,0,0,-1.22)
 for(let a of [-1,1])for(let b of [-1,1])box(cage,0x522f1c,a*1.35,1.35,b*1.2,.21,2.7,.21)
 for(let h of [.12,2.5])box(cage,0x92512a,0,h,0,3,.22,2.8)
 for(let i=-3;i<=3;i++){box(door,0x3b3022,i*.36,1.3,0,.08,2.4,.09);for(let a of [-1,1])box(cage,0x3b3022,a*1.34,1.3,i*.34,.1,2.5,.1)}
 for(const a of [-1,1]){
   for(const y of [.33,2.29]){
     box(cage,0x594128,a*1.35,y,-1.21,.28,.17,.267)
     oval(cage,0xf2b24d,a*1.35,y,-1.35,.079,.079,.048)
   }
   for(let j=-1;j<=1;j++)box(cage,0xb27136,a*.74,2.64,j*.92,1.43,.078,.877)
   stick(door,0xdca445,.97+a*.124,1.46,-.034,.97+a*.124,1.69,-.034,.057)
 }
 box(door,0xffc055,.97,1.69,-.034,.304,.057,.057)
 box(door,0xdc8623,.97,1.28,-.034,.43,.42,.17)
 box(door,0xfbbb40,.97,1.28,-.13,.34,.33,.034)
 oval(door,0x40251d,.97,1.32,-.174,.12,.131,.031)
 box(door,0x40251d,.97,1.24,-.174,.054,.09,.036)
 cage.remove(door);batch(cage);batch(door);cage.add(door)
 captive=L===29?human(cage,0,0,true):beast(cage,0,0,L)
 if(L===29)captive.rotation.y=PI
 else groundShadow(captive,0,0,sizes[L]*1.57,sizes[L]*1.87)
 marker=group(cage,0,3.6,0)
 if(L===29&&phase<3){cage.visible=false;world.add(marker);pos(marker,0,3,end+3)}
 mesh(marker,gem,gold,0,0,0,.85,1.1,.85)
 mesh(marker,gem,glow,0,0,-.26,.34,.6,.36)
}
let hurdles=[],clock=0,hpTotal=0,type,state,end,x,s,y,v,vy,t,st,anim,life,hint,timer,target,idx,objects,goal,run,plats,travel,sub,flash,lock,mood,guard,combo,match,route,hop,resetMsg,on,urgent
const keys=new Set(), edge=new Set()
// Hints name the on-screen buttons while the player is using touch.
let touch=matchMedia('(pointer:coarse)').matches
addEventListener('touchstart',()=>{padActive=false;touch=true},{passive:true,capture:true})
const pads={W:'▲',S:'▼',A:'◀',D:'▶',E:'잡기',Q:'보석',J:'반격',Space:'점프',Shift:'질주'}
const glyph={KeyW:'↑',KeyA:'←',KeyS:'↓',KeyD:'→',Space:'A',KeyE:'X',ShiftLeft:'RT',KeyJ:'B',KeyR:'Y',KeyQ:'LB'}
const say=h=>h.replace(/Shift|Space|\b[WASDEJRQ]\b/g,k=>{
 const code=k==='Shift'?'ShiftLeft':k==='Space'?k:'Key'+k
 return padActive?'['+glyph[code]+']':touch?'['+(pads[k]||'점프')+']':keyLabel(bindings[actions.indexOf(code)])
})
let padKeys=new Set(),padDevice=null
// What was down on a pad at the moment it came back, until it is let go.
let padSeen=false,padStale=new Set()
function rumblePad(){
 if(!buzz)return
 if(padActive)padDevice?.vibrationActuator?.playEffect?.('dual-rumble',{duration:85,weakMagnitude:.32,strongMagnitude:.12})?.catch?.(()=>{})
 else if(touch)navigator.vibrate?.(25)
}
function padMenu(k){
 const root=!$('modal').hidden?$('modal'):$('menu')
 if(k==='KeyJ'||k==='Start'){
   if(pending>=0){pending=-1;options();return}
   if(!$('modal').hidden)$('close')?.click()
   return
 }
 const nodes=[...root.querySelectorAll('button:enabled:not(#close),input:enabled,select:enabled')].filter(o=>o.getClientRects().length)
 let i=nodes.indexOf(document.activeElement)
 let el=nodes[i]
 if(!nodes.length)return
 if(k==='Space'){
   if(el?.tagName==='SELECT')return
   ;(el||nodes[0]).click();return
 }
 if(!['KeyW','KeyS','KeyA','KeyD'].includes(k))return
 const dir=k==='KeyW'||k==='KeyA'?-1:1
 if((k==='KeyA'||k==='KeyD')&&el){
   if(el.tagName==='SELECT'){
     el.selectedIndex=clamp(el.selectedIndex+dir,0,el.options.length-1)
     el.dispatchEvent(new Event('change'));return
   }
   if(el.type==='range'){
     el.value=+el.value+dir*5;el.dispatchEvent(new Event('input'));return
   }
 }
 nodes[i<0?0:(i+dir+nodes.length)%nodes.length].focus()
}
function pollPad(){
 if(!navigator.getGamepads||document.hidden)return
 let p
 try{p=Array.from(navigator.getGamepads()).find(p=>p?.connected&&p.mapping==='standard')}catch{return}
 // Another pad in the place of the one that was read: first the one that was read is gone.
 if(p&&padDevice&&p.index!==padDevice.index)p=undefined
 if(!p&&!padDevice)return
 const next=p?controllerState(p):new Set()
 // A pad that comes back can have a button down: one that was never let go, or the one that
 // woke it. Nobody pressed that now, so it pauses, continues, confirms and moves nothing. It
 // counts again once it has been let go. The first pad of a visit is taken as it is: its
 // first press is often the one that makes the browser show it.
 if(p&&!padDevice){if(padSeen)padStale=new Set(next);padSeen=true}
 for(const k of padStale)if(next.has(k))next.delete(k);else padStale.delete(k)
 const released=[...padKeys].filter(k=>!next.has(k))
 for(const k of released)keys.delete(k)
 const pressed=[...next].filter(k=>!padKeys.has(k))
 padKeys=next;padDevice=p
 // A stage of the playground has its own sound and its own keys. It gets each press
 // and each release once, and a button held on the way in or out belongs to neither.
 if(mode==='arcade'){
   for(const k of released)portal?.pad(k,false)
   for(const k of pressed)portal?.pad(k,true)
   if(pressed.length){padActive=true;touch=false}
   // A pad that goes away stops the game that was played with it, here as in the main game.
   if(!p){if(padActive)portal?.rest();padActive=false}
   return
 }
 if(!p){
   if(padActive&&mode==='play')pause()
   padActive=false;return
 }
 if(!pressed.length)return
 padActive=true;touch=false;audio()
 for(const k of pressed){
   if(mode==='intro'||mode==='epilogue'||mode==='chorus'){if(k==='Space'||k==='Start')endScene();break}
   if(mode==='gallery'){
     if(k==='KeyA'||k==='KeyD')browse(k==='KeyA'?-1:1)
     if(k==='KeyJ'){if(studio.clean)cleanPortrait(false);else closeGallery()}
     if(k==='Space'){if(selected===-1)$('detail').onclick();else $('call').onclick()}
     if(k==='KeyE')pausePortrait(!studio.paused)
     if(k==='KeyR')$('poseReplay').onclick()
     continue
   }
   if(mode==='play'){
     if(k==='Start'){pause();break}
     down(k)
   }else if(mode==='menu'||!$('modal').hidden){padMenu(k);break}
 }
}

const gameKeys=new Set(actions),moveKeys=new Set(['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])
// Keep the on-screen controls independent of keyboard and gamepad releases.
// A sprint belongs to the current forward touch, never to the next one.
const fingersDown=new Map()
let touchRun=false,slidToJump=false,ledgeTime=0
const key=k=>keys.has(k)||fingersDown.has(k)||stickKey(k)||(k==='ShiftLeft'&&touchRun)
const hit=k=>edge.has(k),act=()=>hit('KeyE'),jump=()=>hit('Space')
// The stick has a radial dead zone and a narrow cardinal snap for logs and
// run-ups. A second thumb is independent and keeps the sprint / swipe assist.
const thumbStick={pointer:null,x:0,z:0}
const stickKey=k=>k==='KeyW'?thumbStick.z>0:k==='KeyS'?thumbStick.z<0:k==='KeyD'?thumbStick.x>0:k==='KeyA'&&thumbStick.x<0
function moveStick(axis){
 if(thumbStick.pointer!==null)return thumbStick[axis]
 return axis==='x'?+key('KeyD')-key('KeyA'):+key('KeyW')-key('KeyS')
}
const base=$('stickBase'),knob=$('stickKnob')
function releaseStick(e){
 if(thumbStick.pointer===null||e&&thumbStick.pointer!==e.pointerId)return
 thumbStick.pointer=null;thumbStick.x=thumbStick.z=0
 base.setAttribute('data-held','0')
 knob.style.transform=''
 setTouchRun(false)
}
function steer(e){
 if(thumbStick.pointer!==e.pointerId)return
 const {x,z}=analogStick(e.clientX-thumbStick.cx,thumbStick.cy-e.clientY,thumbStick.radius)
 thumbStick.x=x;thumbStick.z=z
 knob.style.transform='translate('+thumbStick.x*thumbStick.radius+'px,'+(-thumbStick.z*thumbStick.radius)+'px)'
 if(thumbStick.z<=0)setTouchRun(false)
 else if(fingersDown.has('ShiftLeft')&&canTouchRun())setTouchRun(true)
}
base.onpointerdown=e=>{
 e.preventDefault()
 if(mode!=='play'||thumbStick.pointer!==null||base.hidden)return
 const rect=base.getBoundingClientRect()
 if(!rect.width)return
 touch=true;padActive=false
 thumbStick.cx=rect.left+rect.width*.5;thumbStick.cy=rect.top+rect.height*.5
 thumbStick.radius=rect.width*.33;thumbStick.pointer=e.pointerId
 try{base.setPointerCapture?.(e.pointerId)}catch{}
 base.setAttribute('data-held','1')
 steer(e)
}
base.onpointermove=steer
base.onpointerup=base.onpointercancel=base.onlostpointercapture=releaseStick
function steering(useArrows){
 base.hidden=useArrows
 $('arrows').hidden=!useArrows
 $('moveToggle').textContent=useArrows?'조이스틱':'방향키'
 $('moveToggle').setAttribute('aria-label',(useArrows?'조이스틱':'방향키')+'로 전환')
}
let arrowPreference=false
try{arrowPreference=localStorage.getItem('jungleSteering')==='arrows'}catch{}
steering(arrowPreference)
$('moveToggle').onclick=()=>{
 releaseStick()
 for(const code of ['KeyW','KeyA','KeyS','KeyD'])fingersDown.delete(code)
 setTouchRun(false)
 steering(!base.hidden)
 try{localStorage.setItem('jungleSteering',base.hidden?'arrows':'stick')}catch{}
 focusGame()
}

// Keep the action labels and the button names in prompts in sync. Touching
// a hidden cache or approaching a cage can change the available verbs mid-stage.
function touchLayout(kind=type){
 const partner=kind==='partner',trekMode=partner||kind==='trek',finish=!trekMode&&s>=end&&state==='walk'
 const course=trekMode?'trek':finish?'finish':magic?'heart':kind
 const item=!trekMode&&!magic&&!finish&&cache?.near&&!cache.claimed?cache.kind:null
 const climb=course==='cliff'&&state==='hang'
 const fight=course==='fight'&&objects[idx]
 const sprint=!climb&&['cliff','log','run','trek','stealth','swim','heart'].includes(course)
 const jump=!climb&&(['cliff','log','run','trek','stealth','croc','bounce','echo','weight'].includes(course)||fight||item==='jump')
 const verb=finish?(L===29&&phase<3?'통과':'구조'):climb?'오르기':
   item==='mine'?'발굴':item==='chest'?'노크':item&&item!=='jump'?'조사':
   course==='trek'?(L===16&&trek?.leg.kind==='pursuit'?'보호':'사용'):course==='swim'?'숨쉬기':course==='rope'?'잡기':
   course==='raft'&&!sub?'타기':course==='weight'||course==='echo'?'선택':
   /\bE\b/.test(hint)?'살피기':''
 const space=course==='echo'?'재생':course==='weight'?'초기화':course==='fight'?'회피':'점프'
 const label=course==='log'&&travel?'점프 중':space
 pads.E=verb||'잡기';pads.Space=space
 function button(id,show,text){
   if(trekMode&&(trek?.leg.kind==='drums'||trek?.leg.kind==='wildfire'&&id==='touchAct'))show=false
   const b=$(id)
   if(b.hidden!==!show){
     b.hidden=!show
     // A disappearing button can lose pointer capture before pointerup.
     if(!show&&b.dataset)fingersDown.delete(b.dataset.k)
   }
   if(text&&b.textContent!==text)b.textContent=text
 }
 button('touchSprint',sprint)
 button('touchJump',jump,label)
 if(partner)pads.J='호출'
 button('touchFight',partner||fight,pads.J)
 button('touchAct',verb,verb)
}
function setTouchRun(on){
 if(!on)ledgeTime=0
 if(touchRun===on)return
 touchRun=on
 $('touchSprint').setAttribute('data-running',on?'1':'0')
 $('touchSprint').textContent=on?'질주 중':'질주'
 if(!on&&trek?.cue!=='now')$('touchJump').classList.remove('ready')
}
function canTouchRun(){
 return mode==='play'&&state==='walk'&&!magic&&!aid&&(type==='trek'||s<end)&&
   (type==='cliff'||type==='log'||type==='run'||type==='trek')&&
   (fingersDown.has('KeyW')||thumbStick.z>0)&&!key('KeyS')
}
function focusGame(){$('view').focus?.({preventScroll:true})}
function jumpStatus(flying){
 const label=type==='fight'?'회피':flying?'점프 중':'점프'
 $('jumpLabel').textContent=label
 $('touchJump').textContent=label
 for(const id of ['jumpNow','touchJump'])$(id).setAttribute?.('data-flying',flying?'1':'0')
}
let jumpBuffer=0
function takeOff(){
 if(magic||mode!=='play'||state!=='walk'||type!=='log')return
 // A jump begins on the input itself, so it is a sign of being ready like any other and ends
 // the wait after a new try. A click of the button, or a key or a finger that is up again
 // before the next frame, leaves nothing behind that the frame could take for that sign.
 if(field?.waitingForInput){field.waitingForInput=false;flash=0}
 if(travel>0){
 if(travel<.16)jumpBuffer=.16
 return
 }
 travel=.8
 jumpBuffer=0
 jumpStatus(true)
 noise(980,.26,.28);note(180,390,.08,.16)
}
function down(k,screenButton=false){
 if(mode!=='play')return
 if(!screenButton)keys.add(k)
 if(k==='KeyS')setTouchRun(false)
 // A thumb may lift off forward after the tap but before the next frame.
 if(screenButton&&k==='Space'&&type==='cliff'&&touchRun)edge.add('touchLaunch')
 // Start immediately on the input event, even if the key is up by the next frame.
 if(!magic&&type==='log' && (k==='Space'||(k==='KeyE'&&!nearCage()))){takeOff();return}
 edge.add(k)
}
$('jumpNow').onclick=()=>{focusGame();takeOff()}
$('view').onpointerdown=()=>{if(mode==='play')focusGame()}
const nearCage=()=>abs(x)<2.05&&s>end+1.05
function inputCode(e){
 if(e.code==='Space'||e.key===' '||e.key==='Spacebar'||e.keyCode===32)return 'Space'
 if(e.code==='KeyE'||e.key==='e'||e.key==='E'||e.key==='ㄷ'||e.keyCode===69)return 'KeyE'
 if(e.code && e.code!=='Unidentified')return press(e.code)
 // Some external keyboards lose the physical code after an app switch.
 const name=e.key||''
 if(/^[a-z]$/i.test(name))return 'Key'+name.toUpperCase()
 if(/^[0-9]$/.test(name))return 'Digit'+name
 const hangul='ㅁㅠㅊㅇㄷㄹㅎㅗㅑㅓㅏㅣㅡㅜㅐㅔㅂㄱㄴㅅㅕㅍㅈㅌㅛㅋ'
 if(name.length===1&&hangul.includes(name))return 'Key'+String.fromCharCode(65+hangul.indexOf(name))
 return press(name==='Shift'?'ShiftLeft':name)
}
function mappedKey(e){
 const code=inputCode(e)
 if((e.code||'').startsWith('Arrow')||e.key?.startsWith('Arrow'))return code
 return actions[bindings.indexOf(code)]||code.replace(/^(Key.|Space|ShiftLeft)$/,'')
}
function press(k){
 let trans={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD',ShiftRight:'ShiftLeft'}
 return trans[k]||k
}
addEventListener('keydown',e=>{
 // Leave browser shortcuts (reload, dev tools, tab switching) alone.
 if(document.hidden||e.ctrlKey||e.metaKey||e.altKey)return
 // A repeat presses no button. A key held from before must not answer the dialog that
 // opens under it, and a long Enter must not go on to the next one. While a stage of
 // the playground is on its way that dialog is the one with the way back.
 if(e.repeat&&(e.key==='Enter'||inputCode(e)==='Space'))e.preventDefault()
 if(mode==='arcade')return
 if(pending>=0){if(!e.repeat)bindKey(e);return}
 padActive=false
 let k=mappedKey(e),playKey=gameKeys.has(k)
 if(mode==='pause'&&resumeButton){
   // Leave Tab navigation and activation of the selected menu item intact.
   const selected=document.activeElement
   const other=selected!==resumeButton&&$('panel').contains?.(selected)
   if(k==='Escape'||(k==='Enter'&&!other)||(awayPause&&playKey&&!(other&&k==='Space'))){
     e.preventDefault()
     if(e.repeat)return
     resume()
     if(!playKey){audio();return}
     // Fall through so the first movement, jump or grab is processed once.
   }
 }
 if(mode==='intro'||mode==='epilogue'||mode==='chorus'){
   if(playKey||k==='Enter'||k==='Escape'){
     e.preventDefault()
     if(!e.repeat){
       const wasIntro=mode==='intro'
       endScene()
       if(wasIntro&&['KeyA','KeyD','KeyW','KeyS','ShiftLeft'].includes(k))down(k)
     }
   }
   return
 }
 if(mode==='gallery'&&$('modal').hidden){
   if(k==='Escape'&&!e.repeat){if(studio.clean)cleanPortrait(false);else closeGallery()}
   if(k==='KeyA'||k==='KeyD')angle+=k==='KeyA'?-.23:.23
   return
 }
 if(playKey&&!e.repeat)touch=false
 if(mode==='play'&&(playKey||e.code==='Space'))e.preventDefault()
 // A held key sends repeats, and a repeat is no press. A break empties the held keys,
 // so the repeats that follow would jump, grab, call or reset by themselves. They only
 // bring a direction or the sprint back, as long as that key is still down. Not while
 // the game waits for the player after a new try: a key that was never let go is no
 // sign of being ready, just as a thumb or a pad that stayed where it was is none.
 if(e.repeat&&(playKey||k==='Escape')){
   if(mode==='play'&&moveKeys.has(k)&&!keys.has(k)&&!field?.waitingForInput){keys.add(k);if(k==='KeyS')setTouchRun(false)}
   return
 }
 if(k==='Escape'){if(!$('modal').hidden){if($('close'))$('close').click()}else pause();return}
 if(mode==='menu'&&e.target===themeButton&&(k==='Enter'||e.code==='Space'))return
 if(mode==='menu'&&$('modal').hidden&&k==='Enter'&&!e.repeat&&document.activeElement===document.body){audio();$('play').click();return}
 if(mode==='play'&&playKey)down(k)
 audio()
},true)
addEventListener('keyup',e=>keys.delete(mappedKey(e)),true)
// Pointer capture keeps a sliding thumb on the original button. Hit-test
// the jump button explicitly and fire just once, even on a quick swipe.
function slideJump(e){
 if(slidToJump||!touchRun||fingersDown.get('ShiftLeft')!==e?.pointerId)return
 if(document.elementFromPoint?.(e.clientX,e.clientY)!==$('touchJump'))return
 slidToJump=true
 down('Space',true)
}
for(let b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{
   e.preventDefault()
   if(mode!=='play')return
   const k=b.dataset.k
   touch=true;padActive=false
   fingersDown.set(k,e.pointerId)
   if(k==='ShiftLeft')slidToJump=false
   if((k==='KeyW'||k==='ShiftLeft')&&fingersDown.has('ShiftLeft')&&canTouchRun())setTouchRun(true)
   down(k,true)
   if(b.hasPointerCapture?.(e.pointerId)===false&&b.setPointerCapture)try{b.setPointerCapture(e.pointerId)}catch{}
 }
 b.onpointermove=e=>{if(b.dataset.k==='ShiftLeft')slideJump(e)}
 const release=(e,cancelled)=>{
   const k=b.dataset.k
   // Normal pointerup is followed by lostpointercapture on mobile browsers.
   if(!fingersDown.has(k)||fingersDown.get(k)!==e?.pointerId)return
   if(k==='ShiftLeft'&&!cancelled&&e)slideJump(e)
   fingersDown.delete(k)
   if(k==='KeyW'||(k==='ShiftLeft'&&cancelled))setTouchRun(false)
 }
 b.onpointerup=e=>release(e,false)
 b.onlostpointercapture=b.onpointercancel=e=>release(e,true)
 b.onclick=e=>{if(e.detail===0){down(b.dataset.k);keys.delete(b.dataset.k)}}
}
function leaveGame(){
 if(mode==='play')pause(true)
 else clearPlayInput()
}
function restoreFocus(){
 if(document.hidden)return
 if(mode==='pause'&&awayPause)resumeButton?.focus?.({preventScroll:true})
 else if(mode==='play')focusGame()
}
addEventListener('blur',leaveGame)
addEventListener('focus',restoreFocus)
addEventListener('pagehide',leaveGame)
addEventListener('pageshow',restoreFocus)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
   leaveGame()
   ac?.suspend?.()?.catch(()=>{})
 }else{
   restoreFocus()
   if(mode!=='arcade')ac?.resume?.()?.catch(()=>{})
 }
})
function lowDetail(){return quality==='low'||(quality==='auto'&&(software||matchMedia('(pointer:coarse)').matches))}
function resize(){
 if(!renderer)return
 cam.aspect=innerWidth/innerHeight;cam.fov=viewportFov(cam.aspect,ease);cam.updateProjectionMatrix()
 const [w,h]=quality==='high'?[2160,1440]:software?[780,500]:lowDetail()?[1280,800]:[1650,1050]
 renderer.setPixelRatio(min(devicePixelRatio,w/innerWidth,h/innerHeight)*(quality==='auto'?frameScale:1));renderer.setSize(innerWidth,innerHeight,false)
}
addEventListener('resize',()=>{releaseStick();resize();placeJoined();placeSnapshot()})
function msg(txt,time=1.9){$('toast').hidden=false;$('toast').textContent=txt;flash=time}
const glowPad=(x,s,w=2)=>box(land,gold,x,.09,s,w,.06,.1)
function plank(x,s,w,l,h=0){
 box(land,0x643e21,x,h-.18,s,w,.3,l)
 for(let i=0;i<l-.1;i+=.67)box(land,pick([0xad6a33,0x98582c,0xc08343]),x,h-.028,s-l*.5+i+.3,w+.08,.14,.62)
}
// Cross sections for the broad skull, tapering snout and lower mandible.
// Rings are in the model's local +Z direction (towards the player).
function jawShell(parent,color,rows){
 const xyz=[],ids=[],n=16
 for(let j=0;j<rows.length;j++){
   const [z,w,y,d]=rows[j]
   for(let i=0;i<n;i++){
     const a=i*2*PI/n,u=cos(a),v=sin(a)
     xyz.push(w*Math.sign(u)*abs(u)**.78,y+d*Math.sign(v)*abs(v)**.74,z)
     if(j){
       const k=j*n+i,next=j*n+(i+1)%n
       ids.push(k-n,next-n,next,k-n,next,k)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(ids);g.computeVertexNormals()
 mesh(parent,g,color,0,0,0)
}
function croc(z,i,portrait=false){
 const p=group(world,0,-.7,z)
 const trunk=group(p),jaw=group(p,0,.17,.39),tail=group(p,0,-.22,1.22)
 const green=i?0x486333:0x405e32,light=0x77884a
 for(const a of [trunk,jaw,tail])a.userData.scales=true
 oval(trunk,green,0,-.176,.85,1.13,.81,1.84)
 oval(trunk,green,0,.205,.195,1.04,.56,.91)
 jawShell(trunk,0x989451,[[-.43,.06,.07,.01],[-.16,.51,.047,.16],[.19,.514,.001,.16],[.62,.37,.012,.13],[.92,.345,.026,.114],[1.09,.26,.066,.084],[1.15,0,.1,.008]])
 oval(trunk,0x762623,0,.155,-.38,.806,.078,1.45)
 oval(trunk,0xb76550,0,.192,-.414,.41,.082,1.21)
 jawShell(jaw,green,[[-.08,.12,.149,.04],[.1,.495,.17,.19],[.48,.545,.146,.182],[.8,.462,.094,.12],[1.09,.372,.094,.103],[1.38,.371,.101,.134],[1.51,.25,.091,.109],[1.55,0,.07,.01]])
 oval(jaw,0x742925,0,-.009,-.78,.76,.059,1.31)
 for(const side of [-1,1]){
   oval(jaw,light,side*.338,.265,-.452,.35,.271,.452)
   oval(jaw,0x1c2e1b,side*.366,.283,-.555,.225,.163,.201)
   if(!portrait)oval(jaw,0xfdb831,side*.377,.285,-.604,.142,.132,.142)
   if(!portrait)oval(jaw,0x121508,side*.391,.302,-.673,.038,.127,.046)
   oval(jaw,light,side*.184,.19,-1.364,.156,.144,.211)
   oval(jaw,0x25301f,side*.183,.228,-1.414,.071,.061,.103)
   for(let j=0;j<11;j++){
     const d=j/10,w=.465-.16*d+.028*cos(j*.66)
     const h=j===3||j===8?.193:.088+.024*sin(j*3)
     mesh(trunk,cone,0xf6dfad,side*w,.18,.153-d*1.143,.056,h,.063)
     mesh(jaw,cone,0xffedbf,side*(w-.014),-.026,-.49-d*.918,.068,h+.026,.061).rotation.z=PI
     oval(jaw,j%3?0x647b40:0x384e2a,side*(w-.111),.223-.065*d,-.58-d*.737,.128,.055,.127)
   }
   stick(trunk,green,.33*side,-.06,.72,.72*side,-.23,.57,.216,true)
   for(let j=0;j<8;j++){
     const d=j/8
     mesh(trunk,coarse,j%2?0x677a44:0x596936,side*.168,.383-d*.32,.19+d*1.13,.252,.217,.216)
     mesh(trunk,gem,0x94a45b,side*.354,.316-d*.27,.18+d*1.16,.15,.177,.184)
   }
 }
 stick(tail,green,0,0,-.14,0,-.16,1.45,.69,true)
 for(let k=0;k<7;k++)mesh(tail,gem,light,0,.308-k*.047,.18*k,.217,.22,.27)
 batch(trunk);batch(jaw);batch(tail)
 if(portrait)return observeCroc(p,jaw,tail)
 const tag=group(p,0,1.06,0)
 const mark=mesh(tag,gem,gold,0,0,0,.225,.31,.225)
 const ring=new T.RingGeometry(.614,.659,36)
 garbage.push(ring)
 mesh(tag,ring,glow,0,-.531,0).rotation.x=-PI/2
 objects.push({p,jaw,tail,mark,z,i,tag,offset:i?objects.at(-1).offset+1.6:random()*3.2,
   rate:1+random(),open:false,warn:false,pose:{},bob:0,speed:0})
}
function ape(i){
 const p=orangutan({T,world,group,oval,batch,mesh},L===15?0:i+1)
 pos(p,i?2.64:-1.6,0,9.2+i*3.2)
 groundShadow(p,0,0,2.91,1.86)
 // Each wrist has a separate restraint. A loose cord and a red-fletched
 // tranquiliser dart are readable even while the animal is moving.
 p.bindings=p.joints.arms.map(({elbow},j)=>{
   const knot=group(elbow,0,-.52),side=j?1:-1
   if(L===15){
     const torus=new T.TorusGeometry(.301,.046,8,28)
     garbage.push(torus)
     for(let k=-1;k<=1;k++)mesh(knot,torus,k===0?0x654126:0xebbc68,0,k*.078,0).rotation.x=PI*.5+.06*k
     box(knot,0x594128,0,0,-.29,.25,.25,.13)
     box(knot,gold,0,0,-.35,.19,.17,.09)
     const path=new T.CatmullRomCurve3([new T.Vector3(0,0,.36),new T.Vector3(.25*side,-.14,.31),
       new T.Vector3(.44*side,-.41,.19),new T.Vector3(.34*side,-.7,.14)])
     const cord=new T.TubeGeometry(path,17,.038,7,false)
     garbage.push(cord)
     mesh(knot,cord,0xe1a04f,0,0,0)
   }else{
     const dart=group(knot,side*.12,0,-.14)
     dart.rotation.y=side*.57;dart.rotation.x=.32
     stick(dart,0xffedba,0,0,0,0,0,-.64,.052)
     stick(dart,0x38413f,0,0,-.12,0,0,-.31,.087)
     for(let k=0;k<4;k++){
       const fin=group(dart)
       fin.rotation.z=k*PI/2
       oval(fin,0xdc2631,0,.074,-.58,.044,.119,.27).rotation.x=-.44
       oval(fin,0xffc545,0,.117,-.674,.047,.081,.076)
     }
   }
   batch(knot)
   return knot
 })
 p.freed=0;hpTotal+=p.bindings.length;objects.push(p)
}
// At stage 20 the poachers guard the captured orangutan.
function poacher(i){
 let boss=L===19&&i===2,p=human(world,(i%3-1)*2.45,10+i*.5,'foe'),b=p.body,hat=boss?0x8a2a17:0x8a7448
 p.rotation.y=PI;p.scale.setScalar(boss?1.55:1.3)
 mesh(b,tube,hat,0,2.07,0,1,.06,1);mesh(b,tube,hat,0,2.2,0,.52,.26,.52)
 for(let a of [-1,1])oval(b,0x24170e,a*.11,1.8,.23,.08,.1,.06)
 p.arms=[p.limbs[0],p.limbs[2]]
 p.clubs=p.arms.map(arm=>box(arm,0x4a2c17,0,-1.08,.1,.16,.85,.16))
 p.hp=boss?4:2;hpTotal+=p.hp;objects.push(p)
}
function curvedWood(points,radius,color){
 const path=new T.CatmullRomCurve3(points.map(([x,y,s])=>new T.Vector3(x,y,-s)))
 const g=new T.TubeGeometry(path,32,radius,8,false)
 mesh(land,g,color,0,0,0)
 // The geometry is merged into the static terrain during build.
}
// Keep the visual centre of each movable prop on its collision point.
function scenery(x,y,z){
 const p=group(world,x,y,z)
 p.userData.scenery=true
 return p
}
function cliffObstacle(){
 const p=scenery(0,1.42,7)
 objects.push(p)
 if(L===11){
   // Wind ribbons taper at both ends, with separate leaf clusters in the vortex.
   const gust=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
     uniforms:{time:forest.clock},
     vertexShader:`varying vec2 q;
       void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 q;uniform float time;
       void main(){
         float curl=.48+.4*sin(q.x*5.-time*7.+q.y);
         float a=sin(3.14159*q.x)*curl;
         gl_FragColor=vec4(.78,.96,.94,a);
       }`})
   garbage.push(gust)
   p.leaves=[]
   for(let j=0;j<7;j++){
     const path=[]
     for(let k=0;k<=18;k++){
       const u=k/18,a=j*2.4+u*1.84,r=.31+.09*j+.04*sin(a*3)
       path.push(new T.Vector3(2.98*u-1.49,r*sin(a),r*cos(a)))
     }
     const g=new T.TubeGeometry(new T.CatmullRomCurve3(path),24,.016+.006*(j%3),5,false)
     garbage.push(g);mesh(p,g,gust,0,0,0)
     for(let k=0;k<3;k++){
       const leaf=mesh(p,gem,[0xbd641b,0xffc449,0xa3c333][(j+k)%3],0,0,0,.36,.145,.048)
       p.leaves.push(leaf)
     }
   }
   return
 }else{
   const stone=mesh(p,coarse,0x494d43,0,0,0,2.54,2.48,1.34)
   stone.rotation.z=.43
   for(const y of [-.55,0,.55]){
     mesh(p,tube,0xbb7831,0,y,0,y?2.13:2.54,.16,1.44)
   }
   for(const side of [-1,1]){
     mesh(p,gem,0xffba37,0,0,side*.74,.77,1.09,.21)
     stick(p,0x604423,side*.39,.85,0,0,1.65,0,.18)
   }
   p.cord=mesh(world,tube,0x6a4425,0,5,7,.15,8,.15)
 }
 batch(p)
}
function springBough(a,z){
 const p=scenery(a,0,z)
 objects.push(p)
 for(const d of [-1,1]){
   stick(p,0x70401f,0,-.32,0,1.9*d,-.19,.09*d,.65,true)
   stick(p,0x654323,1.33*d,-.24,0,1.78*d,.36,.27,.23,true)
   for(let i=0;i<5;i++){
     const leaf=mesh(p,gem,i%2?0x99bd38:0x568628,1.82*d,.25,.14,.37,.11,1.25)
     leaf.rotation.set(i*.18,i*1.31,.23)
   }
   for(let i=0;i<3;i++){
     mesh(p,tube,0xe3a747,d*(.58+i*.115),-.28,.04*d,.68,.085,.68).rotation.z=PI/2
   }
 }
 batch(p)
 oval(p,gold,0,.03,0,.87,.064,.44)
}
function riverRock(a,z){
 const p=scenery(a,-.39,z)
 objects.push(p)
 for(let i=-1;i<=1;i++){
   const h=i?1.15+.21*sin(z*1.4+i):2.12+.24*cos(z)
   mesh(p,coarse,i?0x616664:0x474d50,i*.91,0,-.19*i,1.8,h,2.16).rotation.y=z+i
   mesh(p,coarse,0x668047,i*.91,h*.39,-.19*i,1.43,.39,1.37).rotation.set(.1*i,z+i,.13)
 }
 for(let i=0;i<17;i++){
   const q=i*.196
   oval(p,0xc6ede4,1.68*cos(q),-.41+.09*sin(i*2),-1.12*sin(q),.42,.18,.29)
 }
 batch(p)
}
function wallOfFire(){
 fire=group(world,0,0,-1.1);fire.scale.y=.25
 const g=new T.PlaneGeometry(11,3.85)
 const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:forest.clock},
   vertexShader:`varying vec2 q;
     void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 q;
     uniform float time;
     float hash(vec2 p){return fract(sin(dot(p,vec2(73.1,27.3)))*4375.5);}
     float noise2(vec2 p){
       vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
       return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                  mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
     }
     void main(){
       vec2 p=vec2(q.x*16.+sin(time*4.+q.y*6.)*.42*q.y,q.y*3.-time*3.);
       float flicker=.67*noise2(p)+.23*noise2(p*2.46)+.10*noise2(p*5.2);
       float heat=clamp(1.14+flicker*.91-q.y*1.53-.57,0.,1.);
       vec3 flame=mix(vec3(.8,.084,.016),vec3(1.,.53,.04),smoothstep(.12,.65,heat));
       flame=mix(flame,vec3(1.,.96,.59),smoothstep(.69,1.,heat));
       gl_FragColor=vec4(flame,smoothstep(.035,.38,heat)*smoothstep(0.,.08,min(q.x,1.-q.x)));
     }`
 })
 garbage.push(g,m);mesh(fire,g,m,0,1.6,0)
}
function build(){
 objects=[];plats=[];route=[];hpTotal=0;idx=0;target=null;sub=0;lock=0;match=0;combo=0;travel=0;guard=0
 if(type==='log'){
 stick(land,0x7b4523,0,-.55,3,0,-.55,end+1,1.3)
 for(let a of [-1,1])stick(land,0x916238,a*.35,-.135,3,a*.35,-.135,end+1,.18)
 hurdles=[7.5,11.5]
 for(let z=5;z<end;z+=2.5){if(hurdles.every(h=>abs(z-h)>1))mesh(land,gem,gold,0,.4,z,.2,.34,.22);stick(land,0x522a14,.2,-.43,z,1.3,-.22,z+.3,.3,true)}
 for(let z of hurdles){
 stick(land,0x4c2a16,-1.25,-.2,z,1.25,-.2,z,.26)
 for(let j=-3;j<=3;j++){let o=mesh(land,cone,j%2?0xd8452a:0xf07a1c,j*.19,.42-abs(j)*.05,z,.13,.62,.13);o.rotation.z=-j*.16}
 }
 }else if(type==='rope'){
 for(let i=0;i<goal;i++){
 let z=4+5+i*10
 // The swing point sits on a crooked bough over the river.
 const branch=[[-11,8.1,-.9],[-6.6,9.43,.15],[-3.3,9.1,-.4],[0,8.94,0],[3.4,9.64,.33],[9,9.2,-.48]]
 curvedWood(branch.map(([x,y,d])=>[x,y,z+d]),.37,0x543d23)
 curvedWood([[-3.3,9.1,z-.4],[-2.4,9.7,z-.93],[-1.9,10.43,z-2.45]],.123,0x6a4821)
 for(let k=0;k<5;k++){
   const dx=k*.22-.49
   oval(land,k%2?0x496d23:0x749637,dx,8.74-.23*sin(k*2.13),z-.1,.32,.128,.66).rotation.z=k*.8
 }
 objects.push(makeVine(T,world,forest,garbage,z,i))
 }glowPad(0,3.45,6)
 }else if(type==='cliff'){
 glowPad(0,3.6,7)
 }else if(type==='croc'){
 for(let i=0;i<goal;i++){let z=4+(i+1)*3;croc(z,0);croc(z,1)}
 for(let side of [-1,1])for(let j=0;j<4;j++){let z=5+j*(end-6)/4,p=beast(world,side*4.5,z,9);p.position.y=-.03;p.rotation.y=-side*1.29
 oval(land,0x485c36,side*4.7,-1.06,z,2.5,2.15,2.9);fern(side*5.3,-.12,z+.5,.71,5)
 }
 glowPad(0,3.5,7)
 }else if(type==='fight'){
 beginBout()
 if(!bout.care){
   bout.fx=contactCloud(T,world,garbage,forest.clock)
   bout.mother=orangutan({T,world,group,oval,batch,mesh},0)
   groundShadow(bout.mother,0,0,2.91,1.86)
   bout.mother.visible=false
 }
 for(let i=0;i<goal;i++)(L===19?poacher:ape)(i)
 }else if(['weight','echo'].includes(type)){
 for(let i=0;i<3;i++){
 const a=(i-1)*3
 mesh(land,tube,0x54564c,a,.05,2,2.21,.26,2.21)
 mesh(land,tube,0xc58336,a,.17,2,2.05,.08,2.05)
 objects.push(mesh(world,tube,0xb68833,a,.22,2,1.88,.11,1.88))
 mesh(land,tube,0x535949,a,.28,2,1.31,.06,1.31)
 for(let k=0;k<=i;k++)mesh(land,gem,0xffcd52,a+(k-i*.5)*.29,.32,2,.19,.035,.54)
 if(type==='weight'){
   const w=weights()[i]
   for(let j=0;j<w;j++)mesh(land,tube,0xbc7931,a,.39+.112*j,2.39,.55,.088,.55)
   oval(land,0x644638,a,.39+.112*w,2.39,.41,.125,.41)
 }
 }
 // Weight rooms: route holds the totals to reach, one per lock. Echo rooms: the pad order to repeat.
 on=[false,false,false]
 route=type==='weight'?(L===2?[4]:L===12?[6,7]:[8,12,10]):Array.from({length:L===10?3:L===16?4:5},()=>rand()*3|0)
 target=group(world,0,-4,0);box(target,0x8f5228,0,-.18,10,3,.3,12.4)
 for(let i=0;i<17;i++)box(target,0xc38042,0,-.035,4.3+i*.73,3.1,.14,.67)
 if(forest.gorge){
   for(const side of [-1,1]){
     for(let i=0;i<5;i++){
       const z=4+i*3
       stick(target,0x614022,side*1.51,-.68,z,side*1.51,1.02,z,.15)
       for(const y of [.7,.78,.86])mesh(target,tube,0xd59552,1.51*side,y,z,.21,.058,.21)
       if(i===4)continue
       for(let j=0;j<6;j++){
         const h=k=>.85-.24*sin(PI*k/6)
         stick(target,0xb57c45,side*1.51,h(j),z+j*.5,side*1.51,h(j+1),z+(j+1)*.5,.084)
       }
       stick(target,0x5b3622,side*1.39,-.14,z,side*1.39,-.58,z+3,.23)
       stick(target,0x5b3622,side*1.39,-.58,z,side*1.39,-.14,z+3,.23)
     }
   }
 }
 target.userData.scenery=true;batch(target)
 }else if(type==='raft'){
 target=group(world,0,-.1,4)
 for(let i=-2;i<3;i++)stick(target,0xb57534,i*.65,-.18,-1.4,i*.65,-.18,1.4,.67)
 for(const z of [-.93,.93])stick(target,0x684023,-1.62,.027,z,1.62,.027,z,.15)
 if(forest.gorge){
   for(const side of [-1,1]){
     for(let i=0;i<5;i++){
       const z=4+i*3
       stick(target,0x614022,side*1.51,-.68,z,side*1.51,1.02,z,.15)
       for(const y of [.7,.78,.86])mesh(target,tube,0xd59552,1.51*side,y,z,.21,.058,.21)
       if(i===4)continue
       for(let j=0;j<6;j++){
         const h=k=>.85-.24*sin(PI*k/6)
         stick(target,0xb57c45,side*1.51,h(j),z+j*.5,side*1.51,h(j+1),z+(j+1)*.5,.084)
       }
       stick(target,0x5b3622,side*1.39,-.14,z,side*1.39,-.58,z+3,.23)
       stick(target,0x5b3622,side*1.39,-.58,z,side*1.39,-.14,z+3,.23)
     }
   }
 }
 target.userData.scenery=true;batch(target)
 for(let i=0;i<5;i++){let a=(i%2?-1:1)*1.5;riverRock(a,8+i*4)}
 }else if(type==='swim'){
 for(let i=0;i<3;i++){let a=i%2?2:-2;let g=new T.TorusGeometry(1.13,.067,6,32)
   garbage.push(g)
   const p=mesh(world,g,gold,a,-.84,8+i*5)
   p.rotation.x=-PI/2;objects.push(p)}
 }else if(type==='bounce'){
 for(let i=0;i<4;i++){let a=i%2?1.4:-1.4;springBough(a,6+i*3.6)}
 }else{
 for(let i=0;i<7;i++){
 let a=[0,0,1.5,1.5,0,-1.5,0][i];if(L===26)a=-a
 let z=5.3+i*2.6,p=group(world,a,0,z);box(p,0x643e21,0,-.22,0,2.95,.26,2.6)
 for(let j=0;j<4;j++)box(p,0xbc7e41,0,-.06,j*.65-.975,3,.17,.6)
 if(type==='stealth'&&i%2===1){for(let j=0;j<16;j++)mesh(land,cone,0x7da539,a+rand()*3-1.5,.5,z, .11,1+rand(),.11)}
 if(L===4){
   for(const side of [-1,1]){
     stick(p,0x543522,side*1.25,-.24,-1.28,side*1.25,-.24,1.28,.26)
     for(let k=0;k<4;k++){
       const z=k*.65-.975
       mesh(p,tube,0x542f19,side*1.25,.026,z,.081,.05,.081)
       const q=k*.14+.18
       stick(p,0x5c351b,side*.74,.028,z-.2,side*q,.029,z+.052,.029)
       stick(p,0x5c351b,side*q,.029,z+.052,side*(q-.19),.028,z+.19,.026)
     }
   }
   const shift=([0,0,1.5,1.5,0,-1.5,0,0][i+1]-a)*.32
   for(const d of [-1,1])stick(p,0xffdc72,d*.29,.048,-.13,shift,.048,.38,.067)
 }
 p.userData.scenery=true;batch(p);plats.push(p)
 }
 if(L===26)wallOfFire()
 if(type==='stealth')objects.push(beast(world,0,12,9,false,true))
 }
 if(L===25){let baby=beast(world,3.84,2.2,4);baby.rotation.y=1.2;objects[0].friend=baby}
 if(L===29&&phase===1){let wolf=beast(world,-2.3,end+.8,9);wolf.rotation.y=1;objects[0].friend=wolf}
 if(L===28){let p=beast(world,-2.8,2,19);p.scale.setScalar(1.7);p.rotation.y=-1.75;objects[0].friend=p;curvedWood([[-2.8,1.5,2],[-2.27,2.42,3.38],[-1.04,4.6,6.35],[0,8.85,9]],.052,0x80632a)}
}
function setupRenderer(){
 if(!renderer){
 try{renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,alpha:false,powerPreference:'high-performance'});let gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');software=ext&&/swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));cam=new T.PerspectiveCamera(55,1,.08,115);resize()}
 catch{renderer=null;notice('3D 화면을 열 수 없습니다. WebGL 2가 활성화된 브라우저를 사용해 주세요.');return}
 }
 return true
}
function disposeScene(){
 stopPatrol()
 chorus=null;trek=null;showJoined(-1)
 field={};bout=null;magic=cache=aid=meeting=null;friendGift=false;$('toast').classList.remove('gift')
 garbage.forEach(g=>g.dispose());garbage=[]
 forest=world=hero=shadow=exhibit=cage=captive=door=marker=water=mist=sun=land=fire=null
 fauna=[];objects=[];plats=[];target=null;hop=null
}
function start(n,part=0,attached=false){
 if(!attached){recordEvent('exit');journey=null}
 if(!setupRenderer())return
 disposeScene()
 samples=elapsed=pulseAt=pulseIndex=0;nextStorm=1.64;bolt=-10;rumble=-1
 urgent=false;if(!part)clock=0
 L=n;phase=part
 beginAttempt(L)
 type=L===29?['rope','croc','cliff','echo'][phase]:levels[L][2]
 goal=type==='rope'?([1,5,14,22,28,29].includes(L)?[1,2,2,3,3,2][[1,5,14,22,28,29].indexOf(L)]:1):type==='croc'?(L===7?3:L===24?8:6):type==='fight'?(L===15?1:L===17?2:3):0
 end=({rope:4+10*goal,croc:4+3*(goal+1),cliff:11.4,run:22.2,stealth:22.2,raft:27,swim:23,bounce:19,log:15})[type]||16
 state='walk';x=y=v=vy=t=st=anim=run=flash=0;life=3;timer=0;s=type==='cliff'?2.6:0;hint='';mood='';hop=null
 fauna=[];landscape();build();fieldDetails();cageBuild();batch(land)
 hero=explorer()
 if(!L)firstFriend=welcome(T)
 if(friends[bonds.charm]&&stars[bonds.charm])charm(hero,bonds.charm)
 placeMeeting()
 const site=Heart.findSite(L,wallet)
 if(!practice&&difficulty!=='survival'&&site!==null)cache=Heart.treasure(heartKit(),site)
 shadow=mesh(world,tube,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{lift:{value:0}},
  vertexShader:'varying vec2 q; void main(){ q=position.xz*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader:'varying vec2 q;uniform float lift;void main(){gl_FragColor=vec4(.016,.045,.036,.69*(1.-smoothstep(.08,1.,dot(q,q)))/(1.+lift));}'}),0,.08,0,1.12,.016,.72);garbage.push(shadow.material)
 $('hud').hidden=$('pause').hidden=false;$('menu').hidden=true;dismiss()
 $('level').innerHTML='<b>'+(practice?'연습　/　':'')+'CH. '+num(1+Math.floor(L/5))+'　 /　 STAGE '+num(L+1)+'</b><div id="bars">'+Array.from({length:5},(_,i)=>'<i class="'+(i<=L%5?'lit':'')+'"></i>').join('')+'</div><strong>'+levels[L][0]+'</strong><small>◇　'+levels[L][1]+(journey?.legs[journey.i+1]&&L!==29?' 우리 열기':' 구출')+(L===29?'　'+(phase+1)+' / 4':journey?'　'+(journey.i+1)+' / '+journey.legs.length:'')+'</small><div id="bond" hidden></div>'
 bondStatus()
 clearPlayInput();mode='play';$('toast').hidden=true;heartHUD()
 pads.E=type==='swim'?'숨쉬기':'잡기';pads.Space=type==='fight'?'회피':'점프';pads.J=L===15||L===17?'진정':'반격'
 $('hud').setAttribute('data-course',type)
 $('touchAct').textContent=pads.E
 jumpBuffer=0;$('jumpNow').hidden=type!=='log';jumpStatus(false);touchLayout(type);focusGame()
 if(practice)msg('연습　·　진행 상황과 별점이 바뀌지 않습니다')
 else if(!part&&L%5===0)msg(modeLabel()+'　·　'+modeGuide(),3.2)
 if(L===29)msg(['첫 번째 관문 · 덩굴','두 번째 관문 · 악어 수로','세 번째 관문 · 절벽','마지막 관문 · Julia의 신호'][phase])
 step(0);render(1)
}
function change(a){state=a;st=0}
function fail(reason,how='fall'){
 if(mode!=='play')return
 if(magic||aid||intervene())return
 stopPatrol()
 clearPlayInput()
 $('heart').hidden=true
 recordEvent('fail',reason);retryStage=recordDefeat()
 fallback=!practice&&difficulty==='explore'?obstacleCheckpoint():null
 $('prompt').classList.remove('now')
 $('gauge').hidden=true;$('jumpNow').hidden=true;mode='death';$('meter').textContent='';$('prompt').hidden=false;resetMsg=reason;change(how);$('prompt').textContent=reason;$('toast').hidden=true
 if(how==='fall'){scream();if(forest.gorge)noise(647,.54,1.19,.09,.43)}
 else if(how==='wet'){
   if(forest.flow)impact(x,max(4.18,s))
   else splash()
 }else if(how==='retreat'){
   note(392,330,.13,.47);note(294,220,.11,.64,.23)
 }else crash()
}
function dying(dt){
 if(state==='retreat')s-=dt*max(0,1.5-st*1.4)
 if(state==='fall'){
   if(forest.gorge){
     const before=y
     y=max(-10.76,y-16.7*max(0,st-dt*.5)*dt)
     s=clamp(s,4.67,end-.84)
     if(before> -10.76&&y<=-10.76){
       crash();rumblePad()
       forest.bursts.emit(t,x,-10.58,s,94,false,1.54)
     }
   }else{y=max(-10,y-12*st*dt);if(st>=1.22&&st-dt<1.22)crash()}
 }
 if(state==='wet'){y-=dt*2.6;if(s<=4)s=min(4.78,s+4*dt)}
 if(st<=1.85)return
 if(practice){drillResult(false);return}
 showDefeat(retryStage,fallback)
}
// Only the immediate retry uses a checkpoint. Persisted profiles always resume
// at a stage boundary. Store indices, never references into a disposed scene.
let retryStage=0,fallback=null
function obstacleCheckpoint(){
 const point={level:L,gate:phase,elapsed:clock,label:L===29?gates[phase]+' 관문':'장애물 앞'}
 if(type==='swim'&&field.lastAir){
   point.air=objects.indexOf(field.lastAir);point.label=(point.air+1)+'번째 숨구멍'
 }else if(type==='rope'&&state==='swing'){
   point.vine=idx;point.label=(idx+1)+'번째 덩굴'
 }else if(type==='croc'&&idx>0&&target){
   point.head=objects.indexOf(target);point.label=idx+'번째 악어'
 }else if(type==='bounce'&&idx>0&&idx<=objects.length){
   point.branch=idx;point.label=idx+'번째 가지'
 }else if(type==='log'&&s>=hurdles[0]+.7){
   point.log=true;point.label='첫 가시덩굴 너머'
 }else if((type==='run'||type==='stealth')&&floorIdx(s)>0){
   // The current plank may already have collapsed. Respawn on its predecessor.
   point.plank=floorIdx(s)-1;point.label=(point.plank+1)+'번째 발판'
 }else if(type==='raft'&&sub===1){
   for(let i=0;i<objects.length;i++)if(s>=-objects[i].position.z+1.15)point.rock=i
   if(point.rock>=0)point.label=(point.rock+1)+'번째 바위 너머'
 }else if((type==='echo'||type==='weight')&&idx>=route.length){
   point.bridge=true;point.label='열린 다리 입구'
 }else if(type==='cliff')point.label='절벽 도움닫기 지점'
 return point
}
function resumeObstacle(point){
 if(journey)restartAttempt()
 start(point.level,point.gate,!!journey)
 if(mode!=='play')return
 // Keep time spent making progress, so a shortcut cannot set a speed record.
 clock=point.elapsed
 s=type==='cliff'?-2.4:2.6
 if(point.air>=0){
   const ring=field.lastAir=objects[point.air]
   x=ring.position.x;s=-ring.position.z;lock=.65
 }else if(point.vine>=0){
   idx=point.vine;change('swing')
 }else if(point.head>=0){
   target=objects[point.head];idx=Math.floor(point.head/2)+1
   // Resume at the beginning of a closed-jaw interval on the same head.
   t=(3.25-target.offset%3.2)/crocRate()
   change('head')
 }else if(point.branch){
   idx=point.branch
   const b=objects[idx-1]
   x=b.position.x;s=-b.position.z
 }else if(point.log){
   s=hurdles[0]+.7
 }else if(point.plank>=0){
   const p=plats[point.plank]
   x=p.position.x;s=-p.position.z
 }else if(point.rock>=0){
   sub=1;s=-objects[point.rock].position.z+1.15
 }else if(point.bridge){
   idx=route.length;target.position.y=0
 }
 step(0);render(1)
 // Wait while the player moves their thumb from the retry button to the controls.
 field.waitingForInput=true
 msg(point.label+'　·　준비되면 이동하거나 행동 버튼을 누르세요')
}
// Target times are generous estimates per obstacle type, scaled by each stage's length.
function par(){return L===29?75:({log:9,rope:7+5*goal,croc:6+3.2*goal,cliff:11,run:7,stealth:14,echo:8+2.6*route.length,weight:8+5*route.length,fight:6+3.2*hpTotal,raft:13,swim:13,bounce:9})[type]}
function openCage(){
 if(practice&&drillGate>=0){win();return}
 if(journey&&journey.i+1<journey.legs.length){
   if(L===29){nextArea();return}
   // Open the door before leaving the enclosure. Score only once the animal
   // is safe, so a retry or tab close during an escort never skips a level.
   journey.releasing=true;journey.targetTime=par()
   clearPlayInput()
   $('gauge').hidden=$('heart').hidden=$('jumpNow').hidden=true
   $('meter').textContent='';$('prompt').hidden=false
   $('prompt').textContent='우리가 열렸어요　·　다음은 '+journey.legs[journey.i+1].name
   if(!practice&&L===4&&!stars[4]){
     field.gift=giftLeaf(world,0,0,0,.77);field.gift.visible=false
   }
   mode='rescue';change('rescue');chord();voice(L)
   return
 }
 if(L===29&&phase<3)start(L,phase+1)
 else win()
}
function win(){
 recordEvent('clear')
 clearPlayInput()
 $('heart').hidden=true
 $('gauge').hidden=true;$('meter').textContent=''
 $('jumpNow').hidden=true;$('prompt').classList.remove('now')
 // The second star needs a pass with no failure on this stage since it was last cleared.
 if(practice){
   $('prompt').textContent='연습 성공'
   if(L===29&&phase===3&&cinema){beginChorus();return}
   mode='rescue';change('rescue');chord();voice(L);return
 }
 const firstGift=!stars[L]&&friends[L],firstTime=!stars[L]&&L<29
 if(!trek&&L===4&&!stars[4]){
   field.gift=giftLeaf(world,0,0,0,.77)
   field.gift.visible=false
 }
 if(firstGift){
   if(Object.keys(friends).every(n=>!stars[n]))bonds.charm=L
   msg(firstGift[0]+'의 약속　·　'+firstGift[1],L===4?3:2)
 }
 wallet.misses[L]=0
 finishStage()
 let n=1+!fails[L]+(clock<=(journey?.targetTime??par()));fails[L]=0
 if(!best[L]||clock<best[L])best[L]=clock
 stars[L]=max(stars[L],n)
 // Commit the next checkpoint before the rescue animation or a possible reload.
 current=max(current,min(L+1,29));unlocked=max(unlocked,Math.floor(current/5))
 if(L===29)complete=true
 save()
 const duration=(journey?.retried?'재도전 후 ':'')+(journey?.time??clock).toFixed(1)+'초'
 $('prompt').classList.remove('now');$('jumpNow').hidden=true;$('prompt').textContent=levels[L][1]+' 구출 성공!　'+rate(n)+'　'+duration
 if(firstTime)showJoined(L)
 if(L===29&&journey&&cinema){beginChorus();return}
 mode='rescue';change('rescue');chord();if(L<29)voice(L)
}
function success(dt){
 door.position.y=min(2.6,st*3.5);marker.visible=false
 const out=ease((st-.47)/1.42),dir=x>0?-1:1
 captive.position.z=out*3.12
 captive.position.x=dir*1.22*ease((out-.29)/.71)
 if(L===29){
   captive.neck.rotation.y=.18*sin(st*3);captive.rotation.y=PI+.21*out
   captive.limbs.forEach((leg,j)=>leg.rotation.x=sin(st*9)*.54*(j===1||j===2?1:-1))
 }else{
   captive.rotation.y=dir*.58*sin(out*PI)
   if([2,10,11,20].includes(L))captive.position.y=out*(L===20?.64:1.24)
 }
 if(L===0)firstFriend.leave(captive,st,-dir)
 if(L===4){
   captive.rotation.y=-dir*1.49*ease((st-.88)/.91)
   for(const beat of [1.92,2.22,2.76])if(st>=beat&&st-dt<beat){
     const volume=beat===2.76?.6:1
     noise(470,.31*volume,.19,0,2);note(318,108,.29*volume,.15)
   }
   $('prompt').textContent=st<1.9?'콩이가 코를 내밉니다.':st<2.22?'똑.':st<2.76?'똑, 똑…':'똑, 똑… 똑!'
 }
 if(L===19){
   reuniteApes(dir)
   if(st>=2.1&&st-dt<2.1)for(const [i,f] of [392,494,587].entries())note(f,f,.13,.54,i*.158)
 }
 if(st>(L===4?3:L===19?3.26:2)){
   if(journey?.releasing){journey.releasing=false;nextArea();return}
   stageEnd()
 }
}
function stageEnd(){
 if(practice){drillResult(true);return}
 mode='won'
 if(L===29){farewell();return}
 if(L%5===4){
   // The first finished chapter also shows the way to the photo.
   const photo=joined===4
   showJoined(-1);chapterEnd(photo)
 }else prepareStage(()=>campaign(L+1))
}
function chapterEnd(photo){
 modal('CHAPTER COMPLETE','챕터 '+num((L+1)/5)+' 완료','<p>'+['코끼리 우리 아래에서 강 하류로 이어지는 수송 지도를 찾았습니다.','늑대가 무리로 돌아가자 숨겨진 동굴이 드러납니다.','폭포 너머로 Julia를 태운 승강기가 사라집니다.','밀렵꾼 우두머리가 달아나자 새끼 오랑우탄이 무리의 품으로 돌아갑니다.','수송 명부 끝에 Julia의 이름과 감시탑의 번호가 적혀 있습니다.'][(L-4)/5]+'<br>이번 챕터　★ '+stars.slice(L-4,L+1).reduce((a,b)=>a+b,0)+' / 15'+(medal?'<br>◆ 숲의 개척자 · 보석 없이 완료':'')+(earned?'<br>◆ 혼자 힘으로 · 명예 배지 획득':'')+'</p>',[['다음 챕터 시작',()=>prepareStage(()=>campaign(L+1))],['함께 춤추기 · '+festivalName(L+1),()=>launchArcade('beat',L+1)],['메인 화면',menu]])
 if(photo)showSnapshot(()=>familyPanel(()=>chapterEnd(photo)))
}
function leap(X,Z,duration,height,done,Y=0){hop={X,Z,duration,height,done,Y,x,s,y};change('hop');noise(750,.18,.31);note(160,320,.065,.15)}
function airborne(){
 const h=hop,point=hopPosition(h,st,ease)
 x=point.x;s=point.s;y=point.y
 if(point.landed){change('walk');h.done();noise(210,.38,.15)}
}
function vines(dt){
 if(L===28){objects[0].friend.position.y=.13*sin(t*4);if(t<.1)msg('돌아온 오랑우탄이 첫 줄을 당겨 줍니다.')}
 let period=(L===28?3.55:3.22)-(goal-1)*.16
 for(const vine of objects)vine.swing(t,period)
 // A swinging player can cross the bank before touching the ground.
 if(state==='hop'){hint='착지 중…';return}
 if(state==='walk'){
 if(s>=end)return
 let o=objects[0],near=s>=2.45&&abs(o.X-x)<1.95&&o.Z-s<2.15
 hint=s<2.45?'W　앞쪽 금빛 선까지 이동':near?'E　지금 덩굴 잡기!':'줄이 다가올 때 E · 놓치면 추락'
 if(near&&!combo){noise(1300,.24,.38);note(588,784,.13,.23);combo=1}if(!near)combo=0
 if(act()&&s>=2.45){
 if(near){change('swing');note(290,580);idx=0}
 else fail(abs(o.X-x)>=1.95?'덩굴과 너무 멀어요. 금빛 선 가운데에 서세요.':'덩굴이 닿지 않았어요. 손잡이가 빛날 때 잡으세요.','wet')
 }}
 if(state==='swing'){
 let o=objects[idx],next=objects[idx+1]
 x=o.X;s=o.Z;y=o.Y-2.14
 if(!next){
 // Let the final vine carry the player to shore without a second tap.
 const inReach=s>=end-.85
 hint='반대편에 닿으면 자동으로 착지합니다'
 if(s>=end || (inReach && st>.22 && act())){
   leap(0,end+1.25,.48,.8,()=>{})
   hint='착지 중…'
 }
 return
 }
 const canTransfer=abs(next.Z-s)<1.75&&s>=o.z+4.1
 hint=canTransfer?'E　다음 줄로 갈아타기!':'다음 덩굴이 가까워지면 E'
 if(st>.22&&act()){
   if(!canTransfer)fail('줄을 너무 일찍 놓았습니다.','wet')
   else{idx++;st=0;note(360,720)}
 }
 }
}
function crocRate(){
 const rate=L===7?.68:L===9?.8:L===24?.97:.91
 return difficulty==='explore'?rate*.82:rate
}
function crocs(dt,dx){
 const rate=crocRate(),hold=difficulty==='explore'?2.25:1.65
 for(const o of objects){
   const {p,pose}=o
   swimPath(o,t,pose)
   buoy(o,dt,state==='head'&&target===o)
   const surface=forest.flow.at(pose.x,pose.s)
   pos(p,pose.x,pose.y+o.bob+surface*.25,pose.s)
   p.rotation.set(.035*pose.stroke,pose.yaw,.049*pose.stroke)
   o.tail.rotation.y=.41*sin(t*o.rate*2.65+o.offset*2.65-.94)
   const stage=protectedHead(o)?0:mouth(o,t,rate)
   if(stage===2&&!o.open&&t>dt){
     forest.flow.disturb(pose.x,pose.s-.59,-.067,.63)
     forest.bursts.emit(t,pose.x,-.65,pose.s-.78,9,false,.63)
     if(abs(pose.s-s)<5)noise(280,.37,.19,0,1.3,pose.x*.31)
   }
   o.open=stage===2;o.warn=stage===1
   // Rapid warning tremor and a finite closing time inside the open interval.
   const phase=(t*rate+o.offset)%3.2
   o.jaw.rotation.x=o.open?-(.22+.84*ease((phase-2.35)/.12)) * ease((3.2-phase)/.11):o.warn?-.15*abs(sin(t*23))-.2*ease((phase-2.25)/.1):0
   o.tag.visible=false
 }
 if(L===29&&idx===goal&&objects[0].friend){
   const p=objects[0].friend
   p.position.x-=dt*2
   if(!combo){
     p.greetedAt=t
     note(330,610,.23,.17);msg('회색늑대가 마지막 둑을 비워 줍니다.');combo=1
   }
 }
 if(s>=end||state==='hop')return
 if(state==='head'){
   x=target.p.position.x;s=-target.p.position.z;y=target.p.position.y+.5
   if(target.open||st>hold){fail(target.open?'악어가 입을 벌렸습니다.':'악어가 잠수했습니다. 다음 머리로 바로 이동하세요.','wet');return}
 }
 if(s<2.4){hint='W　금빛 선에 접근하세요';return}
 const side=dx<0?0:dx>0?1:x>0?1:0
 const dest=objects[idx*2+side]
 if(dest){
   dest.tag.visible=true
   dest.mark.material=dest.open?mat(0xd33424):dest.warn?gold:glow
   dest.mark.scale.y=dest.warn?.49+.21*sin(t*19):.31
 }
 hint=dest?'A / D　방향 선택　 Space　도약':'Space　마지막 둑으로 점프'
 mood=dest&&protectedHead(dest)?'뚝의 약속 · 왼쪽 안전':dest?(side?'오른쪽　':'왼쪽　')+(dest.open?'입이 열렸습니다':dest.warn?'곧 열립니다!':'입을 닫았습니다'):''
 if(state==='head'){
   const remaining=protectedHead(target)?hold-st:min(hold-st,(2.35-(t*rate+target.offset)%3.2)/rate)
   mood+=(dest?'　·　':'')+'발밑 '+max(0,remaining).toFixed(1)+'초'
 }
 if(jump()){
   if(state==='head')target.speed=.82
   if(!dest){leap(0,end+.7,.51,1,()=>{});return}
   // A key press refers to the last displayed state, just before this tick.
   const safe=mouth(dest,t-dt,rate)===0||(!dest.open&&!dest.warn)
   // Aim at the analytic intercept, not where the head was at takeoff.
   const when=.47,spot=swimPath(dest,t+when,{})
   leap(spot.x,spot.s,when,.99,()=>{
     if(!protectedHead(dest)&&(!safe||mouth(dest,t,rate)===2)){fail('입을 닫고 있는 악어를 골라야 합니다.','wet');return}
     target=dest;idx++;change('head');noise(530,.33,.31)
     dest.speed=-2.04
     forest.flow.disturb(x,s,-.136,.95,4.8)
     forest.bursts.emit(t,x,-.46,s,31,false,.89)
   },spot.y+.5)
 }
}
// The dodge rhythm is shared, but only poachers take damage and trigger hit effects.
let bout
function beginBout(){
 bout={side:L===17?-1:1,dodged:false,perfect:false,buffer:0,
   care:L!==19,relief:-3,alarm:-3,shield:false,
   pending:0,stop:0,impact:-3,damage:-3,miss:-3,chain:0,near:0}
}
function fightSound(power,hurt=false){
 impactSound(power,hurt,bout.side,note,noise)
 if(!buzz)return
 if(padActive)padDevice?.vibrationActuator?.playEffect?.('dual-rumble',{duration:145,weakMagnitude:.62,strongMagnitude:min(.95,power*.68)})?.catch?.(()=>{})
 else if(touch)navigator.vibrate?.([38,23,52])
}
function roar(side){
 note(87,168,.22,.22,0,'triangle')
 note(173,62,.22,.51,.14,'triangle')
 noise(582,.74,.39,.12,3.8,side*.37)
}
// Tom steadies one arm, takes the loose end, then lets the animal withdraw.
// Freeze obstacle time during the action. No hit stop, punches or recoil.
function tend(o,dt){
 const q=bout,side=q.side,j=side>0?1:0,knot=o.bindings[j]
 q.pending=max(0,q.pending-dt)
 const pose=carePose(q.duration,q.pending,o.freed,ease)
 const {elapsed,reach,trust,release}=pose
 q.hand=pose.hand;q.trust=pose.contact
 o.pose(t,0,0,side,0,0)
 const {arms,skull,eyes,jaw,torso}=o.joints
 const {shoulder,elbow,hand}=arms[j]
 torso.rotation.x+=.11*reach
 shoulder.rotation.set(-1.16-.18*q.hand,-.41*side,.05*side,'YXZ')
 elbow.rotation.x=-.41-.43*q.trust
 hand.rotation.x=-.19-.77*q.trust
 skull.rotation.x=.13*reach+.25*sin(PI*trust)
 jaw.rotation.x=-.15
 for(const eye of eyes)eye.scale.y*=1-.88*sin(PI*trust)
 if(L===15){
   knot.position.y=-.52-release*.77
   knot.scale.setScalar((1+.32*release)*(1-ease((release-.72)/.28)))
 }else{
   knot.position.z=.59*release
   knot.position.x=side*.34*release
   knot.scale.setScalar(1-ease((release-.57)/.43))
 }
 if(elapsed>=.5&&knot.visible){
   // A short plucked chord marks the cord slipping or the dart sliding free.
   if(elapsed-dt<.5){
     note(587,587,.11,.27,0,'triangle');note(880,880,.085,.48,.12)
   }
   if(release>=1)knot.visible=false
 }
 hint=trust?'가만히 손을 맞댑니다':L===15?'매듭을 천천히 풀고 있어요':'마취침을 조심히 뽑고 있어요'
 if(q.pending)return
 knot.visible=false
 o.freed++
 q.relief=t;q.side*=-1;q.dodged=q.perfect=false
 timer=guard=q.buffer=0
 if(o.freed<2){hint='반대쪽 팔을 살피세요';return}
 leavePath(o)
 for(const [i,f] of [392,494,587].entries())note(f,f,.094,.41,i*.147)
 msg(objects[idx]?'한 마리 더 있어요. 붉은 깃을 찾아보세요.':meeting?'어미가 숲길 왼쪽에서 기다립니다.':'무리가 안심하고 길을 비켜 줍니다.',1.7)
}
function leavePath(o){
 o.fled=t;o.exitX=o.position.x;o.exitZ=o.position.z
 o.exitSide=x>0?-1:1
 idx++
}
// The snare-free mother takes a club from the leader. Her intervention
// protects against one missed dodge, even without the optional bond.
function familyGuard(){
 const q=bout,m=q.mother,boss=objects[2]
 if(boss.hp===2&&q.arrival===undefined){
   q.arrival=t;q.shield=active()&&!(bonds.spent&chapterBit());q.flank=x<0?1:-1
   msg(q.shield?'다래의 어미가 한 번 막아 줍니다!':'다래의 어미가 몽둥이를 빼앗습니다!',2.2)
   note(294,392,.17,.28);note(440,587,.14,.38,.17)
 }
 if(q.arrival===undefined)return
 if(!active())q.shield=false
 const age=t-q.arrival,run=ease(age/.72),side=q.flank
 const block=1-ease((t-(q.protectedAt??-3))/.72)
 const back=ease((age-.92)/.8)
 const exit=ease((t-(boss.fled??t))/1.15)
 m.visible=exit<1
 pos(m,x+side*(5.1-3.38*run+1.41*back-1.36*block+exit*2),0,s+1.68+back*.34-block*.44+exit*4)
 m.rotation.y=-side*(1.5-.95*back+.24*block)
 m.pose(t,0,1-run+exit,side,0,0)
 const arm=m.joints.arms[side>0?1:0]
 arm.shoulder.rotation.x-=1.26*max(run-back,block)
 if(run===1)boss.clubs[side>0?0:1].visible=false
}
function reuniteApes(dir){
 const m=bout.mother,arrive=ease((st-.34)/1.55),embrace=ease((st-1.74)/.73)
 m.visible=true;m.scale.setScalar(.86)
 pos(m,dir*(4.76-3.12*arrive),0,end+2.11)
 m.rotation.y=-dir*(1.3-.98*arrive)
 m.pose(t,0,1-arrive,dir,0,0)
 const {torso,skull,arms,eyes}=m.joints
 torso.position.y-=.23*embrace
 torso.rotation.x+=.37*embrace
 skull.rotation.x=.42*embrace
 for(const eye of eyes)eye.scale.y*=1-.85*embrace
 for(const [i,{shoulder,elbow}] of arms.entries()){
   shoulder.rotation.x-=.29*embrace
   shoulder.rotation.y=-(i?1:-1)*.82*embrace
   elbow.rotation.x-=.88*embrace
 }
 // Nuzzle, then turn back towards Tom for the cub's signature wave.
 const wave=ease((st-2.08)/.8)
 captive.rotation.y+=dir*(1.19*embrace-1.74*wave)
 captive.position.z+=.078*wave
 skull.rotation.x-=.21*wave
 skull.rotation.z+=dir*.12*wave
 $('prompt').textContent=st<1.7?'다래가 어미를 발견했어요!':'다래가 어미 품에 안겼습니다.'
}
function fight(dt){
 const q=bout,enemy=objects[idx]
 if(q.mother)familyGuard()
 for(const o of objects){
   if(o.fled!==undefined){
     const u=(t-o.fled)/1.16
     o.position.x=o.exitX+o.exitSide*ease(u)*5.4
     o.position.z=o.exitZ-ease(u)*3.4
     o.rotation.y=(L===19?PI:0)+o.exitSide*2.39*ease((u-.14)/.44)
     o.visible=u<1
     o.pose?.(t,0,1,q.side,0,0)
   }else if(o!==enemy)o.pose?.(t,0,0,1,0,0)
 }
 if(!enemy){lock=max(0,lock-dt);hint='길이 열렸습니다　·　우리로 이동하세요';return}
 const rate=L===15?1:L===17?1.12:1.25
 const dist=-enemy.position.z-s,reach=L===19?1.63:2.08
 const approach=dist>3.1&&timer===0
 enemy.position.x+=(x-enemy.position.x)*(1-Math.exp(-dt*(approach?2:8)))
 q.near+=((approach?ease((6-dist)/3):1)-q.near)*(1-Math.exp(-dt*5))
 lock=max(0,lock-dt);guard=max(0,guard-dt)
 if(approach){
   enemy.position.z+=dt*2.94
   hint=L===19?'다가오는 밀렵꾼을 기다리세요':L===15?'팔을 피한 뒤 올가미를 풀어 주세요':'팔을 피한 뒤 붉은 마취침을 뽑아 주세요'
 }else if(q.pending>0){
   if(q.care){tend(enemy,dt);return}
   q.pending=max(0,q.pending-dt)
   hint='반격 중'
   if(!q.pending){
     hint='반격 성공'
     enemy.hp--;q.chain++;q.impact=t
     const out=enemy.hp<=0,power=out?1.24:q.perfect?1.16:1
     fightSound(power)
     q.stop=calm?0:out?.094:.062
     enemy.kicked=t;enemy.lastSide=q.side
     q.anchor=true
     q.fx.emit(t,x+.16*q.side,1.51,s+.98,q.side,power,false)
     timer=guard=q.buffer=0;q.dodged=false
     q.side*=-1
     if(out){
       leavePath(enemy)
       if(!objects[idx])msg('밀렵꾼들이 달아났습니다!')
     }
   }
 }else{
   enemy.position.z+=(-s-reach-enemy.position.z)*(1-Math.exp(-dt*7))
   const beat=encounterStep(q,{
     before:timer,dt,rate,jump:jump(),action:hit('KeyJ')||q.care&&key('KeyJ')
   })
   timer=beat.timer
   if(beat.windup){
     noise(310,.67,.53,0,1,q.side*.32)
     note(157,70,.17,.63,0,'sawtooth')
     if(L!==19)roar(q.side)
   }
   if(beat.swing)noise(891,.49,.28,0,.51,q.side*.64)
   if(beat.dodge){
     q.dodged=true;q.perfect=beat.perfect
     guard=beat.guard
     noise(544,.44,.23,0,1,-q.side*.54)
   }
   if(beat.strike){
     if(!q.dodged){
       if(q.care){
         life--;q.alarm=t;guard=.35
         if(!life){fail('무리가 놀라 숲길에서 물러났습니다.','retreat');return}
       }else if(q.shield){
         q.shield=false;q.protectedAt=t
         bonds.spent|=chapterBit();commit();bondStatus()
         msg('어미가 앞을 막아 줬어요!',1.4)
         note(587,784,.15,.38)
       }else{
         life--;q.chain=0;q.damage=t;q.stop=calm?0:.049
         q.fx.emit(t,x,1.51,s+.12,-q.side,.78,true)
         fightSound(.86,true)
         if(!life){fail('밀렵꾼에게 붙잡혔습니다.','hit');return}
       }
     }else{
       q.miss=t
       note(220,q.perfect?872:475,.13,.16)
     }
   }
   q.buffer=beat.buffer
   if(beat.respond){
     q.buffer=guard=0
     if(q.care){
       q.pending=q.duration=enemy.freed?1.52:.91
       tend(enemy,0);return
     }
     lock=.37;q.pending=.105
     noise(1103,.47,.111,0,.59,q.side*.29)
   }
   if(beat.reset){timer=guard=q.buffer=0;q.dodged=q.perfect=false;q.chain=0;if(!q.care)q.side*=-1}
   hint=timer<1.02?'팔이 올라오면 회피 준비':timer<1.78?(q.dodged?'회피 중':'Space　지금 회피!'):
     q.care?(!q.dodged?'물러서서 다음 기회를 기다리세요':L===15?'J　지금 올가미 풀기':'J　지금 마취침 뽑기'):
     !q.dodged?'다음 공격에 대비하세요':timer<2.73?(q.perfect?'J　완벽 회피 · 반격!':'J　지금 반격!'):'다음 공격에 대비하세요'
 }
 const since=t-(enemy.kicked??-2),kick=1-ease(since/.39)
 if(q.care||enemy.hp>0){
   if(kick)enemy.position.z-=dt*4.2*kick
   if(enemy.pose)enemy.pose(t,timer,approach?1:0,kick?enemy.lastSide:q.side,kick,0)
   else{
     const lift=ease((timer-.63)/.45),recover=ease((timer-1.59)/.24)
     for(const [i,arm] of enemy.arms.entries()){
       arm.rotation.x=.14+lift*2.19-recover*1.12+.103*sin(t*4)
       arm.rotation.z=(i?1:-1)*(.061+.34*lift*(1-recover))
     }
     enemy.rotation.x=-.095*lift+.19*recover-.3*kick
     enemy.position.y=.026*(1+sin(t*5))
   }
 }
}

const weights=()=>L===2?[1,2,3]:L===12?[2,3,4]:[3,5,7]
function puzzles(dt){
 if(idx>=route.length){
   if(L===25)objects[0].friend.greetedAt??=t
   target.position.y=min(0,target.position.y+dt*5);hint='다리를 건너 우리로 이동하세요';return
 }
 let echo=type==='echo',f=Math.floor(timer/.78),show=echo&&f<route.length
 if(L===25){objects[0].friend.position.y=show?.32*abs(sin(timer*4)):0;if(t<.1)msg('새끼 코끼리가 알려 주는 순서를 기억하세요.')}
 if(show&&timer%.78<dt){
   const beat=route[f],pitch=[330,440,553][beat]
   note(pitch,pitch,.35,.69)
   if(L===16){
     note(pitch*.71,pitch*.33,.29,.34,0,'sine',.53*(beat-1))
     noise(386,.5,.13,0,.61,.53*(beat-1))
   }
 }
 if(show&&timer%.78<dt&&L===29)noise(265,.82,.27)
 timer+=dt
 let pad=objects.findIndex(p=>abs(x-p.position.x)<1.03&&abs(s-2)<1.2)
 if(!echo){
 let w=weights(),total=()=>w.reduce((a,v,i)=>a+(on[i]?v:0),0)
 objects.forEach((p,i)=>p.material=on[i]?gold:i===pad?glow:mat(0x996c27))
 hint=pad<0?'발판의 추를 골라 목표 무게를 정확히 맞추세요':'E　무게 '+w[pad]+' 추 '+(on[pad]?'내리기':'올리기')+'　·　Space　모두 내리기'
 mood='추　'+w.join(' · ')+'　　현재 '+total()+' / 목표 '+route[idx]+(route.length>1?'　('+(idx+1)+'/'+route.length+')':'')
 if(hit('KeyR')||jump()){on.fill(false);note(220,150);return}
 if(act()&&pad!==-1){
 on[pad]=!on[pad];note(on[pad]?330+pad*110:260,on[pad]?330+pad*110:200)
 if(total()===route[idx]){idx++;on.fill(false);if(idx===route.length)chord();else{note(440,880,.2,.4,.15);msg('잠금 하나가 풀렸습니다. 다음 목표 무게 '+route[idx])}}
 }
 return}
 objects.forEach((p,i)=>p.material=show?(i===route[f]&&timer%.78<.61?glow:mat(0x87642c)):i===pad?glow:mat(0x996c27))
 hint=show?'빛과 소리의 순서를 기억하세요':'발판 위에서 E　·　Space 다시 듣기'
 mood=idx+' / '+route.length
 if(L===29)hint=show?'Julia가 두드리는 신호를 기억하세요':'E　Julia의 신호 순서대로 발판 누르기 · Space 다시 듣기'
 if(hit('KeyR')||jump()){timer=idx=0;return}
 if(!show&&act()&&pad!==-1){
 if(route[idx]===pad){idx++;note(330+pad*110,330+pad*110);if(idx===route.length)chord()}
 else{timer=idx=0;msg('순서가 다릅니다. 다시 시도하세요.');note(150,76)}
 }}
// The top seam is also the physical hand contact line. The split ledge sheds
// its right half when loaded. The player must traverse to the intact left root.
function buildRim(){
 const split=L===13||L===27
 for(const d of [-1,1]){
   const a=d*1.72
   for(const z of [2.82,4.13])stick(land,0xe4b744,a,.12,z,a-d*.39,.12,z,.122)
   stick(land,0xe4b744,a,.12,2.82,a,.12,4.13,.081)
   for(let j=0;j<4;j++){
     const z=-3.76+j*1.48
     stick(land,0xd5bb7b,d*.32,.079,z,0,.079,z+.26,.052)
   }
   curvedWood([[d*3.3,.09,end+.85],[d*2.8,-.26,end-.21],[d*2.59,-.62,end-.76],
               [d*2.78,-1.4,end-.94],[d*3.49,-2.35,end-.81],[d*3.29,-4.48,end-.58]],.153,0x573623)
   for(let j=0;j<4;j++){
     const z=end-.84
     fern(d*(2.6+.24*j),-.63-j*.72,z,.85,5)
   }
 }
 field.rim=scenery(0,0,end)
 for(let j=0;j<13;j++){
   const a=(j-6)*.405
   const p=split&&a>-.85?field.rim:land,z=p===land?end:0
   const lip=mesh(p,coarse,j%2?0x757364:0x71644e,a,-.619,z-.15,.86,.66,1.08)
   lip.rotation.y=sin(j*2.41)*.4
   stick(p,0xc09257,a-.218,-.35,z-.56,a+.218,-.35,z-.56,.215)
   if(j%3===0)stick(p,0x484230,a,-.36,z-.54,a+.088,-.764,z-.58,.117)
 }
 batch(field.rim)
 if(split)curvedWood([[-3.31,-.08,end],[-2.34,-.32,end-.56],[-1.86,-.36,end-.6],[-.66,-.41,end-.63]],.147,0x80552e)
 field.beacon=glimmer(world,1.21,0xffce61)
 field.beacon.visible=false
 if(L===11||L===27)cliffObstacle()
}
function chips(x,y,s,count=25){
 forest.bursts.emit(t,x,y,s,count,true)
 noise(1450,.36,.17,0,.48,clamp(x/4,-1,1))
 noise(430,.45,.33,.09)
}
function gripLine(u){
 // Vertical compliance of the shelf. The central slab sags under load.
 const sag=(L===13||L===27)?.23*ease(u/.94):0
 return -.309-.13*sin(13*u)*Math.exp(-5.1*u)-sag*ease((x+.85)/.54)
}
const handB=new T.Vector3()
function brace(){
 const climb=state==='hop'&&hop?.mantle
 const u=climb?min(1,st/hop.duration):0
 const strain=climb?hop.age:st
 const lift=ease(u/.68)
 const weight=1-ease((u-.52)/.41)
 if(!weight)return
 const slide=!climb&&key('KeyA')&&(L===13||L===27)&&x> -1.45
 const swing=sin(strain*9)*Math.exp(-3.7*strain)
 const b=hero.body
 hero.rotation.y=0;b.rotation.z=0;b.rotation.x=0
 hero.spine.rotation.y=0;hero.spine.rotation.x=-.14-.52*lift
 hero.neck.rotation.x=.34
 for(let j=0;j<2;j++){
   const arm=hero.limbs[2*j],elbow=hero.bends[2*j]
   const motion=slide?.13*max(0,sin(t*18+(j?PI:0))):0
   arm.rotation.set(2.74-1.87*lift-motion-.14*swing,0,0)
   elbow.rotation.x=.29+1.14*lift
   hero.limbs[2*j+1].rotation.x=(j?.58:.13)+.41*swing+(j?1.13:.32)*sin(u*PI)
   hero.bends[2*j+1].rotation.x=(j?-1.06:-.45)-.51*swing
 }
 hero.bends[0].localToWorld(palm.set(0,-.376,0))
 hero.bends[2].localToWorld(handB.set(0,-.376,0))
 palm.lerp(handB,.5)
 const dy=gripLine(strain)-palm.y,dz=-end+.61-palm.z
 hero.position.y+=dy*weight;hero.position.z+=dz*weight
}
const gripLimit=()=>(L===3?2.3:1.65)+(difficulty==='explore'?1:0)
const breathLimit=()=>difficulty==='explore'?6:4
function cliff(dt){
 const danger=objects[0],shift=L===13||L===27
 if(danger){
   const offset=crosswind(t)
   danger.position.x=offset
   if(L===11){
     danger.rotation.x=t*2.36
     danger.rotation.y=cos(1.8*t)>0?0:PI
     danger.leaves.forEach((leaf,j)=>{
       const u=(t*(.65+.24*sin(j*21))+j*.618)%1,a=j*2.4+u*2.1,r=.44+.27*cos(j*32)
       leaf.position.set(3*u-1.5,r*sin(a),r*cos(a))
       leaf.rotation.set(j+t*7,.48*sin(t*6+j),.43*cos(t*4+j))
       leaf.scale.x=.36*sin(PI*u)
     })
   }
   else{
     const angle=Math.asin(offset/8.2)
     const height=9.62-8.2*cos(angle)
     danger.position.y=height;danger.rotation.z=angle
     danger.cord.position.x=offset*.5;danger.cord.position.y=(9.62+height)*.5
     danger.cord.rotation.z=angle;danger.cord.scale.y=8.2
   }
 }
 if(state==='hang'){
   timer-=dt;mood='악력　'+max(0,timer).toFixed(1)+'초'
   hint=shift&&x>-.85?'A　왼쪽 가지로 옮겨 잡기':'E　빠르게 올라가기!'
   if(shift&&key('KeyA'))x=max(-1.45,x-dt*3)
   if(shift){
     field.rim.position.y=-.23*ease(st/.94)
     field.rim.rotation.z=-.034*ease(st/.93)
     if(st>=.51&&st-dt<.51)chips(.5,-.48,end-.81,36)
     if(st>=1.16&&st-dt<1.16)chips(-.27,-.51,end-.81,24)
   }
   if(timer<=0)fail('악력이 다해 손이 풀렸습니다.')
   else if(act()&&(!shift||x<=-.85)){
     const age=st
     leap(x,end+.86,.68,.22,()=>{noise(164,.47,.32)})
     hop.mantle=true;hop.age=age
   }
   return
 }
 if(state==='hop'||s>=end)return
 const launch=cliffLaunch({s,x,run,end,t,danger:!!danger})
 const {blocked}=launch
 const dash=touch?(touchRun?'W 유지　·　금빛 구간에서 점프':'W 누른 채 질주 한 번'):'Shift + W　앞으로 질주'
 hint=run<4?(s>-.65&&!run?'S　뒤로 물러나 도움닫기 거리 확보':dash):abs(x)>=1.72?'A / D　중앙으로 이동':s<2.82?'금빛 선에서 Space 로 도약':blocked?'경로 막힘　·　다시 도움닫기':'Space　지금 뛰세요!'
 if(touchRun)$('touchJump').classList.toggle('ready',run>=4&&abs(x)<1.72&&s>=2.82&&!blocked)
 mood='도움닫기　'+min(100,Math.floor(run/4*100))+'%'
 if(danger){
   danger.blocked=blocked
   mood+=(blocked?'　경로 막힘!':'　통과 가능')
 }
 if(!jump())return
 setTouchRun(false)
 const {reason,good,collision,dst,duration,altitude,height}=launch
 chips(x,.098,s,13)
 leap(x,dst,duration,height,()=>{
   if(good){
     change('hang');timer=gripLimit()
     chips(x,-.42,end-.78,34);note(270,120);rumblePad()
   }else{
     if(collision){x+=Math.sign(cos(t*1.8))*.39;noise(125,.83,.39)}
     fail(reason)
   }
 },altitude)
 hop.crossing=collision
}
function gauge(label,value,from,to,ready=false){
 const el=$('gauge')
 el.hidden=false;el.classList.toggle('ready',ready)
 $('gaugeLabel').textContent=label
 $('zone').style.left=(100*from)+'%'
 $('zone').style.width=(100*(to-from))+'%'
 $('pin').style.left=(100*clamp(value,0,1))+'%'
}
function guidance(){
 $('gauge').hidden=true
 if(bout&&mode==='play'&&objects[idx]){
   const q=bout,counter=timer>=1.78&&q.dodged
   const health='♥ '.repeat(life)+'  '
   if(q.care){
     const task=L===15?'올가미 ':'마취침 ',n=idx*2+objects[idx].freed
     const label=health+task+n+' / '+(2*goal)
     const cue=t-q.alarm<.72?'놀람':t-q.relief<.62?'안심':q.dodged?'회피':''
     if(q.pending)gauge(label+'　진정 중',1-q.pending/q.duration,0,1,true)
     else gauge(label+'　'+cue,timer/2.8,(counter?1.78:1.02)/2.8,(counter?2.73:1.78)/2.8,counter?timer<2.73:timer>=1.02&&timer<1.78)
     return
   }
   const meter=health+(idx+1)+' / '+goal+'  '+'◆'.repeat(objects[idx].hp)+(q.shield?'　보호':'')
   const result=t-q.damage<.51?'피격':t-q.impact<.62?(q.chain>1?q.chain+'연속 반격':'명중'):q.dodged?(q.perfect?'완벽 회피':'회피'):''
   const open=counter?1.78:1.02,close=counter?2.73:1.78
   gauge(meter+'　'+result,timer/2.8,open/2.8,close/2.8,timer>=open&&timer<close)
   return
 }
 if(type==='bounce'&&state==='walk'&&idx>0&&s<end&&mode==='play'){
   const left=max(0,1.43-timer)
   gauge('가지가 부러지기까지　'+left.toFixed(1)+'초',left/1.43,0,left/1.43,left>.46)
   return
 }
 if(type==='swim'&&mode==='play'&&s>4&&s<end){
   const oxygen=clamp(1-timer/breathLimit(),0,1)
   gauge((lock?'충전 완료  ':'남은 숨  ')+(oxygen*breathLimit()).toFixed(1)+'초',oxygen,0,oxygen,oxygen>.3)
   return
 }
 if((L>4&&type!=='cliff')||s>=end||mode!=='play')return
 if(L===0&&state==='walk'&&s>3.1){
   const next=hurdles.find(z=>z>s)
   if(travel){
     const ahead=moveStick('z')
     const predicted=s+ahead*travel*(key('ShiftLeft')?7.4:4.18)/(thumbStick.pointer===null&&(key('KeyA')||key('KeyD'))?Math.SQRT2:1)
     const clear=!hurdles.some(z=>abs(z-predicted)<.38)&&abs(x)<=.63
     gauge(clear?'착지 예상 지점 안전':'착지 위치 조정',1-travel/.8,0,1,clear)
   }else if(next){
     const distance=next-s,range=key('ShiftLeft')?4.2:2.48
     gauge('가시덩굴까지 '+distance.toFixed(1)+' m',1-distance/4.5,1-range/4.5,.91,distance<=range&&distance>.38)
   }else gauge('통나무 중심 잡기',.5+x/1.26,.32,.68,abs(x)<.22)
 }else if(L===1&&state==='walk'&&s>=2.45){
   const vine=objects[0],aligned=abs(vine.X-x)<1.95
   gauge(!aligned?'덩굴과 가로 위치 맞추기':combo?'지금 손을 뻗으세요':'덩굴이 돌아올 때까지 대기',1-(vine.Z-s)/12,.821,1,!!combo)
 }else if(L===2&&idx<route.length){
   const total=on.reduce((n,v,i)=>n+(v?i+1:0),0)
   const labels=on.map((v,i)=>(v?'● ':'○ ')+(i+1))
   gauge(labels.join('　')+'　　'+total+' / '+route[idx],total/6,.62,.71,total===route[idx])
 }else if(type==='cliff'&&state==='walk'){
   const danger=objects[0]
   const path=danger?(danger.blocked?'  ·  경로 막힘':'  ·  통과 가능'):''
   if(run<4)gauge('도움닫기　'+min(4,run).toFixed(1)+' / 4 m'+path,run/4,.88,1)
   else gauge(abs(x)>=1.72?'중앙으로 이동':'금빛 구간에서 도약'+path,(s+2)/6.16,4.82/6.16,1,s>=2.82&&abs(x)<1.72&&!danger?.blocked)
 }else if(type==='cliff'&&state==='hang'){
   const gripTime=gripLimit()
   gauge('남은 악력　'+max(0,timer).toFixed(1)+'초',timer/gripTime,0,clamp(timer/gripTime,0,1),timer>.8)
 }else if(L===4&&timer&&s>4){
   const i=floorIdx(s),remain=1.375+i*.47-timer
   gauge('현재 발판　'+max(0,remain).toFixed(1)+'초',remain/1.375,0,.28,remain>.38)
 }
}

// The swimming rig lies horizontally. Treat contact as a capsule extending
// from the hips to the head, accounting for the same yaw used by the pose.
function airPocket(px,forward){
 const dx=-1.65*sin(hero.turn),ds=1.65*cos(hero.turn)
 return objects.find(ring=>{
   const a=ring.position.x-px,b=-ring.position.z-forward
   const u=clamp((a*dx+b*ds)/(1.65*1.65),0,1)
   return Math.hypot(a-u*dx,b-u*ds)<=1.4
 })
}
function breathe(dt){
 const air=airPocket(x,s)
 // Preserve the last displayed contact if the input arrives on the exit tick.
 const contact=air||(act()&&field.air)
 field.air=air
 field.buffer=act()?.24:max(0,(field.buffer||0)-dt)
 lock=max(0,lock-dt)
 timer+=dt
 if(contact&&(field.buffer>0||key('KeyE'))){
   if(lock<=0||field.lastAir!==contact){
     impact(contact.position.x,-contact.position.z,.57)
     noise(1750,.37,.37,0,.39);note(486,802,.14,.22)
   }
   field.lastAir=contact
   lock=.65;timer=field.buffer=0
 }
 y=-1.96+.14*sin(t*4)+.58*ease(lock/.65)+forest.flow.at(x,s)*.42
 for(const ring of objects){
   ring.position.y=-.766+.046*sin(t*4+ring.position.z)
   const ready=ring===air
   ring.material=ready?matAir:gold
   ring.scale.setScalar(ready?1.055+.026*sin(t*8):1)
 }
 hint=lock>0?'숨 충전 완료　·　앞으로 이동':air?'E　지금 숨 쉬기!':'황금 원을 향해 E 를 누른 채 이동'
 if(timer>=breathLimit())fail('숨이 다했습니다. 황금 원에 다가갈 때부터 E를 누르고 계세요.','wet')
}
const matAir=new T.MeshBasicMaterial({color:0x50ffcf})


function stopPatrol(){
 if(type!=='stealth')return
 howlTrack?.stop()
 if(objects?.[0]){objects[0].howl=0;objects[0].stopping=false}
 $('meter').classList.remove('howl')
}
function watchWolf(dx,dz,a){
 const wolf=objects[0]
 if(s>=end){
   stopPatrol()
   wolf.visible=false
   return
 }
 wolf.visible=true
 const cue=patrolCycle(t,L+1,active()&&hasSecret(1),active()&&stars[9])
 wolf.position.set(x*.52+cue.side*2.55,0,-s-4)
 wolf.howl=cue.lift
 wolf.stride=.81*cue.stride
 if(!howlTrack&&ac?.decodeAudioData&&typeof fetch==='function'){
   howlTrack=guardAudio(ac,buses.fx,()=>fetch('assets/wolf-denali.mp3'))
 }
 howlTrack?.sync(cue,pace())
 if(cue.warning&&!wolf.warned)note(431,560,.11,.35)
 wolf.warned=cue.warning
 mood=cue.howling?'늑대 하울링 · 멈추세요!':cue.warning?'서리의 경고 · 곧 멈추세요':'이동 가능'
 if(wolf.stopping!==cue.howling){
   wolf.stopping=cue.howling
   $('meter').classList.toggle('howl',cue.howling)
 }
 if(cue.detects&&(dx||dz)&&a>=0&&a<7)fail('늑대에게 발각되었습니다.','hit')
}
function course(dt,dx,dz){
 if(type==='rope')vines(dt)
 if(type==='croc')crocs(dt,dx)
 if(type==='cliff')cliff(dt)
 if(type==='fight')fight(dt)
 if(type==='echo'||type==='weight')puzzles(dt)
 if(type==='log'){
 const ahead=hurdles.find(z=>z>s)
 const ready=ahead && ahead-s<=(key('ShiftLeft')?4.2:2.48)
 hint=travel>0?'W　앞으로 이동하며 착지':ready?'W 유지　·　지금 Space 로 점프!':s>4&&s<end?'A / D　균형 잡기　·　가시덩굴 앞에서 점프':'W　앞으로 이동　·　Space　점프'
 if(s>4&&s<end){
 let k=clamp(Math.round(x/.63*4),-4,4);mood='◀ '+'─'.repeat(k+4)+'●'+'─'.repeat(4-k)+' ▶'
 if(!travel){
 // The lean feeds on itself, so the player has to correct it instead of just holding forward.
 x+=(sin(t*3)*.56+x*.6)*dt
 if(abs(x)>.63)fail('통나무에서 균형을 잃었습니다.','wet')
 else if(hurdles.some(z=>abs(s-z)<.38))fail('가시덩굴에 걸려 넘어졌습니다.','wet')
 }}
 }
 if(type==='run'||type==='stealth'){
 hint=type==='run'?(touch?'W 유지　·　질주 한 번　·　Space 도약':'Shift + W　질주　·　A / D　방향　·　Space　틈 건너뛰기'):'늑대가 고개를 들고 울면 멈추세요　·　Space 점프'
 const a=floorIdx(s)
 if(type==='stealth')watchWolf(dx,dz,a)
 else if(s>4||timer){timer+=dt;if(L===26){let f=min(end-1,timer*5.53-1.1);fire.position.z=-f;fire.scale.y=min(1,.25+timer*1.7);if(t%1<dt)noise(1100,.29,1.5);if(s<end&&s<f+.8){fail('불길에 따라잡혔습니다.','hit');return}}plats.forEach((p,i)=>{
   const after=timer-1.3-i*(L===26?.43:.47)
   p.position.y=-max(0,after)*6
   if(L!==4)return
   if(after>=-.43&&after-dt<-.43)deckShake()
   const rattle=after>-.43&&!calm?.037*sin(t*46+i):0
   p.rotation.z=rattle+min(1,max(0,after))*1.73*(i%2?1:-1)
   p.rotation.x=max(0,after)*1.84
 })}
 if(!travel&&a>=0&&a<7&&s<end){let p=plats[a];if(abs(x-p.position.x)>1.4)fail('발판 옆으로 떨어졌어요. 다음 발판 쪽으로 이동하세요.','wet');else if(p.position.y<-.45)fail('잔교가 무너졌어요. 질주해서 건너세요.','wet')}
 }
 if(type==='raft'){
 hint='E　뗏목에 올라타세요'
 if(s>=2.35&&act()&&!sub){sub=1;x=0;s=4}
 if(sub===1){hint='A / D　바위를 피해 조종하세요';s+=dt*3.12;x=clamp(x+dx*dt*4.9,-3.4,3.4);pos(target,x,-.17,s);if(objects.some(o=>abs(s+o.position.z)<.99&&abs(x-o.position.x)<2.08))fail('뗏목이 바위와 충돌했습니다.','wet')
 if(s>end-.7){sub=2;s=end+.25}}
 }
 if(type==='swim'){
   if(s>4&&s<end)breathe(dt)
   else if(s<=4){
     timer=lock=field.buffer=0;field.air=null
     hint='W　물에 들어가서 E 를 누른 채 원을 통과하세요'
   }else lock=0
 }
 if(type==='bounce'&&idx>0){
   const b=objects[idx-1]
   if(b){
     const u=state==='walk'?timer:0
     b.position.y=-.18*sin(u*19)*Math.exp(-6*u)-.08*ease(u)
     b.rotation.z=.035*sin(t*36)*ease((u-.86)/.57)
     if(state==='walk')y=b.position.y
     if(u<.88&&u+dt>=.88)deckShake()
   }
 }
 if(type==='bounce'&&state==='walk'&&s<end){
 hint=s<2.45?'첫 번째 가지 앞으로 이동':'Space　가지에서 튕겨 오르기'
 if(s>=2.45&&jump()){let p=objects[idx];leap(p?p.position.x:0,p?-p.position.z:end+.8,.64,1.8,()=>{idx++;timer=0;note(228,85,.22,.17);noise(654,.22,.12)})}
 if(idx>0){timer+=dt;mood='가지가 부러지기 전　'+max(0,1.43-timer).toFixed(1);if(timer>1.43)fail('나뭇가지가 부러졌습니다.')}
 }
}
function floorIdx(z){return Math.floor((z-4)/2.6)}
function surfaceTick(dt){
 if(!forest.flow)return
 forest.flow.advance(dt,disturb=>{
   if(type==='croc')for(const o of objects){
     const {x,s,stroke,yaw}=o.pose
     if(x===undefined)continue
     // Opposing pressure lobes leave a wake, without adding net mass.
     disturb(x,s-.32,-.0055,.036,3.7)
     disturb(x-.57-yaw,s+.38,.00275,.042)
     disturb(x+.57-yaw,s+.38,.00275,.042)
     disturb(x-.48*stroke,s+1.67,.009*stroke,.08)
   }
   if(type==='swim'&&s>4&&s<end||type==='raft'&&sub===1){
     const w=type==='raft'?1.35:.45
     disturb(x,s+w,-.014,.19,3.4)
     for(const d of [-1,1])disturb(x+d*w,s-.12,.007,.22,2.8)
   }
   if(forest.rainRate){
     const i=Math.floor(t*60)
     for(let j=0;j<3;j++){
       const u=i*9.64+j*33.12
       disturb(5.7*sin(u),end*.5+(end*.5-3)*sin(u*2.28),-.01*forest.rainRate,.11,1.54)
     }
   }
 })
}
function impact(x,s,strength=1){
 if(!forest.flow)return
 forest.flow.disturb(x,s,-.24*strength,1,5.7)
 forest.bursts.emit(t,x,-.74,s,Math.round(91*strength),false,strength*1.16)
 splash()
}
function step(dt){
 if(journey&&mode==='play'){
   journey.time+=dt/pace()
   if(!journey.finished&&journey.time>=journey.nextTick){
     journey.nextTick=journey.time+5;recordEvent('tick')
   }
 }
 if(trek){stepTrek(dt);return}
 if(mode==='play'&&field?.waitingForInput){
   if(!keys.size&&!fingersDown.size&&!edge.size&&!thumbStick.x&&!thumbStick.z)return
   field.waitingForInput=false;flash=0
 }
 if(aid&&mode==='play'){advanceAid(dt);return}
 if(mode==='play'&&hit('KeyQ'))useHeart()
 if(magic&&mode==='play'&&!calm&&magic.age<.19)dt*=.57
 if(bout?.stop>0&&mode==='play'){
   const skip=min(bout.stop,dt)
   bout.stop-=skip;dt-=skip
   if(dt<=0)return
 }
 surfaceTick(dt)
 t+=dt;st+=dt;flash-=dt;if(flash<0)$('toast').hidden=true
 if(mode==='death'){dying(dt);return}
 if(mode==='rescue'){success(dt);return}
 if(mode==='play')clock+=dt
 let dx=moveStick('x'),dz=moveStick('z'),speed=key('ShiftLeft')?7.4:4.18
 hint='';mood=''
 if(magic){heartCourse(dt);return}
 if(state==='hop')airborne()
 if(aid||mode!=='play')return
 let moving=false
 if(state==='walk'&&!(bout?.care&&bout.pending)&&!(type==='raft'&&sub===1)&&!(type==='bounce'&&idx>0&&s<end)){
 const before=s
 const next=walkStep({
   type,x,s,dx,dz,dt,speed,end,run,ledgeTime,touchRun,
   analog:thumbStick.pointer!==null,sprint:key('ShiftLeft'),launch:hit('touchLaunch')
 })
 x=next.x;s=next.s;run=next.run;ledgeTime=next.ledgeTime
 if(touchRun&&type!=='trek'&&s>=end)setTouchRun(false)
 if(before<end){
 if(['rope','croc','bounce','raft'].includes(type))s=min(s,3.8)
 if(type==='cliff'&&s>4.16&&!jump()){fail('절벽 끝에서 발을 헛디뎠습니다.');return}
 if(['echo','weight'].includes(type)){
 if(target.position.y<0)s=min(s,3.7)
 else if(s>4&&s<end&&abs(x)>1.56)fail('다리에서 떨어졌습니다.',forest.gorge?'fall':'wet')}
 if(type==='fight'&&objects[idx])s=min(s,6.9)
 }
 moving=!!(dz||dx);y=0
 if(moving&&!travel){let old=anim;anim+=dt*speed*2.3*(thumbStick.pointer===null?1:Math.hypot(dx,dz));if(Math.floor(old/PI)!==Math.floor(anim/PI))noise(type==="swim"?680:320,.23,.15,0,1,cos(anim)*.32)}
 if(type==='log'){
 // Keep forward and sideways control in flight. Only the landing tests balance.
 if(!travel && (jumpBuffer>0 || jump() || (act() && !nearCage())))takeOff()
 if(travel>0){
 travel=max(0,travel-dt)
 let f=travel/.8
 y=4*1.8*f*(1-f)
 if(!travel){jumpStatus(false);noise(230,.52,.18)}
 }
 }else{
 if((type==='run'||type==='stealth')&&jump()&&!travel)vy=5
 // Velocity can be exactly zero at the apex. Resolve the deck on landing.
 if(vy||travel){
   travel+=vy*dt-8*dt*dt;vy-=dt*16
   if(travel<=0)travel=vy=0
   y=travel
 }
 }
 }
 course(dt,dx,dz)
 if(aid||mode!=='play')return
 visit(dt)
 treasureStep(dt)
 if(s>=end&&state==='walk'){
 if(type==='swim')$('touchAct').textContent=pads.E='구조'
 mood='';let near=nearCage()&&!travel
 hint=near?'E　'+(L===29&&phase<3?'다음 관문으로':levels[L][1]+' 구출'):'황금 표식의 우리로 이동하세요'
 if(near&&act()){openCage();return}
 }
 touchLayout()
 let shown=say(hint);if($('prompt').textContent!==shown)$('prompt').textContent=shown
 // Timing cues ("지금 …!") flash and, on phones, buzz once.
 let now=/지금|!$/.test(hint);if(now&&!urgent)rumblePad()
 urgent=now;$('prompt').classList.toggle('now',now)
 if(type==='log')$('jumpNow').classList.toggle('ready',now)
 $('prompt').hidden=!hint;guidance()
 $('meter').textContent=$('gauge').hidden?mood:''
 hero.moving=moving
}
// Angles are local to the parent joint. Feet point toward -Z.
function animateExplorer(dt,time){
 const h=hero,b=h.body,sp=h.spine
 const swing=state==='swing',hang=state==='hang',wet=type==='swim'&&s>4&&s<end&&(!magic||y<-.79)
 const jump=state==='hop'||travel>0
 const balance=!magic&&type==='log'&&s>4&&s<end&&!jump
 const sprint=key('ShiftLeft'),fight=type==='fight'&&objects[idx]&&s<end
 const aim=dx=>1-Math.exp(-dt*dx)
 if(h.air&&!jump&&state==='walk')h.land=1
 h.air=jump;h.land*=Math.exp(-dt*10)
 h.speed+=((h.moving&&mode==='play'&&state==='walk'&&!jump?1:0)-h.speed)*aim(13)
 const direction=key('KeyS')?-1:1
 const stride=sin(anim)*h.speed*direction,breath=sin(time*2.7)
 const crouch=guard>0?min(1,guard*8):0
 const hit=bout?ease((.37-lock)/.105)*ease(lock/.265):0
 const hurt=bout?1-ease((t-bout.damage)/.43):0
 const drift=swing?sin(objects[idx].angle)*.5:0
 const landing=h.land*.21+(state==='head'?.104:0)
 // Retarget joint angles only. The controller retains the source of truth for
 // the root position, airtime, balance, collision and release from the vine.
 const airTime=state==='hop'&&hop?st/hop.duration:type==='log'?1-travel/.8:(5-vy)/10
 const motion=sampleMotion(jump?'jump':swing||hang?'swing':sprint?'run':'walk',
   jump?airTime:swing||hang?time/2.76:direction*anim/(2*PI))
 const walking=!fight&&!swing&&!hang&&!jump&&!wet&&mode==='play'
 const walkWeight=walking?h.speed:0
 const side=+key('KeyD')-key('KeyA')
 const turn=mode==='rescue'?.8:state==='walk'?-side*.57:0
 h.turn+=(turn-h.turn)*aim(11);h.rotation.y=h.turn
 b.position.y=abs(stride)*.066+breath*.009-crouch*.45-landing-(hang?.29:0)+(wet?.52:0)
 b.position.y+=motion[9]*walkWeight*.69
 b.rotation.z=state==='hit'?min(st*2,1.45):crouch*.57+(balance?-x*.48:stride*.048)
 b.rotation.x=state==='fall'?-.68:wet?-1.18:drift*.45
 sp.rotation.x=wet?-.07:hang||swing?0:-.012+breath*.024-h.speed*(sprint?.34:.16)-landing*.82-crouch*.41-hit*.22
 sp.rotation.x+=walkWeight*(motion[8]+(sprint?.34:.13))*.74
 if(jump)sp.rotation.x=motion[8]*.66
 sp.rotation.y=.19*stride-.64*hit
 if(bout&&(fight||hit)&&mode==='play'){
   const hand=bout.pending?bout.side:-bout.side
   h.rotation.y=0
   h.position.z+=hurt*.48-hit*.37
   b.position.y-=.09+.1*hit
   b.rotation.z=bout.side*crouch*.28+hurt*.17
   sp.rotation.y=-.22*hand+.67*hand*hit
   sp.rotation.x+=.49*hurt-.23*crouch
 }
 h.neck.rotation.y=-sp.rotation.y*.79-.5*h.turn+(1-h.speed)*.16*sin(time*1.78)
 h.neck.rotation.z=0
 h.neck.rotation.x=-sp.rotation.x*.53+(wet?.82:hang?.4:-.05)+.042*sin(time*3.3)
 h.hair.rotation.x=-.055-.19*h.speed+.035*sin(time*7)+drift*.65
 h.sash.rotation.z=.047*sin(time*3.1)+stride*.061
 h.sash.rotation.x=-.24*h.speed+sin(time*3.2)*.058+drift*.43
 for(let j=0;j<2;j++){
   const i=j*2,a=j?1:-1,k=-a*stride,beat=time*6+j*PI
   const arm=h.limbs[i],leg=h.limbs[i+1],elbow=h.bends[i],knee=h.bends[i+1]
   h.palms[j].rotation.y=0
   let reach=-k*(sprint?1.02:.77)-.13,flex=.22+h.speed*(sprint?1.07:.55),spread=.135
   let thigh=k*(sprint?1.04:.71)+.12+landing*2.15+crouch*.9
   let bend=.23+max(0,-a*cos(anim))*h.speed*(sprint?1.51:.92)+landing*4.3+crouch*1.6
   const shoulder=motion[i*2],elbowAngle=motion[i*2+1],hip=motion[i*2+2],kneeAngle=motion[i*2+3]
   if(walking){
     reach+=(shoulder-reach)*walkWeight
     flex+=(elbowAngle-flex)*walkWeight
     thigh+=(hip-thigh)*walkWeight*.88
     bend+=(kneeAngle-bend)*walkWeight*.91
   }
   if(balance){reach=-.14-k*.23;spread=1.32+.24*a*sin(time*3);flex=.29}
   if(fight&&bout.care&&mode==='play'){
     const offer=bout.pending?bout.hand:0,trust=bout.pending?bout.trust:0
     const near=a===bout.side
     reach=.33+offer*(near?.93:.61)+trust*.13
     flex=.86-offer*(near?.45:.21)+trust*.54
     spread=.41-offer*(near?.18:.54)
     h.palms[j].rotation.y=a*(1.16+.37*offer)
     thigh+=.13+j*.15;bend+=.26+j*.12
   }else if((fight||hit)&&mode==='play'){
     const active=a===(bout.pending?bout.side:-bout.side)
     reach=.36+hit*(active?1.21:-.54)+hurt*.24
     flex=1.91-hit*(active?1.86:.22)-hurt*.84;spread=.21+hurt*.37
     thigh+=.27+j*.26+hit*.27;bend+=.43+j*.23
   }
   if(state==='head'){spread=1.03+.13*sin(time*4);reach=-.22;flex=.43;thigh+=.22;bend+=.36}
   if(jump){reach=shoulder;spread=.35;flex=elbowAngle;thigh=hip;bend=kneeAngle}
   if(swing||hang){
     if(swing){
       reach=j?-.23+drift:2.68-.15*drift
       spread=j?.72+.28*drift:-.62
       flex=j?.34:.51
     }else{reach=2.84;spread=.06;flex=.24}
     thigh=hip*.84+drift+.08*a;bend=kneeAngle*.85+.04*a
   }
   let twist=0
   if(wet){
     // Forward is -Z. Pull toward the hip underwater, then lift the elbow
     // outward on recovery. Keep the original flutter kick and cadence.
     const kick=sin(beat),recovery=max(0,kick)
     flex=.14+.68*kick*kick+.76*recovery
     reach=-beat-.32-.43*flex
     spread=.12+.48*recovery
     twist=-a*.87*recovery
     thigh=.37*kick;bend=.52+.44*cos(beat)
   }
   if(mode==='rescue'||mode==='epilogue'){reach=j?.56:1.05;flex=.71;spread=.3;thigh=.13;bend=.26}
   const idle=walking&&!balance?(1-walkWeight):0
   arm.rotation.set(reach,twist,(spread+.083*idle)*a,wet?'XZY':'ZXY');elbow.rotation.x=flex
   // Settle into a slightly asymmetrical stance when the player stops.
   const stance=.212*idle
   leg.rotation.set(thigh+a*.039*idle,-a*stance*.59,a*stance,'ZXY');knee.rotation.x=-bend
   h.feet[j].rotation.set((jump||swing||wet?.51:.79)*(bend-thigh),0,-a*stance)
   if(!j)b.position.y+=.004*idle
 }
 // Resolve heel and forefoot against the supporting surface. A sprint has
 // a short airborne phase between contacts. Never move the collision root.
 if(walking&&!aid&&state==='walk'){
   let sole=Infinity
   for(const foot of h.feet){
     foot.updateWorldMatrix(true,false)
     const m=foot.matrixWorld.elements
     sole=min(sole,m[13]-.092*m[5]+min(.049*m[9],-.188*m[9]))
   }
   const float=sprint?.072*h.speed*ease((abs(sin(anim))-.59)/.41):0
   b.position.y+=h.position.y+.031+float-sole
 }
}
// Keep the closing fingers on the grip while the free arm counterbalances.
// Adjust only the rendered pose, never the physics root or landing distances.
let firstFriend
const frameRotation=new T.Quaternion(),palm=new T.Vector3(),frameEye=new T.Vector3(),frameAim=new T.Vector3()
const frameSubject=new T.Vector3(),audioPosition=new T.Vector3()
function rideVine(){
 const vine=objects[idx]
 hero.body.rotation.z=-.23+.09*sin(t*3.8)
 hero.body.rotation.x=.27*sin(vine.angle)-.12
 hero.spine.rotation.y=-.19
 hero.neck.rotation.z=.17
 hero.neck.rotation.y=-.19
 hero.limbs[1].rotation.z=-.23
 hero.limbs[3].rotation.z=.19
 hero.limbs[1].rotation.x+=.38
 hero.bends[1].rotation.x-=.33
 hero.bends[0].localToWorld(palm.set(0,-.376,0))
 hero.gripOffset.subVectors(vine.grip,palm)
 hero.position.add(hero.gripOffset)
}
function render(dt){
 if(trek){renderTrek(dt);return}
 bout?.fx?.update(t)
 forest.bursts?.update(t)
 forest.flow?.upload()
 pos(hero,x,y,s)
 animateExplorer(dt,t)
 if(bout&&mode==='play'){
   if(objects[idx]||lock){
     // Plant the lower foot, including during the weight transfer of a dodge.
     const ground=min(...hero.feet.map(foot=>foot.localToWorld(palm.set(0,-.092,-.06)).y))
     hero.body.position.y+=.035-ground
   }
   if(bout.care&&bout.pending&&!magic){
     // Align the selected joint in world space as Tom shifts weight.
     const animal=objects[idx],j=bout.side>0?1:0
     const {arms,torso}=animal.joints
     const point=hero.bends[2*j].localToWorld(palm.set(0,-.392,0))
     torso.position.x=torso.position.z=0
     const target=arms[j].elbow.localToWorld(frameAim.set(0,-.52-.21*bout.trust,.24))
     torso.position.x=clamp(point.x-target.x,-.43,.43)*bout.hand
     torso.position.z=clamp(point.z-target.z,-.44,.44)*bout.hand
   }
   if(bout.anchor){
     const fist=hero.bends[bout.side<0?2:0]
     bout.fx.anchor(fist.localToWorld(palm.set(0,-.414,0)))
     bout.anchor=false
   }
 }
 if(type==='cliff'&&(state==='hang'||state==='hop'&&hop?.mantle))brace()
 moveDetails()
 if(mode==='play'){
   if(cache&&!cache.claimed)cache.pose(t)
   if(magic)magic.show(magic.age,x,y,s,magic.start)
   const h=$('heart')
   if(h.hidden!==(difficulty==='survival'||s>=end)||h.disabled!==!!(magic||aid)||$('heartKey').textContent!==(padActive?'LB':touch?'사용':keyLabel(bindings[actions.indexOf('KeyQ')])))heartHUD()
   if(magic&&field.beacon)field.beacon.visible=false
 }
 if(hero.charm)hero.charm.rotation.z=.17+.43*sin(anim+.3)*hero.speed+.09*sin(t*3.4)
 if(aid){
   const u=aid.elapsed
   hero.limbs[0].rotation.x=1.45+.74*sin(u*2.6)
   if(aid.n===19)aid.animal.pose(u,0,.6,1,0,0)
 }
 if(type==='rope'){
   for(let i=0;i<objects.length;i++)objects[i].shape(dt,state==='swing'&&i===idx)
   if(state==='swing')rideVine()
   else if(state==='hop'||state==='wet')hero.position.addScaledVector(hero.gripOffset,1-ease(st/.21))
 }
 if(mode==='rescue'){
   hero.position.x=x+(x>0?.58:-.58)*ease(st/.65)
   hero.rotation.y=(x>0?1:-1)*ease(st/1.6)*1.38
   const side=x>0?1:-1
   if(friends[L]&&L!==4){
     const u=ease(st/.89)
     hero.position.x=x+(side*1.05-x)*u
     hero.position.z=-s+(s-end-1.6)*u
     hero.rotation.y=side*1.84*u
     hero.neck.rotation.y=side*(-.3*u)
     hero.neck.rotation.x=-.16*u
     for(const j of [0,2]){
       hero.limbs[j].rotation.x-=1.02*u*(j?.57:1.12)
       hero.bends[j].rotation.x-=.41*u
     }
     if(L===0)firstFriend.tom(hero,st,side,x,s,end)
   }
   if(L===4){
     const u=ease(st/1.44)
     hero.rotation.y=side*u*1.51
     hero.position.x=x+(side*1.5-x)*u
     hero.position.z=-s+(s-end-1.36)*u
     hero.body.position.y-=.34*u
     hero.spine.rotation.x-=.27*u
     hero.neck.rotation.x=-.09*u-.19*sin(PI*ease((st-2.25)/.45))
     hero.neck.rotation.y=.08*side*u
     hero.limbs[0].rotation.set(.82,0,0)
     hero.bends[0].rotation.x=.86
     hero.palms[0].rotation.y=1.52*u
     for(const j of [1,3]){
       hero.limbs[j].rotation.x=.13+u*(j===1?1.18:.57)
       hero.bends[j].rotation.x=-.26-1.48*u
       hero.feet[(j-1)/2].rotation.x=u*(j===1?.41:1.02)
     }
   }
 }
 const movingWater=type==='swim'&&s>4&&s<end
 const wetTarget=movingWater||state==='wet'?1:forest.rainRate*.48
 hero.wet+=(wetTarget-hero.wet)*(1-Math.exp(-dt*(wetTarget>hero.wet?6:.21)))
 forest.optics.uniforms.damp.value=hero.wet
 const grip=(state==='hang'||state==='swing'||bout&&!bout.care&&mode==='play')?1:bout?.care&&mode==='play'?.05:mode==='rescue'?(L===4?.41*ease((st-2.76)/.18):.08):.57
 const speed=hero.speed
 hero.finish(t,grip,mode==='rescue'?.74:0,max(speed,grip===1?.87:0),min(1,speed*.78+(state==='swing'?.72:0)+(hero.air?.32:0)+.09))
 const supported=magic&&state==='walk'&&type!=='swim'
 shadow.material.uniforms.lift.value=supported?0:max(0,y)
 pos(shadow,hero.position.x,supported?y+.068:bout?.046:.047,-hero.position.z)
 shadow.visible=!!supported||mode==='rescue'||state==='walk'&&(s<4||s>end||type==='fight'||type==='log')
 for(const animal of fauna){
   const free=animal===captive&&mode==='rescue'
   if(animal===aid?.animal){animal.pose(aid.elapsed,.74);continue}
   animal.pose(t+animal.position.x*.23,free?L===0?sin(PI*clamp((st-.26)/.7,0,1)):clamp((st-.54)*3,0,1):animal.stride??0)
 }
 if(mode==='rescue'&&L===0)firstFriend.duri(captive,hero,st,x>0?1:-1)
 if(aid)catchPose()
 // Aim the elephant's flexible trunk at the moving hand. The third tap waits.
 if(mode==='rescue'&&L===4&&st>1.32){
   const trunk=captive.trunk
   const hand=hero.bends[0].localToWorld(palm.set(0,-.414,0))
   const reach=trunk.parent.worldToLocal(hand).sub(trunk.position)
   const rest=frameAim.set(0,-.719,.47)
   if(field.gift){
     const u=ease((st-2.76)/.23)
     field.gift.visible=st>=2.76
     const tip=hero.bends[0].localToWorld(frameSubject.set(0,-.4,0))
     const strap=hero.spine.localToWorld(handB.set(.13,.5,.184))
     field.gift.position.lerpVectors(tip,strap,u)
     field.gift.position.y+=.13*sin(PI*u)
     field.gift.rotation.y=-1.27*u
   }
   const tap=max(...[1.92,2.22,2.76].map(b=>1-ease(abs(st-b)/.145)))
   const f=ease((st-1.32)/.52)
   trunk.scale.setScalar(1+f*(reach.length()/rest.length()*(.81+.19*tap)-1))
   trunk.quaternion.slerp(frameRotation.setFromUnitVectors(rest.normalize(),reach.normalize()),f)
 }
 marker.rotation.y=t*2;marker.position.y=3.38+sin(t*3)*.22
 let ripples=aid?.n===4?1:type==='swim'&&s>4&&s<end?1:type==='raft'&&sub===1?.91:state==='wet'?max(0,1-st):0
 forest.optics.uniforms.wake.value.set(aid?.n===4?aid.animal.position.x:x,-s,ripples)
 weather(t);forest.clock.value=t;mist.position.y=sin(t)*.34;mist.position.x=sin(t*.6)
 const view=obstacleView({
   type,state,level:L,s,end,x,y,t,calm,magic,hop,st,bout,mode,
   gorge:forest.gorge,engaged:!!objects[idx],aspect:cam.aspect
 },ease)
 cam.position.lerp(frameEye.set(view.eyeX,view.eyeY,view.eyeZ),1-Math.exp(-dt*10))
 cam.lookAt(view.aimX,view.aimY,view.aimZ)
 if(aid&&!calm){
   const u=ease(aid.elapsed/.24)*(1-ease((aid.elapsed-.91)/.27))
   cam.position.lerp(frameEye.set(x+1.66,y+2.65,-s+4.78+max(0,1.4-cam.aspect)*3.3),u)
   cam.lookAt(x,y+.89,-s)
 }
 if(mode==='rescue'&&cinema&&!calm){
   const z=-end-4.4,dir=x>0?-1:1
   const q=ease(st/.65),rise=ease(st/2)
   const eye=frameEye.set(dir*(2.4+rise*.61),1.88+rise*.53,z+4.26+rise*2.36)
   if(L===4){
     eye.set(.16,1.67,z+6.78+max(0,1.42-cam.aspect)*3.9)
   }else if(friends[L]){
     eye.set(dir*.32,1.55,z+6.22+max(0,1.34-cam.aspect)*3.58)
     if(L===0)eye.z+=.35
   }
   cam.position.lerp(eye,q)
   // On the first rescue both faces stay below the message.
   const aimY=L===0?1.24:.94+captive.position.y
   cam.lookAt(frameAim.set(x*.55,.94,-s-3.42).lerp(frameSubject.set(friends[L]?0:captive.position.x*.78,aimY,z+captive.position.z),q))
 }
 forest.optics.draw(renderer,cam,forest.water,mode==='rescue'?4.7:bout&&objects[idx]?5.8:0,s/end)
}
// Adapt only the automatic preset. Step down quickly on slower devices
// and restore slowly so an isolated scene change never causes oscillation.
let frameScale=1,samples=0,elapsed=0,last=0
function adjustBudget(dt){
 if(quality!=='auto'||mode!=='play'||!renderer?.setSize||document.hidden||dt<=0||dt>1)return
 dt=min(dt,.25)
 elapsed+=dt;samples++
 if(elapsed<2.5)return
 const fps=samples/elapsed,goal=lowDetail()?30:60
 const next=clamp(frameScale+(fps<goal*.77?-.12:fps>goal*.95?.05:0),.64,1)
 if(next!==frameScale){frameScale=next;resize()}
 samples=elapsed=0
}
function loop(now){
 pollPad()
 if(mode==='arcade'){last=now;requestAnimationFrame(loop);return}
 adjustBudget((now-last)/1000)
 let dt=min(.08,(now-last)/1000);last=now
 syncTheme()
 if(mode==='gallery'){displayAnimal(dt);requestAnimationFrame(loop);return}
 if(mode==='intro'||mode==='epilogue'||mode==='chorus'){if(!document.hidden){if(mode==='chorus')playChorus(dt);else direct(dt)}requestAnimationFrame(loop);return}
 if(mode==='menu')fireflies(now*.001)
 if(['play','rescue','death'].includes(mode)){
   const d=dt*(mode==='play'?pace():1),count=max(1,Math.ceil(d*120-1e-6))
   // Consume a press exactly once while integrating slow frames in small steps.
   for(let i=0;i<count;i++){
     const before=mode
     step(d/count);edge.clear()
     if(before!==mode)break
   }
   if(['play','rescue','death'].includes(mode))render(d)
 }
 requestAnimationFrame(loop)
}
// Each expedition holds the current section, total play time and a separate
// obstacle clock. V10 records and speed stars still compare like for like.
let journey=null,trek=null,afterIntro=-1,notebook
// A record names the game that made it: the version that the first screen shows and the
// cover that this screen has. A cover that the record does not know stays unknown there.
function journalUI(){
 return notebook??=fieldJournal({document,store,modal,dismiss,menu,
   version:/\d+(\.\d+)*/.exec($('release')?.textContent||'')?.[0],cover:document.documentElement?.dataset?.cover||'a'})
}
function openJournal(back){journalUI().open(back)}
function recordEvent(event,reason='',animal){
 if(!journey||practice)return
 const j=journey
 if(j.finished&&event!=='start')return
 if(event==='start')j.nextTick=5
 const area=j.legs[j.i]
 journalUI().log(event,{stage:j.n+1,area:area?.name||levels[j.n][0]+(j.n===29?' '+(area+1)+'관문':''),
   difficulty,device:padActive?'gamepad':touch?'touch':'keyboard',seconds:j.time,reason,practice,leg:j.i+1,animal})
 j.finished=['clear','fail','exit'].includes(event)
}
function campaign(n){
 if(cinema&&(n%5===0||n===29)){
   enterStage(n)
   if(mode==='intro')afterIntro=n
 }else launch(n)
}
function launch(n,first=0){
 recordEvent('exit','단계 다시 시작')
 journey={n,legs:routes[n],i:first,time:0,elapsed:0}
 clock=0
 recordEvent('start')
 loadArea()
}
function loadArea(){
 const j=journey,leg=j.legs[j.i]
 recordEvent('enter')
 if(typeof leg==='number'){
   start(j.n,leg,true)
   if(mode==='play')clock=j.elapsed
 }else enterTrek(leg)
}
function nextArea(){
 journey.elapsed=clock
 journey.i++
 loadArea()
}
function sectionNumber({n,i}){return num(n+1)+'-'+(i+1)}
// Keep only the time from completed obstacles. The failed section and any
// practice runs must not change the earlier gates' contribution to a record.
function retrySection({n,i,elapsed,targetTime}){
 practice=false;drillRetry=null
 journey={n,legs:routes[n],i,elapsed,targetTime}
 clock=elapsed
 restartAttempt()
 loadArea()
}
function restartAttempt(){
 journey.time=0
 journey.retried=true
 recordEvent('start')
}
function trekDefeat(){
 resetMsg=trek.reason
 if(practice)return drillResult(false)
 recordEvent('fail',resetMsg)
 showDefeat(recordDefeat())
}
function showDefeat(retry,checkpoint=null){
 const actions=[]
 const gift=friendGift?'<br>◆ 친구가 정글의 심장을 선물했어요.':''
 let where,point=null
 if(difficulty==='adventure'&&journey){
   const {n,i,elapsed,targetTime}=journey
   point={n,i,elapsed,targetTime}
   const name=trek?trek.leg.name:n===29?(phase+1)+'관문 · '+gates[phase]:obstacleName(n)
   where=sectionNumber(point)+'　'+name
   // On the first section both choices would lead to the same start.
   const label=i?'다시 도전 · '+sectionNumber(point)+'부터':'다시 도전'
   actions.push([label,()=>prepareStage(()=>retrySection(point))])
   if(i)actions.push([num(n+1)+'단계 처음부터',()=>prepareStage(()=>launch(n))])
 }else if(checkpoint){
   where=checkpoint.label
   actions.push(['다시 도전',()=>prepareStage(()=>resumeObstacle(checkpoint))])
 }else if(trek&&difficulty==='explore'){
   where=trek.leg.name+' · 안전 지점'
   actions.push(['다시 도전',()=>prepareStage(()=>{
     restartAttempt()
     trek.hearts=5;trek.shield=1.5;trek.restore?.()
     dismiss();mode='play';clearPlayInput();focusGame()
   })])
 }else{
   where=(difficulty==='survival'?'챕터 첫 단계 · ':'')+num(retry+1)+'단계 처음'
   actions.push(['다시 도전',()=>prepareStage(()=>launch(retry))])
 }
 mode='retry'
 modal('STAGE '+num(L+1)+'　/　'+modeLabel(),'구조 실패','<p>'+resetMsg+gift+'<br>다시 시작할 위치　·　'+where+'</p>',[
   ...actions,['이 구간 연습',()=>prepareStage(()=>practiceFailedSection(point))],['메인 화면',menu]])
}
function enterTrek(leg){
 if(!setupRenderer())return
 clearPlayInput();disposeScene()
 L=journey.n;phase=0;end=leg.length
 const reunion=leg.kind==='epilogue'
 if(!reunion)beginAttempt(L)
 samples=elapsed=pulseAt=pulseIndex=0;nextStorm=1.64;bolt=-10;rumble=-1
 type='trek';state='walk';hint=mood=''
 t=st=anim=x=y=v=vy=run=flash=lock=travel=guard=timer=idx=0;s=1
 const p={x:0,y:0,s:1,yaw:0,moving:false,air:false,progress:0,hint:'',status:''}
 const tr=trek={leg,p,ready:false,hearts:difficulty==='survival'?1:difficulty==='explore'?5:3,rest:0}
 landscape()
 hero=explorer()
 if(friends[bonds.charm]&&stars[bonds.charm])charm(hero,bonds.charm)
 shadow=groundShadow(world,0,1,1.44,.87)
 const done=()=>{if(trek===tr&&!tr.rest)tr.ready=true}
 function hurt(reason,restore){
   if(trek!==tr||tr.ready||tr.rest)return
   if(tr.shield>0){restore?.();return}
   --tr.hearts;recordEvent('hit',reason)
   tr.reason=reason;tr.restore=restore;tr.rest=.84
   clearPlayInput()
   noise(430,.4,.34);note(238,76,.22,.52);rumblePad()
   msg(reason,.85)
 }
 function callFriend(id){
   if(tr!==trek)return
   recordEvent('call','',id)
   tr.signal={start:t,beat:0,id}
 }
 const make=leg.kind==='drums'?drums:leg.kind==='wildfire'?wildfire:leg.kind==='survey'?survey:leg.kind==='ascent'?ascent:leg.kind==='pursuit'?pursuit:reunion?epilogue:expedition
 const kit={T,danceTom,world,hero,group,mesh,box,oval,stick,batch,garbage,glimmer,gem,cone,tube,note,noise,msg,groundShadow,beast,human,voice,croc,
   get lightning(){return lightning},callFriend,makeVine:z=>makeVine(T,world,forest,garbage,z,0),
   level:L+1,difficulty,seed:73+L*113+journey.i*17,variant:leg.variant??0,calm,length:end,done,hurt,p,section:leg,terrain:forest.trail}
 tr.action=make(kit)
 mode='play';dismiss();$('menu').hidden=true
 $('hud').hidden=$('pause').hidden=false
 $('gauge').hidden=$('heart').hidden=$('jumpNow').hidden=$('toast').hidden=true
 $('prompt').hidden=false;$('prompt').classList.remove('now');$('meter').textContent=''
 $('hud').setAttribute('data-course','trek')
 const bars=journey.legs.map((_,i)=>'<i class="'+(i<=journey.i?'lit':'')+'"></i>').join('')
 $('level').innerHTML='<b>'+(practice?'연습　':'')+(reunion?'EPILOGUE':'STAGE '+num(L+1)+'　 /　 '+(journey.i+1)+' of '+journey.legs.length)+'</b><div id="bars">'+bars+'</div><strong>'+leg.name+'</strong><small id="trailStatus"></small><span id="callPulse" aria-hidden="true" hidden><i></i><i></i><i></i></span><div id="bond" hidden></div>'
 pads.E='사용';pads.Space='점프'
 const cooperative=leg.kind==='ascent'&&((L>=15&&L<20)||L>=25)
 touchLayout(leg.team||cooperative?'partner':'trek');focusGame();heartHUD()
 stepTrek(0);renderTrek(1)
}
function stepTrek(dt){
 const tr=trek,p=tr.p
 t+=dt;st+=dt;flash-=dt
 if(mode==='rescue'){
   if(st>2.24)stageEnd()
   return
 }
 if(flash<0)$('toast').hidden=true
 tr.shield=max(0,(tr.shield||0)-dt)
 if(tr.rest>0){
   tr.rest=max(0,tr.rest-dt)
   if(tr.rest)return
   if(!tr.hearts)return trekDefeat()
   tr.shield=1.25;tr.restore?.()
 }
 if(hit('KeyQ'))useHeart()
 if(tr.help){
   const u=clamp((t-tr.release)/1.33,0,1)
   tr.help.rotation.y=u*PI*2
   tr.help.position.y=p.y+u*1.86
   tr.help.scale.setScalar(.1+sin(PI*u)*1.45)
   if(u<1)return
   tr.ready=true
 }
 const dx=moveStick('x'),dz=moveStick('z'),d=max(1,Math.hypot(dx,dz))
 const tap=tr.leg.kind==='drums'?['KeyA','KeyW','KeyD','KeyS'].findIndex(hit):-1
 if(!tr.ready)tr.action.step(dt,{tap,dx:dx/d,dz:dz/d,sprint:key('ShiftLeft'),jump:jump(),act:act(),hold:key('KeyE'),call:hit('KeyJ')})
 if(tr.signal){
   const age=t-tr.signal.start,el=$('callPulse')
   if(age>1.36){el.hidden=true;tr.signal=null}
   else if(age>=knocks[tr.signal.beat]){
     el.hidden=false;el.setAttribute('data-beat',++tr.signal.beat)
     knock(note,noise,.67,.25)
     if(tr.signal.beat===2)voice(tr.signal.id)
   }
 }
 if(tr.ready){
   clearPlayInput();if(journey.i+1<journey.legs.length)chord()
   if(tr.leg.kind==='epilogue'){endingCard();return}
   if(practice&&drillArea>=0){drillResult(true);return}
   if(journey.i+1<journey.legs.length){nextArea();return}
   clock=journey.elapsed
   p.moving=false;hero.moving=false
   win();return
 }
 x=p.x;y=p.y;s=p.s;travel=p.air?.4:0
 hero.moving=p.moving
 if(p.moving)anim+=dt*(key('ShiftLeft')?13:9)
}
function hasJumpCue(){
 const kind=trek?.leg.kind
 return kind==='pursuit'||kind==='wildfire'||kind==='partner'&&L===28
}
function showJumpCue(cue){
 const now=cue==='now'
 $('prompt').setAttribute('data-jump',cue)
 $('touchJump').classList.toggle('ready',now)
 if(now&&trek.cue!=='now')rumblePad()
 trek.cue=cue
}
function renderTrek(dt){
 const tr=trek,p=tr.p
 pos(hero,p.x,p.y,p.s)
 animateExplorer(dt,t);hero.rotation.y=p.yaw
 tr.action.pose?.(hero,dt)
 hero.finish(t,p.air?.7:.12,['epilogue','drums'].includes(tr.leg.kind)?.64:.05,hero.speed,hero.speed*.8)
 shadow.visible=p.shadow!==false&&!p.air&&p.y<.55;pos(shadow,p.x,.092,p.s)
 tr.action.view(cam,dt)
 weather(t);forest.clock.value=t;mist.position.y=sin(t)*.34
 forest.optics.draw(renderer,cam,water,0,clamp(p.progress,0,1))
 const state=['epilogue','drums'].includes(tr.leg.kind)?'':'♥ '.repeat(tr.hearts)+'　'
 const label=state+(p.status||Math.round(p.progress*100)+'%')
 if($('trailStatus').textContent!==label)$('trailStatus').textContent=label
 if(mode==='rescue')return
 if(hasJumpCue()){
   const cue=tr.help||tr.rest?'':p.jumpCue||''
   if(tr.cue!==cue)showJumpCue(cue)
 }
 const prompt=say(touch&&!padActive&&!base.hidden?p.hint.replace('W A S D　이동','조이스틱으로 이동'):p.hint||'W　앞으로 이동')
 if($('prompt').textContent!==prompt)$('prompt').textContent=prompt
}


function obstacleName(n){
 const obstacles={log:'통나무 넘기',rope:'덩굴 건너기',weight:'저울 맞추기',cliff:'절벽 도약',run:'질주',
   swim:'잠수',croc:'악어 건너기',stealth:'잠입',echo:'메아리 따라 하기',bounce:'가지 도약',raft:'뗏목 조종',
   fight:n===15?'어미의 올가미 풀기':n===17?'마취침 뽑기':'밀렵꾼과 대결'}
 return obstacles[levels[n][2]]
}

// Read-only itinerary. Browsing never advances a checkpoint or spends a rescue.
function routeMap(ch=chapter(),back=mode==='pause'?pause:chapterList,selected,focus){
 const paused=mode==='pause',home=paused?L:current
 const first=ch*5,n=selected??(Math.floor(home/5)===ch?home:first)
 const route=routes[n],here=home===n
 const [name,target]=levels[n]
 const gateNames=['덩굴','악어','절벽','메아리']
 const core=route.indexOf(n===29?phase:0)
 const epilogue=paused&&trek?.leg?.kind==='epilogue'
 const at=!here||epilogue?-1:paused?(journey?.i??Math.max(0,core)):complete?-1:0
 const legName=leg=>typeof leg==='number'?(n===29?gateNames[leg]:obstacleName(n)):leg.name
 const position=epilogue&&here?'에필로그':paused&&at>=0?'현재 '+(at+1)+' / '+route.length+'　·　'+legName(route[at]):target+' 구출　·　'+route.length+'구간'
 const call=touch&&!padActive?'호출':say('J')
 const paw='<path d="M5 17c0-2 2-3 3-5 2-3 6-3 8 0 1 2 3 3 3 5s-1 4-4 3l-3-1-3 1c-3 1-4-1-4-3Z"/><ellipse cx="4" cy="10" rx="1.5" ry="2"/><ellipse cx="9" cy="5" rx="1.5" ry="2.4"/><ellipse cx="15" cy="5" rx="1.5" ry="2.4"/><ellipse cx="20" cy="10" rx="1.5" ry="2"/>'
 const symbols={
   drums:icons.beat,wildfire:'<path d="M11 2C15 8 10 10 16 12L18 7Q26 22 12 22Q0 22 6 9L8 13Q12 9 11 2Z"/>',
   partner:paw,ascent:'<path d="M2 20 12 3l10 17ZM8 10l3 2 3-2 3 2"/>',
   survey:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M8 10h4m-2-2v4"/>',
   pursuit:'<path d="m5 5 7 7-7 7m8-14 7 7-7 7"/>',
   gate:'<path d="M5 21V9a7 7 0 1 1 14 0v12H5ZM12 8l3 4-3 4-3-4Z"/>',
   done:'<path d="m4 12 5 5L20 6"/>'
 }
 const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+symbols[k]+'</svg>'
 const ascentHelper=n>=25?19:n>=15&&n<20?0:null
 const members=leg=>leg.team||(leg.kind==='ascent'&&ascentHelper!==null?[ascentHelper]:[])
 const allies=[...new Set(route.flatMap(members))]
 const skill=i=>'<div class="trailSkill"><b>'+skills[i][0]+'</b><span>'+skills[i][1]+'</span></div>'
 const callHint='<div class="trailCall">'+svg('partner')+'<span>동행 구간의 표식에서 <kbd>'+call+'</kbd> 버튼으로 친구를 불러 보세요.</span></div>'
 function companions(){
   const ids=[...allies,...Object.keys(skills).map(Number).filter(id=>!allies.includes(id))]
   const header=allies.length?'<h3>'+num(n+1)+'단계 동행</h3>':''
   const lines=ids.map((id,i)=>(i===allies.length?'<h3>숲의 친구들</h3>':'')+skill(id)).join('')
   const close=()=>routeMap(ch,back,n,'trailHelp')
   modal('COMPANIONS','동행 능력','<div class="trailBook">'+callHint+header+lines+'</div>',[['여정 지도로',close]],close)
 }
 const chooser=levels.slice(first,first+5).map(([title],i)=>{
   const k=first+i
   return '<button id="trailStage'+i+'" aria-label="'+(k+1)+'단계 '+title+' · 별 '+stars[k]+'개" aria-pressed="'+(n===k)+'"'+
     (k===home?' aria-current="step"':'')+'>'+num(k+1)+'<small>'+rate(stars[k])+'</small></button>'
 }).join('')
 const title='<div class="trailHead"><button id="trailPrev" aria-label="이전 챕터">‹</button><div><small>CH. '+num(ch+1)+'　/　06'+
   (ch>unlocked?'　·　잠김':'')+'</small><b>'+chapters[ch]+'</b></div><button id="trailNext" aria-label="다음 챕터">›</button></div>'
 const stage='<div class="trailScene"><svg viewBox="0 0 220 78" aria-hidden="true">'+
   '<circle cx="162" cy="29" r="18" fill="#ffdf8b"/><path fill="#497762" d="M0 78 61 44 77 45 125 13 144 40 179 32 220 7V78Z"/>'+
   '<path fill="#204c41" d="M0 78 79 57 107 28 148 59 182 39 220 57V78Z"/>'+
   '<path fill="#0a3029" d="M27 78 104 63 147 69 184 47 199 46 220 34V78Z"/>'+
   '<path stroke="#f3dc9d" d="M133 23q4 0 5 3 1-4 5-4m-31-12q3 0 5 3 1-4 5-4"/></svg>'+
   '<strong>'+name+'</strong><span>'+position+'</span></div>'
 const timeline=route.map((leg,i)=>{
   const gate=typeof leg==='number',kind=gate?'gate':leg.kind
   const prefix=gate?(n===29?(leg+1)+'관문':'관문'):kind==='ascent'?'등반':kind==='survey'?'조사':
     kind==='drums'?'리듬':kind==='wildfire'?'산불 탈출':kind==='pursuit'?['추격','탈출','호위'][leg.variant]:'동행'
   const label=legName(leg)
   const done=i<at||(!here||at<0)&&stars[n]>0
   const tag=i===at?'<em>'+(paused?'현재':'시작')+'</em>':''
   const team=kind==='ascent'&&ascentHelper!==null?
     '<div class="trailSkill"><b>'+skills[ascentHelper][0]+'</b><span>'+(ascentHelper===0?'손잡이가 움직이면 두리를 불러 고정하세요':'다래를 부르고 금빛 발판을 함께 밟으세요')+'</span></div>':
     members(leg).map(skill).join('')
   return '<li'+(i===at?' aria-current="step"':done?' class="trailDone"':'')+'><span>'+svg(done?'done':kind)+'</span>'+
     '<div><b>'+prefix+'</b> '+label+tag+team+'</div></li>'
 }).join('')
 const info='<div class="trailMap">'+title+'<nav aria-label="단계 선택">'+chooser+'</nav>'+stage+
   '<ol aria-label="구간 순서">'+timeline+'</ol>'+(allies.length?callHint:'')+
   '<div class="trailLinks"><button id="trailHelp">'+svg('partner')+'동행 능력</button>'+
   (!here?'<button id="trailHome">'+icon('map')+(paused?'현재 위치':'저장 위치')+'</button>':'')+'</div></div>'
 modal('EXPEDITION','여정 지도',info,[[paused?'일시 정지 메뉴로':'챕터 선택으로',back]],back)
 for(const [id,d] of [['trailPrev',-1],['trailNext',1]]){
   const button=$(id)
   button.disabled=!chapters[ch+d]
   button.onclick=()=>routeMap(ch+d,back,undefined,chapters[ch+2*d]?id:d<0?'trailNext':'trailPrev')
 }
 for(let i=0;i<5;i++){
   const id='trailStage'+i
   $(id).onclick=()=>routeMap(ch,back,first+i,id)
 }
 $('trailHelp').onclick=companions
 if(!here)$('trailHome').onclick=()=>routeMap(Math.floor(home/5),back,home,'trailStage'+home%5)
 if(focus)$(focus).focus?.({preventScroll:true})
}

function boot(){
 initBook()
 menu();requestAnimationFrame(loop)
}
if(window.tomDesk){
 window.tomDesk.ready.then(([now,prev])=>{
   // The file pair takes precedence over the browser cache on this PC.
   if(now||prev)store={jungleV7:now,junglePrevious:prev}
   boot()
 },()=>{saveWarning('PC 기록을 열지 못해 브라우저 저장소를 사용합니다.');boot()})
}else boot()
