// Keyboard / touch-level policy. No simulated position changes or timer overrides.
export function pursuitInput(state,p,leg){
 const escort=leg.variant===2
 const h=escort?state.hazards[state.done]:state.hazards.find(h=>h.s>p.s-1.45&&h.s<p.s+8.9)
 const target=h?(escort?h.switchX:-h.side*2.14):(state.lanes?.[state.done]??0)
 const dx=Math.abs(p.x-target)>.118?Math.sign(target-p.x):0
 const jump=!p.air&&(state.holes.some(([start])=>start>p.s&&start-p.s<1.46)||
   state.hops.some(z=>z>p.s&&z-p.s<1.53))
 const act=/E +(?:자물쇠 풀기|그물 내리기|잎으로 아기 지키기)/.test(p.hint)
 return {dx,dz:1,jump,act,hold:true,sprint:true}
}
