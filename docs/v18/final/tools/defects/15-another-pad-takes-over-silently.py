# Another pad in the place of the one that was read takes over at once: the game does not
# stop, and what is down on the other pad is a press.
from plant import sub
sub('game.js'," if(p&&padDevice&&p.index!==padDevice.index)p=undefined\n","")
