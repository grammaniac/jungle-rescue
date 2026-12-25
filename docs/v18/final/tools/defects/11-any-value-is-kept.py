# What is stored as version or cover is kept as it is, whatever it is.
from plant import sub
sub('journal.js',"const release=value=>typeof value==='string'&&/^\\d{1,3}(\\.\\d{1,3}){0,3}$/.test(value)?value:'unknown'","const release=value=>value??'unknown'")
sub('journal.js',"const face=value=>covers.includes(value)?value:'unknown'","const face=value=>value??'unknown'")
