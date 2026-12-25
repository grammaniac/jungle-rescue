// Run after changing this version. Keep static module URLs for older browsers.
// Pictures of the page carry the version too, so a new one never meets an old copy.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
const version='18.0',root=new URL('../',import.meta.url)
// Every module beside index.html, so that a new one can never keep an old address.
const modules=readdirSync(root).filter(name=>name.endsWith('.js')&&name!=='three.js')
for(const file of ['index.html',...modules]){
  const url=new URL(file,root)
  const source=readFileSync(url,'utf8')
  const output=source.replace(/((?:from '\.\/|src=")[\w.\/-]+\.js|(?:url\(|href=")[\w-]+\.webp)(?:\?v=[\d.]+)?/g,'$1?v='+version)
    .replace(/(<span id="release">V )[\d.]+/,(_,prefix)=>prefix+version)
  if(source===output)continue
  if(process.argv.includes('--check'))throw Error('Run node scripts/release.mjs to update '+file)
  writeFileSync(url,output)
}
