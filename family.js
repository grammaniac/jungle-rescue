// The friends Tom has really found, gathered in one photo. Everything here only reads
// the save: a star counts one of the 29 animals, and Julia has a record of her own.
const {abs,round}=Math,julia=29,tom=30,animals=[...Array(29).keys()]
export const friendCount=stars=>animals.filter(n=>stars[n]>0).length

// One cell of friends.webp, which scripts/portraits.mjs draws from the game's models.
export const portrait=(n,look='',place='')=>'<i class="face '+look+'" style="--c:'+n%8+';--r:'+(n>>3)+place+'"></i>'

// Tom and the friends who came last, for the buttons that lead to the photo.
export const familyFaces=stars=>'<span class="group" aria-hidden="true">'+[tom,...animals.filter(n=>stars[n]>0).slice(-3)].map(n=>portrait(n)).join('')+'</span>'

// Tom stands in front with Julia's place beside him. Duri is next to Tom and every
// later friend is a little further out, so the photo grows from the middle.
function places(rows,tall,lift){
 const spots=[]
 let first=0
 for(const [row,[count,size]] of rows.entries()){
   const line=[]
   for(let i=0;i<count;i++)i%2?line.push(first+i):line.unshift(first+i)
   if(!row)line.splice(count/2,0,tom,julia)
   first+=count
   const gap=(100-size*.95)/(line.length-1),even=line.length%2?0:row%2?gap/5:-gap/5
   for(const [i,id] of line.entries()){
     const wide=id>28?size*1.2:size,h=wide*1.1
     // Nobody stands on exactly the same line. Tom and Julia crouch a little for the rest.
     const step=id>28?size*.16:(id*7%5-2)*size*.02-(row?size*.1:0)
     spots[id]=[size*.475+gap*i+even-wide/2,(tall-lift*row-h+size*.1+step)/tall*100,wide,9*(5-row)+(id>28?8:8-abs(i-(line.length-1)/2)|0),row]
   }
 }
 return spots
}
const tidy=v=>round(v*100)/100

// Both arrangements travel with every portrait. The page picks one by its shape.
const wide=places([[8,14.8],[10,14.2],[11,13.6]],43.7,9.7)
const tall=places([[4,24],[6,23],[6,22.5],[6,22],[7,21]],104,15.8)
export function familyCrowd(stars,complete,name){
 const here=n=>n===tom||(n===julia?complete:stars[n]>0),found=animals.filter(here)
 const crowd=[...animals,julia,tom].map(n=>{
   const [x,y,w,z,d]=wide[n],[u,v,t,k,e]=tall[n]
   return portrait(n,here(n)?'here':'empty',';--x:'+tidy(x)+'%;--y:'+tidy(y)+'%;--w:'+tidy(w)+'%;--z:'+z+';--d:'+d+';--u:'+tidy(u)+'%;--v:'+tidy(v)+'%;--t:'+tidy(t)+'%;--k:'+k+';--e:'+e)
 }).join('')
 const label='Tom'+(found.length?' 곁에 모인 친구 '+found.length+'마리: '+found.map(name).join(', '):' 혼자 서 있습니다')+'. 빈자리 '+(29-found.length)+'곳. Julia의 자리는 '+(complete?'찼습니다.':'비어 있습니다.')
 return '<span class="crowd" role="img" aria-label="'+label+'">'+crowd+'</span>'
}
export function familyPhoto(stars,complete,name){
 const count=friendCount(stars),all=count===29
 const text=complete?all?'모두 모였어요!':'Julia도 돌아왔어요':all?'Julia의 자리만 남았어요':count>1?'점점 북적이는 우리':count?'우리의 첫 사진':'첫 친구를 기다리는 자리'
 return '<figure class="family">'+familyCrowd(stars,complete,name)+'<figcaption><span>'+text+'</span><b>'+count+' / 29'+(complete?' + Julia':'')+'</b></figcaption></figure>'
}
