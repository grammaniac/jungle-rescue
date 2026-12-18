// Keyboard policy for the same single-press actions as the touch HUD.
export function surveyInput(guide,p){
 const {q,showing,quiet}=guide
 const x=q.x-p.x,z=q.s-p.s,d=Math.hypot(x,z)
 const axis=a=>Math.abs(a)>.09?Math.sign(a):0
 const act=d<1.17&&!showing
 return {dx:axis(x),dz:axis(z),sprint:!quiet||d>2.7,jump:false,act,hold:act}
}
