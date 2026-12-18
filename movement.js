// All distances use world units. Positive s and z mean forward here,
// before the renderer converts s into the scene's negative Z axis.
const {abs,min,max,sin,PI}=Math
const clamp=(u,lo,hi)=>max(lo,min(u,hi))

export function analogStick(a,b,radius){
 const r=Math.hypot(a,b),len=clamp((r/radius-.14)/.86,0,1)
 if(abs(a)<.16*r)a=0
 if(abs(b)<.16*r)b=0
 const scale=len/(Math.hypot(a,b)||1)
 return {x:a*scale,z:b*scale}
}

export function walkStep({
 type,x,s,dx,dz,dt,speed,end,run,ledgeTime,touchRun,analog,sprint,launch
}){
 let dd=dt*speed/(!analog&&dx&&dz?1.414:1);if(type==='swim'&&s>4&&s<end)dd*=.54
 x=clamp(x+dx*dd*(type==='log'&&s>4&&s<end?.3:1),-4.35,4.35)
 const before=s;s=clamp(s+dz*dd,-6.3,end+3)
 if(before>=end)s=max(end,s)
 if(type==='cliff'){
   // Allow one last step while changing buttons. Count only real distance
   // toward the 4 m run-up and keep the normal lane and wind checks.
   if(touchRun&&dz>0&&before<=4.16&&s>4.16&&run+(4.16-before)>=4&&ledgeTime<.2-1e-6){
     s=4.16;ledgeTime+=dt
   }
   if(dz>0&&sprint)run+=touchRun?s-before:dd
   else if(!launch)run=0
 }
 return {x,s,run,ledgeTime}
}

export function hopPosition(h,st,ease){
 const f=min(1,st/h.duration)
 const x=h.x+(h.X-h.x)*f
 let s=h.s+(h.Z-h.s)*f
 let y=h.y+(h.Y-h.y)*f+4*h.height*f*(1-f)
 if(h.mantle){
   // Pull vertically first, then roll the hips and feet over the rim.
   y=h.y*(1-ease(f/.78))+.17*sin(PI*f)
   s=h.s+(h.Z-h.s)*ease((f-.49)/.51)
 }
 return {x,s,y,landed:f>=1}
}

export function crosswind(time){
 return 4.5*sin(time*1.8)
}

// Predict where the moving obstacle will be when the player reaches it.
export function cliffLaunch({s,x,run,end,t,danger}){
 const speed=8.23+.16*min(2,max(0,run-4))
 const crossing=(7-s)/speed
 const blocked=danger&&abs(crosswind(t+crossing)-x)<=1.5
 const miss=run<4?'도움닫기가 짧았어요. 뒤로 물러나 4m 이상 질주하세요.':
   s<2.82?'너무 일찍 뛰었어요. 금빛 구간까지 달리세요.':
   s>4.16?'늦게 뛰었어요. 금빛 구간을 지나기 전에 도약하세요.':
   abs(x)>=1.72?'손잡이와 어긋났어요. 중앙에서 도약하세요.':
   ''
 const collision=blocked&&!miss
 const reason=collision?'장애물이 길을 막았어요. 지나간 뒤 뛰세요.':miss
 const good=!reason
 const dst=good?end-.81:collision?7:min(end-1,s+3.2+.23*min(4,run))
 const duration=good||collision?(dst-s)/speed:.77
 const gravity=19.6
 const altitude=good?-2.36:collision?1.13:-1
 // Convert horizontal flight time into a gravity arc ending at the grip.
 const height=gravity*duration*duration/8
 return {blocked,reason,good,collision,dst,duration,altitude,height}
}
