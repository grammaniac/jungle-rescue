# V18-14 as it was: a jump begins and the game goes on waiting.
from plant import sub
sub('game.js'," if(field?.waitingForInput){field.waitingForInput=false;flash=0}\n if(travel>0){"," if(travel>0){")
