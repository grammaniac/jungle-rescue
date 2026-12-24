// The playtest log stays out of the campaign save and its cloud/desktop backups.
// No timestamps, player IDs, raw input, or browser fingerprints.
const consentKey='junglePlaytestEnabled', dataKey='junglePlaytestV1', limit=300
const modes=['explore','adventure','survival']
const inputs=['keyboard','touch','gamepad','pad','키보드','터치','패드']
// Which game made a record: its version and the cover of its first screen. They say
// nothing about the player. A record from before V18.0 names neither, and nobody can
// tell afterwards, so there both stay unknown.
const covers=['a','b']
const release=value=>typeof value==='string'&&/^\d{1,3}(\.\d{1,3}){0,3}$/.test(value)?value:'unknown'
const face=value=>covers.includes(value)?value:'unknown'
const build=({version,cover})=>(version==='unknown'?'버전 미상':'V '+version)+' · '+(cover==='unknown'?'표지 미상':'표지 '+cover.toUpperCase())
const validStage=n=>Number.isInteger(n)&&n>=1&&n<=30
const safeText=value=>typeof value==='string'?value.trim().slice(0,120):''
const html=value=>safeText(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const count=value=>Number.isInteger(value)&&value>0?Math.min(value,9999):0
const time=value=>Number.isFinite(value)?Math.round(Math.max(0,Math.min(value,86400))*10)/10:0
const number=n=>String(n).padStart(2,'0')
const duration=s=>s<60?Number(s.toFixed(1))+'초':Math.floor(s/60)+'분 '+Math.floor(s%60)+'초'
const names={0:'두리',4:'콩이',6:'보글',7:'뚝',9:'서리',19:'다래',26:'모루'}
const validLeg=n=>Number.isInteger(n)&&n>0&&n<=16
const addTime=(a,b)=>Math.round((a+b)*10)/10

function animalCounts(source){
 const out={}
 for(const id of Object.keys(names)){
   const n=count(source?.[id])
   if(n)out[id]=n
 }
 return out
}

function counters(item={}){
 return {gems:count(item.gems),hits:count(item.hits),
   calls:count(item.calls),callsByAnimal:animalCounts(item.callsByAnimal),
   friends:count(item.friends),rescuesByAnimal:animalCounts(item.rescuesByAnimal)}
}

function section(item){
 const hazards=Array.isArray(item.hazards)?item.hazards.slice(0,64).map(h=>({
   reason:safeText(h?.reason),seconds:time(h?.seconds)
 })):[]
 return {leg:item.leg,area:safeText(item.area),seconds:time(item.seconds),
   result:['fail','exit','clear'].includes(item.result)?item.result:'interrupted',
   ...counters(item),hazards}
}

function attempt(item){
 return {
   stage:item.stage,area:safeText(item.area),
   version:release(item.version),cover:face(item.cover),
   difficulty:modes.includes(item.difficulty)?item.difficulty:'unknown',
   device:inputs.includes(item.device)?item.device:'unknown',
   result:['fail','exit','clear'].includes(item.result)?item.result:'interrupted',
   reason:safeText(item.reason),seconds:time(item.seconds),pauses:count(item.pauses),
   ...counters(item),
   // V15 only retained the final area. Never ascribe its full stage time to it.
   legs:Array.isArray(item.legs)?item.legs.slice(0,16).filter(l=>validLeg(l?.leg)).map(section):[]
 }
}

function totals(){
 return {attempts:0,clears:0,failures:0,retries:0,exits:0,interruptions:0,seconds:0,...counters(),hazards:[]}
}

function tally(stat,item){
 if(stat.attempts>0&&stat.lastResult!=='clear')stat.retries++
 stat.attempts++
 if(item.result==='clear')stat.clears++
 if(item.result==='exit')stat.exits++
 if(item.result==='fail')stat.failures++
 if(item.result==='interrupted')stat.interruptions++
 stat.seconds=addTime(stat.seconds,item.seconds)
 stat.lastResult=item.result
 for(const key of ['gems','hits','calls','friends'])stat[key]+=item[key]
 for(const key of ['callsByAnimal','rescuesByAnimal']){
   for(const [id,n] of Object.entries(item[key]))stat[key][id]=(stat[key][id]||0)+n
 }
}

function summarize(attempts){
 const summary=totals(), byStage=new Map()
 let lastIncomplete=null
 for(const item of attempts){
   const {stage,result,reason,area}=item
   if(!byStage.has(stage))byStage.set(stage,{stage,...totals(),reasons:[],legs:[]})
   const row=byStage.get(stage)
   tally(row,item)
   tally(summary,item)
   for(const leg of item.legs){
     let portion=row.legs.find(l=>l.leg===leg.leg&&l.area===leg.area)
     if(!portion){
       portion={leg:leg.leg,area:leg.area,...totals()}
       row.legs.push(portion)
     }
     tally(portion,leg)
     for(const hit of leg.hazards)for(const stat of [summary,row,portion]){
       const old=stat.hazards.find(h=>h.reason===hit.reason)
       if(old)old.count++
       else stat.hazards.push({reason:hit.reason,count:1})
     }
   }
   row.lastArea=area
   if(result==='fail'){
     const previous=row.reasons.find(r=>r.reason===reason&&r.area===area)
     if(previous)previous.count++
     else row.reasons.push({reason,area,count:1})
   }
   if(result==='exit'||result==='interrupted')lastIncomplete={stage,area,result,seconds:item.seconds}
 }
 const stages=[...byStage.values()].sort((a,b)=>a.stage-b.stage)
 const frequent=(a,b)=>b.count-a.count
 summary.hazards.sort(frequent)
 // A retry belongs to the same stage even when another one was played in between.
 summary.retries=stages.reduce((n,s)=>n+s.retries,0)
 for(const row of stages){
   row.reasons.sort(frequent)
   row.hazards.sort(frequent)
   row.legs.sort((a,b)=>a.leg-b.leg)
   for(const leg of row.legs)leg.hazards.sort(frequent)
 }
 const cleared=stages.filter(row=>row.clears>0)
 summary.stagesCleared=cleared.length
 summary.chapterOneStages=cleared.filter(row=>row.stage<=5).length
 summary.chapterOneComplete=summary.chapterOneStages===5
 return {summary,lastIncomplete,stages}
}

// The same sums for each game that made a record, so that two versions or the two covers
// can be compared like for like. In the order of their first record.
function compare(attempts){
 const made=new Map()
 for(const item of attempts){
   const key=item.version+' '+item.cover
   if(!made.has(key))made.set(key,[])
   made.get(key).push(item)
 }
 return [...made.values()].map(list=>{
   const {summary,stages}=summarize(list)
   return {version:list[0].version,cover:list[0].cover,summary,stages}
 })
}

function addAction(target,event,animal){
 if(event==='gem')target.gems++
 if(event==='hit')target.hits++
 if(event==='call'||event==='friend'){
   if(event==='call')target.calls++
   else target.friends++ // V15's "friends" counts automatic rescues only.
   const counts=event==='call'?target.callsByAnimal:target.rescuesByAnimal
   if(Number.isInteger(animal)&&Object.hasOwn(names,animal))counts[animal]=(counts[animal]||0)+1
 }
}

function update(item,event,info){
 const now=Math.max(item.seconds,time(info.seconds)), area=safeText(info.area)
 let leg=item.legs.at(-1)
 // The game supplies a cumulative active clock. Assign the preceding interval
 // to the old section before starting its successor, including the last tick.
 if(leg)leg.seconds=addTime(leg.seconds,now-item.seconds)
 item.seconds=now
 if(inputs.includes(info.device))item.device=info.device
 if(area)item.area=area
 if(event==='start'||event==='enter'){
   const index=validLeg(info.leg)?info.leg:leg?leg.leg+Number(!!area&&area!==leg.area):1
   if(!leg||leg.leg!==index&&item.legs.length<16){
     if(leg)leg.result='clear'
     leg=section({leg:index,area:item.area,seconds:leg?0:now})
     item.legs.push(leg)
   }
 }
 if(area)leg.area=area
 if(event==='pause')item.pauses++
 addAction(item,event,info.animal)
 addAction(leg,event,info.animal)
 if(event==='hit'&&leg.hazards.length<64){
   leg.hazards.push({reason:safeText(info.reason),seconds:leg.seconds})
 }
 if(event==='clear'||event==='exit'||event==='fail'){
   item.result=leg.result=event
   item.reason=safeText(info.reason)
 }
}

function animals(counts){
 return Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([id,n])=>names[id]+' '+n).join(' · ')
}

