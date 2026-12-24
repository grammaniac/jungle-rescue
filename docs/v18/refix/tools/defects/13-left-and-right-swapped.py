from plant import sub
# The pad's left reaches the stage as right, and its right as left.
sub('playground.js',"KeyA:['KeyA','a'],KeyS:['KeyS','s'],KeyD:['KeyD','d']","KeyA:['KeyD','d'],KeyS:['KeyS','s'],KeyD:['KeyA','a']")
