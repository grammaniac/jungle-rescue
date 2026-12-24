from plant import sub
# In a round the stage takes only every second direction that reaches it.
sub('arcade/beat/play.js',"   if(phase==='live'&&k in keymap){e.preventDefault();strike(keymap[k])}","   if(phase==='live'&&k in keymap){e.preventDefault();if((jam.n=(jam.n||0)+1)%2)strike(keymap[k])}")
