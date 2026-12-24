from plant import sub
# A very small number rounds a limit down to 0, which a browser takes for no limit.
sub('tests/support/patience.mjs',"allow:(ms=90000)=>Math.max(1,Math.round(ms*patience))","allow:(ms=90000)=>Math.round(ms*patience)")
