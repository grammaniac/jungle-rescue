// Run after changing this version. Keep static module URLs for older browsers.
import {readFileSync,writeFileSync} from 'node:fs'
const version='17.0'
for(const file of ['index.html','game.js','forest.js','expedition.js']){
  const url=new URL('../'+file,import.meta.url)
  const source=readFileSync(url,'utf8')
  const output=source.replace(/((?:from '\.\/|src=")[\w.\/-]+\.js)(?:\?v=[\d.]+)?/g,'$1?v='+version)
    .replace(/(<span id="release">V )[\d.]+/,(_,prefix)=>prefix+version)
  if(source===output)continue
  if(process.argv.includes('--check'))throw Error('Run node scripts/release.mjs to update '+file)
  writeFileSync(url,output)
}
