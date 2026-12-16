import * as T from '../three.js'
import assert from 'node:assert/strict'

// Cold loads, including a failed high-resolution request. No real network.
globalThis.Image=class {}
for(const scenario of ['auto','low','high','fallback']){
  const {makeOptics}=await import('../optics.js?case='+scenario)
  const requests=[]
  class TextureLoader{
    load(url,ready,progress,fail){
      requests.push(url)
      const tex=new T.Texture()
      if(scenario==='fallback'&&url.includes('4k'))fail()
      else ready(tex)
      return tex
    }
  }
  const preset=scenario==='fallback'?'high':scenario
  const trash=[]
  const scene=makeOptics({...T,TextureLoader},{},preset==='low',trash,{value:0},{value:0},0,false,-.91,preset)
  scene.draw({render(){}},null,null)
  assert.equal(scene.uniforms.detailed.value,1)
  const lite='assets/jungle-lite.webp',full='assets/jungle-4k.webp'
  assert.deepEqual(requests,scenario==='fallback'?[full,lite]:[preset==='high'?full:lite])
  trash.forEach(o=>o.dispose())
}
console.log('PASS: cold atlas requests and 4K fallback')
