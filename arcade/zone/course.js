// Positions are measured in floor tiles. Only the renderer converts to metres.
const W=14,D=16,unit=.55,leap=.68
const stops=[[7,15],[7,1],[1,10],[13,12],[3,1],[1,14],[13,4],[1,5],[11,15],[13,1],[1,11],[13,14],[1,2],[5,15],[13,3],[1,9],[13,15]]
const rounds=stops.length-1
// Second half of rush mode starts at the far right and ends at the entrance.
stops.push([1,6],[12,1],[13,15],[1,11],[10,1],[3,15],[13,5],[1,2],
  [8,15],[13,2],[1,7],[13,14],[1,14],[10,1],[1,3],[7,15])
const pace=p=>p.rush?10.48+p.n*.029:7.6+p.n*.047
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const inside=(x,z,q)=>Math.max(Math.abs(x-q[0]),Math.abs(z-q[1]))<=1
// One travelling rectangle per crossing. Project the route onto its dominant
// axis so even an oblique run has a clean, predictable leading/trailing edge.
const fields=[false,true].map(rush=>stops.slice(1).map(([x,z],n)=>{
 const vx=stops[n][0]-x,vz=stops[n][1]-z
 const len=Math.hypot(vx,vz),u=vx/len,v=vz/len,side=Math.abs(u)>Math.abs(v)
 const k=Math.max(Math.abs(u),Math.abs(v))
 const breadth=n===0?10:Math.min(12,8+(n%4)+(rush?1:0))
 const depth=Math.round((rush?7:n<4?5:6)*k)
 const run=(rush?8.3:5.45)+(.13*(n%6))+(n>=8?.55:0)
 const halfX=(side?depth:breadth)/2,halfZ=(side?breadth:depth)/2
 const offset=[0,.56,-1.45,.84,-.74,-.27][n%6]
 const span=(side?W:D)+depth
 const along=side?x:z,sign=Math.sign(side?u:v)
 const enter=((sign>0?along:(side?W:D)-along)+depth*.5)/k
 return {x,z,u,v,halfX,halfZ,side,run,offset,enter,period:span/k,sway:n===0?0:n<5?1.08:rush?2.6:1.85}
}))
function zoneAt(n,seconds,rush=false){
 const f=fields[+rush][n]
 const s=Math.max(0,seconds)
 const travel=((f.enter+f.offset+s*f.run)%f.period+f.period)%f.period-f.enter
 const bend=f.sway*Math.sin(s*2.3+n*.97)
 return {x:f.x+f.u*travel+(f.side?0:bend),z:f.z+f.v*travel+(f.side?bend:0),
         halfX:f.halfX,halfZ:f.halfZ,u:f.u,v:f.v}
}
function covers(area,x,z){
 return x>=area.x-area.halfX&&x<area.x+area.halfX&&z>=area.z-area.halfZ&&z<area.z+area.halfZ
}
function tileAt(n,s,i,j,rush=false,area=zoneAt(n,s,rush),ahead=zoneAt(n,s+.14,rush)){
 const x=i+.5,z=j+.5
 if(inside(x,z,stops[n+1]))return 3
 if(inside(x,z,stops[n]))return 4
 if(covers(area,x,z))return 2
 return covers(ahead,x,z)?1:0
}
function newRun(rush=false){
 return {rush,total:rush?32:16,seconds:0,n:0,s:-2,hearts:5,hits:0,score:0,chain:0,top:0,done:false,won:false,caught:false,
   x:7,z:15,heading:0,speed:0,gait:0,air:-1,y:0,buffer:0,cool:0,red:0,hit:0,land:0,until:0,over:false,clears:0}
}
function stepRun(p,dt,input,event){
 if(p.done)return
 p.seconds+=dt;p.s+=dt
 if(p.s<0){if(input.jump&&p.s>-.08)p.buffer=.14;return}
 p.hit=Math.max(0,p.hit-dt)
 if(p.until){
   if(p.caught){
     const [x,z]=stops[p.n+1],dx=x-p.x,dz=z-p.z
     const step=Math.min(1,pace(p)*dt/Math.max(.001,Math.hypot(dx,dz)))
     p.x+=dx*step;p.z+=dz*step
     p.gait+=step*Math.hypot(dx,dz)*unit*2*Math.PI/2.65
   }
   p.speed*=Math.exp(-dt*13)
   if(p.seconds<p.until)return
   if(p.caught&&p.n===p.total-1){
      p.done=p.won=true;event('win');return
   }
   const arrived=p.caught
   if(arrived)p.n++
   p.s=p.until=p.buffer=p.red=p.hit=p.cool=p.land=p.speed=0
   p.caught=p.over=false
   ;[p.x,p.z]=stops[p.n]
   event(arrived?'switch':'retry')
   return
 }
 p.cool=Math.max(0,p.cool-dt);p.land=Math.max(0,p.land-dt)
 if(input.jump)p.buffer=.16
 if(p.air<0&&p.buffer>0&&!p.cool){
   p.air=0;p.buffer=0;p.over=false;event('jump')
 }
 p.buffer=Math.max(0,p.buffer-dt)
 let vx=input.x||0,vz=input.z||0
 if(input.target){
   vx=input.target[0]-p.x;vz=input.target[1]-p.z
 }
 let len=Math.hypot(vx,vz)
 if(len>.001){
   const angle=Math.atan2(-vx,-vz)
   p.heading+=Math.atan2(Math.sin(angle-p.heading),Math.cos(angle-p.heading))*(1-Math.exp(-dt*21))
   let travel=pace(p)*dt
   if(input.target)travel=Math.min(len,travel)
   const beforeX=p.x,beforeZ=p.z
   p.x=Math.max(.29,Math.min(W-.29,p.x+vx*travel/len))
   p.z=Math.max(.29,Math.min(D-.29,p.z+vz*travel/len))
   len=Math.hypot(p.x-beforeX,p.z-beforeZ)
   if(p.air<0)p.gait+=len*unit*2*Math.PI/2.65
 }
 p.speed+=((len>.001?1:0)-p.speed)*(1-Math.exp(-dt*19))
 const tile=tileAt(p.n,p.s,Math.floor(p.x),Math.floor(p.z),p.rush)
 if(p.air>=0){
    p.air+=dt/leap
    p.y=3.5*p.air*(1-p.air)
    if(p.air<1){if(tile===2)p.over=true;return}
    p.air=-1;p.y=0;p.land=.15;p.cool=.095;event('land')
    if(p.over&&tile!==2){p.clears++;event('clear')}
 }
 if(tile===3){
   p.caught=true;p.hits++;p.chain++;p.top=Math.max(p.top,p.chain)
   p.last=100+10*Math.min(p.chain-1,10)
   p.score+=p.last;p.until=p.seconds+(p.rush?.40:.66);event('goal')
   return
 }
 // Brief takeoff tolerance for crossing the leading edge between frames.
 p.red=tile===2?p.red+dt:0
 if(p.red>=.05||(tile===2&&p.land>.14)){
   p.red=0;p.hearts--;p.chain=0;p.hit=.42;p.until=p.seconds+.68
   event('hit')
   if(!p.hearts){p.done=true;event('lose')}
 }
}
// Project Tom's present path and the moving field together. The normal
// mode prompt requires an approaching collision and a safe landing window.
function jumpWindow(p,input,lead=.43){
 if(p.until||p.s<0||p.air>=0||p.cool)return false
 const tx=input.target?input.target[0]-p.x:input.x||0
 const tz=input.target?input.target[1]-p.z:input.z||0
 const len=Math.hypot(tx,tz)
 function hot(t){
   const f=len?Math.min(input.target?1:Infinity,t*pace(p)/len):0
   const x=Math.max(0,Math.min(W-1,Math.floor(p.x+tx*f)))
   const z=Math.max(0,Math.min(D-1,Math.floor(p.z+tz*f)))
   return tileAt(p.n,p.s+t,x,z,p.rush)===2
 }
 for(let t=0;t<=lead;t+=1/60){
   if(hot(t))return !hot(.675)&&!hot(.70)&&!hot(.75)
 }
 return false
}
function guide(p){
 const input={target:stops[p.n+1]}
 input.jump=jumpWindow(p,input,.16)
 return input
}
