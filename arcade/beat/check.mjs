import * as Three from '../../three.js'
import {makeHead} from '../../portrait.js'
import {createExplorer} from '../../explorer.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const readText=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const code=readText('../../game.js')
const part=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b,code.indexOf(a)+1))
const body=part('let forest,software=','const leafGeom=')+part('function giftLeaf(','// Three optional')+part('function explorer(){','function human(')+part('const sizes=[','// A short synthesized call')+part('function groundShadow(','function cageBuild(')
+ "\nconst $=id=>document.getElementById(id),{sin,cos,PI,sqrt,abs,min,max,random}=Math,clamp=(x,l,h)=>max(l,min(x,h)),ease=v=>{let x=clamp(v,0,1);return x*x*(3-2*x)};\nlet mode='concert',t=0,st=0,fauna=[],fieldTime=0,stars=[],L=0;\n"
+['pose','music','scene','play'].map(name=>readText(name+'.js')).join('\n').replace('export function','function').split('try{game(makeStage())}')[0]
const noop=()=>{}
const T={...Three,WebGLRenderer:class { getContext(){return ctx} setSize(){} setPixelRatio(){} }}
// The Three.js meshes, rig animation, chart, scoring, and title controls run unchanged.
// Only the DOM, drawing context, and wall clock are simulated.
const ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop})
const elem=()=>({hidden:true,children:[],style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},blur:noop,focus:noop,removeAttribute:noop,setAttribute:noop,add(o){this.children.push(o)},appendChild(o){this.children.push(o)},replaceChildren(){this.children=[]},getContext:()=>ctx,toDataURL:()=>'img'})
const html=readText('index.html'), mk=()=>Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map(([_,id])=>[id,elem()]))
let dom=mk(), raf, now=0, leaderboard=[], exits=0, listeners={}
const button=id=>dom[id].onclick({currentTarget:dom[id]})
Object.assign(globalThis,{window:{JUNGLE:{best:0,muted:false,festival:0,stars:[]},reportBest:n=>leaderboard.push(n),leaveGame:()=>exits++},document:{getElementById:key=>dom[key],createElement:elem,querySelector:elem,addEventListener:noop},performance:{now:()=>now},innerWidth:370,innerHeight:844,devicePixelRatio:2,Option:class{},requestAnimationFrame:f=>raf=f,addEventListener:(k,f)=>{listeners[k]=f}})
let calls=0,scene
const createForest=(_,world)=>{scene=world;return {clock:{},optics:{cloth:new Three.MeshBasicMaterial(),draw(){
  calls++
  world.updateMatrixWorld()
  world.traverseVisible(o=>{if(o.matrixWorld.elements.some(isNaN))throw Error('NaN position')})
}}}}
const scope=new Function('T','makeHead','createExplorer','createForest',body+'; return {game,makeStage};')(T,makeHead,createExplorer,createForest)
const stage=scope.makeStage()
for(let i=0;i<=30;i+=2){
 stage.setCast([i,(i+1)%31])
 stage.draw(i,i,'up',.2,[['right',.14],['up',.22]],false)
}
for(let i=-4;i<41;i+=.35){
 stage.setCast([0,29],true)
 stage.draw(i,i,'down',.1,[['left',.14],['up',.22]],true)
}
assert.equal(new Set(stage.groups.flat()).size,29)
stage.snapshot(true,false);stage.snapshot(false,true)
console.log('Real 3D rig simulation passed for 31 character IDs, finale, photos',calls)
for(const festival of [0,5,10,15,20,25,30]){
 dom=mk()
 window.JUNGLE={best:0,festival,stars:Array(30).fill(0)}
 scope.game(stage)
 if(festival===30){
    for(let step=0;step<28;step++){now+=1000;raf(now)}
    assert.equal(dom.result.hidden,false)
    assert.equal(leaderboard.length,6)
    button('back')
 }
 button('best')
 if(!festival)assert.equal(dom.first.children.length,2)
 if(festival===30)assert.equal(dom.first.children.length,31)
 for(const pick of ['photo','wallpaper',...(festival===30?['allPhoto']:[])]){
   button(pick);assert.equal(dom.save.href,'img');button('closePhoto')
 }
 button('done')
 // Press the ordinary demonstration in every mode, then the full cast after the
 // ending. Watching never submits a score, with either cast.
 const saved=leaderboard.length
 const watch=()=>{
   for(let step=0;step<28;step++){now+=1000;raf(now)}
   assert.equal(dom.result.hidden,false)
   assert.equal(dom.outcome.textContent,'SHOW TIME')
   assert.equal(leaderboard.length,saved)
   button('back')
 }
 button('show');watch()
 if(festival===30){button('best');button('reunion');watch();button('best');button('done')}
 button('go')
 if(festival===0){
   listeners.blur()
   assert.equal(dom.overlay.hidden,false)
   now+=5000;raf(now)
   // A key held down sends repeats, and a repeat is no press. Space and Enter are stopped
   // before they press the button that has come under them, here 계속하기. Tab goes on
   // walking, a browser shortcut is left alone, and none of them ends the pause.
   const repeat=(code,more)=>{let stopped=0;listeners.keydown({code,key:code==='Space'?' ':code,repeat:true,preventDefault(){stopped++},...more});return stopped}
   assert.deepEqual([repeat('Space'),repeat('Enter'),repeat('Tab'),repeat('Space',{ctrlKey:true})],[1,1,0,0],'What a held key does to the pause panel')
   assert.equal(dom.overlay.hidden,false)
   button('continue')
   assert.equal(dom.overlay.hidden,true)
   // Nor do they stop a round that is on its way, or strike a step in it.
   repeat('Space');repeat('Escape');repeat('KeyA');assert.equal(dom.overlay.hidden,true)
 }
 const zero=now
 const notes=[0,2,4,6,8,10,12,14,16,17,20,21,24,25,28,29,32,33,34,35,36,37,38,39]
 for(let i=0;i<24;i++){
  now=zero+(notes[i]+4)/1.8*1000
  raf(now)
  listeners.keydown({code:'Key'+'AWSD'['031230213012130212033210'[i]],preventDefault:noop})
 }
 now+=1600;raf(now);assert.equal(dom.result.hidden,false);assert.equal(leaderboard.at(-1),3325)
 assert.equal(leaderboard.length,saved+1)
 button('again')
 now+=30000;raf(now)
 assert.equal(dom.result.hidden,false)
 assert.match(dom.stats.innerHTML,/성공 0\/24/)
 assert.equal(leaderboard.length,festival/5+1)
 button('badge')
}
assert.equal(exits,7)
// Opened from the friends' photo, the studio waits for the picture and both ways out
// lead back at once. Nothing is played or scored on the way.
for(const leave of [()=>button('done'),()=>listeners.keydown({code:'Escape',preventDefault:noop})]){
 dom=mk();exits=0
 const saved=leaderboard.length
 window.JUNGLE={best:0,festival:0,complete:true,photo:true,stars:Array(30).fill(1)}
 scope.game(stage)
 assert.equal(dom.studio.hidden,false);assert.equal(dom.photoBox.hidden,true)
 assert.equal(dom.allPhoto.hidden,false);assert.equal(dom.allPhoto.textContent,'전원 기념사진');assert.equal(dom.done.textContent,'사진으로')
 button('allPhoto');assert.equal(dom.save.download,'Jungle-Beat-Reunion.png');assert.equal(dom.photoBox.hidden,false)
 listeners.keydown({code:'Escape',preventDefault:noop});assert.equal(dom.photoBox.hidden,true);assert.equal(exits,0)
 leave();assert.equal(exits,1);assert.equal(leaderboard.length,saved)
}
console.log('All 7 modes passed. Perfect runs scored 3,325 and were saved once. Seven demonstrations, two finales and missed runs left records untouched. The friends’ photo opens the studio and gets the player back.')
