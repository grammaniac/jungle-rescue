// Run the shipping game inside a stub DOM without hardcoding a second list of
// dependencies. Resolve query strings just as a browser loading game.js would.
import vm from 'node:vm'
import fs from 'node:fs'

const file=new URL('../../game.js',import.meta.url)
const source=fs.readFileSync(file,'utf8')
const imports={}
for(const [,names,path] of source.matchAll(/^import (.+) from '([^']+)'/gm)){
  const mod=await import(new URL(path,file))
  if(names.startsWith('* as '))imports[names.slice(5)]=mod
  else for(const binding of names.slice(1,-1).split(',')){
    const [key,alias=key]=binding.trim().split(/\s+as\s+/)
    if(!(key in mod))throw Error('Missing '+key+' in '+path)
    imports[alias]=mod[key]
  }
}
export function runGame(context,verify){
  vm.runInNewContext(source.replace(/^import .*$/gm,'')+'\n;('+verify.toString()+')()', {...imports,...context}, {filename:'game.js'})
}
