// Atlas coordinates match render.cpp. Horizontal angles are measured on the ground plane.
const heroAtlas=$('heroFrames'),mobAtlas=$('mobFrames'),bossAtlas=$('bossFrames');
const groundAngle=(dx,dy)=>Math.atan2(dy/.56,dx);
const wrapIndex=(n,len)=>((n%len)+len)%len;
const facing=(angle,count)=>wrapIndex(Math.round(angle*count/TAU),count);
function turn(old,next,max){
 const diff=Math.atan2(Math.sin(next-old),Math.cos(next-old));
 return old+clamp(diff,-max,max)
}
const stride=[.51,1.125,.56,.51,1,.51,.74,.61,1,.7,1.19,.56];
const scaleByKind=[1.01,.99,1.08,1,1.08,1,1.03,1.08,1,1.02,1.05,1.12];
function initPose(){
 // Older saves contain a single walk counter.
 P.lower=P.lower==null?0:P.lower;P.upper=P.upper==null?.75:P.upper;
 P.walk=0;P.kick=0;P.moving=false;P.vx=P.vy=0
}
function walkPlayer(x,y,v,dt){
 const dash=P.dashing>0;
 const alpha=dash||Math.hypot(P.vx,P.vy)>P.speed*1.12?1:1-Math.exp(-dt*36);
 P.vx+=(v*x-P.vx)*alpha;P.vy+=(v*y-P.vy)*alpha;
 if(!x&&!y&&Math.hypot(P.vx,P.vy)<4)P.vx=P.vy=0;
 const dx=P.vx*dt,dy=P.vy*dt;
 const ox=P.x,oy=P.y;
 P.x+=dx;P.y+=dy;keepInside(P);constrainCamera();
 P.vx=(P.x-ox)/dt;P.vy=(P.y-oy)/dt;
 const wasMoving=P.moving;
 P.moving=Math.hypot(P.vx,P.vy)>1;
 if(P.moving){
  const theta=groundAngle(dx,dy);
  P.lower=wasMoving&&!dash?turn(P.lower,theta,dt*29):theta;
  if(dash)P.walk=.09;
  else P.walk=(P.walk+Math.hypot(P.vx,P.vy/.56)*dt/(58*1.083))%1
 }
 P.kick=Math.max(0,P.kick-dt*14)
}
function pointPlayer(target,dt){
 const a=aim?groundAngle(Math.cos(manualAngle()),Math.sin(manualAngle())):target?groundAngle(target.x-P.x,target.y-P.y):P.moving?P.lower:P.upper;
 P.upper=turn(P.upper,a,dt*23);
 P.face=Math.cos(P.upper)<0?-1:1
}
function walkMob(m,dx,dy,a,dt){
 if(m.heading==null)m.heading=a;
 m.heading=turn(m.heading,a,dt*(m.i>=55?6:12));
 const travel=Math.hypot(dx,dy/.56);
 const speed=travel/(m.z*(scaleByKind[m.i]||1)*(stride[m.i]||(.66+.064*(m.i%6))));
 if(m.i>=11)m.phase+=Math.min(4.1*dt,(airIDs.has(m.i)?dt*(1.25+.19*(m.i%8)):speed+.38*dt)+(m.action>0?dt*1.1:0));
 else if(m.i===4||m.i===8)m.phase+=dt*(m.i===4?1.2:3.55);
 else if(m.wind>0)m.phase+=dt*(m.i===5?6:2);
 else m.phase+=Math.min(4.5*dt,speed)*(Math.cos(m.heading)*dx+Math.sin(m.heading)*dy<0?-1:1);
 m.phase-=Math.floor(m.phase);
 m.clock+=dt
}
const grounding=document.createElement('canvas');
grounding.width=96;grounding.height=48;
{
 const g=grounding.getContext('2d');g.scale(1,.5);
 const grad=g.createRadialGradient(48,48,1,48,48,48);
 grad.addColorStop(0,'#03050bec');grad.addColorStop(.54,'#03050b99');grad.addColorStop(1,'#03050b00');
 g.fillStyle=grad;g.fillRect(0,0,96,96)
}
function feet(m){
 const player=m===P,z=player?58:m.z,air=airIDs.has(m.i),w=player?50:air?.82*z:1.22*z;
 ctx.drawImage(grounding,m.x-w*.5,m.y+z*.314-w*.25,w,w*.5)
}
function pose(atlas,size,col,row,x,y,width){
 ctx.drawImage(atlas,size*col,size*row,size,size,x-width*.5,y-width*.5,width,width)
}
function rangerBody(x,y){
 const l=facing(P.lower,16),u=facing(P.upper,32);
 const f=P.moving?Math.floor(P.walk*16):16;
 const breath=P.moving?-1.52*Math.cos(f*TAU/8+.35):Math.sin(t*3.7)*.84;
 const kick=P.kick*2.8;
 pose(heroAtlas,96,f,l,x,y,58*1.55);
 if(swing)return drawSwing(x,y+breath);
 pose(heroAtlas,96,8*(u%2)+Math.floor(t*12)%8,16+(u>>1),x-Math.cos(P.upper)*kick,y+breath-Math.sin(P.upper)*kick*.56-(P.dashing>0?-.5:0),58*1.55);
 if(P.kick>.52){
  const muzzleX=x+Math.cos(P.upper)*36-Math.sin(P.upper)*5;
  const muzzleY=y+breath-12+(Math.sin(P.upper)*36+Math.cos(P.upper)*5)*.56;
  circle(muzzleX,muzzleY,6*P.kick,'#ffad3755');circle(muzzleX,muzzleY,3*P.kick,'#ffe993')
 }
}
function alienBody(m){
 const {i,x,y,z}=m,d=facing(m.heading,12),f=Math.floor(m.phase*12);
 const lift=z*((airIDs.has(i)?.119+.034*Math.sin(m.clock*4):0)+(m.lift||0));
 const recoil=m.flash>0?Math.sin(PI*m.flash/.09)*.081:0;
 const lunge=m.wind>0?-.1*(1-m.wind/.68):m.charge>0?.07:0;
 const offset=(lunge-recoil)*z;
 const px=x+Math.cos(m.heading)*offset,py=y-lift+Math.sin(m.heading)*offset*.56;
 if(i>=11&&i<=62){
  const [id,size,col,row]=atlasData[i],push=m.action>0?.085*Math.sin(m.action*PI/.28):0;
  pose($(id),size,col+Math.floor(m.phase*8),row+facing(m.heading,8),px+z*push*Math.cos(m.heading),py+z*push*.56*Math.sin(m.heading),z*1.78);return
 }
 const span=z*(scaleByKind[i]||1)*1.72;
 if(m.final){
  pose($('endFrames'),144,f,d,px,py,span);
  if(m.shield>0){circle(x,y,78,'#be87ff31');circle(x,y,78,'#f7beff',2)}
  return
 }
 if(i===63)pose(bossAtlas,128,f,d,px,py,span);
 else pose(mobAtlas,64,(i%4)*12+f,Math.floor(i/4)*12+d,px,py,span)
}

