from plant import sub
# The stage hears only every second press of the pad.
sub('game.js',"   for(const k of pressed)portal?.pad(k,true)\n","   for(const k of pressed)if((pollPad.n=(pollPad.n||0)+1)%2)portal?.pad(k,true)\n")
