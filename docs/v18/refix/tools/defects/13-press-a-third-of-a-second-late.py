from plant import sub
# The stage hears each press 0.35 s after the pad was read.
sub('game.js',"   for(const k of pressed)portal?.pad(k,true)\n","   for(const k of pressed)setTimeout(()=>portal?.pad(k,true),350)\n")
