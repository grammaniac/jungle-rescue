# The file is named after V16 again, whatever game writes it.
from plant import sub
sub('journal.js',"a.download='Jungle-'+(game.version==='unknown'?'':'V'+game.version+'-')+'Playtest.json'","a.download='Jungle-V16-Playtest.json'")
