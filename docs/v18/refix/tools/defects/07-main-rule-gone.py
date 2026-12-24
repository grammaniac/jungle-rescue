# The main game has no rule for a repeated Enter or Space at all.
from plant import sub
sub('game.js',"if(e.repeat&&(e.key==='Enter'||inputCode(e)==='Space'))e.preventDefault()\n","\n")
