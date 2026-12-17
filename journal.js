// The playtest log stays out of the campaign save and its cloud/desktop backups.
// No timestamps, player IDs, raw input, or browser fingerprints.
const consentKey='junglePlaytestEnabled', dataKey='junglePlaytestV1', limit=300
const modes=['explore','adventure','survival']
const inputs=['keyboard','touch','gamepad','pad','키보드','터치','패드']
const validStage=n=>Number.isInteger(n)&&n>=1&&n<=30
const safeText=value=>typeof value==='string'?value.trim().slice(0,120):''
const html=value=>safeText(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const count=value=>Number.isInteger(value)&&value>0?Math.min(value,9999):0
const time=value=>Number.isFinite(value)?Math.round(Math.max(0,Math.min(value,86400))*10)/10:0
const number=n=>String(n).padStart(2,'0')
const duration=s=>s<60?Number(s.toFixed(1))+'초':Math.floor(s/60)+'분 '+Math.floor(s%60)+'초'

function attempt(item){
 return {
   stage:item.stage,area:safeText(item.area),
   difficulty:modes.includes(item.difficulty)?item.difficulty:'unknown',
   device:inputs.includes(item.device)?item.device:'unknown',
   result:['fail','exit','clear'].includes(item.result)?item.result:'interrupted',
   reason:safeText(item.reason),seconds:time(item.seconds),pauses:count(item.pauses),
   gems:count(item.gems),friends:count(item.friends)
 }
}

function totals(){
 return {attempts:0,clears:0,failures:0,retries:0,exits:0,interruptions:0,seconds:0,gems:0,friends:0}
}

function summarize(attempts){
 const summary=totals(), byStage=new Map()
 let lastIncomplete=null
 for(const item of attempts){
   const {stage,result,reason,area}=item
   if(!byStage.has(stage))byStage.set(stage,{stage,...totals(),reasons:[]})
   const row=byStage.get(stage)
   // Replaying a completed stage is different from retrying a failed attempt.
   const retry=row.attempts>0&&row.lastResult!=='clear'
   for(const stat of [summary,row]){
     stat.attempts++
     if(retry)stat.retries++
     if(result==='clear')stat.clears++
     if(result==='exit')stat.exits++
     if(result==='fail')stat.failures++
     if(result==='interrupted')stat.interruptions++
     stat.seconds=Math.round((stat.seconds+item.seconds)*10)/10
     stat.gems+=item.gems
     stat.friends+=item.friends
   }
   row.lastResult=result
   row.lastArea=area
   if(result==='fail'){
     const previous=row.reasons.find(r=>r.reason===reason&&r.area===area)
     if(previous)previous.count++
     else row.reasons.push({reason,area,count:1})
   }
   if(result==='exit'||result==='interrupted')lastIncomplete={stage,area,result,seconds:item.seconds}
 }
 const stages=[...byStage.values()].sort((a,b)=>a.stage-b.stage)
 for(const row of stages)row.reasons.sort((a,b)=>b.count-a.count)
 const cleared=stages.filter(row=>row.clears>0)
 summary.stagesCleared=cleared.length
 summary.chapterOneStages=cleared.filter(row=>row.stage<=5).length
 summary.chapterOneComplete=summary.chapterOneStages===5
 return {format:'jungle-playtest-v1',limit,summary,lastIncomplete,stages,attempts}
}

function stageCard(row){
 const {stage,attempts,clears,failures,retries,exits,interruptions,seconds,gems,friends,reasons}=row
 const details=reasons.slice(0,3).map(r=>'<div class="testReason">'+(r.area?html(r.area)+' · ':'')+(html(r.reason)||'원인 미상')+' × '+r.count+'</div>').join('')
 return '<section><header><b>STAGE '+number(stage)+'</b><span>도전 '+attempts+'회 · '+duration(seconds)+'</span></header>'+
   '성공 '+clears+'　실패 '+failures+'　재도전 '+retries+'<br>이탈 '+exits+'　중단 '+interruptions+'　보석 '+gems+'　친구 '+friends+details+'</section>'
}

export function fieldJournal({document,store,modal,dismiss,menu}={}){
 let enabled=false,history=[],current=null,temporary=!store
 const read=k=>store?.getItem?store.getItem(k):store?.[k]
 try{
   enabled=read(consentKey)==='yes'
   const saved=JSON.parse(read(dataKey)||'[]')
   if(Array.isArray(saved))history=saved.slice(-limit).filter(a=>validStage(a?.stage)).map(attempt)
 }catch{} // A damaged log must never block the game.
 function write(key,value){
   if(!store)return false
   try{
     if(value===null){
       if(store.removeItem)store.removeItem(key)
       else delete store[key]
     }else if(store.setItem)store.setItem(key,value)
     else store[key]=value
     return true
   }catch{return false}
 }
 function setEnabled(on){
   current=null
   enabled=on
   temporary=!write(consentKey,on?'yes':null)
 }
 function log(event,info={}){
   if(!enabled||info?.practice||!validStage(info?.stage))return
   if(!temporary){
     // Respect a tester revoking consent from another tab.
     try{
       if(read(consentKey)!=='yes'){
         enabled=false;current=null
         if(!read(dataKey))history=[]
         return
       }
     }catch{temporary=true}
   }
   if(event==='start'){
     // An open attempt is saved as interrupted until we receive a terminal event.
     current=attempt({stage:info.stage,area:info.area,difficulty:info.difficulty,device:info.device})
     history.push(current)
     if(history.length>limit)history.shift()
   }else{
     if(!current||current.stage!==info.stage)return
     switch(event){
       case 'enter': case 'resume': break
       case 'pause': current.pauses++;break
       case 'gem': current.gems++;break
       case 'friend': current.friends++;break
       case 'clear': case 'exit': case 'fail':
         current.result=event
         current.reason=safeText(info.reason)
         break
       default:return
     }
   }
   current.seconds=Math.max(current.seconds,time(info.seconds))
   current.area=safeText(info.area)||current.area
   if(inputs.includes(info.device))current.device=info.device
   if(current.result!=='interrupted')current=null
   if(!temporary&&!write(dataKey,JSON.stringify(history)))temporary=true
 }
 function report(){
   return summarize(history.map(a=>({...a,result:a===current?'playing':a.result})))
 }
 function download(){
   const file=new Blob([JSON.stringify(report(),null,2)],{type:'application/json'})
   const a=document.createElement('a'),url=URL.createObjectURL(file)
   try{
     a.href=url
     a.download='Jungle-V15-Playtest.json'
     a.click()
   }finally{setTimeout(()=>URL.revokeObjectURL(url),3000)}
 }
 function open(back=dismiss||menu,message=''){
   if(typeof modal!=='function')return
   const home=()=>open(back)
   const {summary:s,lastIncomplete:last,stages}=report()
   const stats='<div class="testScore"><div>첫 챕터<b>'+(s.chapterOneComplete?'완주':s.chapterOneStages+' / 5')+
     '</b></div><div>구조 단계<b>'+s.stagesCleared+' / 30</b></div><div>누적 시간<b>'+duration(s.seconds)+'</b></div></div>'+
     '도전 '+s.attempts+'　성공 '+s.clears+'　실패 '+s.failures+'　재도전 '+s.retries+'<br>이탈 '+s.exits+'　중단 '+s.interruptions+'　보석 '+s.gems+'　친구 '+s.friends+
     (last?'<div class="testReason">마지막 '+(last.result==='exit'?'이탈':'중단')+'　'+number(last.stage)+'단계 '+html(last.area)+' · '+duration(last.seconds)+'</div>':'')
   const details=()=>modal('PLAYTEST','단계별 기록',
     '<div class="testLog">이탈은 직접 그만둔 도전, 중단은 종료 결과가 없는 도전입니다. 단계마다 가장 잦은 실패 원인을 세 가지까지 표시합니다.'+
     stages.map(stageCard).join('')+'</div>',[['돌아가기',home]],home)
   const confirm=()=>modal('PLAYTEST','기록을 지울까요?',
     '<p>테스트 기록 '+s.attempts+'건을 지우고 기록을 끕니다.<br>게임 진행 상황과 도감은 그대로 유지됩니다.</p>',
     [['취소',home],['테스트 기록 삭제',()=>{
       setEnabled(false)
       const erased=write(dataKey,null)
       history=[]
       open(back,erased||!store?'테스트 기록을 지웠습니다.':'브라우저 저장소에서 삭제하지 못했습니다.')
     }]],home)
   const actions=[]
   if(stages.length){
     actions.push(['단계별 기록 보기',details],['JSON 파일 저장',()=>{
       try{download()}catch{open(back,'이 브라우저는 파일 저장을 지원하지 않습니다.')}
     }])
   }
   if(!enabled&&!stages.length)actions.push(['돌아가기',back])
   actions.push([enabled?'기록 끄기':'동의하고 기록 시작',()=>{
     setEnabled(!enabled)
     open(back,enabled?'다음 도전부터 기록합니다.':temporary&&store?'기록을 껐지만 브라우저에 설정을 저장하지 못했습니다.':'기록을 껐습니다.'+(history.length?' 기존 기록은 남아 있습니다.':''))
   }])
   if(stages.length)actions.push(['테스트 기록 삭제',confirm])
   if(enabled||stages.length)actions.push(['돌아가기',back])
   modal('PLAYTEST　·　'+(enabled?'기록 켬':'기록 끔'),'플레이 테스트',
     '<div class="testLog">'+(message?'<div class="testReason">'+html(message)+'</div>':'')+
     (temporary?'<div class="testReason">저장소를 쓸 수 없어 탭을 닫거나 새로고침하면 새 기록이 사라집니다.</div>':'')+
     (stages.length?stats:'')+
     (!enabled?'동의하면 다음 본편 도전부터 단계·구간, 난이도, 입력 방식, 결과, 실패 이유, 플레이 시간, 일시 정지와 보석·친구 사용 횟수를 기록합니다.':'')+
     (enabled&&!stages.length&&!message?'본편을 플레이하면 여기에 결과가 표시됩니다.':'')+
     '<div class="testNote">이 브라우저에만 최근 '+limit+'회를 보관합니다. 자동 전송은 없습니다. 연습은 제외합니다.</div></div>',actions,back)
 }
 return {open,log,report}
}
