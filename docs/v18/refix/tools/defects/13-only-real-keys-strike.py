from plant import sub
# In a round the stage takes a direction only from a real keyboard, not from the pad.
sub('arcade/beat/play.js',"   if(phase==='live'&&k in keymap){e.preventDefault();strike(keymap[k])}","   if(phase==='live'&&k in keymap&&e.isTrusted){e.preventDefault();strike(keymap[k])}")
