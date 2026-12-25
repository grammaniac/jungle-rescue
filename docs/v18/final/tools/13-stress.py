#!/usr/bin/env python3
# Makes a copy of the gamepad check, tests/pad-stress.mjs, that can put the page under
# strain: the copy plays the same round with the same judgment.
#   SLOWER=4          the page gets a quarter of the processor
#   FRAME_EVERY=6     only every sixth picture is drawn, the page stays idle in between
#   SOUND_CLOCK=0.97  the clock of the stage's sound runs 3 in 100 slower than the wall clock
#   ROUND_ONLY=1      only the part with the round of 정글 비트
# Usage: python3 13-stress.py GAME_FOLDER    then, in that folder: [knobs] node tests/pad-stress.mjs ['' clock]
import sys
folder=sys.argv[1]
t=open(folder+'/tests/pad.mjs',encoding='utf8').read()
def sub(old,new):
    global t
    assert t.count(old)==1,(old[:60],t.count(old))
    t=t.replace(old,new)
sub("  const page=await context.newPage(),errors=watch(page)\n","""  const page=await context.newPage(),errors=watch(page)
  await page.addInitScript(rate=>{
    if(window===top||!window.AudioContext)return
    const Real=window.AudioContext
    window.AudioContext=class extends Real{
      constructor(...given){super(...given);this.born=super.currentTime}
      get currentTime(){return this.born+(super.currentTime-this.born)*rate}
    }
  },+(process.env.SOUND_CLOCK||1))
  await page.addInitScript(every=>{
    if(every<2)return
    const next=window.requestAnimationFrame.bind(window),waiting=new Map()
    let count=0,id=0
    window.requestAnimationFrame=f=>{waiting.set(++id,f);return id}
    window.cancelAnimationFrame=n=>{waiting.delete(n)}
    const pump=time=>{
      if(++count%every===0){const run=[...waiting.values()];waiting.clear();for(const f of run)f(time)}
      next(pump)
    }
    next(pump)
  },+(process.env.FRAME_EVERY||1))
  if(process.env.SLOWER)await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate',{rate:+process.env.SLOWER})
""")
# The parts of the check as the final commit has them: the main game came in with V18-15.
sub("  else{await studio(browser);await dance(browser);await tiles(browser);await journey(browser);await missing(browser)}","  else if(process.env.ROUND_ONLY)await dance(browser)\n  else{await studio(browser);await dance(browser);await tiles(browser);await journey(browser);await missing(browser)}")
open(folder+'/tests/pad-stress.mjs','w',encoding='utf8').write(t)
print('wrote',folder+'/tests/pad-stress.mjs')
