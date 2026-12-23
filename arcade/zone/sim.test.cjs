const {newRun,stepRun,stops,jumpWindow,tileAt}=new Function(require('fs').readFileSync(__dirname+'/course.js','utf8')+';return {newRun,stepRun,stops,jumpWindow,tileAt}')()
const assert=require('node:assert/strict')
for(const rush of [false,true]){
  const p=newRun(rush)
  for(let i=0;i<120*89;i++)stepRun(p,1/120,{},()=>{})
  assert.equal(p.hearts,5);assert.equal(p.hits,0)
  for(let i=0;i<120*50&&!p.done;i++)stepRun(p,1/120,{target:stops[1]},()=>{})
  assert.equal(p.hearts,0);assert(p.done&&!p.won)
  console.log('PASS unlimited waiting and walking into danger',rush)
}
for(const delay of [0,12,19,22]){
  const p=newRun()
  let cue=-1
  for(let i=0;i<17000&&!p.done;i++){
    let input={target:stops[p.n+1]}
    if(cue<0&&jumpWindow(p,input))cue=i
    if(cue>=0&&i-cue>=delay){input.jump=true;cue=-1}
    stepRun(p,1/120,input,()=>{})
  }
  console.log('Jump cue simulated delay',delay/120,'seconds',p.hearts,p.hits)
  assert(p.won&&p.hearts===5&&p.clears===16)
}
