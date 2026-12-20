// The rendered swing and the contact sweep share the 16 poses in motion/strike.inc.
let swing=null;
const ease01=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function swordPose(u){
 const prep=ease01(u/.23),cut=ease01((u-.23)/.51),end=ease01((u-.74)/.26);
 return {yaw:.6+.99*prep-3.21*cut+1.05*end,
  pitch:.27+.53*prep-.96*cut+.31*end,height:.63+.235*prep-.37*cut+.117*end,
  reach:.39+.115*Math.sin(cut*PI)-.116*end}
}
function beginSwing(g,a,radius,power,c){
 // Synchronize duplicate blades on one animation without discarding their damage.
 if(swing){
  if(swing.u<.19){swing.power+=power;swing.radius=Math.max(radius,swing.radius)}
  else g.cd=0;
  return
 }
 const d=facing(groundAngle(Math.cos(a),Math.sin(a)),16);
 swing={u:0,d,angle:d*TAU/16,radius,power,c,struck:new Set(),
  duration:clamp(.49/(P.rate*(fever>0?1.4:1)),.225,.44)};
}
function stepSwing(dt){
 if(!swing)return;
 const s=swing,prev=s.u;
 s.u+=dt/s.duration;
 if(prev<=.23&&s.u>.23)sfx('cut',.36);
 if(prev<=.74&&s.u>=.23){
  const a=swordPose(Math.max(prev,.23)).yaw,b=swordPose(Math.min(s.u,.74)).yaw;
  for(const m of mobs){
   if(m.hp<=0||s.struck.has(m))continue;
   const dx=m.x-P.x,dy=m.y-P.y,d=Math.hypot(dx,dy);
   if(d>s.radius+m.z*.32)continue;
   const theta=groundAngle(dx,dy)-s.angle,delta=Math.atan2(Math.sin(theta),Math.cos(theta));
   const margin=Math.min(.58,.095+m.z*.31/(d+1));
   if(delta>a+margin||delta<b-margin)continue;
   s.struck.add(m);if(s.struck.size<=5)flare(8,m,39,s.c,s.angle-.84,.18);
   hit(m,46*s.power,s.c,true);
   if(bond(8))heal(.6);
   if(m!==boss){m.x+=dx*.24;m.y+=dy*.24;keepInside(m)}
   for(let j=0;j<4;j++)effect('spark',m.x,m.y,j%2?'#fffbe0':'#58f9ff',.17,3,rand(220)-110,rand(220)-110);
   if(s.struck.size===1){shake=Math.max(shake,.052);sfx('blade',.4,.12)}
  }
 }
 if(s.u>=1)swing=null
}
function bladePoint(x,y,s,u,len){
 const p=swordPose(u),a=s.angle+p.yaw,ha=a-p.yaw*.063;
 return [x+58*(Math.cos(ha)*p.reach-.044*Math.sin(ha)+Math.cos(a)*Math.cos(p.pitch)*len),
  y+58*(.56*(Math.sin(ha)*p.reach+.044*Math.cos(ha)+Math.sin(a)*Math.cos(p.pitch)*len)-.828*(p.height-.4+Math.sin(p.pitch)*len+.15*len/1.65))]
}
function drawSwing(x,y){
 const s=swing,f=Math.min(15,Math.round(s.u*15)),u=f/15;
 // A short taper follows the moving tip only, leaving the combat area readable.
 if(u>.23&&u<.9){
  const end=Math.min(u,.74),start=Math.max(.23,u-.145);
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let j=0;j<7;j++){
   const v=start+(end-start)*j/7,w=start+(end-start)*(j+1)/7;
   let p=bladePoint(x,y,s,v,1.65),q=bladePoint(x,y,s,w,1.65);
   ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);
   ctx.lineTo(...bladePoint(x,y,s,w,1.65-.118*(j+1)));
   ctx.lineTo(...bladePoint(x,y,s,v,1.65-.118*j));ctx.closePath();
   ctx.globalAlpha=.062*(j+1);ctx.fillStyle='#36bbc9';ctx.fill();
   line(...p,...q,'#bfffff',2.3)
  }
  ctx.restore()
 }
 pose($('slashFrames'),192,f,s.d,x,y,58*4.68)
}
