# The rule holds in the main game only: in 정글 비트 and 타일 러시 a button that is down when
# the pad comes back ends the pause.
from plant import sub
sub('game.js'," if(p&&!padDevice){if(padSeen)padStale=new Set(next);padSeen=true}"," if(p&&!padDevice){if(padSeen&&mode!=='arcade')padStale=new Set(next);padSeen=true}")
