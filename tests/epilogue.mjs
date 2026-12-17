import assert from 'node:assert/strict'
import {runGame} from './support/game-vm.mjs'
import {epilogue as createClearing} from '../epilogue.js'

const noop=()=>{},nodes={}
const element=()=>({style:{},getContext:noop,append:noop,classList:{toggle:noop,remove:noop,add:noop},setAttribute:noop})
const document={getElementById:id=>nodes[id]??=element(),createElement:element,
 addEventListener:noop,querySelectorAll:()=>[]}
runGame({assert,createClearing,document,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
 navigator:{},requestAnimationFrame:noop,addEventListener:noop},function verify(){
 for(const aspect of [16/9,.46]){
   let done=0,notes=0
   cam=new T.PerspectiveCamera(aspect>1?55:76,aspect,.08,115)
   L=29;phase=0;type='epilogue';end=20;mode='play';t=anim=0;state='walk';guard=travel=0
   disposeScene();landscape();hero=explorer()
   const p={x:0,s:1,y:0,yaw:0,moving:false,status:'',progress:0,hint:''}
   const scene=createClearing({T,p,world,hero,group,mesh,box,oval,stick,batch,groundShadow,garbage,glimmer,gem,cone,tube,noise,msg,
     beast,human,voice,difficulty,seed,calm:aspect<1,done:()=>done++,note:()=>notes++})
   assert.equal(fauna.length,6)
   for(let i=0;i<1300;i++){
     const dt=1/120
     t+=dt
     scene.step(dt,{act:i===0&&aspect>1||[425,475,525].includes(i),dz:aspect<1?1:0,hold:i>=425})
     if(i===424)assert.equal(p.progress,.4,'walking or auto-approach never knocks')
     if(i===474)assert.ok(p.progress>.5&&p.progress<.7,'holding E does not repeat')
     if(i%12!==0&&i!==425)continue
     x=p.x;s=p.s;y=p.y
     hero.moving=p.moving;anim+=.08
     pos(hero,x,y,s);animateExplorer(dt,t);scene.pose(hero,dt);hero.finish(t,0,0)
     scene.view(cam,dt);world.updateMatrixWorld();cam.updateMatrixWorld()
     if(i===425){
       const hand=hero.bends[2].localToWorld(new T.Vector3(0,-.376,0))
       assert.ok(Math.hypot(hand.x,hand.z+12)<.49&&Math.abs(hand.y-1.1)<.1,'hand reaches drum')
     }
     if(i===960){
       world.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
       for(const friend of fauna){
         const head=friend.localToWorld(new T.Vector3(0,1,.52)).project(cam)
         assert.ok(Math.abs(head.x)<.95&&Math.abs(head.y)<.92,'friend in frame '+friend.species)
       }
     }
   }
   assert.equal(p.progress,1)
   assert.equal(done,1)
   assert.ok(notes>=12)
 }
 console.log('PASS: epilogue auto/manual approach, three knocks, contact, portrait/landscape framing, single completion')
})
