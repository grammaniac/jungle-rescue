# The jump ends the wait only while a key is still down: a click of the button, and a key
# or a finger that is up again within the frame, leave Tom on the ground.
from plant import sub
sub('game.js'," if(field?.waitingForInput){field.waitingForInput=false;flash=0}\n if(travel>0){"," if(field?.waitingForInput&&keys.size){field.waitingForInput=false;flash=0}\n if(travel>0){")
