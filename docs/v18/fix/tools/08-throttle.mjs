// Evidence tool, not part of the game: make every page of a browser check run its
// script several times slower, as the "CPU throttling" of the browser's own tools does.
// usage: SLOW=8 node --import ./08-throttle.mjs tests/areas.mjs low
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const rate=Number(process.env.SLOW||1),launch=chromium.launch.bind(chromium)
chromium.launch=async options=>{
  const browser=await launch(options),open=browser.newContext.bind(browser)
  const slow=async page=>{const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate})}
  browser.newContext=async(...given)=>{
    const context=await open(...given),make=context.newPage.bind(context)
    context.newPage=async()=>{const page=await make();await slow(page);return page}
    return context
  }
  const direct=browser.newPage.bind(browser)
  browser.newPage=async(...given)=>{const page=await direct(...given);await slow(page);return page}
  return browser
}
