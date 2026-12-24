from plant import sub
# Only a touch or the stick ends the wait, a key newly pressed does not.
sub('game.js',"if(!keys.size&&!fingersDown.size&&!edge.size&&!thumbStick.x&&!thumbStick.z)return","if(!fingersDown.size&&!thumbStick.x&&!thumbStick.z)return")
