# The version and the cover of a new record come with the event of the game, not from
# the game that the record belongs to.
from plant import sub
sub('journal.js',"current=attempt({stage:info.stage,area:info.area,difficulty:info.difficulty,device:info.device,...game})","current=attempt({...game,...info})")
