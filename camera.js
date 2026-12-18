// Obstacle framing in world coordinates. The renderer handles smoothing and
// the temporary camera overrides for rescues and other cutscenes.
const {sin,cos,min,max}=Math
const clamp=(u,lo,hi)=>max(lo,min(u,hi))

export function viewportFov(aspect,ease){
 return aspect<1?72+6*ease((.78-aspect)/.32):55
}

export function obstacleView({
 type,state,level:L,s,end,x,y,t,calm,magic,hop,st,bout,mode,gorge,engaged,aspect
},ease){
 let top=type==='croc'||type==='raft'||type==='bounce',over=type==='echo'||type==='weight'
 let side=type==='rope'?4.15:type==='cliff'?3:L===0?1.52*min(1,max(0,(end-s)/3)):0
 let cy=top?(type==='croc'?6.2:7.2):over?5.45:L===0?4.2+1.5*min(1,max(0,s/3))*min(1,max(0,(end-s)/3)):4.1,cz=top?5.75:6.2
 let h=state==='fall'?y*.84:type==='log'?0:clamp(y,-.65,3)*(calm?.16:.57)
 let lookY=.94+h+(top?-1:type==='rope'&&s<end?1.14:0)
 let lookS=s+(top?2.8:3.42)
 if(!magic&&type==='cliff'&&(s<end||state==='hop'&&hop.mantle)&&state!=='fall'){
   const close=state==='hang'?1:state==='hop'&&hop.mantle?1-ease(st/hop.duration):
     ease((s-8.8)/1.79)
   const edge=ease((s+1)/5)
   side=(3+edge*1.38)*(1-close)+2.86*close
   cy=(4.24+edge*1.69)*(1-close)+.21*close
   cz=(6.15-edge*1.71)*(1-close)+3.53*close
   h*=1-close
   lookS=s+3.45-close*3.12
   lookY=(.94+h-.75*edge)*(1-close)-1.12*close
   if(state==='hop'&&hop.mantle)lookY+=.77*close*ease(st/.5)
 }
 if(state==='fall'&&gorge){cy=3.1;side=2.5;cz=3.31;lookY=y+.81;lookS=s+.21}
 if(type==='swim'&&state==='walk'){
   const u=ease((s-1)/3)*(1-ease((s-end+1.5)/2.5))
   cy+=u*2.6;cz-=u*.9;lookS-=u*.84;lookY-=u*1.23
 }
 if(bout&&mode==='play'){
   const q=bout,u=engaged?q.near:1-ease((t-max(q.impact,q.relief))/.84)
   const shake=calm?0:1-ease((t-max(q.impact,q.damage))/.25)
   const punch=calm?0:1-ease((t-q.impact)/.4)
   const dir=-clamp((x-1.7)/1.55,-1,1)
   side=u*dir*(3.52-.44*punch)+shake*.24*cos(t*96)
   cy-=u*1.94;cz-=u*(3.72+.58*punch)
   lookS-=u*2.38
   lookY+=u*(L===19?.5:.42)+shake*.077*sin(t*141)
 }
 if(magic&&mode==='play'){
   if(type==='croc'){side=.74;cy=4.94;cz=5.38;lookY=.04;lookS=s+3.55}
   if(type==='cliff'){side=1.85;cy=3.32;lookY=.41;lookS=s+2.25}
   if(type==='rope'){side=3.35;lookY=1.37+h;lookS=s+2.22}
   if(type==='swim'){cy=4.13;cz=4.4;lookY=-.4;lookS=s+1.64}
 }
 // Let the first two steps open out to the full obstacle view.
 if(!calm&&mode==='play'&&state==='walk'&&type==='log'&&s<3.45){
   const close=1-ease((s-.15)/3.3)
   side+=(.74-side)*close;cy+=(1.9-cy)*close;cz+=(3.83-cz)*close
   lookY+=(1.04-lookY)*close;lookS+=(s+1.27-lookS)*close
 }
 // Pull up and back on narrow screens. Keep the crossing centered so the
 // opposite bank and both paths stay in frame above the player's thumbs.
 if(aspect<1&&!bout&&mode==='play'){
   const u=ease((1-aspect)/.56)
   side*=1-.74*u
   cz+=u*(top||over?2.6:1.9)
   cy+=u*(top||over?2:state==='hang'?.48:1.31)
 }
 return {
   eyeX:x*.73+side+(bout?.27*x:0),
   eyeY:cy+h,
   eyeZ:-s+cz+(bout?max(0,1.2-aspect)*3.65:0),
   aimX:x*(bout?1:.55),aimY:lookY,aimZ:-lookS
 }
}
