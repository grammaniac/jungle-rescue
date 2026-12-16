// This script is included only in the local Windows build.
window.tomDesk={
 async save(data){
   const r=await fetch('/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:data,keepalive:true})
   if(!r.ok)throw Error('Save failed')
 }
}
window.tomDesk.ready=fetch('/profile').then(r=>r.json())
