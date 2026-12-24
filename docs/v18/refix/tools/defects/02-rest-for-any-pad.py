# A pad that goes away stops the game even if nobody played with it.
from plant import sub
sub('game.js',"if(!p){if(padActive)portal?.rest();padActive=false}","if(!p){portal?.rest();padActive=false}")
