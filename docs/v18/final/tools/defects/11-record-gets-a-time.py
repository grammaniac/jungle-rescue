# A new record also keeps the moment of its start: something that the tester did not
# agree to and that tells one tester from another.
from plant import sub
sub('journal.js',"   legs:Array.isArray(item.legs)?item.legs.slice(0,16).filter(l=>validLeg(l?.leg)).map(section):[]\n }","   legs:Array.isArray(item.legs)?item.legs.slice(0,16).filter(l=>validLeg(l?.leg)).map(section):[],\n   at:item.at??Date.now()\n }")
