// Open the downloaded single file in a real browser that cannot reach any network: the
// cover, all three recordings, the friends' photo, both playground games, both kinds of
// PNG, the save after the file is opened again, and the record of a try, which names the
// version and the cover of the very file that was played.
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
    const hears=async seconds=>page.waitForFunction(seconds=>heard(seconds),seconds)
    // Decode the picture that the style really uses.
    const picture=box=>page.evaluate(async box=>{
      const url=getComputedStyle(document.querySelector(box)).backgroundImage.match(/url\("?(data:[^")]+)/)?.[1]
      const image=new Image();image.src=url;await image.decode();return [image.naturalWidth,image.naturalHeight]
    },box)
    const download=async click=>(await Promise.all([page.waitForEvent('download'),click()]))[0]

    await open()
    assert.equal((await page.textContent('#release')).trim(),'V '+version)
    assert.deepEqual(await picture('#menu'),[1672,941])
    await page.click('#theme');await hears(90)
    // The tester agrees to the record before the first try.
    const leave=async()=>{while(await page.isVisible('#modal'))await page.click('#close')}
    await page.click('#chapters');await button('플레이 테스트 기록');await button('동의하고 기록 시작');await leave()
    await page.click('#play');await page.click('#skip');await page.waitForSelector('#pause',{state:'visible'})
    await hears(60)
    await page.click('#pause');await button('메인 화면')
    // The try is marked with this file's version and with the cover that this file shows.
    const cover=path.basename(file).match(/-cover-(\w+)\.html$/)?.[1]||'a'
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.cover||'a'),cover)
    await page.click('#chapters');await button('플레이 테스트 기록')
    assert.match(await page.textContent('#panel'),new RegExp('V '+version.replaceAll('.','\\.')+' · 표지 '+cover.toUpperCase()+'　도전 1'))
    const record=await download(()=>button('JSON 파일 저장'))
    assert.equal(record.suggestedFilename(),'Jungle-V'+version+'-Playtest.json')
    const told=JSON.parse(fs.readFileSync(await record.path(),'utf8'))
    assert.deepEqual([told.exportedBy,told.attempts.map(a=>[a.version,a.cover,a.stage,a.result])],[{version},[[version,cover,1,'exit']]])
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.junglePlaytestV1).map(a=>[a.version,a.cover])),[[version,cover]])
    await leave()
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
    await button('전원 기념사진');await stage.locator('#allPhoto').click()
    await stage.locator('#save').waitFor()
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
      await stage.locator(start).click()
      await stage.locator('#pause').waitFor()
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
console.log('PASS: without a network: cover, opening, forest and wolf recordings, a try recorded with its version and cover, photo, two PNG files, both games in and out, save kept · '+
  files.map(file=>path.basename(file)).join(', '))
