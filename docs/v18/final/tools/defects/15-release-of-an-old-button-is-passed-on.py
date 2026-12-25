# The button that was down at the return is kept from pressing only: it is among the held
# buttons, so letting it go is passed on as a release of something that was never pressed.
from plant import sub
sub('game.js'," for(const k of padStale)if(next.has(k))next.delete(k);else padStale.delete(k)\n"," const old=new Set(padStale);for(const k of padStale)if(!next.has(k))padStale.delete(k)\n")
sub('game.js'," const pressed=[...next].filter(k=>!padKeys.has(k))\n padKeys=next;padDevice=p"," const pressed=[...next].filter(k=>!padKeys.has(k)&&!old.has(k))\n padKeys=next;padDevice=p")