function companions(row){
 const list=(label,n,counts)=>n?'<div>'+label+' '+n+'회'+(Object.keys(counts).length?'　'+animals(counts):'')+'</div>':''
 return list('직접 호출',row.calls,row.callsByAnimal)+list('자동 구조',row.friends,row.rescuesByAnimal)
}

function legCard(item,total){
 const progress=Math.round(item.seconds/Math.max(.1,total)*100)
 const hazards=item.hazards.slice(0,3).map(h=>'<div class="testReason">'+(html(h.reason)||'원인 미상')+' × '+h.count+'</div>').join('')
 return '<div class="testLeg"><header><b>'+number(item.leg)+'　'+(html(item.area)||'구간')+'</b><span>'+duration(item.seconds)+'</span></header>'+
   '<div class="testBar" aria-hidden="true"><i style="width:'+progress+'%"></i></div>'+
   '진입 '+item.attempts+'　통과 '+item.clears+'　평균 '+duration(item.seconds/item.attempts)+
   '<br>실패 '+item.failures+'　이탈 '+item.exits+'　중단 '+item.interruptions+
   '<br>피해 '+item.hits+'　보석 '+item.gems+companions(item)+hazards+'</div>'
}

function stageCard(row){
 const {stage,attempts,clears,failures,retries,exits,interruptions,seconds,gems,friends,calls,hits,reasons,legs}=row
 const detail=reasons.slice(0,3).map(r=>'<div class="testReason">실패 · '+(r.area?html(r.area)+' · ':'')+(html(r.reason)||'원인 미상')+' × '+r.count+'</div>').join('')
 const total=legs.reduce((sum,leg)=>sum+leg.seconds,0)
 const sections=legs.length?'<details><summary>구간별 시간과 도움 보기</summary>'+
   legs.map(item=>legCard(item,total)).join('')+'</details>':'<div class="testNote">구간별 기록 없음</div>'
 return '<section><header><b>STAGE '+number(stage)+'</b><span>도전 '+attempts+'회 · '+duration(seconds)+'</span></header>'+
   '성공 '+clears+'　실패 '+failures+'　재도전 '+retries+'<br>이탈 '+exits+'　중단 '+interruptions+'　피해 '+hits+
   '<br>보석 '+gems+'　직접 호출 '+calls+'　자동 구조 '+friends+detail+sections+'</section>'
}

