import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'
const noop=()=>{}, nodes={}, listeners={}, pad={dataset:{k:'Space'}}
const element=()=>({style:{},getContext:noop,append:noop,classList:{toggle:noop,remove:noop,add:noop},
  setAttribute(k,v){this[k]=v},focus(){document.activeElement=this}})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
  addEventListener:(k,f)=>listeners[k]=f,querySelectorAll:()=>[pad]}
const context={assert,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:(k,f)=>listeners[k]=f,listeners,pad}
runGame(context,function verify(){
 const html=()=>$('panel').innerHTML
 let count=0
 for(let n=0;n<routes.length;n++){
   L=current=n
   for(let i=0;i<routes[n].length;i++){
      count++
      journey={n,legs:routes[n],i}
      mode='pause'
      routeMap()
      assert.equal(html().includes('undefined'),false)
      assert.equal((html().match(/<li\b/g)||[]).length,routes[n].length)
      assert.equal((html().match(/<li aria-current/g)||[]).length,1)
      assert.equal((html().match(/<li class="trailDone"/g)||[]).length,i)
      assert.equal((html().match(/aria-pressed="true"/g)||[]).length,1)
      assert.equal((html().match(/<button/g)||[]).length,8)
      for(const k of routes[n].flatMap(r=>r.team??[]))assert(html().includes(skills[k][1]))
      $('trailHelp').onclick()
      for(const k in skills)assert(html().includes(skills[k][1]))
      $('trailStage'+(n+1)%5).onclick()
      assert(html().includes('현재 위치'))
      $('trailHome').onclick()
      assert(html().includes(levels[n][0]))
      if(n<25){
        $('trailNext').onclick()
        assert(html().includes(chapters[chapter()+1]))
        $('trailPrev').onclick()
        assert(html().includes(levels[n][0]))
      }
      assert.equal(journey.i,i);assert.equal(L,n);assert.equal(current,n)
    }
    mode='menu';journey=null
    routeMap()
    assert(html().includes('시작'))
    mode='pause'
    phase=n===29?3:0
    routeMap()
    assert.equal((html().match(/<li class="trailDone"/g)||[]).length,routes[n].indexOf(phase))
 }
 console.log('PASS:',count,'map sections, companion skills, navigation, paused chapter and gate selection')
})
