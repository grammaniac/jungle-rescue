# A pad that goes away no longer stops the main game.
from plant import sub
sub('game.js',"   if(padActive&&mode==='play')pause()\n   padActive=false;return","   padActive=false;return")
