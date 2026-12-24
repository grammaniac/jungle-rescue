from plant import sub
# A reaches the stage, the directions do not.
sub('game.js',"   for(const k of pressed)portal?.pad(k,true)\n","   for(const k of pressed)if(k==='Space'||k==='KeyJ'||k==='Start')portal?.pad(k,true)\n")
