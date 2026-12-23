const {test} = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')

const source = readFileSync(join(__dirname, 'course.js'), 'utf8')
const {W,D,stops,tileAt,stepRun,newRun,guide,pace} = new Function(source +
  '\nreturn {W,D,stops,tileAt,stepRun,newRun,guide,pace}')()
const dt = 1/120
const tileUnder = p => tileAt(p.n,p.s,Math.floor(p.x),Math.floor(p.z),p.rush)
const pad = (p,n) => tileAt(n,p.s,Math.floor(stops[n+1][0]),Math.floor(stops[n+1][1]),p.rush)

// This bound only prevents hangs. The simulation follows events, not a fixed beat.
function runUntil(p, finished, input, event) {
  for(let tick=0; tick<100000 && !p.done && !finished(); tick++)
    stepRun(p,dt,input(),event)
  assert.ok(finished(), `Unexpected stop in round ${p.n+1}, s=${p.s}`)
}

for(const rush of [false,true]) {
  const mode = rush ? 'rush' : 'normal'
  test(mode+' / guide clears each pad once without damage', () => {
    const p = newRun(rush), hearts = p.hearts
    let goals=0, won=false
    runUntil(p,()=>p.done,()=>guide(p),e=>{
      if(e==='goal') {
        assert.equal(p.n,goals,'skipped or repeated goal')
        assert.ok(p.air<0,'scored while airborne')
        assert.equal(tileUnder(p),3,'scored outside the active green pad')
        goals++
      }
      if(e==='win') won=true
      if(['hit','late','lose'].includes(e)) assert.fail(`${e} in round ${p.n+1} at ${p.s}`)
    })
    assert.ok(won && goals>0)
    assert.equal(goals,p.total)
    assert.equal(p.hearts,hearts)
  })

  test(mode+' / the first red wave covers a broad area and moves', () => {
    const p = newRun(rush)
    let peak=0, moved=false, prior
    runUntil(p,()=>p.n!==0,()=>{
      if(p.s>=0) {
        assert.equal(pad(p,0),3,'green pad was overwritten')
        const red = new Set()
        for(let j=0;j<D;j++) for(let i=0;i<W;i++)
          if(tileAt(0,p.s,i,j,rush)===2) red.add(j*W+i)
        peak = Math.max(peak,red.size)
        // Compare two nonempty footprints so blinking on/off alone cannot pass.
        if(red.size) {
          if(prior && (prior.size!==red.size || [...red].some(id=>!prior.has(id)))) moved=true
          prior=red
        }
      }
      return guide(p)
    },()=>{})
    assert.ok(peak>=W*D*.1,`peak red coverage only ${peak}/${W*D}`)
    assert.ok(moved,'red footprint never moved')
  })

  test(mode+' / walking into red costs one heart and resets the same round', () => {
    const p = newRun(rush), hearts = p.hearts
    let hit=false
    runUntil(p,()=>hit,()=>({target:stops[1]}),e=>{
      if(e==='hit') hit=true
      if(['jump','goal','late','switch','lose'].includes(e))
        assert.fail(`unexpected ${e} before first collision or during reset`)
    })
    const atStart = ()=>Math.hypot(p.x-stops[0][0],p.z-stops[0][1]) <= pace(p)*dt + 1e-6
    runUntil(p,atStart,()=>({}),e=>assert.ok(!['hit','late','switch','lose'].includes(e),e))
    assert.equal(p.n,0)
    assert.equal(p.hearts,hearts-1)
  })

  test(mode+' / landing on green scores once and remains safe', () => {
    const p = newRun(rush), hearts=p.hearts
    let jumped=false, landed=false, goals=0
    const event = e=>{
      if(e==='jump') jumped=true
      if(e==='land') landed=true
      if(e==='goal') {
        assert.ok(landed && p.air<0,'goal before landing')
        assert.equal(tileUnder(p),3)
        goals++
      }
      if(['hit','late','lose'].includes(e)) assert.fail(`${e} while waiting on green`)
    }
    runUntil(p,()=>p.s>=0,()=>({}),event)
    // Place the player over the destination, then take off before goal evaluation.
    ;[p.x,p.z]=stops[1]
    stepRun(p,dt,{jump:true},event)
    assert.ok(jumped && p.air>=0)
    assert.equal(goals,0)
    runUntil(p,()=>p.n!==0,()=>({}),event)
    assert.equal(goals,1)
    assert.equal(p.hearts,hearts)
  })
}
