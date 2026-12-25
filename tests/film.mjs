// Film the opening stages with sound, and give two versions exactly the same keys.
//   node tests/film.mjs play FOLDER KEYS.json        a scripted player records its key presses
//   node tests/film.mjs same FOLDER KEYS.json        repeat them and compare every milestone
//   node tests/film.mjs film FOLDER KEYS.json OUT.mp4 [FROM TO]   film those seconds (needs ffmpeg)
// The keys go to the real page as keyboard events. Films use WIDTHxHEIGHT from SIZE.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {launch,probe,serve,tools,watch} from './support/browser.mjs'
import {surveyInput} from './support/surveys.mjs'
import {partnerInput} from './support/partners.mjs'

const [command,folder,file,out,from='0',to]=process.argv.slice(2)
assert(['play','same','film'].includes(command)&&folder&&file,'See the usage at the top of this file')
const fps=30,ms=1000/fps
const [width,height]=(process.env.SIZE||'960x540').split('x').map(Number)
const clock=fs.readFileSync(new URL('./support/clock.js',import.meta.url),'utf8')

// Report progress without changing it. The scripted player also reads the same
// guides as the Node tests, and then only presses keys.
const look=`
window.look=()=>({mode,stage:L+1,area:journey?journey.i+1:0,type,state,s:s||0,x:x||0,clock:clock||0,
  calls:recordedCalls,stars:stars.filter(Boolean).length,hint:$('prompt').textContent,end})
let recordedCalls=0
{const record=recordEvent;recordEvent=(...args)=>{if(args[0]==='call')recordedCalls++;return record(...args)}}
window.guide=()=>trek?{kind:trek.leg.kind,guide:trek.action.guide,p:trek.p}:null
window.hurdle=()=>type==='log'?hurdles.find(h=>h>s-.4):null`

function player(){
  const {surveyInput,partnerInput}=window.policies
  let screen='',since=0,cue=0,last=''
  return frame=>{
    const g=look(),keys=new Set(),id=[g.mode,g.stage,g.area].join()
    if(id!==screen){screen=id;since=frame;cue=0}
    const age=(frame-since)/30
    if(g.mode==='menu'&&age>1.5)keys.add('Enter')
    if(g.mode==='intro'&&age>1.5)keys.add('Enter')
    if(g.mode!=='play')return keys
    // Look at each new place first, as a person does.
    if(age<1.2)return keys
    const t=window.guide()
    if(t){
      const u=(t.kind==='survey'?surveyInput:partnerInput)(t.guide,t.p)
      const press=u.act||u.call
      cue=press?cue+1:0
      if(u.dx&&!press)keys.add(u.dx>0?'KeyD':'KeyA')
      if(u.dz&&!press)keys.add(u.dz>0?'KeyW':'KeyS')
      if(cue>12&&cue<17)keys.add(u.call?'KeyJ':'KeyE')
      if(cue>45)cue=0
      return keys
    }
    const cage=g.s>=g.end
    const wanted=cage?0:Math.abs(g.x)>.16?-g.x:0
    if(Math.abs(wanted)>.04&&g.state==='walk')keys.add(wanted>0?'KeyD':'KeyA')
    if(g.type==='log'){
      if(!cage||g.s<g.end+1.2)keys.add('KeyW')
      const next=window.hurdle()
      if(next&&next-g.s<1.7&&next-g.s>1.2)keys.add('Space')
    }else if(g.state==='walk'&&(g.s<3.5||cage&&g.s<g.end+1.2))keys.add('KeyW')
    const ready=/^E/.test(g.hint)&&(cage?g.s>=g.end+1.2:/지금/.test(g.hint))
    cue=ready?cue+1:0
    if(cue>(cage?14:3)&&cue<(cage?18:8))keys.add('KeyE')
    return keys
  }
}

