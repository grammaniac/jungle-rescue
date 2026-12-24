// How long a browser check waits for the page before it gives up. The limits fit a machine
// that draws every frame in software. On a slower one, or with other work running beside
// the checks, JUNGLE_PATIENCE=3 makes every limit three times as long. A wait ends as soon
// as what it waits for is there, so this skips nothing and changes no judgment. A number
// below one gives up sooner, which shows a failure faster while a check is being written.
// No packages are needed here, so the arithmetic has a check of its own: tests/patience.mjs.
export function limits(asked){
  const patience=asked?Number(asked):1
  if(!(patience>0&&patience<=60))throw Error('JUNGLE_PATIENCE is a number above 0 and up to 60, not '+JSON.stringify(asked))
  return {patience,
    // A limit for a wait. Never 0, however small the number: a browser takes 0 for no limit at all.
    allow:(ms=90000)=>Math.max(1,Math.round(ms*patience)),
    // A pause that lets the page come to rest before a look at it. It is no limit: cut
    // short, the look would come too early and a judgment could change. So it only grows.
    settle:ms=>Math.round(ms*Math.max(1,patience))}
}
