from plant import sub
# A slow machine asks for three times the patience and the pauses stay as short as they were.
sub('tests/support/patience.mjs',"settle:ms=>Math.round(ms*Math.max(1,patience))","settle:ms=>ms")
