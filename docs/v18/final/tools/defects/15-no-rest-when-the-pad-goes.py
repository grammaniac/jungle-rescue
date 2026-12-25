# A pad that goes away no longer stops a stage of the playground.
from plant import sub
sub('game.js',"   if(!p){if(padActive)portal?.rest();padActive=false}","   if(!p)padActive=false")
