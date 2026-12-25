# A record without a version or a cover is read as one of the game that reads it.
from plant import sub
sub('journal.js',"history=saved.slice(-limit).filter(a=>validStage(a?.stage)).map(attempt)","history=saved.slice(-limit).filter(a=>validStage(a?.stage)).map(a=>attempt({...game,...a}))")
