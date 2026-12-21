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
 P.upper=turn(P.upper,swing?swing.angle:a,dt*12);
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
// WebView can discard decoded WebPs and decode a multi-megapixel image again
// when an enemy first enters the viewport. Pack the nonempty rectangles once.
// One compact, immutable source per species, never a copy per spawned enemy.
const packedMobs=[];
let fallenSource;
function retainSprites(){
 for(let i=0;i<55;i++){
  const [id,cell,col,row,n]=atlasData[i],source=$(id);
  const rows=animationBounds[i],offsets=[];
  let height=0,width=0;
  for(const [x,y,right,bottom] of rows){
   offsets.push(height);height+=bottom-y;width=Math.max(width,n*(right-x))
  }
  const img=document.createElement('canvas');img.width=width;img.height=height;
  const g=img.getContext('2d',{willReadFrequently:true});if(!g)continue;
  for(let d=0;d<n;d++){
   const [x,y,right,bottom]=rows[d],w=right-x,h=bottom-y;
   for(let f=0;f<n;f++)g.drawImage(source,(col+f)*cell+x,(row+d)*cell+y,w,h,f*w,offsets[d],w,h)
  }
  // Commit the source now rather than on the first frame of an attack.
  g.getImageData(0,0,1,1);
  packedMobs[i]={img,offsets}
 }
 const source=$('fallen'),saved=document.createElement('canvas');
 saved.width=source.naturalWidth;saved.height=source.naturalHeight;
 const g=saved.getContext('2d',{willReadFrequently:true});
 if(g){g.drawImage(source,0,0);g.getImageData(0,0,1,1);fallenSource=saved}
}
// Prepare animation strips lazily at the current display density. One strip
// holds one facing, so a new enemy never forces the whole sprite set to resize.
const strips=new Map();
let stripBytes=0,originX=0,originY=0;
function troopPose(i,frame,facing,x,y,width,warm=false){
 const [id,cell,col,row,n]=atlasData[i],side=Math.round(width*D*S);
 if(side>180)return !warm&&pose($(id),cell,col+frame,row+facing,x,y,width);
 const key=(i*16+facing)*256+side;
 let strip=strips.get(key);
 if(!strip){
  const [x0,y0,x1,y1]=animationBounds[i][facing];
  const r=side/cell,w=Math.ceil((x1-x0)*r),h=Math.ceil((y1-y0)*r);
  const img=document.createElement('canvas');img.width=w*n;img.height=h;
  const brush=img.getContext('2d'),packed=packedMobs[i],source=packed?.img||$(id);
  for(let f=0;f<n;f++){
   brush.drawImage(source,packed?f*(x1-x0):(col+f)*cell+x0,packed?packed.offsets[facing]:(row+facing)*cell+y0,x1-x0,y1-y0,f*w,0,w,h)
  }
  strip={img,w,h,ox:Math.round((x0-cell*.5)*r),oy:Math.round((y0-cell*.5)*r)};
  stripBytes+=img.width*img.height*4;
  while(stripBytes>20*1024*1024&&strips.size){
   const first=strips.keys().next().value,old=strips.get(first).img;
   stripBytes-=old.width*old.height*4;strips.delete(first)
  }
  strips.set(key,strip)
 }
 if(warm)return;
 const {img,w,h,ox,oy}=strip;
 ctx.setTransform(1,0,0,1,0,0);
 ctx.drawImage(img,frame*w,0,w,h,Math.round(x*D*S+originX)+ox,Math.round(y*D*S+originY)+oy,w,h);
 ctx.setTransform(D*S,0,0,D*S,originX,originY)
}
// A large decoded atlas can force the WebView to flush other pending draws.
// Retain only the active facing/animation row, at source resolution.
const poseRows=new Map();
let rowBytes=0;
function rowTexture(atlas,size,row){
 const key=atlas.id+'|'+size+'|'+row;
 let image=poseRows.get(key);
 if(image){poseRows.delete(key);poseRows.set(key,image);return image}
 image=document.createElement('canvas');
 image.width=atlas.naturalWidth;image.height=size;
 const source=atlas.id==='fallen'&&fallenSource?fallenSource:atlas;
 image.getContext('2d').drawImage(source,0,size*row,image.width,size,0,0,image.width,size);
 rowBytes+=image.width*size*4;
 while(rowBytes>14*1024*1024&&poseRows.size){
  const k=poseRows.keys().next().value,d=poseRows.get(k);
  rowBytes-=d.width*d.height*4;poseRows.delete(k)
 }
 poseRows.set(key,image);return image
}
function pose(atlas,size,col,row,x,y,width){
 const img=rowTexture(atlas,size,row);
 ctx.drawImage(img,size*col,0,size,size,x-width*.5,y-width*.5,width,width)
}
function rangerBody(x,y){
 const l=facing(P.lower,16),u=facing(P.upper,32);
 const f=P.moving?Math.floor(P.walk*16):16;
 const breath=P.moving?-1.52*Math.cos(f*TAU/8+.35):Math.sin(t*3.7)*.84;
 pose(heroAtlas,96,f,l,x,y,58*1.55);
 wield(x,y+breath)
}
// Prepare the first upload of each large texture outside the attack loop.
// Display only a small crop, then clear it before drawing the playable frame.
const warmSprites=new Set();
function warmParty(){
 // Populate the same caches used by the renderer before starting the frame clock.
 if(!P?.guns)return;
 rowTexture(heroAtlas,96,facing(P.lower,16));
 rowTexture($('gripAtlas'),112,P.role*2+(facing(P.upper,32)>>4));
 for(let i=0;i<Math.min(P.guns.length,2);i++){
  const g=P.guns[i];handBadge(g,i);compactModel(g.i,rankOf(g.i))
 }
 if(P.ally){
  spiritImage(P.ally.id);
  for(const g of P.ally.guns)compactModel(g.i,rankOf(g.i),true)
 }
 for(let i=P.role*2;i<P.role*2+2;i++)skillImage(i,Math.floor(i/4));
 for(const m of mobs){
  if(m.i>=55||Math.abs(m.x-cameraX)>W/S*.5+m.z||Math.abs(m.y-cameraY)>H/S*.5+m.z)continue;
  const n=m.i<11?12:8;
  troopPose(m.i,0,facing(m.heading,n),0,0,m.z*(m.i<11?1.72*(scaleByKind[m.i]||1):1.78),true)
 }
}
function prepareSprites(){
 const sources=[$('talents')];
 if(wave%5===0||P.final)sources.push($('gates'),$('fallboss'),$('dominion'));
 for(const source of sources){
  if(warmSprites.has(source))continue;
  ctx.drawImage(source,0,0,64,64,0,0,64,64);warmSprites.add(source)
 }
}
function alienBody(m){
 const {i,x,y,z}=m,d=facing(m.heading,12),f=Math.floor(m.phase*12);
 const lift=z*((airIDs.has(i)?.119+.034*Math.sin(m.clock*4):0)+(m.lift||0));
 const recoil=m.flash>0?Math.sin(PI*m.flash/.09)*.081:0;
 const lunge=m.wind>0?-.1*(1-m.wind/.68):m.charge>0?.07:0;
 const offset=(lunge-recoil)*z;
 const px=x+Math.cos(m.heading)*offset,py=y-lift+Math.sin(m.heading)*offset*.56;
 if(i>=11){
  const [id,size,col,row]=atlasData[i],push=m.action>0?.085*Math.sin(m.action*PI/.28):0;
  const xx=px+z*push*Math.cos(m.heading),yy=py+z*push*.56*Math.sin(m.heading),step=Math.floor(m.phase*8),dir=facing(m.heading,8);
  if(i>=55)pose($(id),size,col+step,row+dir,xx,yy,z*2.04);
  else troopPose(i,step,dir,xx,yy,z*1.78);
  return
 }
 const span=z*(scaleByKind[i]||1)*1.72;
 if(m.final){
  pose($('endFrames'),144,f,d,px,py,span);
  if(m.shield>0){circle(x,y,78,'#be87ff31');circle(x,y,78,'#f7beff',2)}
  return
 }
 if(i===63)pose(bossAtlas,128,f,d,px,py,span);
 else troopPose(i,f,d,px,py,span)
}

// Check nearby creatures only. Frozen bodies and charging enemies hold their line.
// A light sideways bias keeps a pursuing pack from collapsing into a single sprite.
const occupied=new Map(),buckets=[];
function spreadPack(dt){
 for(const b of occupied.values()){b.length=0;buckets.push(b)}occupied.clear();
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
  if(!batch)occupied.set(key,batch=buckets.pop()||[]);
  batch.push(m)
 }
}
