# A button that was down when the pad came back never counts again, also after it was let go.
from plant import sub
sub('game.js'," for(const k of padStale)if(next.has(k))next.delete(k);else padStale.delete(k)"," for(const k of padStale)next.delete(k)")
