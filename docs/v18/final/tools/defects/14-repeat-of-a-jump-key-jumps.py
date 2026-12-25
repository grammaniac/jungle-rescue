# V18-01 undone for the jump keys: a repeat of Space or E is taken for a press, so a key
# that was never let go ends the wait after a new try and makes Tom jump.
from plant import sub
sub('game.js'," if(e.repeat&&(playKey||k==='Escape')){"," if(e.repeat&&(playKey||k==='Escape')&&k!=='Space'&&k!=='KeyE'){")
