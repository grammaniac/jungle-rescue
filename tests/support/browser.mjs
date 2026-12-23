// Shared by the optional browser checks. Each run serves this checkout on a free
// local port and starts from an empty profile, so no player's save is touched.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'

export const root=fileURLToPath(new URL('../../',import.meta.url))
// Accept a local install or one on NODE_PATH. The game itself needs no packages.
const require=createRequire(import.meta.url)
const {chromium}=await import('playwright').catch(()=>require('playwright'))
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'image/webp','.jpg':'image/jpeg',
  '.mp3':'audio/mpeg','.ttf':'font/ttf'}

// The folder behind the address can change while pages are open, as on a release day.
// Files are not kept by the browser unless the caller says how long.
export async function serve(folder=root,keep=()=>'no-store'){
  const site={folder}
  const server=http.createServer((req,res)=>{
    const base=path.resolve(site.folder)
    const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const file=path.join(base,name.endsWith('/')?name+'index.html':name)
    if(!file.startsWith(base+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
      res.writeHead(404);res.end();return
    }
    res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream','cache-control':keep(file)})
    fs.createReadStream(file).pipe(res)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  return Object.assign(site,{url:'http://127.0.0.1:'+server.address().port+'/',close:()=>server.close()})
}
// How long a check waits for the page before it gives up. The limits fit a machine that
// draws every frame in software. On a slower one, or with other work running beside the
// checks, JUNGLE_PATIENCE=3 makes every limit three times as long. A wait ends as soon as
// what it waits for is there, so this skips nothing and changes no judgment. A number
// below one gives up sooner, which shows a failure faster while a check is being written.
const asked=process.env.JUNGLE_PATIENCE
export const patience=asked?Number(asked):1
if(!(patience>0&&patience<=60))throw Error('JUNGLE_PATIENCE is a number above 0 and up to 60, not '+JSON.stringify(asked))
export const allow=(ms=90000)=>Math.round(ms*patience)
// Every page of a browser from here waits allow() where a check names no limit of its own.
// A check names one only for what must not happen, and writes it as allow(ms).
export async function launch(options){
  const browser=await chromium.launch(options)
  for(const kind of ['newContext','newPage']){
    const open=browser[kind].bind(browser)
    browser[kind]=async(...given)=>{const made=await open(...given);made.setDefaultTimeout(allow());return made}
  }
  return browser
}
// Name the tools and the exact source with every result.
export function tools(browser,folder=root){
  let commit='unknown'
  try{
    const git=(...args)=>execFileSync('git',['-C',folder,...args],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()
    commit=git('rev-parse','--short=10','HEAD')+(git('status','--porcelain','--untracked-files=no')?' + local edits':'')
  }catch{}
  let playwright=''
  try{playwright=' · Playwright '+require('playwright/package.json').version}catch{}
  return 'Node '+process.version+playwright+' · Chromium '+browser.version()+' · '+process.platform+' · commit '+commit+
    (patience===1?'':' · patience ×'+patience)
}
// Collect everything a player would see as a broken page.
export function watch(page){
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('requestfailed',r=>errors.push('Failed '+r.url()))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  return errors
}
// Add a probe to this browser's copy of the game only. The published files
// never contain a way to jump to a level or read the inner state.
export async function probe(page,code){
  await page.route(/\/game\.js(\?.*)?$/,async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:await response.text()+'\n'+code})
  })
}
