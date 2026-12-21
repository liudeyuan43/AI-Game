// Snapshot both patterns and threat at the start of each wave. No mid-fight rubber band.
function threatStart(){
 const depth=pressure(),ramp=clamp((depth-5)/14,0,1);
 const kit=P.guns.reduce((sum,g)=>sum+g.l,0);
 const estimate=(.45*P.atk+.35*P.rate+.2*(1+P.crit))*Math.sqrt(kit/6);
 const expected=1.45+Math.min(40,depth)*.115;
 const scale=clamp(estimate/expected,.7,1.65);
 P.threat={turn:0,cd:depth<6?5.5:3.7,fields:[],anchorX:P.x,anchorY:P.y,still:0,
  hp:1+ramp*(scale*.52+.12),damage:1+ramp*(.08+.18*(scale-1)),healing:P.max*.09,
  ramp,volley:0};
}
function formation(){
 const a=P.threat;
 if(!a||!a.ramp||P.role===5)return;
 // Marked outriders can finish their first cast before the rest of the pack dies.
 const n=pressure()>=25?3:2;
 for(let j=0;j<n;j++){
  const angle=j*TAU/n+t*.82;
  const i=rare.length?rare:wild;
  const m=addMob(pick(i),P.x+Math.cos(angle)*232,P.y+Math.sin(angle)*232);
  m.elite=true;m.cd=.4;m.hp=m.max*=1.8;m.ward=1.12;m.z*=1.14
 }
}
function hostilePattern(){
 const p=P.threat,d=pressure(),b=boss&&boss.hp>0?boss:null;
 const elite=mobs.find(m=>m.elite&&m.hp>0);
 const host=b||elite||nearest(P);
 if(!host)return;
 const phase=b?(b.final?b.phaseNo-1:b.hp<=b.max*.5?1:0):0;
 const i=p.turn++,type=(b?b.i+phase*2+i:(P.location*2+i))%6;
 const x=P.x,y=P.y,angle=Math.atan2(y-host.y,x-host.x);
 const delay=(b?1.44:1.55)-.32*heat()-.09*phase;
 const power=(b?.22:.17)+heat()*.05+phase*.012;
 const add=(kind,x,y,r,dir=0,extra=0,inner=0)=>{
  p.fields.push({kind,x,y,r,dir,inner,life:delay+extra,span:delay+extra,power})
 };
 const lane=(a,r=29,dt=0,offset=0)=>add(0,x-offset*Math.sin(a),y+offset*Math.cos(a),r,a,dt);
 const ring=(x,y,r,dt=0,inner=0)=>add(1,x,y,r,0,dt,inner);
 const rapid=!!b||d>=21;
 switch(type){
  case 0: // sweeping parallel lanes, retreat along the strip or cross it
   lane(angle,32);
   if(rapid){lane(angle,26,.4,122);lane(angle,26,.85,-122)}break;
  case 1: // safe eye, then collapse the center
   ring(x,y,155,0,53);ring(x,y,70,.88);break;
  case 2: // scissor strike
   lane(angle,28);lane(angle+PI/2,28,rapid?0:.65);break;
  case 3: // strike where the player was headed
   for(let j=0;j<(rapid?4:3);j++){
    const dir=Math.hypot(P.vx,P.vy)>40?Math.atan2(P.vy,P.vx):angle;
    ring(x+Math.cos(dir)*j*76,y+Math.sin(dir)*j*76,51,.28*j)
   }break;
  case 4: // fan with open wedges
   for(let j=0;j<3;j++)lane(angle+j*PI/3,20,.43*j);
   break;
  case 5:
   ring(x,y,72);if(rapid)for(let j=0;j<5;j++)ring(x+Math.cos(angle+j*TAU/5)*147,y+Math.sin(angle+j*TAU/5)*147,46,.65);break
 }
 if(b&&d>=15){
  const n=b.big?12:8;
  for(let j=1;j<n;j++)nasty(b,angle+TAU*j/n,100+phase*29)
 }
 if(d>=20&&i%3===1&&Math.hypot(P.vx,P.vy)>70){
  // Lock the telegraph now. Changing heading or speed evades it.
  const a=Math.atan2(P.vy,P.vx),w=clamp(p.rotation||0,-2,2),u=w*delay*.5;
  const reach=Math.min(245,Math.hypot(P.vx,P.vy)*delay)*(Math.abs(u)<.01?1:Math.sin(u)/u);
  ring(x+reach*Math.cos(a+u),y+reach*Math.sin(a+u),62)
 }
 if(pressure()>=20&&p.still>2.6){
  // Give a clear escape window, even for a stationary character inside a fortress.
  ring(x,y,85,1.58)
 }
 effect('ring',host.x,host.y,'#ff7a57',.38,host.z*.82);beep(b?139:235,.18,'triangle',.052,88);
}
function dangerStep(dt){
 if(!P.threat)threatStart();
 const a=P.threat;
 if(P.role===5)return;
 if(Math.hypot(P.vx,P.vy)>60){
  const dir=Math.atan2(P.vy,P.vx),change=dir-(a.heading??dir);
  a.rotation=(a.rotation||0)*.86+.14*clamp(Math.atan2(Math.sin(change),Math.cos(change))/Math.max(.001,dt),-3,3);
  a.heading=dir
 }else a.rotation=0;
 if(Math.hypot(P.x-a.anchorX,P.y-a.anchorY)>58){a.still=0;a.anchorX=P.x;a.anchorY=P.y}
 else a.still+=dt;
 a.healing=Math.min(P.max*.1,a.healing+dt*P.max*(.010-.005*heat()));
 if(pressure()<=5&&!boss)return;
 if((a.cd-=dt)<=0){
  if(pressure()>5&&a.turn%2===0&&!boss&&mobs.length<204)formation();
  hostilePattern();
  a.cd=boss?(boss.hp<boss.max*.5?2.72:3.35):4.9-1.55*heat()-(a.still>3?.8:0)
 }
 for(const q of a.fields){
  q.life-=dt;
  if(q.life>0||q.struck)continue;
  q.struck=true;
  const dx=P.x-q.x,dy=P.y-q.y,r=Math.hypot(dx,dy);
  const inside=q.kind?r<=q.r&&r>=q.inner:Math.abs(dy*Math.cos(q.dir)-dx*Math.sin(q.dir))<=q.r;
  if(inside){
   const old=P.hp,amount=P.max*q.power*(.55+.45*a.ramp);
   hurt(amount,false,true);
   if(P.hp<old){scorch=2.65;effect('text',P.x,P.y-49,'#ffab70',.68,'灼伤 · 恢复降低')}
  }else if(P.dashing>0&&P.echo>=8)heal(3,true);
 }
 a.fields=a.fields.filter(q=>q.life>-.21)
}
function paintDanger(){
 const a=P.threat;
 if(!a)return;
 for(const m of mobs)if(m.ward>0)circle(m.x,m.y,m.z*.54,'#ffb75d',2);
 const length=Math.hypot(W,H)/S+400;
 for(const q of a.fields){
  const pct=clamp(1-q.life/q.span,0,1),hit=q.life<=0;
  ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.dir);
  ctx.strokeStyle=hit?'#fff3ad':q.life<.36?'#ffed8d':'#ff785c';
  ctx.lineWidth=hit?4:1.8;ctx.fillStyle=hit?'#ff753cb3':'rgba(240,54,48,'+(.12+.19*pct)+')';
  ctx.beginPath();
  if(q.kind){
   ctx.arc(0,0,q.r,0,TAU);
   if(q.inner){ctx.moveTo(q.inner,0);ctx.arc(0,0,q.inner,0,TAU,true)}
  }else ctx.rect(-length,-q.r,2*length,2*q.r);
  ctx.fill('evenodd');ctx.stroke();
  ctx.strokeStyle='#fff8cd';ctx.lineWidth=hit?5:1.35;
  if(!hit)ctx.setLineDash([7,5]);
  ctx.beginPath();
  if(q.kind)ctx.arc(0,0,q.r-(q.r-q.inner)*pct,0,TAU);
  else for(const side of [-1,1]){ctx.moveTo(-length,side*q.r*(1-pct));ctx.lineTo(length,side*q.r*(1-pct))}
  ctx.stroke();ctx.restore()
 }
}
