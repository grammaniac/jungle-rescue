// The game owns the audio clock and mixer. These recipes only emit events
// through the two instruments they are given.
export function playPulse(i,delay,root,type,danger,note,noise){
 const tone=(pitch,v,dur,pan=0,wave='sine')=>note(pitch,pitch*.998,v,dur,delay,wave,pan,'music')
 const base=root*[1,1.3333,1.5,1][i>>3]
 if(i%8===0){
   tone(base/2,.13,2.6);tone(base*.501,.068,2.85,.1)
   tone(base*1.5,.03,2.1,-.43,'triangle')
 }
 if(!['echo','weight'].includes(type)){
   const ratio=({0:1,2:1.5,3:2,10:1.5,14:1.3333,16:1,18:1.5,19:2,25:2.25,28:2})[i]
   if(ratio){
     tone(root*2*ratio,.079,.79,Math.cos(i)*.33)
     tone(root*4.003*ratio,.026,.24,-.21,'triangle')
   }
 }
 if(i%(danger?2:4)===0)note(118,44,danger?.26:.18,.32,delay,'sine',0,'music')
 if(danger&&i%4===3)noise(660,.14,.133,delay,2,.22,'music')
}

export function impactSound(power,hurt,side,note,noise){
 const pan=hurt?0:side*.23
 noise(1840,.58*power,.067,0,.83,pan)
 noise(346,.96*power,.143,.007,.81,pan)
 note(hurt?137:212,51,.44*power,.17,0,'triangle',pan)
 note(106,39,.27*power,.26,.013,'sine',pan)
 noise(910,.26,.33,.066,.49,-pan)
}

export function animalCall(n,note,noise){
 const d=.6,is=(...l)=>l.includes(n)
 if(is(2,10,11,20))for(let i=0;i<4;i++)note(1800+i%2*500,2600-i*150,.12,.13,d+i*.15)
 else if(is(4,25)){note(310,620,.22,.5,d,'sawtooth');note(620,260,.2,.6,d+.45,'sawtooth')}
 else if(n===9){note(280,520,.2,.6,d,'triangle');note(520,470,.2,1.1,d+.55,'triangle')}
 else if(is(12,14,22,27)){note(120,70,.3,.8,d,'sawtooth');noise(300,.5,.8,d,2)}
 else if(is(0,5,16,18,19,28))for(let i=0;i<3;i++)note(n===28?170:420+i*40,n===28?120:720,.2,.2,d+i*.22,n===28?'sawtooth':'sine')
 else if(is(15,17,21,24)){note(95,60,.34,.6,d,'sawtooth');note(80,52,.3,.5,d+.5,'sawtooth')}
 else if(is(1,7,23))noise(3200,.5,.7,d,4)
 else if(is(3,8))for(let i=0;i<2;i++)note(520,430,.14,.34,d+i*.4,'square')
 else for(let i=0;i<3;i++)note(1100,1500,.13,.1,d+i*.12)
}
