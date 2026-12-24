from plant import sub
# The pad's up reaches the stage as down, and its down as up.
sub('playground.js',"const padKeys={KeyW:['KeyW','w'],KeyA:['KeyA','a'],KeyS:['KeyS','s']","const padKeys={KeyW:['KeyS','s'],KeyA:['KeyA','a'],KeyS:['KeyW','w']")