async function open(browser,url){
  const page=await browser.newPage({viewport:{width,height}})
  const errors=watch(page)
  // Without a renderer name the game uses the same picture settings as a real GPU.
  await page.addInitScript(()=>{
    const get=WebGL2RenderingContext.prototype.getExtension
    WebGL2RenderingContext.prototype.getExtension=function(name){
      return name==='WEBGL_debug_renderer_info'?null:get.call(this,name)
    }
  })
  await page.addInitScript(clock)
  await probe(page,look)
  await page.goto(url)
  await page.evaluate(()=>film.settle())
  return {page,errors}
}
// Run frames inside the page. Return milestones and, for a player, its key presses.
const drive=(page,options)=>page.evaluate(async({ms,first,last,keys,stop,picture})=>{
  const marks=[],log=[]
  window.scripted??=!keys&&window.makePlayer()
  window.held??=new Set()
  let old=window.lastMark||''
  for(let n=first;n<last;n++){
    if(scripted){
      const next=scripted(n)
      for(const k of held)if(!next.has(k)){film.press('keyup',k);log.push([n,'keyup',k])}
      for(const k of next)if(!held.has(k)){film.press('keydown',k);log.push([n,'keydown',k])}
      held=next
    }else for(const [at,type,code] of keys)if(at===n)film.press(type,code)
    await film.frame(ms,picture)
    const g=look(),name=[g.mode,g.stage,g.area,g.type,g.state,g.calls,g.stars].join(' ')
    if(name!==old){marks.push({frame:n,name,clock:+g.clock.toFixed(3),s:+g.s.toFixed(2)});old=window.lastMark=name}
    if(stop&&g.mode==='rescue'&&g.stage===stop&&++window.enough>45){last=n+1;break}
  }
  return {marks,log,last,look:look()}
},{ms,...options})

const web=await serve(folder)
try{
  if(command!=='film'){
    const saved=command==='same'?JSON.parse(fs.readFileSync(file)):null
    const browser=await launch()
    try{
      const {page,errors}=await open(browser,web.url)
      if(!saved)await page.evaluate(([a,b,c])=>{
        window.policies=Function('return {surveyInput:'+a+',partnerInput:'+b+'}')()
        window.makePlayer=Function('return '+c)()
      },[surveyInput,partnerInput,player].map(String))
      await page.evaluate(()=>{window.enough=0})
      const run=await drive(page,{first:0,last:saved?saved.frames:fps*140,keys:saved?.keys,stop:saved?0:2,picture:false})
      assert.deepEqual(errors,[])
      console.log(tools(browser,folder))
      if(!saved){
        assert.equal(run.look.mode+run.look.stage,'rescue2','The player stopped at '+JSON.stringify(run.look))
        fs.writeFileSync(file,JSON.stringify({fps,frames:run.last,keys:run.log,marks:run.marks}).replaceAll('],[','],\n['))
      }
      for(const m of run.marks)console.log((m.frame/fps).toFixed(2).padStart(7)+'s  '+m.name+'  clock '+m.clock+'  at '+m.s+'m')
      if(saved)assert.deepEqual(run.marks,saved.marks,'The same keys led somewhere else')
      console.log((saved?'PASS: same keys, same '+run.marks.length+' milestones':'Saved '+run.log.length+' key events')+', '+(run.last/fps).toFixed(1)+'s')
    }finally{await browser.close()}
  }else{
    const {keys,frames}=JSON.parse(fs.readFileSync(file))
    const first=Math.round(from*fps),last=Math.min(frames,to?Math.round(to*fps):frames)
    const work=fs.mkdtempSync(path.join(os.tmpdir(),'film-')),crew=Math.max(1,Math.min(3,os.availableParallelism()-1))
    const name=n=>path.join(work,String(n-first).padStart(5,'0')+'.jpg')
    // Every browser replays from the title and draws only its own part.
    await Promise.all(Array.from({length:crew},async(_,k)=>{
      const a=first+Math.floor((last-first)*k/crew),b=first+Math.floor((last-first)*(k+1)/crew)
      const browser=await launch()
      try{
        const {page,errors}=await open(browser,web.url)
        await drive(page,{first:0,last:a,keys,picture:false})
        for(let n=a;n<b;n++){
          await drive(page,{first:n,last:n+1,keys,picture:true})
          await page.screenshot({path:name(n),type:'jpeg',quality:92})
        }
        if(k===crew-1){
          const {rate,data}=await page.evaluate(()=>film.sound())
          fs.writeFileSync(path.join(work,'sound.pcm'),Buffer.from(data,'base64').subarray(Math.round(first/fps*rate)*4))
          fs.writeFileSync(path.join(work,'rate'),String(rate))
        }
        assert.deepEqual(errors,[])
      }finally{await browser.close()}
    }))
    const made=spawnSync('ffmpeg',['-y','-loglevel','error','-framerate',String(fps),'-i',path.join(work,'%05d.jpg'),
      '-f','s16le','-ar',fs.readFileSync(path.join(work,'rate'),'utf8'),'-ac','2','-i',path.join(work,'sound.pcm'),
      '-c:v','libx264','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],{stdio:'inherit'})
    assert.equal(made.status,0,'ffmpeg failed')
    fs.rmSync(work,{recursive:true})
    console.log('Filmed '+((last-first)/fps).toFixed(1)+'s · '+width+'x'+height+' · '+out)
  }
}finally{web.close()}
