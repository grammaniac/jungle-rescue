// The friends' photo reads the save and never writes it. Only one of the 29 animals
// with a star has a place, Julia has a record of her own, and the badge and the instant
// photo belong to a first rescue. The page itself is checked by tests/photo.mjs.
import {readProfile as readSave} from '../camp.js'
import {runGame} from './support/game-vm.mjs'
import assert from 'node:assert/strict'

const noop=()=>{},nodes={},listeners={},shows=[]
// Enough of an element to press the buttons that a dialog really received.
const element=()=>{
  let html='',children=[]
  return {style:{},dataset:{},classes:new Set(),getContext:noop,remove:noop,
    classList:{add(k){this.o.classes.add(k)},remove(k){this.o.classes.delete(k)},toggle(k,on){on?this.o.classes.add(k):this.o.classes.delete(k)}},
    get innerHTML(){return html},set innerHTML(v){html=v;children=[]},get children(){return children},
    append(...list){children.push(...list)},setAttribute(k,v){this[k]=v},focus(){document.activeElement=this},
    querySelector:()=>null,querySelectorAll:()=>[]}
}
const make=()=>{const o=element();o.classList.o=o;return o}
const document={getElementById:id=>nodes[id]??=make(),createElement:make,addEventListener:noop,querySelectorAll:()=>[],body:make()}
const openArcade=(game,options,back)=>shows.push({game,options,back})
runGame({assert,document,openArcade,shows,readSave,console,window:{},localStorage:{},matchMedia:()=>({matches:false}),
  navigator:{},requestAnimationFrame:noop,addEventListener:(k,f)=>listeners[k]=f},function verify(){
 renderer={render:(scene,camera)=>{scene.updateMatrixWorld();camera.updateMatrixWorld()}}
 cam=new T.PerspectiveCamera(55,16/9,.08,115)
 quality='low';cinema=false
 // `id` is the cell of a portrait in friends.webp: 29 is Julia and 30 is Tom.
 const cells=(html,look)=>[...html.matchAll(/<i class="face (\w*)" style="--c:(\d+);--r:(\d+)/g)].filter(m=>!look||m[1]===look).map(m=>+m[2]+8*m[3])
 const sorted=list=>JSON.stringify([...list].sort((a,b)=>a-b)),same=(a,b,what)=>assert.equal(sorted(a),sorted(b),what)
 const press=text=>{
   const b=$('panel').children.find(o=>o.innerHTML.includes(text))
   assert(b,'No button '+text);assert(!b.disabled,text+' is locked');b.onclick()
 }
 const locked=text=>$('panel').children.find(o=>o.innerHTML.includes(text)).disabled
 const title=()=>$('panel').innerHTML.match(/<h2>(.*?)<\/h2>/)[1]
 const shown=()=>$('joined').classes.has('on')
 const everyone=[...Array(29).keys()],mixed=[0,3,4,9,14,19,26]

 // ---- Five saves
 const states=[[[],false],[[0],false],[mixed,false],[everyone,false],[everyone,true]]
 for(const [found,ending] of states){
   stars=Array.from({length:30},(_,n)=>found.includes(n)||ending&&n===29?1+n%3:0);complete=ending
   const before=JSON.stringify(snapshot())
   album();$('ourPhoto').onclick()
   const html=$('panel').innerHTML
   assert.equal(title(),'우리들의 사진')
   assert.equal(cells(html).length,31);same(cells(html),[...Array(31).keys()],'Everybody has one place')
   same(cells(html,'here'),[...found,...(ending?[29]:[]),30],'Friends in the photo')
   assert(html.includes('<b>'+found.length+' / 29'+(ending?' + Julia':'')+'</b>'))
   assert(html.includes('빈자리 '+(29-found.length)+'곳'))
   for(const n of everyone)assert.equal(new RegExp('aria-label="[^"]*(: |, )'+friendName(n)+'[,.]').test(html),found.includes(n),'Name of '+n)
   assert.equal(Boolean(locked('전원 기념사진')),!ending)
   press('돌아가기');assert.equal(title(),'동물 도감')
   assert.equal(JSON.stringify(snapshot()),before);assert.equal(store.jungleV7,undefined,'Looking wrote a save')
 }
 console.log('PASS: empty, first, mixed, full and finished saves show exactly their friends, and Julia only after the ending')

 // ---- What counts
 stars=Array(30).fill(0);stars[29]=3;stars[2]=-1;stars[5]=NaN;stars[8]=undefined
 assert.equal(friendCount(stars),0);assert.equal(friendCount([]),0)
 stars=Array(30).fill(0);complete=false;stars[29]=3
 same(cells(familyPhoto(stars,complete,friendName),'here'),[30],'The rating of stage 30 is neither an animal nor Julia')
 complete=true
 same(cells(familyPhoto(stars,complete,friendName),'here'),[29,30],'An ending without the animals')
 // Nobody disappears behind somebody else: the eyes of every face stay clear of the
 // faces in front, in both arrangements.
 stars.fill(1)
 const photo=familyPhoto(stars,true,friendName)
 for(const [x,y,w,z,ratio] of [['x','y','w','z',43.7],['u','v','t','k',104]]){
   const list=[...photo.matchAll(/<i class="face here" style="([^"]*)"/g)].map(m=>{
     const v=Object.fromEntries(m[1].split(';').map(o=>o.split(':'))),size=parseFloat(v['--'+w])
     return {id:+v['--c']+8*v['--r'],x:parseFloat(v['--'+x])+size/2,y:parseFloat(v['--'+y])/100*ratio+size*.45,size,z:+v['--'+z]}
   })
   for(const a of list){
     assert(a.x-a.size*.2>0&&a.x+a.size*.2<100&&a.y>0&&a.y<ratio,'Face '+a.id+' leaves the picture')
     for(const b of list)if(b.z>a.z||b.z===a.z&&list.indexOf(b)>list.indexOf(a))
       assert(Math.abs(a.x-b.x)/a.size>.36||Math.abs(a.y-b.y)/a.size>.36,'Face '+b.id+' hides face '+a.id)
   }
   const tom=list.find(o=>o.id===30),near=id=>Math.abs(list.find(o=>o.id===id).x-tom.x)
   assert(list.every(o=>o.id>28||near(0)<=near(o.id)||Math.abs(o.y-tom.y)>o.size*.5),'Duri stands next to Tom')
 }
 console.log('PASS: the rating of stage 30 and broken values add nobody, and no face hides another')

 // ---- A rescue in the campaign, again, and in practice
 stars=Array(30).fill(0);best=Array(30).fill(0);fails=Array(30).fill(0);complete=false;current=unlocked=0
 difficulty='adventure'
 const rescue=n=>{launch(n,routes[n].findLastIndex(Number.isInteger));assert(!shown(),'The badge of the last stage is still there');s=end+1.4;x=.3;win()}
 rescue(0)
 assert(shown());assert.equal($('joined').innerHTML.replace(/<[^>]*>/g,'').replace(/\s+/g,' '),'두리 합류 · 1/29')
 same(cells($('joined').innerHTML),[0]);assert.match($('prompt').textContent,/구출 성공/)
 assert.equal(mode,'rescue')
 // The rescue goes on to the next stage without a press.
 for(let i=0;i<60*4&&mode==='rescue';i++)step(1/60)
 assert.equal(L,1);assert(!shown());assert.notEqual(mode,'rescue')
 rescue(0);assert(!shown(),'Rescued twice');assert.equal(friendCount(stars),1)
 startDrill(1,true);s=end+1.4;win();assert(!shown(),'Practice');assert.equal(friendCount(stars),1)
 startDrill(1,false,routes[1].at(-1));s=end+1.4;win();assert(!shown(),'Practice of a section');assert.equal(friendCount(stars),1)
 menu();album();$('ourPhoto').onclick();same(cells($('panel').innerHTML,'here'),[0,30],'After replay and practice');dismiss()

 // ---- The first chapter ends with an instant photo once. The buttons stay the same.
 const finishChapter=n=>{rescue(n);for(let i=0;i<60*6&&mode==='rescue';i++)step(1/60);assert.equal(mode,'won')}
 for(const n of [1,2,3]){rescue(n);assert.equal($('joined').innerHTML.includes((n+1)+'/29'),true)}
 finishChapter(4)
 assert.equal(title(),'챕터 01 완료');assert(!$('snapshot').hidden)
 same(cells($('snapshot').innerHTML,'here'),[0,1,2,3,4,30])
 const buttons=$('panel').children.map(b=>b.className+' '+b.innerHTML).join('|')
 assert.match(buttons,/^action primary 다음 챕터 시작\|/)
 $('snapshot').onclick()
 assert.equal(title(),'우리들의 사진');assert($('snapshot').hidden)
 press('돌아가기')
 assert.equal(title(),'챕터 01 완료');assert(!$('snapshot').hidden);assert.equal(mode,'won')
 assert.equal($('panel').children.map(b=>b.className+' '+b.innerHTML).join('|'),buttons)
 finishChapter(4)
 assert.equal(title(),'챕터 01 완료');assert($('snapshot').hidden,'Only the first time')
 assert.equal($('panel').children.map(b=>b.className+' '+b.innerHTML).join('|'),buttons)
 for(const n of [5,6,7,8])rescue(n)
 finishChapter(9)
 assert.equal(title(),'챕터 02 완료');assert($('snapshot').hidden,'Only the first chapter')
 console.log('PASS: the badge and the instant photo come with a first rescue only, never with a replay or practice')

 // ---- The full 3D photo opens on request and leads back
 menu();complete=true;stars.fill(2)
 album();$('ourPhoto').onclick()
 assert.equal(shows.length,0,'The 3D stage was opened without a request')
 press('전원 기념사진')
 assert.equal(shows.length,1);assert.equal(shows[0].game,'beat');assert.equal(shows[0].options.photo,true)
 assert.equal(shows[0].options.festival,0);assert.notEqual(shows[0].options.stars,stars);assert.equal(mode,'arcade')
 $('panel').querySelector=()=>({focus:noop=>{}})
 shows[0].back()
 assert.equal(mode,'menu');assert.equal(title(),'우리들의 사진');press('돌아가기');assert.equal(title(),'동물 도감')
 launchArcade('beat');assert.equal(shows[1].options.photo,false);shows[1].back()
 assert.equal(title(),'정글 놀이터')

 // ---- A save that travels, and one from an older version
 stars=Array.from({length:30},(_,n)=>mixed.includes(n)?2:0);complete=false;current=27;unlocked=5
 const picture=()=>familyPhoto(stars,complete,friendName),mine=picture()
 const file=JSON.stringify(snapshot())
 restore(readSave({format:'jungle-7',current:0,unlocked:0,complete:false,s:Array(30).fill(0),f:Array(30).fill(0),t:Array(30).fill(0)}))
 same(cells(picture(),'here'),[30])
 restore(readSave(JSON.parse(file)));assert.equal(picture(),mine)
 // Stage 13 is open here, but some of the animals before it have no star, and the
 // friends' promises, the gems and the settings of later versions are missing. The
 // photo must not guess who was found, and must leave the save as it was.
 const old={format:'jungle-7',current:12,unlocked:2,complete:false,s:Array.from({length:30},(_,n)=>[0,1,2,5,11].includes(n)?1:0),f:Array(30).fill(0),t:Array(30).fill(0)}
 store.jungleV7=JSON.stringify(old)
 restore(readSave(JSON.parse(store.jungleV7)))
 album();$('ourPhoto').onclick()
 same(cells($('panel').innerHTML,'here'),[0,1,2,5,11,30])
 assert(locked('전원 기념사진'))
 assert.equal(store.jungleV7,JSON.stringify(old),'An old save was rewritten');assert.equal(friendCount(stars),5)
 console.log('PASS: the full photo waits for a request, an exported save gives the same photo, and an incomplete old save stays untouched')
})
