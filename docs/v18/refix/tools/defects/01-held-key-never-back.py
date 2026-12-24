from plant import sub
# A repeat never brings a direction back, so a key held through the wait is lost for good.
sub('game.js',"if(mode==='play'&&moveKeys.has(k)&&!keys.has(k)&&!field?.waitingForInput){keys.add(k);if(k==='KeyS')setTouchRun(false)}","")
