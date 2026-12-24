// 타일 러시, by its own rules (arcade/zone/course.js): W is held from the start of a run,
// and the jump key goes down once, T seconds into the run. For which T does the run end
// by itself? A jump at the right moment carries Tom over the red tiles to the first safe
// zone, and there, with W still down, he stands on safe ground for as long as one likes.
// Usage: node 07-jump-moment.cjs GAME_FOLDER
const path=require('node:path'),fs=require('node:fs')
const game=path.resolve(process.argv[2]||'.')
const {newRun,stepRun}=new Function(fs.readFileSync(path.join(game,'arcade/zone/course.js'),'utf8')+';return {newRun,stepRun}')()
const fixed=1/120,limit=120
function run(press){
  const p=newRun(false);let queued=false,jumps=0
  for(let i=0;i<limit/fixed&&!p.done;i++){
    // The press, as the stage takes it: only once the count-in is nearly over.
    if(i===press&&p.s>=-.05)queued=true
    stepRun(p,fixed,{x:0,z:-1,jump:queued},kind=>{if(kind==='jump')jumps++})
    queued=false
  }
  return {ended:p.done,seconds:p.seconds,hearts:p.hearts,round:p.n+1,jumps}
}
const never=run(-1)
console.log('no jump at all: the run ends after '+never.seconds.toFixed(2)+' s of the game, hearts '+never.hearts)
let from=null,spans=[],last=0
for(let i=0;i<=12/fixed;i++){
  const r=run(i),t=i*fixed
  if(!r.ended){if(from===null)from=t;last=t}
  else if(from!==null){spans.push([from,last]);from=null}
}
if(from!==null)spans.push([from,last])
console.log('the jump key pressed once, T seconds into the run, W held: the run does not end in '+limit+' s of the game for T in')
for(const [a,b] of spans){const r=run(Math.round((a+b)/2/fixed));console.log('  '+a.toFixed(2)+' s to '+b.toFixed(2)+' s · in the middle of it: hearts '+r.hearts+', round '+r.round+', '+r.jumps+' jump')}
const open=spans.reduce((s,[a,b])=>s+b-a+fixed,0),until=never.seconds
console.log(spans.length+' spans, '+open.toFixed(2)+' s of the first '+until.toFixed(2)+' s · a key pressed at a moment that depends on the speed of the machine falls into one of them now and then')
