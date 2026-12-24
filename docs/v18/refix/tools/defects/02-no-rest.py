# A pad that goes away in the middle of a game stops nothing, as before.
from plant import sub
sub('game.js',"if(!p){if(padActive)portal?.rest();padActive=false}","if(!p)padActive=false")
