from plant import sub
# A number below one shortens the pauses that let the page come to rest.
sub('tests/support/patience.mjs',"settle:ms=>Math.round(ms*Math.max(1,patience))","settle:ms=>Math.round(ms*patience)")
