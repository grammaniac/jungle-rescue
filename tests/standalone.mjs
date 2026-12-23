// Open the downloaded single file in a real browser that cannot reach any network: the
// cover, all three recordings, the friends' photo, both playground games, both kinds of
// PNG, and the save after the file is opened again.
// Build first with python3 scripts/offline.py. Usage: node tests/standalone.mjs [file …].
// Without a file it takes every build of this version in dist. About a minute.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {launch,root,tools,watch} from './support/browser.mjs'

const version=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/id="release">V ([\d.]+)/)[1]
const files=process.argv.length>2?process.argv.slice(2):
  fs.readdirSync(path.join(root,'dist')).filter(name=>name.startsWith('Jungle-V'+version)&&name.endsWith('.html')).map(name=>path.join(root,'dist',name))
assert(files.length,'Build the single file first')
const ending={format:'jungle-7',current:29,unlocked:5,complete:true,s:Array(30).fill(3),f:Array(30).fill(0),
  t:Array(30).fill(20),opts:{cinema:false,quality:'low'}}

// Listen where the sound leaves the page, and note every recording that is decoded.
function listen(){
  const taps=[],clips=[],{connect}=AudioNode.prototype,{decodeAudioData}=BaseAudioContext.prototype
  AudioNode.prototype.connect=function(to,...rest){
    if(to instanceof AudioDestinationNode){const tap=this.context.createAnalyser();connect.call(this,tap);taps.push(tap)}
    return connect.call(this,to,...rest)
  }
  BaseAudioContext.prototype.decodeAudioData=async function(...args){
    const clip=await decodeAudioData.apply(this,args);clips.push(Math.round(clip.duration));return clip
  }
  window.heard=seconds=>clips.includes(seconds)&&taps.some(tap=>{
    const wave=new Float32Array(tap.fftSize);tap.getFloatTimeDomainData(wave);return wave.some(v=>Math.abs(v)>.002)
  })
}
const png=file=>{const b=fs.readFileSync(file);return [b.toString('latin1',1,4),b.readUInt32BE(16),b.readUInt32BE(20)]}

async function check(file){
  const browser=await launch({args:['--host-resolver-rules=MAP * ~NOTFOUND']})
  try{
    const context=await browser.newContext({viewport:{width:640,height:360},offline:true}),page=await context.newPage()
    const errors=watch(page),outside=[]
    context.on('request',r=>{if(!/^(file|data|blob|about):/.test(r.url()))outside.push(r.url())})
    await page.addInitScript(listen)
    const open=async()=>{await page.goto(pathToFileURL(path.resolve(file)).href);await page.waitForSelector('#play:not([disabled])')}
    const button=text=>page.click('#panel button:has-text("'+text+'")')
    const hears=async seconds=>page.waitForFunction(seconds=>heard(seconds),seconds,{timeout:20000})
    // Decode the picture that the style really uses.
    const picture=box=>page.evaluate(async box=>{
      const url=getComputedStyle(document.querySelector(box)).backgroundImage.match(/url\("?(data:[^")]+)/)?.[1]
      const image=new Image();image.src=url;await image.decode();return [image.naturalWidth,image.naturalHeight]
    },box)
    const download=async click=>(await Promise.all([page.waitForEvent('download',{timeout:60000}),click()]))[0]

    await open()
    assert.equal((await page.textContent('#release')).trim(),'V '+version)
    assert.deepEqual(await picture('#menu'),[1672,941])
    await page.click('#theme');await hears(90)
    await page.click('#play');await page.click('#skip');await page.waitForSelector('#pause',{state:'visible'})
    await hears(60)
    await page.click('#pause');await button('메인 화면')
    await page.click('#chapters');await button('구간 연습');await page.click('#range1');await button('09');await button('장애물부터')
    await hears(1)
    await page.waitForSelector('#pause',{state:'visible'});await page.click('#pause');await button('메인 화면')

    // A finished save from another machine, kept after the file is opened again.
    await page.setInputFiles('#import',{name:'save.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(ending))})
    await button('이 기록 사용');await open()
    await page.click('#album');await page.click('#ourPhoto')
    assert.equal(await page.textContent('.family b'),'29 / 29 + Julia')
    assert.deepEqual(await picture('.family .crowd>*'),[1280,1264])

    await page.setViewportSize({width:480,height:300})
    const stage=page.frameLocator('#arcade iframe')
    await button('전원 기념사진');await stage.locator('#allPhoto').click({timeout:30000})
    await stage.locator('#save').waitFor({timeout:30000})
    const group=await download(()=>stage.locator('#save').click())
    assert.equal(group.suggestedFilename(),'Jungle-Beat-Reunion.png')
    const [kind,width]=png(await group.path());assert.equal(kind,'PNG');assert(width>=1000)
    await stage.locator('#closePhoto').click();await stage.locator('#done').click();await page.waitForSelector('.family')
    await button('돌아가기');await page.click('#tomCard')
    const portrait=await download(()=>page.click('#portrait'))
    assert.deepEqual(png(await portrait.path()).slice(0,2),['PNG',+portrait.suggestedFilename().match(/-(\d+)x/)[1]])
    await page.click('#back');if(await page.isVisible('#close'))await page.click('#close')

    for(const [game,start] of [['정글 비트','#go'],['타일 러시','#start']]){
      await page.click('#playground');await button(game)
      await stage.locator(start).click({timeout:30000})
      await stage.locator('#pause').waitFor({timeout:30000})
      await page.keyboard.press('Escape');await stage.locator(game==='정글 비트'?'#abandon':'#exit').click()
      await stage.locator(game==='정글 비트'?'#badge':'#leave').click()
      await page.waitForSelector('#arcade',{state:'detached'});await page.click('#close')
    }
    assert(await page.isVisible('#play'))
    assert.deepEqual([outside,errors],[[],[]])
    return tools(browser)
  }finally{await browser.close()}
}
const about=await Promise.all(files.map(check))
console.log(about[0])
console.log('PASS: without a network: cover, opening, forest and wolf recordings, photo, two PNG files, both games in and out, save kept · '+
  files.map(file=>path.basename(file)).join(', '))
