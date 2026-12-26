// All effect geometry uses arena coordinates. Combat resolves independently.
function effects(id,move,old,next,done){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return done()
 const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
 const reach=canvas.parentElement.clientWidth*.42,move_=(sel,frames,delay=0)=>document.querySelector(sel)?.animate(frames.map(([x,y])=>({translate:x*reach+'px '+y*reach+'px'})),{duration:520,delay,easing:'ease-in-out'})
 if(move<2)move_('.unit.friend',[
  [[0,0],[-.12,0],[-.06,-.05],[0,0]],
  [[0,0],[.3,-.55],[.75,0],[0,0]],
  [[0,0],[-.1,0],[.85,0],[.7,-.06],[0,0]]][id])
 const hurt=next.hp<old.hp
 if(hurt)move_('.unit.rival',[[[0,0],[.1,0],[-.8,0],[0,0]],[[0,0],[0,-.15],[-.3,0],[0,0]],[[0,0],[-.4,-.5],[-.8,0],[0,0]]][old.i%3],520)
 const t0=performance.now(),color=move===2?'#88ddff':move===3?'#68ffb0':move===0?'#fff6bd':['#dc97ff','#ff962d','#7dfbff'][id]
 function line(points,c,w){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
 ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
 }
 function ring(x,y,r,c,w,a=0,b=2*Math.PI){
 ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
 }
 function burst(x,y,n,t,c){
 for(let i=0;i<n;i++){
 const a=i*2.4,dx=Math.cos(a)*(80+i*4),dy=Math.sin(a)*(80+i*4)
 line([[x+dx*t,y+dy*t+80*t*t],[x+dx*t*.77,y+dy*t*.77+80*t*t]],c,5*(1-t)+1)
 }
 }
 function frame(now){
 const t=Math.max(0,Math.min(1,(now-t0)/950)),p=Math.min(1,t*2.5)
 ctx.clearRect(0,0,960,640);ctx.lineCap='round';ctx.shadowBlur=22;ctx.shadowColor=color
 // skill cinematics: dimmed arena, rising embers, impact flash, shake and name banner
 const field=canvas.parentElement,hit=move<2&&t>.38&&t<.62
 field.style.transform=hit&&t<1?`translate(${Math.sin(t*180)*(move?9:3)}px,${Math.cos(t*150)*(move?6:2)}px)`:''
 if(move===1){
 const fade=Math.sin(Math.PI*t)
 ctx.globalAlpha=fade*.55;ctx.fillStyle='#05010f';ctx.fillRect(0,0,960,640)
 ctx.globalAlpha=fade;ctx.fillStyle=color
 for(let i=0;i<60;i++){const x=(i*137)%960,y=640-((i*71+t*900)%640);ctx.beginPath();ctx.arc(x,y,2+i%4,0,7);ctx.fill()}
 ring(250,540,130*p,color,6);ring(250,540,95*p,'white',2,t*9,t*9+4)
 ctx.font='bold 58px Georgia';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText(skills[id],480,95)
 line([[480-220*p,120],[480+220*p,120]],color,5)
 }
 if(hit){ctx.globalAlpha=(.62-t)*(move?1.3:.8);ctx.fillStyle=color;ctx.fillRect(0,0,960,640)}
 if(t<.58){
 ctx.globalAlpha=Math.min(1,(.58-t)*6)
 if(move===2||move===3){
 ring(232,363,174*p,color,11);ring(232,363,153*p,'white',3)
 if(move===3) {line([[200,363],[264,363]],color,14);line([[232,331],[232,395]],color,14)}
 }else if(move===0){
 if(id===0){const x=280+430*p,y=340-70*Math.sin(Math.PI*p);ring(x,y,16,color,20);for(let j=1;j<6;j++)ring(x-j*30,y+Math.sin(j+t*30)*12,10-j,color,6)}
 else if(id===1){for(let j=0;j<3;j++)ring(710,540,Math.max(1,p*190-j*40),'#ffb45a',10-j*3,Math.PI,2*Math.PI);for(let j=-3;j<=3;j++)line([[710,540],[710+j*45*p,540-(90-Math.abs(j)*18)*p]],color,6)}
 else for(let j=0;j<3;j++)ring(700,340,150-j*34,j?color:'white',14-j*4,-2.4+j*.5,-2.4+j*.5+3.2*p)
 }
 else if(id===0){
 ring(280,320,92,color,6)
 for(let j=0;j<6;j++)ring(280+92*Math.cos(j*1.047+p),320+92*Math.sin(j*1.047+p),16,'white',3)
 for(let j=0;j<3;j++){let x=280+435*p,y=320+40*p-160*Math.sin(Math.PI*p)*Math.cos(2.094*j)
 ring(x,y,18,color,24);ring(x,y,8,'white',13)}
 }else if(id===1){
 for(let j=-2;j<=2;j++){let x=705+62*j;line([[x,560],[x+22,535-p*125],[x-12,510-p*225],[x+28,480-p*360]],color,13)}
 ring(710,535,p*174,'#ffdf92',9)
 }else{
 for(let j of [-1,1]){let q=Math.max(0,Math.min(1,p*1.5-(j===1?.45:0)));line([[710+j*159,180],[710+j*(159-318*q),180+336*q]],color,21);line([[710+j*159,180],[710+j*(159-318*q),180+336*q]],'white',6)}
 }
 }
 if(t>.32){
 let u=(t-.32)/.68;ctx.globalAlpha=Math.min(1,(1-u)*4)
 ctx.font='bold 66px Arial';ctx.textAlign='center'
 if(move<2){burst(706,381,26,u,color);ctx.fillStyle='#fff1bd';ctx.fillText('−'+(old.enemy-next.enemy+Math.max(0,old.shield-next.shield)),710,265-130*u)}
 if(t>.55&&next.hp!==old.hp){ctx.shadowColor='#e34a3a';ctx.fillStyle=next.hp>old.hp?'#8cffac':'#ffb1a7';ctx.fillText((next.hp>old.hp?'+':'')+(next.hp-old.hp),230,265-155*(t-.55))}
 }
 if(hurt&&t>.62&&t<.95){const u=(t-.62)/.33,z=old.i%3;ctx.globalAlpha=1-u;ctx.shadowColor='#f55'
  if(z===0)for(let j=0;j<3;j++)line([[180+j*40,230],[180+j*40+90*u,230+200*u]],'#ff6b6b',12)
  else if(z===1)for(let j=0;j<14;j++)ring(240+Math.cos(j*2.4)*120*u,360+Math.sin(j*2.4)*120*u-60*u,14*(1-u)+2,'#ff7a1f',10)
  else for(let j=-3;j<=3;j++)line([[240+j*38,100+260*u],[240+j*30,190+260*u]],'#bdefff',9)}
  if(t<1)requestAnimationFrame(frame);else{field.style.transform='';done()}
 }
 requestAnimationFrame(frame)
}
