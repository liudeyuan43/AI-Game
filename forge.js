const isClose=i=>i===4||i>=8&&i<=13||i>=22&&i<=24;
const rankOf=i=>{const n=['run','stats','pause','between','ready','level','bench','buddy'].includes(state)?combatRank(i):levelOf('w'+i);return n>=12?3:n>=10?2:n>=5?1:0};
const evolutions=[
 ['穿透一个目标','命中溅射','穿透后分裂星火'],
 ['弹射次数 +2','电击麻痹','弹射末端雷暴'],
 ['冰环范围 +45','冰封加深 0.7 秒','冰爆后追加冰锥'],
 ['爆炸半径 +32','留下熔池','追加两颗卫星弹'],
 ['第四枚光刃','轨道加速 35%','第五刃并冻结'],
 ['光束加宽','余光定身','分叉成三束'],
 ['双发齐射','命中震爆','贯穿并引发电弧'],
 ['引力场扩大 35','吸力倍增','消散时坍缩爆炸'],
 ['挥斩距离 +32','斩出剑气','挥出三道贯穿剑气'],
 ['震地范围 +30','延长眩晕','落锤召唤四方雷震'],
 ['突刺距离 +50','双倍刺击宽度','反向追加一枪'],
 ['斩杀线升至 52%','拉近周围小怪','斩杀释放血环'],
 ['远钩距离 +35','收割附带缓冻','背后也能收割'],
 ['双爪撕裂第三击','突进斩范围 +40','追加追踪血爪'],
 ['一箭贯穿三敌','双箭并射','命中碎裂冰晶'],
 ['共鸣多传两敌','声波震晕','回声以目标为中心爆发']
];
function evolveInfo(i){
 return '<div class="evo">'+evolutions[i].map((d,j)=>'<div class="'+(j<rankOf(i)?'lit':'')+'">'+modelIcon(i,j+1)+'<span>+'+[5,10,12][j]+'<br>'+d+'</span></div>').join('')+'</div>'
}
// Shared outline, bevel and emissive inlay for the combat rig and inventory.
const forms=[
 ['M-8 -6H15L20 -4H32V4H16L11 8H3L0 4H-8Z','M-5 -4H14L23 0H-4Z','M3 -2H15V2H3ZM26 -6H30V6H26Z'],
 ['M-6 -3H12L19 -11L34 -8L19 -4V4L34 8L19 11L12 3H-6Z','M2 -2L18 -9L30 -8L16 -5L11 1Z','M14 0L23 -4L33 0L23 4Z'],
 ['M-7 -2H16L25 -12L36 0L25 12L16 2H-7Z','M11 0L25 -10L22 0L25 10Z','M24 -8L34 0L24 8L20 0Z'],
 ['M-4 -5L5 -8H25L31 -5V5L24 8H6L-4 5Z','M1 -5H29L20 0H1Z','M5 -7H9V7H5ZM13 -7H17V7H13ZM24 -8H28V8H24Z'],
 ['M-5 -2H10L26 -14L21 -6L34 3L26 2L13 14L18 5L9 2H-5Z','M9 1L25 -12L17 0L13 10Z','M14 0L21 -4L25 0L20 5Z'],
 ['M-6 -4H6L17 -8L36 -3L29 0L36 3L17 8L6 4H-6Z','M1 -2L17 -7L34 -3L14 -2Z','M5 0L18 -3L36 0L18 3Z'],
 ['M-3 -3H5L14 -13H27L21 -6L33 0L21 6L27 13H14L5 3H-3Z','M2 0L16 -12H24L17 -4L32 0Z','M12 0L18 -5L27 0L18 5Z'],
 ['M-8 -2H12Q17 -20 33 -8Q20 -12 18 0Q20 12 33 8Q17 20 12 2H-8Z','M4 -1L18 -9L13 0Z','M19 0Q25 -14 33 0Q25 14 19 0Z'],
 ['M-8 -2H6L3 -9L12 -5L32 -4L43 -1L32 4L12 5L3 9L6 2H-8Z','M8 0L13 -4L41 -1L14 2Z','M11 0L14 -2L39 -1L15 3Z'],
 ['M-8 -2H15V-12L20 -15H29L33 -11V11L29 15H20L15 12V2H-8Z','M17 -10L31 -12V0L17 3Z','M16 -11H32V-7H16ZM16 7H32V11H16ZM19 0L24 -5L29 0L24 5Z'],
 ['M-9 -2H21L18 -7L46 0L18 7L21 2H-9Z','M21 -5L45 0H11Z','M23 0L26 -3L44 0L26 3Z'],
 ['M-8 -2H18L11 -14Q23 -10 32 -16L29 0L32 16Q23 10 11 14L18 2H-8Z','M15 -12L31 -14L23 2L19 9Z','M11 -14Q23 -10 32 -16L28 -10H16ZM11 14Q23 10 32 16L28 10H16Z'],
 ['M-8 -2H23L30 -9Q38 9 8 21L19 6L21 2H-8Z','M20 1L30 -7L27 7L11 19Z','M30 -9Q38 9 8 21Q30 8 30 -9Z'],
 ['M-5 -7H9L32 -12L15 -3L38 0L15 3L32 12L9 7H-5Z','M0 -6L31 -11L9 -3L36 0H0Z','M4 0L10 -3L37 0L10 3Z'],
 ['M-5 -2H14Q16 -13 5 -20Q24 -15 21 -3L37 0L21 3Q24 15 5 20Q16 13 14 2H-5Z','M6 -19L19 -9L19 10L6 19L14 6V-6Z','M0 0L25 -2L25 -5L37 0L25 5L25 2Z'],
 ['M-6 -2H11Q15 -8 22 -8L31 -14V14L22 8Q15 8 11 2H-6Z','M9 -1L29 -11V-4L16 3Z','M26 -11L31 -14V14L26 11ZM12 0L18 -6L22 0L18 6Z']
];
const armCache=new Map();
function forged(i,q){
 const key=i*4+q;
 if(armCache.has(key))return armCache.get(key);
 const el=document.createElement('canvas');el.width=288;el.height=224;
 const g=el.getContext('2d'),c=weapons[i][3];
 g.translate(72,112);g.scale(4,4);
 const path=(d,fill,edge,w=1)=>{const p=new Path2D(d);g.fillStyle=fill;g.fill(p);if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke(p)}};
 g.lineJoin='round';
 if(q){g.shadowColor=c;g.shadowBlur=q*4}
 if(q>=2)path('M0 -6L-9 -15L16 -8L21 -5L4 -3ZM0 6L-9 15L16 8L21 5L4 3Z',q===3?'#ffe29a':'#597a9c',c);
 if(q===3)path('M6 -13L26 -18L15 -11ZM6 13L26 18L15 11Z','#ffffff',c);
 const [base,edge,core]=forms[i];
 path(base,[c+'42','#354f72','#4f5982','#894921'][q],'#101628',2.6);
 path(base,'transparent',q?c:c+'bc',1);
 path(edge,['#8b979e','#b6d5f0','#fff','#ffeaa6'][q]);path(core,q===3?'#fff':q?c:c+'ee',q?c:null);
 if(q)path('M-4 0L1 -5L6 0L1 5Z',q===3?'#fff':c,'#362753',1);
 if(q===3)path('M-6 0H10M1 -9V9','transparent','#fff',1.2);
 armCache.set(key,el);return el
}
function modelIcon(i,q=rankOf(i)){
 const el=forged(i,q);
 if(!el.uri)el.uri=el.toDataURL();
 return '<i class="artIcon shaped" style="background-image:url('+el.uri+');background-size:117% auto;background-position:center;background-repeat:no-repeat;transform:rotate(-32deg)"></i>'
}
function paintArm(g,i,a,x,y,scale,q){
 const c=Math.cos(a),s=Math.sin(a);
 g.save();g.translate(x+17*c-5*s,y-8+.56*(17*s+5*c));
 g.rotate(Math.atan2(.56*s,c));const size=scale*(isClose(i)?.97:.85)*(1+q*.08);
 g.scale(size*Math.hypot(c,.7*s),size);g.drawImage(forged(i,q),-18,-28,72,56);g.restore()
}
function sparkShot(i,p,a,c,n,pierce=0){
 if(shots.length>270)return;
 shots.push({kind:i,x:p.x+Math.cos(a)*16,y:p.y+Math.sin(a)*16,vx:Math.cos(a)*740,vy:Math.sin(a)*740,d:i===8?.42:1.12,n,c,pierce,q:rankOf(i)})
}
function strikeShot(s,m){
 if(s.past?.includes(m.uid))return false;
 const q=s.q||0,i=s.kind;
 hit(m,s.n,s.c,i===8);
 if(q>=2&&(i===0||i===6))area(m,i===0?35:45,s.n*.16,s.c);
 if(q===3){
  if(i===0||i===14){
   area(m,i===14?67:41,s.n*.21,s.c,i===14?.7:0);
   for(let j=0;j<4;j++)effect('spark',m.x,m.y,s.c,.21,4,Math.sin(j*1.57)*140,Math.cos(j*1.57)*140)
  }
  if(i===6){const v=nearest(m,new Set([m]));if(v&&dist(v,m)<160){discharge(m,v);hit(v,s.n*.38,s.c)}}
 }
 if(accents.length<(quality?10:20)){
  if(i===14||i===2)flare(2,m,22,s.c,0,.16);
  else if(i===6)flare(6,m,19,s.c,Math.atan2(s.vy,s.vx),.13);
  else flare(8,m,28,s.c,Math.atan2(s.vy,s.vx)+.5,.115)
 }
 if(!s.pierce){s.d=0;return true}
 if(!s.past)s.past=[];
 if(!m.uid)m.uid=P.uid=(P.uid||0)+1;
 s.past.push(m.uid);s.pierce--;return false
}
function newArm(i,a,l,q,m,c,power,origin=P){
 if(i===14){
  for(const off of q>=2?[-.053,.053]:[0])sparkShot(i,origin,a+off,c,57*power,q?2:0);
  flare(14,origin,129,c,a,.26);
 }else if(i===15){
  const targets=mobs.filter(x=>x.hp>0&&dist(x,m)<185).sort((a,b)=>dist(a,m)-dist(b,m)).slice(0,(q?5:3)+l);
  flare(15,m,185,c,0,.6);
  for(const u of targets){beam(m,u,c);hit(u,50*power,c);if(q>=2&&u!==boss)u.ice=Math.max(.66,u.ice)}
  if(q===3)area(m,172,24*power,c);
  
 }else{
  const hook=i===12,r=(hook?138+(q?35:0):97+(q>=2?40:0))+l*7;
  flare(i,origin,r,c,a,hook?.38:.27);
  for(const u of mobs){
   const dx=u.x-origin.x,dy=u.y-origin.y,d=Math.hypot(dx,dy);
   if(d>r+u.z*.3||(!(hook&&q===3)&&dx*Math.cos(a)+dy*Math.sin(a)<d*(hook?-.13:.24)))continue;
   if(hook&&u!==boss){u.x-=dx*.26;u.y-=dy*.26;if(q>=2)u.ice=Math.max(.62,u.ice)}
   for(let j=0;j<(hook?1:q?3:2);j++)hit(u,(hook?62:32)*power,c,true)
  }
  if(!hook&&q===3){
   const v=nearest(origin);if(v){flare(13,v,58,c,a+1,.28);hit(v,54*power,c,true)}
  }
  
 }
}
function extraAccent(i,r,c,u,k){
 if(i===12){
  ctx.rotate(-1.55+u*3.1);line(10,0,r*.68,0,c,3);
  facet(c,r*.64,-10,r,-22,r*.92,15,r*.56,40,r*.8,12);
  facet('#fff',r,-22,r*.92,15,r*.56,40,r*.87,10)
 }else if(i===13){
  for(let s of [-1,1])for(let j=-1;j<=1;j++){
   const z=j*13,h=r*Math.min(1,u*4);
   facet(c,0,z-40*s,h*.6,z+5,h,z+34*s,h*.6,z-5);line(0,z-40*s,h,z+34*s,'#fff',1.3)
  }
 }else if(i===14){
  for(const s of [-1,1]){
   line(11,0,32,31*s*k,c,2);line(32,31*s*k,4,39*s*k,'#ebfff8',1.6)
  }
  facet(c,34,0,26,-6,15,0,26,6)
 }else{
  for(let j=0;j<3;j++){
   const h=r*(1-k*k)*(1-j*.18);
   circle(0,0,h,j===1?'#fff':c,1.5);ctx.rotate(1.4+u);
   facet(c,h-5,0,h,-10,h+5,0,h,10)
  }
  ctx.rotate(-4.2-3*u);ctx.drawImage(forged(15,rankOf(15)),-29,-26,60,45)
 }
}
function armMotion(j,id,cd,q,c,a){
 const g=P.guns[j];
 if(g){g.start=t;g.heading=groundAngle(Math.cos(a),Math.sin(a));g.span=Math.min(id===9?.54:.39,(g.period||cd)*.86)}
 if(q&&(P.flashAt==null||P.flashAt>t||t-P.flashAt>.12)){
  P.flashAt=t;
  for(let k=0;k<q*2;k++)effect('spark',P.x+32*Math.cos(a),P.y+24*Math.sin(a),k%2?c:'#fff7cb',.18,2+q*.45,115*Math.sin(a+k*2.4),115*Math.cos(a+k*2.4))
 }
}
// Cached per hand. Updating an attack timer only redraws the thin charge bar.
const signatures=['曳光连发','跳跃电弧','冰晶绽放','熔岩喷发','回旋飞刃','棱镜分光','双轨蜂刺','引力星核','流光连斩','地裂冲击','破空突刺','旋斧收割','弯月牵引','交叉爪痕','晶羽穿刺','金铃波纹'];
const palmNames=['右手 · 主武器','左手 · 副武器'];
const panels=[{},{}];
function handBadge(g,j){
 const id=g.i,n=combatRank(id),q=n>=12?3:n>=10?2:n>=5?1:0,c=weapons[id][3],slot=panels[j];
 if(slot.id===id&&slot.n===n&&slot.l===g.l&&slot.role===P.role&&slot.red===bonded(P.role,id))return slot.image;
 const el=slot.image||document.createElement('canvas');el.width=206;el.height=88;
 Object.assign(slot,{id,n,l:g.l,image:el,role:P.role,red:bonded(P.role,id)});
 const p=el.getContext('2d');p.scale(2,2);
 const grad=p.createLinearGradient(0,0,103,44);grad.addColorStop(0,'#192638eb');grad.addColorStop(1,'#060d1bd9');
 p.fillStyle=grad;p.fillRect(0,0,103,44);p.strokeStyle=c+'93';p.strokeRect(.5,.5,102,43);
 p.fillStyle=c+'24';p.fillRect(1,1,37,38);p.fillStyle=c;p.fillRect(1,1,3,13);
 p.save();p.translate(11,26);p.rotate(-.65);p.drawImage(forged(id,q),-12,-18.7,48,37.4);p.restore();
 p.fillStyle=c;p.font='bold 10px sans-serif';p.fillText((j?'左手':'右手')+'  +'+n,41,15);
 p.fillStyle='#fff';p.font='bold 11px sans-serif';p.fillText(slot.red?vows[P.role][2]:weapons[id][0],41,31,60);
 for(let k=0;k<g.l;k++){p.fillStyle=c;p.fillRect(41+11*k,35,9,1.5)}
 return el
}
function handsHUD(){
 const w=Math.min(103,W*.218),h=w*44/103,y=H-Math.max(16,H*.027)-28-h;
 for(let j=0;j<2;j++){
  const g=P.guns[j];if(!g)continue;
  const x=W/2+(j?-w-2:2),k=clamp(1-g.cd/(g.period||weapons[g.i][4]),0,1);
  ctx.drawImage(handBadge(g,j),x,y,w,h);rect(x+1,y+h-3,(w-2)*k,2.5,weapons[g.i][3])
 }
}
