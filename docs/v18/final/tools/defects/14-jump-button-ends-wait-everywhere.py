# The jump ends the wait before it is known whether a jump can begin: the button of the
# log ends the wait at the cliff too.
from plant import sub
sub('game.js'," if(magic||mode!=='play'||state!=='walk'||type!=='log')return\n // A jump begins on the input itself",
    " if(field?.waitingForInput){field.waitingForInput=false;flash=0}\n if(magic||mode!=='play'||state!=='walk'||type!=='log')return\n // A jump begins on the input itself")
