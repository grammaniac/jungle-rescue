from plant import sub
# In a round the stage takes each direction 0.35 s after it arrived.
sub('arcade/beat/play.js',"   if(phase==='live'&&k in keymap){e.preventDefault();strike(keymap[k])}","   if(phase==='live'&&k in keymap){e.preventDefault();setTimeout(()=>strike(keymap[k]),350)}")
