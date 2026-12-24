# The main game leaves the playground before its rule for repeats, as before.
from plant import sub
rule="if(e.repeat&&(e.key==='Enter'||inputCode(e)==='Space'))e.preventDefault()\n"
sub('game.js',rule+" if(mode==='arcade')return\n"," if(mode==='arcade')return\n "+rule)
