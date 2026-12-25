# The rule also for the first pad of a visit: the press that makes the browser show the
# pad is lost.
from plant import sub
sub('game.js'," if(p&&!padDevice){if(padSeen)padStale=new Set(next);padSeen=true}"," if(p&&!padDevice){padStale=new Set(next);padSeen=true}")
