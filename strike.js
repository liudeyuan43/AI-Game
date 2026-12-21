// Continuous yaw used for both the contact sweep and the visible blade.
let swing=null;
const ease01=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function slashYaw(u){
 return 1.59*ease01(u/.23)-3.21*ease01((u-.23)/.51)+1.62*ease01((u-.74)/.26)
}
function beginSwing(g,a,radius,power,c,j=0){
 if(swing){
  if(swing.u<.19){swing.power+=power;swing.radius=Math.max(radius,swing.radius)}
  else g.cd=0;
  return
 }
 P.swingSign=-(P.swingSign||-1);
 const angle=groundAngle(Math.cos(a),Math.sin(a));
 swing={u:0,angle,j,sign:P.swingSign,radius,power,c,struck:new Set(),
  duration:clamp((g.period||.62/P.rate)*.94,.158,.52)};
}
function stepSwing(dt){
 if(!swing)return;
 const s=swing,prev=s.u,sign=s.sign||1;
 s.u+=dt/s.duration;
 if(prev<=.23&&s.u>.23)sfx('arm8',.45);
 if(prev<=.74&&s.u>=.23){
  const a=slashYaw(Math.max(prev,.23)),b=slashYaw(Math.min(s.u,.74)),r=s.radius;
  for(const m of mobs){
   if(m.hp<=0||s.struck.has(m))continue;
   const dx=m.x-P.x,dy=m.y-P.y,d2=dx*dx+dy*dy,reach=r+m.z*.32;
   if(d2>reach*reach)continue;
   let delta=(groundAngle(dx,dy)-s.angle)*sign;
   if(delta>PI)delta-=TAU;else if(delta< -PI)delta+=TAU;
   const margin=Math.min(.58,.095+m.z*.31/(Math.sqrt(d2)+1));
   if(delta>a+margin||delta<b-margin)continue;
   s.struck.add(m);
   if(s.struck.size<=(quality?2:4))flare(8,m,39,s.c,s.angle-.84*sign,.16);
   hit(m,46*s.power,s.c,true);
   if(bond(8))heal(.6);
   if(m!==boss){m.x+=dx*.24;m.y+=dy*.24;keepInside(m)}
   if(s.struck.size<=5)effect('spark',m.x,m.y,'#bfffff',.17,3,rand(200)-100,-rand(140));
   if(s.struck.size===1)sfx('blade',.4,.12)
  }
 }
 if(s.u>=1)swing=null
}
// Shared shoulder rig, with separate grips and clocks for the two weapons.
const grips=[{},{}],handReach=[30,31,33,30,31,35,30,32,43,32,46,31,30,38,37,31];
const handScale=[1.05,1.16,1.12,1.08,1.13,1.16,1.03,1.16,1.23,1.2,1.4,1.22,1.35,1.08,1.14,1.1,1.17,1.21,1.16,1.18,1.16,1.14,1.02,1.12,1.36,1.08,1.1,1.02,1.11,1.05,1.17,1,1.22,1.09,1.18,1.2,1.2,1.19,1.04,1.02];
function jointPose(h,g,j,x,y,body){
 const i=g.i,side=j?-1:1,q=rankOf(i),s=i===8&&swing&&(swing.j||0)===j?swing:null;
 const u=s?clamp(s.u,0,1):g.start!=null?clamp((t-g.start)/g.span,0,1):1;
 const beat=u<1?Math.sin(u*PI):0,wind=ease01(u/.23)*(1-ease01((u-.74)/.26));
 const cs=Math.cos(body),sn=Math.sin(body),aim=s?s.angle:g.heading??P.upper;
 const mix=s?wind:beat*beat;
 const center=turn(P.upper,aim,PI)*mix+P.upper*(1-mix);
 let a=center+side*.29*(1-mix),extension=0,lift=0;
 if(s){
  a+=slashYaw(u)*(s.sign||1);
  extension=6*beat;lift=11*Math.sin(u*TAU)*beat;
 }else if(i===9){
  lift=21*Math.sin(u*TAU)*beat;extension=6*beat;a+=side*.58*beat
 }else if(i===10||i===22){extension=14*beat;lift=3*beat}
 else if(i===11||i===12||i===13||i===23||i===24){a+=side*slashYaw(u)*(i===13?.53:.78);extension=6*beat;lift=7*Math.sin(u*TAU)*beat}
 else if(i===14||i===32){extension=5*beat;lift=2*beat}
 else if(isStaff(i)||i>=38||i===26||i===27||i===15||i===2||i===7||i===1){lift=9*beat;a+=side*.28*beat}
 else if(i===4){a+=side*.5*beat;lift=4*beat}
 else {extension=-5*beat;lift=2*beat}
 const ca=Math.cos(a),sa=Math.sin(a),lateral=side*(10-6*mix);
 h.sx=x-side*sn*10.6;h.sy=y+side*cs*5.94-12;
 h.hx=x+ca*(19+extension)-sn*lateral;h.hy=y+.56*(sa*(19+extension)+cs*lateral)-8-lift;
 h.mx=(h.sx+h.hx)*.5-side*sn*(7-4*beat)-cs*3;h.my=(h.sy+h.hy)*.5+side*cs*3+5-3*beat;
 h.depth=sa*(19+extension)+cs*lateral;
 h.angle=Math.atan2(.67*sa,ca);h.scale=handScale[i]*(1+q*.062);
 h.length=h.scale*Math.sqrt(ca*ca+.45*sa*sa);
 if(s)h.length+=wind*(s.radius*.88/43-h.length);
 h.i=i;h.q=q;h.u=u;h.side=side;h.swing=s;h.beat=beat
}
function compactModel(id,q,small=false){
 const base=forged(id,q),key=small?'orbitIcon':'gripIcon';
 if(!small&&!quality)return base;
 if(base[key])return base[key];
 const el=document.createElement('canvas');
 el.width=small?54:108;el.height=small?42:84;
 el.getContext('2d').drawImage(base,0,0,el.width,el.height);
 return base[key]=el
}
function paintGrip(h){
 const {sx,sy,mx,my,hx,hy,angle,length,scale,i,q,beat}=h;
 ctx.save();ctx.lineCap='round';
 line(sx,sy,mx,my,'#152636',9);line(mx,my,hx,hy,'#11192b',9);
 line(sx,sy,mx,my,crew[P.role][2],5.5);line(mx,my,hx,hy,'#68869e',6);
 line(mx,my-1,hx,hy-1,'#c9dce5',1.6);
 ctx.translate(hx,hy);ctx.rotate(angle);ctx.scale(length,scale);
 ctx.drawImage(compactModel(i,q),-18,-28,72,56);
 if(i===14||i===32){const pull=beat*13;line(5,-20,-pull,0,'#cdfff4',1);line(-pull,0,5,20,'#cdfff4',1)}
 if(i===15){circle(31+beat*3,0,3,'#ffdaa0')}
 circle(0,0,3.8,'#1b2d3c');circle(0,-1,2,'#a1c8d6');ctx.restore()
}
function swordWake(x,y,s){
 const u=s.u;
 if(u<.23||u>.89)return;
 const v=Math.min(.74,u),start=Math.max(.23,u-.15),sign=s.sign||1;
 const color=['#6ef8fb','#67caff','#ffba65','#fff6ab'][rankOf(8)],r=s.radius*.87;
 ctx.save();ctx.translate(x,y-9);ctx.scale(1,.72);ctx.globalAlpha=.76*(1-ease01((u-.74)/.15));
 const a=s.angle+sign*slashYaw(start),b=s.angle+sign*slashYaw(v);
 // A tapered ribbon anchored to the actual contact angle.
 ctx.beginPath();ctx.arc(0,0,r,a,b,sign>0);
 ctx.strokeStyle=color;ctx.lineWidth=2.4;ctx.stroke();
 ctx.lineTo(Math.cos(b)*r*.51,Math.sin(b)*r*.51);
 const mid=(a+b)/2;ctx.quadraticCurveTo(Math.cos(mid)*r*.89,Math.sin(mid)*r*.89,Math.cos(a)*r,Math.sin(a)*r);
 ctx.fillStyle=color+'89';ctx.fill();ctx.restore()
}
function wield(x,y){
 const n=Math.min(P.guns.length,2),s=swing;
 let body=P.upper;
 if(s){
  const w=ease01(s.u/.23)*(1-ease01((s.u-.74)/.26));
  body=turn(body,s.angle,PI)*w+body*(1-w)+slashYaw(s.u)*(s.sign||1)*.42;
  swordWake(x,y,s)
 }
 const d=facing(body,32);
 for(let j=0;j<n;j++)jointPose(grips[j],P.guns[j],j,x,y,body);
 if(n===1){
  const ax=x+Math.sin(body)*11,ay=y-Math.cos(body)*6-12;
  line(ax,ay,ax+Math.cos(body)*7,ay+12,'#1b2d3c',8);
  circle(ax+Math.cos(body)*7,ay+12,4,crew[P.role][2])
 }
 const rear=n===2&&grips[1].depth<grips[0].depth?1:0;
 if(n&&grips[rear].depth<0)paintGrip(grips[rear]);
 if(n===2&&grips[1-rear].depth<0)paintGrip(grips[1-rear]);
 pose($('gripAtlas'),112,d%16,P.role*2+(d>>4),x,y,58*1.98);
 if(n&&grips[rear].depth>=0)paintGrip(grips[rear]);
 if(n===2&&grips[1-rear].depth>=0)paintGrip(grips[1-rear]);
 if(s&&(s.j||0)>=2){const a=s.angle+slashYaw(s.u)*(s.sign||1);paintArm(ctx,8,a,x,y,1.55,rankOf(8))}
}
