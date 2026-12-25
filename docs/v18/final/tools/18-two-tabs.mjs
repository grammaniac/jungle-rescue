// V18-18. Two pages of one browser record tries in the same stretch of time: each page
// keeps its own list and writes all of it. How many of the three tries are still there?
// The module of the record runs here without a browser, over one store for both pages.
// Usage: node 18-two-tabs.mjs GAME_FOLDER
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
const folder=path.resolve(process.argv[2])
const {fieldJournal}=await import(pathToFileURL(path.join(folder,'journal.js')).href)
const store={junglePlaytestEnabled:'yes'}
const open=cover=>fieldJournal({store,modal(){},version:'18.0',cover})
const a=open('a'),b=open('b')
const stage={stage:1,area:'숲의 입구',difficulty:'adventure',device:'keyboard'}
a.log('start',stage);a.log('clear',{...stage,seconds:30})
console.log('after a try in the first page:',JSON.parse(store.junglePlaytestV1).map(r=>(r.version??'-')+'/'+(r.cover??'-')+' '+r.result).join(', '))
b.log('start',stage);b.log('fail',{...stage,seconds:12,reason:'x'})
console.log('after a try in the second page:',JSON.parse(store.junglePlaytestV1).map(r=>(r.version??'-')+'/'+(r.cover??'-')+' '+r.result).join(', '))
a.log('start',stage);a.log('exit',{...stage,seconds:5})
console.log('after another try in the first page:',JSON.parse(store.junglePlaytestV1).map(r=>(r.version??'-')+'/'+(r.cover??'-')+' '+r.result).join(', '))
const kept=open('a').report().attempts.length
console.log('a page opened afterwards reads',kept,'of the 3 tries that were made')
let commit='unknown'
try{
  const git=(...a)=>execFileSync('git',['-C',folder,...a],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()
  commit=git('rev-parse','--short=10','HEAD')+(git('status','--porcelain','--untracked-files=no')?' + local edits':'')
}catch{}
console.log('Node '+process.version+' · the module of the record without a browser · commit '+commit)
process.exit(kept===3?0:1)
