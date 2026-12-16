// Optional browser check against a locally served checkout. Inject only into
// this Playwright context. Nothing in the published game exposes a level skip.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

const browser=await chromium.launch()
try{
  for(const quality of ['auto','high','low']){
    const page=await browser.newPage({viewport:{width:960,height:540}})
    const errors=[],atlases=new Set()
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    page.on('request',req=>{
      if(req.url().includes('jungle-'))atlases.add(new URL(req.url()).pathname)
    })
    await page.addInitScript(q=>{localStorage.jungleQuality=q},quality)
    await page.route(/\/game\.js(\?.*)?$/,async route=>{
      const response=await route.fetch()
      const hook=`
        window.checkStage=async n=>{
          start(n)
          if(mode!=='play'||L!==n)throw Error('Stage did not start')
          if(n===0){
            const limit=performance.now()+20000
            while(!forest.optics.uniforms.detailed.value){
              await new Promise(requestAnimationFrame)
              if(performance.now()>limit)throw Error('Texture timeout')
            }
          }
          await new Promise(requestAnimationFrame)
          render(1/60)
          const sample=document.createElement('canvas')
          sample.width=32;sample.height=18
          const ctx=sample.getContext('2d')
          ctx.drawImage(renderer.domElement,0,0,32,18)
          const pixels=ctx.getImageData(0,0,32,18).data
          const green=pixels.filter((_,i)=>i%4===1)
          if(Math.max(...green)-Math.min(...green)<10)throw Error('Blank canvas')
        }`
      await route.fulfill({response,body:(await response.text())+'\n'+hook})
    })
    await page.goto('http://127.0.0.1:8080/')
    for(let n=0;n<30;n++){
      await page.evaluate(n=>window.checkStage(n),n)
      assert.deepEqual(errors,[],quality+' stage '+(n+1)+' '+errors.join('\n'))
    }
    assert.deepEqual([...atlases],[quality==='high'?'/assets/jungle-4k.webp':'/assets/jungle-lite.webp'])
    await page.close()
    console.log('PASS: 30 stages, '+quality)
  }
}finally{await browser.close()}
