# The rule holds in the playground only: in the main game B or Start that is down when
# the pad comes back goes on with the game (V18-16).
from plant import sub
sub('game.js'," if(p&&!padDevice){if(padSeen)padStale=new Set(next);padSeen=true}"," if(p&&!padDevice){if(padSeen&&mode==='arcade')padStale=new Set(next);padSeen=true}")
