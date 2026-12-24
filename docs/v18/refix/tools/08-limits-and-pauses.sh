#!/bin/bash
# After the re-check, follow-up of V18-08. What each value of JUNGLE_PATIENCE gives: the
# two limits that the checks wait by (90 s by default, 4 s in tests/return.mjs), and the
# three pauses of tests/photo.mjs that let the page come to rest. A browser reads a limit
# of 0 ms as "no limit at all", and a pause that is cut short lets a check look too early.
# Usage: 08-limits-and-pauses.sh SUPPORT_FOLDER   (a checkout from 619edbd on, node only)
cd "$1" || exit 1
for v in 60 3 1 0.5 0.02 0.004 0.001 0.0001 0.00001 0.0000055 0.000001 1e-7 1e-300 0 -1 61 abc; do
  printf "%-10s → " "$v"
  JUNGLE_PATIENCE="$v" node -e "import('./tests/support/patience.mjs').then(({limits})=>{const {allow,settle}=limits(process.env.JUNGLE_PATIENCE);const say=(ms,to,word)=>ms+' ms → '+to+(to===0?' (NO LIMIT)':to<ms&&word?' ('+word+')':'');console.log('limits: '+[90000,4000].map(ms=>say(ms,allow(ms))).join(' | ')+' · pauses: '+[500,150,100].map(ms=>say(ms,settle(ms),'CUT SHORT')).join(' | '))}).catch(e=>console.log('refused: '+e.message.slice(0,80)))" 2>&1 | tail -1
done
