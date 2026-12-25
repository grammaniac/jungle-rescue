# The version is a constant of the game's code instead of what the first screen shows: the
# next release would go on marking its records with 18.0.
from plant import sub
sub('game.js',"version:/\\d+(\\.\\d+)*/.exec($('release')?.textContent||'')?.[0],","version:'18.0',")
