# V18-15 as it was: what is down on a pad when it comes back is a press.
from plant import sub
sub('game.js'," if(p&&!padDevice){if(padSeen)padStale=new Set(next);padSeen=true}\n","")
