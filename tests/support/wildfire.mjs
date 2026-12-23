// A keyboard player follows the next paw print, acting on the visible cue.
export function wildfireInput({pads,done},p){
 const goal=pads[done+1],dx=goal.x-p.x
 return {dx:Math.abs(dx)>.18?Math.sign(dx):0,dz:1,jump:p.jumpCue==='now'}
}
