# The game calls its cover A, whichever the first screen shows.
from plant import sub
sub('game.js',"cover:document.documentElement?.dataset?.cover||'a'})","cover:'a'})")
