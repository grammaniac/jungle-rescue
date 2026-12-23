// Drive the public controls at walking speed. Diagonals are normalized by stepTrek.
export function partnerInput({q,n,sites},p){
 const {abs,sign,hypot}=Math
 const steer=d=>abs(d)>.09?sign(d):0
 const go=(x,s)=>({dx:steer(x-p.x),dz:steer(s-p.s),jump:false,act:false,hold:false,call:false,sprint:false})
 const last=sites[n-1]
 if(last?.bridge&&p.s<last.s+8.27)return go(0,abs(p.x)>.31?p.s:last.s+8.5)
 const control=go(q.x,q.s)
 if(q.id==null){control.act=hypot(p.x-q.x,p.s-q.s)<1.2;return control}
 if(!q.called){control.call=hypot(p.x-q.x,p.s-q.s)<.74;return control}
 if(q.vine)return {...go(0,q.s+.91),jump:q.ready&&!q.grabbed&&hypot(p.x,p.s-q.s-.91)<.35}
 if(q.log)return {...go(q.braceX,q.s+(q.opened&&q.ruin?4.38:.98)),hold:true}
 if(q.rocks){
   const target=go(q.side*1.58*Math.sin(Math.max(0,p.s-q.s-2+.12)*Math.PI/3),q.s+8.44)
   if(!q.revealed||p.s<q.s+2&&abs(p.x)>.28)target.dz=0
   return target
 }
 if(q.floats){
   const next=q.floats.find(f=>f.d+.54>q.rider)
   return go(next?-next.bank*2:0,q.s+9.47)
 }
 if(q.switches)return {...go((q.correct-1)*2.8,q.s+3),hold:q.safe}
 if(q.pads)return {...go(q.pads[q.phase].position.x,q.s+1.68),hold:true}
 if(q.net)return {...go(q.goal.x,q.goal.s),jump:p.jumpCue==='now'}
 if(q.traps){
   const row=q.traps.find(r=>r.z>p.s-.49)
   if(row)return go(row.safe,abs(p.x-row.safe)>.2?p.s:row.z+.67)
   return go(0,q.s+9.42)
 }
 return control
}
