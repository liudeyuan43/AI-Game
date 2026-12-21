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
 if(k<=0||i!==1&&i!==5&&(Math.abs(x-cameraX)>W/(2*S)+r+45||Math.abs(y-cameraY)>H/(2*S)+r+45))return;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=Math.min(1,k*2.7);
 if(i>=28)extraFlash(i,r,c,u,k);else if(i>=16)runeAccent(i,r,c,u,k);else if(i>=12)extraAccent(i,r,c,u,k);else
 if(i===6){
  for(let side of [-1,1]){
   const h=side*(5+8*u);facet('#94fbff',1,h,14,h-3,22*k,h,14,h+3);
   line(1,h,26*k,h*.4,'#8feaff',2)
  }
 }else if(i===0){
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
 }else if(i===3){
  const rad=r*(1-k**3);light(ctx,0,0,rad+20,'#ff5a0ddd');
  circle(0,0,rad,c+'54',7*k);circle(0,0,rad,c,1.4);
  const count=quality?8:12;
  for(let n=0;n<count;n++){
   ctx.rotate(TAU/count);const h=rad*(.62+.35*Math.sin(n*17)**2);
   circle(h*.63,0,23*k,'#ff4b0b77');comet(h,0,30*k,5*k,'#ffb330');circle(h*1.13,6,3*k,'#fff3a8')
  }
  light(ctx,0,0,65*k,'#fff7b1')
 }else if(i===9){
  const rad=r*(1-k**4);
  ctx.rotate(-angle);ctx.scale(1,.76);
  ctx.drawImage(faultLines(),-rad,-rad,2*rad,2*rad);
  circle(0,0,rad,'#ffb34a',2.5*k);circle(0,0,rad*.91,'#fff4cc',1.4*k);
  for(let j=0;j<7;j++){
   const ax=rad*.77*Math.cos(j*TAU/7),ay=rad*.77*Math.sin(j*TAU/7)-45*k*u*4;
   facet('#a9623e',ax-6,ay-4,ax+1,ay-10,ax+7,ay+1,ax-2,ay+6);
   facet('#ffdf96',ax-6,ay-4,ax+1,ay-10,ax+4,ay-5)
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

let faultImage;
function faultLines(){
 if(faultImage)return faultImage;
 const el=document.createElement('canvas');el.width=el.height=384;
 const g=el.getContext('2d');g.translate(192,192);
 const light=g.createRadialGradient(0,0,0,0,0,186);light.addColorStop(0,'#ffd68c9c');light.addColorStop(1,'#ff672900');g.fillStyle=light;g.fillRect(-192,-192,384,384);
 g.beginPath();
 for(let n=0;n<12;n++){
  g.rotate(TAU/12);const h=112+65*Math.sin(n*17)**2,b=14*Math.cos(n*3);
  g.moveTo(18,0);g.lineTo(h*.4,b);g.lineTo(h*.62,-b);g.lineTo(h,0);
  g.moveTo(h*.62,-b);g.lineTo(h*.72,-b-19)
 }
 g.lineWidth=8;g.strokeStyle='#391b23';g.stroke();g.lineWidth=3;g.strokeStyle='#ffcc68';g.stroke();
 return faultImage=el
}
// Stamp repeated projectile art once at double density; direction stays per shot.
const traces=new Map();
function tracer(s){
 const key=s.kind+'|'+s.c+'|'+(s.q||0);
 let img=traces.get(key);
 if(!img){
  const tall=s.kind===8?34:13;
  img=document.createElement('canvas');img.width=128;img.height=tall*4;
  const target=ctx;
  try{
   ctx=img.getContext('2d');ctx.scale(2,2);ctx.translate(42,tall);traceArt(s)
  }finally{ctx=target}
  if(traces.size>=100)traces.clear();
  traces.set(key,img)
 }
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.vy,s.vx));
 ctx.drawImage(img,-42,-img.height*.25,64,img.height*.5);
 if(s.kind===33){ctx.rotate(t*12);facet(s.c,9,0,2,2,0,9,-2,2,-9,0,-2,-2,0,-9,2,-2)}
 ctx.restore()
}
function traceArt(s){
 ctx.save();
 const c=s.c;
 if(s.q){line(-24,0,5,0,c+'4f',6+s.q*3);if(s.q===3)line(-36,0,2,0,'#ffeeb1',2)}
 switch(s.kind){
  case 28:facet(c,17,0,-15,-9,-6,0,-15,9);line(-26,0,9,0,'#fffcdf',1.4);break;
  case 29:comet(0,0,14,6,c);circle(0,0,4,'#fff');break;
  case 30:line(-22,0,9,0,c,4);line(-14,0,10,0,'#fff',1);break;
  case 33:break;
  case 25:
   line(-30,0,14,0,'#efffff',2);for(let side of [-1,1])facet(c,17,0,-8,side*7,-20,side*5,-5,side*3);break;
  case 14:
   line(-28,0,11,0,'#fff',2);facet(c,19,0,2,-6,5,0,2,6);facet('#f6ffff',19,0,5,0,2,-6);
   for(const j of [-1,1])facet(c,-21,0,-30,6*j,-14,4*j,-10,0);break;
  case 8:
   facet(c+'90',-13,-30,6,0,-13,30,-3,0);line(-13,-30,6,0,'#ecffff',2);line(6,0,-13,30,c,3);break;
  case 2:
   facet('#5c9fff',-21,0,-1,-6,14,0,-1,6);facet('#cbffff',-21,0,-1,-6,12,0);break;
  case 6:
   for(let j of [-1,1]){line(-24,j*6,1,j*2,c,1.7);comet(2,j*3,10,2.6,c)}break;
  default:
   facet(c+'9e',4,-3,-39,0,4,3);comet(0,0,10,3,c)
 }
 ctx.restore()
}
