// What a first visit and one frame cost in two versions of the game.
//   node weigh.mjs CANDIDATE V17.0      a checkout of each; needs Playwright
// The time of a frame on a software renderer says little about a phone. This counts what
// does not depend on the machine: downloaded bytes, draw calls and triangles.
import path from 'node:path'
import {pathToFileURL} from 'node:url'

const [candidate,before]=process.argv.slice(2).map(folder=>path.resolve(folder))
const {launch,probe,serve,tools}=await import(pathToFileURL(path.join(candidate,'tests/support/browser.mjs')))
const scenes={
  '1-1 start':['launch(0,0)',2],'1-2 log':['launch(0,1)',2],'1-2 rescue':['launch(0,1);s=end+1.4;x=.3;win()',1.2],
  '2-1 waiting':['launch(1,0)',2],
  '2-1 bridge':['launch(1,0);trek.p.s=trek.action.guide.q.s;trek.p.x=trek.action.guide.q.x;edge.add("KeyJ")',1.2],
  '2-2 vines':['launch(1,1)',2],'14-4 (unchanged)':['launch(13,3)',2]}

async function weigh(browser,folder){
  const site=await serve(folder),result={visit:[],scenes:{}}
  // Every byte until the menu is quiet, then until the first stage is.
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),sizes=[]
  page.on('response',async r=>{try{sizes.push((await r.body()).length)}catch{}})
  const total=()=>Math.round(sizes.reduce((a,b)=>a+b,0)/1000)
  await page.goto(site.url);await page.waitForLoadState('networkidle')
  result.visit.push(total())
  await page.click('#play');await page.waitForFunction(()=>!document.getElementById('hud').hidden,null,{timeout:60000})
  await page.waitForLoadState('networkidle')
  result.visit.push(total())
  await page.close()
  for(const quality of ['low','auto','high']){
    const page=await browser.newPage({viewport:{width:960,height:540}})
    page.on('pageerror',e=>{throw e})
    // Choose the scene as for a real graphics card, not as for the software renderer.
    await page.addInitScript(quality=>{
      localStorage.jungleQuality=quality;localStorage.jungleCinema='false'
      const gl=WebGL2RenderingContext.prototype,{getExtension}=gl
      gl.getExtension=function(name){return name==='WEBGL_debug_renderer_info'?null:getExtension.call(this,name)}
      window.count={calls:0,triangles:0}
      for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
        const draw=gl[name]
        gl[name]=function(...a){
          count.calls++
          if(a[0]===4)count.triangles+=(name.startsWith('drawElements')?a[1]:a[2])/3*(name.endsWith('Instanced')?a.at(-1):1)
          draw.apply(this,a)
        }
      }
      window.requestAnimationFrame=()=>0
    },quality)
    await probe(page,`
window.weigh=async(setup,seconds)=>{
  Math.random=()=>.37
  cinema=false;menu();eval(setup)
  const limit=performance.now()+20000
  render(1/60)
  while(!forest.optics.uniforms.detailed.value){
    if(performance.now()>limit)throw Error('The texture did not load')
    await new Promise(done=>setTimeout(done,50));render(1/60)
  }
  const draw=forest.optics.draw
  forest.optics.draw=()=>{}
  for(let i=0;i<seconds*60;i++){step(1/60);edge.clear();render(1/60)}
  forest.optics.draw=draw
  count.calls=count.triangles=0;step(1/60);render(1/60)
  return [count.calls,Math.round(count.triangles)]
}`)
    await page.goto(site.url);await page.waitForLoadState('networkidle')
    for(const [name,scene] of Object.entries(scenes))
      (result.scenes[name]??={})[quality]=await page.evaluate(([setup,seconds])=>weigh(setup,seconds),scene)
    await page.close()
  }
  site.close()
  return result
}

const browser=await launch(),a=await weigh(browser,before),b=await weigh(browser,candidate)
console.log(tools(browser,candidate))
console.log(`first screen  ${a.visit[0]} → ${b.visit[0]} kB\nfirst stage   ${a.visit[1]} → ${b.visit[1]} kB\n`)
console.log('scene              quality  draw calls    triangles')
for(const name in scenes)for(const quality in a.scenes[name]){
  const [[c,t],[d,u]]=[a.scenes[name][quality],b.scenes[name][quality]]
  console.log(`${name.padEnd(18)} ${quality.padEnd(7)}  ${`${c} → ${d}`.padEnd(12)}  ${t} → ${u}  ${((u/t-1)*100).toFixed(1)}%`)
}
await browser.close()
