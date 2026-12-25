# The game that wrote last is kept under a third key of the browser's storage.
from plant import sub
sub('journal.js',"   if(!temporary&&!write(dataKey,JSON.stringify(history)))temporary=true\n","   if(!temporary&&!write(dataKey,JSON.stringify(history)))temporary=true\n   write('junglePlaytestBuild',game.version+' '+game.cover)\n")
