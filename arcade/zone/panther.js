// Original 32 × 16 jungle cat. Four beats of a gallop, facing right.
// Blit the far legs first, letting the shoulder and rump cover their roots.
function drawJaguar(ctx,frame){
 const phase=frame&3
 const colors={x:'#28172b',s:'#c64913',r:'#f28313',g:'#ffbe13',y:'#fff04b',c:'#fff4ac',w:'#ffffff'}
 ctx.clearRect(0,0,32,16)
 function tile(x,y,...rows){
   rows.forEach((line,j)=>{
     for(let i=0;i<line.length;i++){
       const color=colors[line[i]]
       if(color){ctx.fillStyle=color;ctx.fillRect(x+i,y+j,1,1)}
     }
   })
 }
 // The tail sweeps upwards as the hind paws touch down.
 if(phase===0){
   tile(1,2,'xx','xg','ryg','..ggxy','....rrgggg','.......srr')
   tile(8,8,'....ssrrrx','...srrrs','....rxr','...sr','..ss','.cc')
   tile(19,8,'xrrrr','..rrrs','...rrrx','....sr','.....ss','......cc')
 }else if(phase===1){
   tile(1,2,'.xxg','xx.ry','s...gg','....rx','.....yg','......gggg','.......rrr')
   tile(11,8,'rrrrr','.rsrrr','...srrr','....rrx','....srr','...srr','...cc')
   tile(19,9,'rrrr','..rrr','...rx','...sr','...ssr','....cc')
 }else if(phase===2){
   tile(1,3,'.xxg','xg..ry','.....g','.....gg','......xg','.......ggg','........rr')
   tile(6,9,'...srrr','...srrr','..srr','..xr','.rs','cc')
   tile(17,9,'..srrr','.srrr','.srr','.rx','sr','cc')
 }else{
   tile(1,4,'xx','xg....yg','srggxggggg','.rrrss..gg')
   tile(8,8,'..rrrr','...srrr','...xrr','..srr','.srr','srr','cc')
   tile(20,7,'rrr','..rrrr','...srrx','......rrr','........sc')
 }
 // Back, rosettes, warm flank and contrasting belly.
 const lift=[0,1,2,0][phase]
 tile(8,4+lift,
   phase===2?'..yyyggyyyyygggg':'...yyygg...yyggg',
   '.yygxggyyxxggxggyy',
   'ygxggggxggggggxggg',
   'ggggxxgrggxggggxgy',
   'gxgggrccccccrxgggc',
   'rggxgr.....rggggc',
   '.rrgs.......rggc')
 // Leading hip & shoulder.
 if(phase===0){
   tile(1,7,'.......ygxgg','......yggggg','....gggrggg','..gggxrrr','cggrrr','ww')
   tile(20,7,'ygxgg','gggggg','.gggxgggg','..rrrggxgyg','......rrrcw')
 }else if(phase===1){
   tile(6,8,'..ygxgg','..gggggg','..rggxgg','....gggg','..gggxg','.gggrr','wwg')
   tile(20,8,'ygxgg','ggggg','.rggxg','..rgggg','....rgxg','.....rggy','......rcww')
 }else if(phase===2){
   tile(9,9,'ygxgg','gggggg','.rggxggg','..rrgggg','...rggx','..cwwg')
   tile(17,9,'..gyxgg','..ggggg','...ggxgg','....rgggrg','.....rrgxgg','........cww')
 }else{
   tile(3,7,'.....ygxgg','.....gggggg','....gggxgg','...gggrrr','..ggxr','.gggr','cgg','ww')
   tile(19,7,'ygxgg','gggggg','.gggxgg','..rrgggg','.....rxgg','......rcww')
 }
 // Brow, alert ears, bright eye, charcoal nose and white muzzle.
 tile(21,1+lift,
   '..gg..g',
   '.yxggygy',
   'ygxggggy',
   'gggggywgg',
   'gxggggxcxx',
   'ggggycwww',
   'gccccxxx',
   '.rcccww')
}
