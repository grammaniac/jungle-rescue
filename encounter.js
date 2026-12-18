// Use a scaled encounter clock for telegraphs. The input buffer and guard
// duration are in real seconds, independent of the opponent's speed.
export function encounterStep(q,{before,dt,rate,jump,action}){
 const timer=before+dt*rate
 const crossed=at=>before<at&&timer>=at
 // On a frame that crosses impact, resolve the dodge before the strike.
 const dodge=jump&&timer>=1.02&&before<1.78&&!q.dodged
 const safe=q.dodged||dodge
 const queued=action&&safe&&timer>=1.63&&before<2.73
 const buffer=queued?.17:Math.max(0,q.buffer-dt)
 return {
   timer,windup:crossed(.68),swing:crossed(1.47),strike:crossed(1.78),
   dodge,perfect:dodge&&timer>=1.51,guard:dodge?(1.78-timer)/rate+.19:0,
   buffer,respond:timer>=1.78&&buffer>0&&safe,reset:timer>2.8
 }
}

// Only the second arm gets a moment of hand contact after the release.
export function carePose(duration,pending,freed,ease){
 const elapsed=duration-pending
 const reach=ease(elapsed/.33),trust=freed===1?ease((elapsed-.64)/.36):0
 const release=ease((elapsed-.39)/.39),relax=ease(pending/.31)
 return {elapsed,reach,trust,release,hand:reach*relax,contact:trust*relax}
}
