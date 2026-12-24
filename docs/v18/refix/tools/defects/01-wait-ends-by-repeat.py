from plant import sub
# A repeat of a direction brings the key back even while the game waits for the player.
sub('game.js',"if(mode==='play'&&moveKeys.has(k)&&!keys.has(k)&&!field?.waitingForInput){keys.add(k)","if(mode==='play'&&moveKeys.has(k)&&!keys.has(k)){keys.add(k)")
