// Decisions only. The caller handles practice mode, save writes and UI.
export function retryPlan(level,current,difficulty){
 const survival=difficulty==='survival'
 const retry=survival?level-level%5:level
 // Replaying a previous chapter must not overwrite a later resume point.
 const resume=Math.floor(current/5)===Math.floor(level/5)?retry:current
 return {survival,retry,resume}
}

export function stageRewards(level,bonds,wallet,difficulty){
 const chapter=Math.floor(level/5),bit=1<<chapter,stage=level%5
 const next=bonds.next[chapter]===stage?stage+1:bonds.next[chapter]
 const complete=stage===4
 const clean=complete&&next===5&&!(wallet.used&bit)
 return {
   next,complete,
   medal:clean&&!(wallet.medals&bit),
   earned:clean&&!(bonds.spent&bit)&&!(bonds.badges&bit),
   gold:clean&&difficulty==='survival'
 }
}
