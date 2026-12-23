// After the fix of V18-08. Does every page that a browser check can open carry the
// shared waiting limit, whatever way it was opened and whatever it waits for?
// Usage: JUNGLE_PATIENCE=0.02 node 08-limit-probe.mjs GAME_FOLDER
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const {allow,launch,patience}=await import(pathToFileURL(path.resolve(process.argv[2],'tests/support/browser.mjs')))
const browser=await launch()
const took=async wait=>{const from=performance.now();const error=await wait().then(()=>null,e=>e.message.split('\n')[0]);return Math.round(performance.now()-from)+' ms · '+error}
const a=await browser.newPage(),context=await browser.newContext(),b=await context.newPage(),c=await context.newPage()
await a.setContent('<p>x</p>');await b.setContent('<iframe srcdoc="<p>y</p>"></iframe>');await c.setContent('<p>z</p>')
console.log('patience',patience,'· usual limit',allow(),'ms')
console.log('browser.newPage      waitForFunction',await took(()=>a.waitForFunction(()=>false)))
console.log('browser.newPage      locator.waitFor',await took(()=>a.locator('#none').waitFor()))
console.log('context.newPage      waitForSelector',await took(()=>b.waitForSelector('#none')))
console.log('context.newPage      frame locator  ',await took(()=>b.frameLocator('iframe').locator('#none').click()))
console.log('context.newPage      frame function ',await took(()=>b.frames()[1].waitForFunction(()=>false)))
console.log('second page          download event ',await took(()=>c.waitForEvent('download')))
await browser.close()
