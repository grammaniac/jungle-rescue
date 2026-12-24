#!/bin/bash
# The re-check, follow-up of V18-08. Which values of JUNGLE_PATIENCE are taken, and what
# limit they give. Playwright reads a limit of 0 ms as "no limit at all".
# Usage: 08-smallest-limits.sh SUPPORT_FOLDER
cd "$1" || exit 1
export NODE_PATH=/opt/node-tools/node_modules
for v in 3 1 0.5 0.02 0.004 0.001 0.0001 0.00001 0.0000055 0.000001 1e-7 0 -1 61 abc; do
  printf "%-10s → " "$v"
  JUNGLE_PATIENCE="$v" node -e "import('./tests/support/browser.mjs').then(m=>{const row=[90000,4000,500,150,100].map(ms=>ms+' ms → '+m.allow(ms)+(m.allow(ms)===0?' (NO LIMIT)':'')).join(' | ');console.log(row)}).catch(e=>console.log('refused: '+e.message.slice(0,80)))" 2>&1 | tail -1
done