// Check nearby creatures only. Frozen bodies and charging enemies hold their line.
// A light sideways bias keeps a pursuing pack from collapsing into a single sprite.
const occupied=new Map();
function spreadPack(dt){
 occupied.clear();
 for(const m of mobs){
  if(m.hp<=0)continue;
  const col=Math.floor(m.x/72),row=Math.floor(m.y/72);
  const layer=airIDs.has(m.i)?1:0;
  const key=col*2+row*131072+layer;
  const mass=m.ice>0||m.charge>0||m.wind>0||m===boss?0:1/m.z;
  m.mobility=mass;
  for(let x=-2;x<=2;x+=2)for(let y=-1;y<=1;y++){
   const batch=occupied.get(key+x+y*131072);
   if(!batch)continue;
   for(const u of batch){
    if(!mass&&!u.mobility)continue;
    let dx=m.x-u.x,dy=(m.y-u.y)*1.32;
    const target=(m.z+u.z)*.34;
    if(dx*dx+dy*dy>=target*target)continue;
    if(!dx&&!dy){dx=Math.cos(m.a);dy=Math.sin(m.a)}
    const len=Math.sqrt(dx*dx+dy*dy);
    const shift=Math.min(87,(target-len)*8)*dt/(len*(mass+u.mobility));
    const sx=dx*shift,sy=dy*shift/1.32;
    m.x+=sx*mass;m.y+=sy*mass;
    u.x-=sx*u.mobility;u.y-=sy*u.mobility
   }
  }
  let batch=occupied.get(key);
  if(!batch)occupied.set(key,batch=[]);
  batch.push(m)
 }
}
