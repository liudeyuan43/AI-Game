// Weapon accents use their own bounded queue so splatters cannot evict a main attack.
let accents=[];
function flare(kind,p,r,c,angle=0,d=.32){
 if(accents.length>=54)accents.shift();
 accents.push({kind,x:p.x,y:p.y,r,c,angle,d,start:t})
}
function facet(c,...v){
 ctx.beginPath();ctx.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)ctx.lineTo(v[i],v[i+1]);
 ctx.closePath();ctx.fillStyle=c;ctx.fill()
}
function comet(x,y,len,w,c){
 facet(c,x+len,y,x,y-w,x-len*.33,y,x,y+w);
 facet('#fffbea',x+len*.78,y,x,y-w*.42,x-len*.18,y,x,y+w*.42)
}
function discharge(p,q){
 flare(1,p,dist(p,q),'#7afaff',Math.atan2(q.y-p.y,q.x-p.x),.22)
}
function drawAccent(v){
 const {kind:i,r,c,x,y,angle,d}=v,u=(t-v.start)/d,k=1-u;
 if(k<=0||i!==1&&i!==5&&Math.abs(x-cameraX)>W/(2*S)+r+45)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=Math.min(1,k*2.7);
 if(i===0||i===6){
  ctx.translate(10,0);light(ctx,0,0,22,c+'af');comet(2,0,27*k,6*k,c);
  for(let j of [-1,1])line(1,j*2,15*k,j*10,c+'da',1.6)
 }else if(i===1){
  const count=Math.min(22,Math.ceil(r/16)+1);
  ctx.beginPath();ctx.moveTo(0,0);
  for(let n=1;n<count;n++){
   const a=n*r/count,b=Math.sin(52*n+x+Math.floor(u*4))*10;
   ctx.lineTo(a,b);
   if(n%4===2){ctx.lineTo(a-4,b*1.8);ctx.lineTo(a+10,b*2.5);ctx.moveTo(a,b)}
  }
  ctx.lineTo(r,0);
  for(let [w,col] of [[10,'#187ef544'],[4,c],[1.6,'#ffffff']]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}
  light(ctx,r,0,24,c);comet(r,0,17,4,'#88fcff')
 }else if(i===2){
  const rad=r*(1-k**4);
  circle(0,0,rad,'#357cff1f');circle(0,0,rad,'#aafaff',2);
  for(let n=0;n<18;n++){
   ctx.rotate(TAU/18);
   const h=rad*(n%3?.81:.91),len=(n%3?25:48)*Math.sin(PI*Math.sqrt(u));
   facet('#3e86ffe0',h-17,0,h,-8,h+len,0,h,8);
   facet('#c6ffff',h-8,0,h,-6,h+len,0,h,2);
   line(rad*.45,0,h-12,0,'#91eeffa0',1.3)
  }
 }else if(i===3||i===9){
  const fireball=i===3,rad=r*(1-k**3);
  light(ctx,0,0,rad+20,fireball?'#ff5a0ddd':'#ffae4988');
  circle(0,0,rad,c+'54',7*k);circle(0,0,rad,c,1.4);
  for(let n=0;n<12;n++){
   ctx.rotate(TAU/12);const h=rad*(.62+.35*Math.sin(n*17)**2);
   if(fireball){
    circle(h*.63,0,23*k,'#ff4b0b77');comet(h,0,30*k,5*k,'#ffb330');
    circle(h*1.13,6,3*k,'#fff3a8')
   }else{
    const l=h*.5,j=9*Math.cos(n*3);
    line(0,0,l,j,'#402225',5);line(l,j,h,0,'#402225',4);
    line(0,0,l,j,c,2);line(l,j,h,0,'#fff3bb',1.5);
    facet('#ad7453',h,-5-20*k,h+9,-12-20*k,h+15,-19*k,h+5,4-20*k)
   }
  }
  if(fireball)light(ctx,0,0,65*k,'#fff7b1')
  else{
   ctx.rotate(-.42+u*.8);ctx.translate(28+22*k,0);
   rect(-30,-3,46,7,'#babec3');rect(-5,-22,24,44,'#472933');rect(-2,-18,18,36,'#e68a38');
   for(let j of [-1,1])rect(-7,j*19-3,28,6,'#fff0aa')
  }
 }else if(i===5){
  const w=(9+r)*k+1;
  for(let [th,col] of [[w*3,'#ff2ca330'],[w,'#ff53cb'],[w*.43,'#fffbee']])line(0,0,850,0,col,th);
  for(let j of [-1,1])line(0,w*j,850,j*w*1.55,j<0?'#85ffff':'#ffb247',1.7);
  for(let n=0;n<10;n++){let h=n*78+u*88;facet('#fff9ff',h-6,0,h,-w,h+6,0,h,w)}
 }else if(i===10){
  const h=r*(1-.65*u*u);
  for(let j of [-1,1])line(12,17*j,h,4*j,c+'bb',2);
  line(10,0,h-31,0,'#404e56',8);line(11,-2,h-25,-2,c,3);
  facet('#92ec52',h,0,h-52,-13,h-40,0,h-52,13);
  facet('#ffffe5',h+8,0,h-52,-10,h-40,1);
  comet(h-36,0,21,5,c)
 }else if(i===11){
  ctx.rotate(TAU*u);ctx.translate(r*.82,0);
  for(let j=1;j<=5;j++){
   ctx.beginPath();ctx.arc(-r*.82,0,r*.82-j*3,-1.72+j*.23,0);
   ctx.strokeStyle=j===5?'#fff0f9':'#ff40aa54';ctx.lineWidth=j===5?2:6;ctx.stroke()
  }
  line(-r*.64,0,6,0,'#705578',8);line(-r*.64,0,6,0,'#fed8ff',2);
  for(let j of [1,-1]){
   facet(c,-11,0,-24,22*j,-5,31*j,21,28*j,12,0);
   facet('#fff4fb',-24,22*j,-5,31*j,21,28*j,-3,23*j)
  }
  circle(0,0,7,'#622155');circle(0,0,4,'#fff5c7')
 }else if(i===8){
  ctx.scale(1,k);comet(0,0,42,4,c);ctx.rotate(1.32);comet(0,0,25,3,'#ffffff')
 }
 ctx.restore()
}
function drawOrb(p,c){
 const a=Math.atan2((p.y-P.y)/.84,p.x-P.x);
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);
 for(let j=0;j<3;j++){
  ctx.beginPath();ctx.arc(-76,0,73+j*3,-.75+j*.15,0);ctx.strokeStyle=j===1?'#96ffe9':'#27efba59';ctx.lineWidth=3;ctx.stroke()
 }
 facet('#0edab0',-7,-18,10,-6,8,13,-5,25,0,2);
 facet('#ecfffd',-7,-18,10,-6,8,13,4,-3);circle(0,0,4,'#fff');ctx.restore()
}
function singularity(q){
 ctx.save();ctx.translate(q.x,q.y);
 ctx.globalAlpha=Math.min(1,q.d*3);circle(0,0,q.r,'#4e18bc23');
 for(let j=0;j<4;j++){
  ctx.rotate(PI/2);ctx.beginPath();
  for(let k=0;k<16;k++){
   const a=k*.106-t*3,r=q.r*(1-k/20);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)
  }
  ctx.strokeStyle=j%2?'#b97afea0':'#763cf199';ctx.lineWidth=3;ctx.stroke()
 }
 light(ctx,0,0,50,'#e49bff');circle(0,0,21,'#100523');circle(0,0,22,'#ffdfff',2);
 ctx.rotate(-.45);ctx.scale(1,.23);circle(0,0,44,'#d984ff',6);circle(0,0,40,'#fff',2);ctx.restore()
}
function tracer(s){
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.vy,s.vx));
 const drone=s.kind===6;
 facet(s.c+'9e',4,-3,-39,0,4,3);
 if(drone){line(-18,-3,2,-3,s.c,1.5);line(-16,3,2,3,s.c,1.5)}
 comet(0,0,drone?13:9,drone?4:3,s.c);ctx.restore()
}