export function fieldJournal({document,store,modal,dismiss,menu,version,cover}={}){
 let enabled=false,history=[],current=null,paused=false,temporary=!store,consentSaved=false
 // This game: what each new record is marked with.
 const game={version:release(version),cover:face(cover)}
 const read=k=>store?.getItem?store.getItem(k):store?.[k]
 try{
   consentSaved=enabled=read(consentKey)==='yes'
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
   current=null;paused=false
   enabled=on
   temporary=!write(consentKey,on?'yes':null)
   consentSaved=on&&!temporary
 }
 function log(event,info={}){
   if(!enabled||info?.practice||!validStage(info?.stage))return
   if(consentSaved){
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
     current=attempt({stage:info.stage,area:info.area,difficulty:info.difficulty,device:info.device,...game})
     paused=false
     history.push(current)
     if(history.length>limit)history.shift()
   }else{
     if(!current||current.stage!==info.stage)return
     if(!['enter','tick','pause','resume','gem','friend','call','hit','clear','exit','fail'].includes(event))return
     if(paused&&!['resume','exit','fail','clear'].includes(event))return
     if(event==='pause')paused=true
     if(event==='resume')paused=false
   }
   update(current,event,info)
   if(current.result!=='interrupted')current=null
   if(!temporary&&!write(dataKey,JSON.stringify(history)))temporary=true
 }
 function report(){
   const attempts=history.map(a=>{
     const copy=attempt(a)
     if(a===current)copy.result=copy.legs.at(-1).result='playing'
     return copy
   })
   // exportedBy is the game that wrote this report. It need not be the one that made the records.
   return {format:'jungle-playtest-v1',limit,exportedBy:{version:game.version},...summarize(attempts),builds:compare(attempts),attempts}
 }
 function download(){
   const file=new Blob([JSON.stringify(report(),null,2)],{type:'application/json'})
   const a=document.createElement('a'),url=URL.createObjectURL(file)
   try{
     a.href=url
     a.download='Jungle-'+(game.version==='unknown'?'':'V'+game.version+'-')+'Playtest.json'
     a.click()
   }finally{setTimeout(()=>URL.revokeObjectURL(url),3000)}
 }
 function open(back=dismiss||menu,message=''){
   if(typeof modal!=='function')return
   const home=()=>open(back)
   const {summary:s,lastIncomplete:last,stages,builds}=report()
   const stats='<div class="testScore"><div>첫 챕터<b>'+(s.chapterOneComplete?'완주':s.chapterOneStages+' / 5')+
     '</b></div><div>구조 단계<b>'+s.stagesCleared+' / 30</b></div><div>누적 시간<b>'+duration(s.seconds)+'</b></div></div>'+
     '도전 '+s.attempts+'　성공 '+s.clears+'　실패 '+s.failures+'　재도전 '+s.retries+'<br>이탈 '+s.exits+'　중단 '+s.interruptions+'　피해 '+s.hits+'　보석 '+s.gems+
     '<div class="testNote">'+companions(s)+'</div>'+
     '<div class="testNote">'+builds.map(b=>'<div>'+build(b)+'　도전 '+b.summary.attempts+'　성공 '+b.summary.clears+'　실패 '+b.summary.failures+'　'+duration(b.summary.seconds)+'</div>').join('')+'</div>'+
     (last?'<div class="testReason">마지막 '+(last.result==='exit'?'이탈':'중단')+'　'+number(last.stage)+'단계 '+html(last.area)+' · '+duration(last.seconds)+'</div>':'')
   const details=()=>modal('PLAYTEST','단계별 기록',
     '<div class="testLog">이탈은 직접 그만둔 도전, 중단은 종료 결과가 없는 도전입니다. 피해는 하트가 줄어든 횟수입니다.'+
     '<div class="testNote">막대는 구간별 누적 시간의 비율입니다. 평균에는 실패와 중단도 포함됩니다. V15 기록은 단계 합계에만 반영됩니다.</div>'+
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
     (temporary?'<div class="testReason">저장소를 쓸 수 없어 탭을 닫거나 새로고침하면 새 기록이 사라집니다. 필요한 기록을 먼저 JSON으로 저장하세요.</div>':'')+
     (stages.length?stats:'')+
     (!enabled?'동의하면 다음 본편 도전부터 게임 버전과 첫 화면 표지('+build(game)+'), 난이도, 입력 방식, 단계와 구간별 시간·결과, 피해와 실패 원인, 일시 정지와 보석 사용 횟수, 동물별 직접 호출과 자동 구조를 기록합니다.':'')+
     (enabled&&!stages.length&&!message?'본편을 플레이하면 여기에 결과가 표시됩니다.':'')+
     '<div class="testNote">이 브라우저에만 최근 '+limit+'회를 보관합니다. 자동 전송은 없습니다. 연습은 제외합니다.'+
     (enabled?'<br>새 도전에는 이 게임의 버전과 표지('+build(game)+')를 함께 적습니다.':'')+
     (builds.some(b=>b.version==='unknown')?(enabled?' ':'<br>')+'V18.0 이전에 남긴 기록은 버전과 표지를 알 수 없어 미상으로 둡니다.':'')+'</div></div>',actions,back)
 }
 return {open,log,report}
}
