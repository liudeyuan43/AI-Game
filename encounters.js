const kits=[
 ['先锋',0,8,'自动速射，近身拔刀'],
 ['雷霜',1,2,'先冻住怪群，再连锁放电'],
 ['天火',3,7,'聚拢敌群，集中引爆'],
 ['疾风',4,11,'贴身游走，让旋刃收割'],
 ['穿星',5,10,'拉怪成排，一击贯穿'],
 ['铁翼',6,9,'僚机追击，重锤解围']
];
function armory(){
 state='armory';
 show(heading('开局装备')+'<div class="kits">'+kits.map(([name,i,j,desc],k)=>btn('kit'+k,
 '<strong style="color:'+weapons[i][3]+'">'+icon(weapons[i][2])+name+'</strong><b>'+weapons[i][0]+' · '+weapons[j][0]+'</b><small>'+desc+'</small>',k===(meta.kit||0)?'selected':'')).join('')+'</div><small>选择一套直接装备，下次开局也会保留你的选择。</small>');
 on('close',home);kits.forEach((_,k)=>on('kit'+k,()=>{meta.kit=k;save();home()}))
}
const trials=['依次触碰星晶','击破紫冠猎物','追上流星','跟随蓝圈'];
const powers=['万雷齐鸣','熔星雨','冰川脉冲','棱镜风暴'];
const skillHues=['#67edff','#ffa458','#93caff','#ff96dc'];
let eventRun;
function resetEvent(){
 accents=[];
 if(P.seed==null)P.seed=Math.floor(Math.random()*999999);
 const n=(wave-1)-Math.floor((wave-1)/5),j=n%4;
 const type=(P.seed+[0,2,1,3][j]+Math.floor(n/4)*2)%4;
 eventRun={type,prize:(Math.floor(P.seed/7)+n+Math.floor(n/4))%4,at:wave===1?7:6+(P.seed+wave*11)%10,
  danger:[],hazard:3,active:false,done:P.final||wave%5===0,progress:0,cd:0,boost:0,points:[]};
}
function nearSite(o,r,a){
 const s={x:o.x+r*Math.cos(a),y:o.y+r*Math.sin(a),z:115};
 keepInside(s);
 if(dist(o,s)<r*.66){s.x=o.x-r*Math.cos(a);s.y=o.y-r*Math.sin(a);keepInside(s)}
 if(dist(o,s)<r*.55){s.x=o.x-Math.sign(o.x||1)*r*.75;s.y=o.y-Math.sign(o.y||1)*r*.65;keepInside(s)}
 return s
}
function launchEvent(e){
 e.active=true;e.time=18;
 const a=P.seed+wave*2.4;
 if(e.type===0){
  let p=P;for(let i=0;i<4;i++){p=nearSite(p,157,a+i*1.42);e.points.push(p)}
 }else if(e.type===1){
  for(let i=0;i<3;i++){
   const p=nearSite(P,205+i*40,a+i*TAU/3),m=addMob([2,6,9][i],p.x,p.y);
   m.z*=1.24;m.elite=true;m.hp=m.max=Math.max(180,m.max*5)*Math.min(13,1+wave*.36);e.points.push(m)
  }
 }else{
  e.center=nearSite(P,180,a);
  e.points=[{...e.center}]
 }
 sfx('reward',.24,.1,1.45)
}
function claimEvent(e){
 e.done=true;e.active=false;e.points=[];parts+=16+wave;
 P.charge=e.prize;
 toast('零件 +'+(16+wave)+' · 闪避释放「'+powers[P.charge]+'」');
 sfx('reward',.58);effect('ring',P.x,P.y,skillHues[P.charge],.45,149)
}
function releasePower(){
 if(P.charge==null||eventRun.boost>0)return;
 const e=eventRun;e.power=P.charge;P.charge=null;e.boost=12;e.cd=0;
 sfx('reward',.54,0,1.25);effect('ring',P.x,P.y,skillHues[e.power],.52,220)
}
function powerTick(e,dt){
 if(e.boost<=0)return;
 e.boost-=dt;e.cd-=dt;
 if(e.cd>0)return;
 let m=nearest(P);if(!m)return;
 const i=e.power,c=skillHues[i],power=1+Math.min(10,wave*.23);
 e.cd=[.44,.67,1.32,.66][i];
 if(i===0){
  let origin=P,used=new Set();
  for(let n=0;m&&n<7;n++){used.add(m);discharge(origin,m);hit(m,55*power,c);origin=m;m=nearest(origin,used)}
  sfx('arc',.26,.25)
 }else if(i===1){
  for(let n=0;n<3&&m;n++){
   flare(3,m,96,c,0,.4);area(m,96,75*power,c);m=nearest(P)
  }
  sfx('blast',.32,.25)
 }else if(i===2){
  flare(2,P,244,c,0,.55);area(P,244,150*power,c,1.1);sfx('break',.24,.25,1.34)
 }else{
  const a=Math.atan2(m.y-P.y,m.x-P.x);
  for(let j=0;j<6;j++)flare(5,P,1,c,a+j*PI/3,.25);
  for(let u of mobs){
   let b=Math.atan2(u.y-P.y,u.x-P.x)-a;
   if(dist(P,u)<620&&Math.abs(Math.sin(3*b))*dist(P,u)<105)hit(u,95*power,c)
  }
  sfx('arc',.25,.2,.78)
 }
}
function trialTick(dt){
 accents=accents.filter(v=>t-v.start<v.d);
 const e=eventRun;
 hazardTick(dt);powerTick(e,dt);
 if(e.done)return;
 if(!e.active){
  if(t>=e.at&&left>19&&!outpost.hold&&P.charge==null)launchEvent(e);
  return
 }
 if(outpost.hold)return;
 e.time-=dt;
 if(e.time<=0){e.active=false;e.done=true;e.points=[];return}
 const p=e.points[0];
 if(e.type===1){
  e.points=e.points.filter(m=>m.hp>0);e.progress=3-e.points.length;
  if(!e.points.length)claimEvent(e)
 }else{
  if(e.type>=2){
   const a=(18-e.time)*(e.type===2?1.22:.64),r=e.type===2?122:102;
   p.x=e.center.x+r*Math.sin(a);p.y=e.center.y+r*.85*Math.sin(2*a);keepInside(p)
  }
  if(e.type===3){
   if(dist(P,p)<76)e.progress+=dt;
   if(e.progress>=5)claimEvent(e)
  }else if(dist(P,p)<36){
   e.progress++;effect('ring',p.x,p.y,'#76faff',.29,65);
   if(e.type===0)e.points.shift();
   else e.center=nearSite(P,238,t*4);
   if(e.progress>=(e.type===0?4:2))claimEvent(e);
   else sfx('reward',.3,.1,1+.16*e.progress)
  }
 }
}
function paintTrial(){
 const e=eventRun;
 if(!e.active||outpost.hold)return;
 for(const [j,q] of e.points.entries()){
  if(e.type!==1&&j>0)continue;
  const color=e.type===1?'#f396ff':'#65faff';
  ctx.save();ctx.translate(q.x,q.y);
  const r=e.type===3?76:e.type===1?q.z*.67:29;
  circle(0,0,r,color+'22');circle(0,0,r,color,1.7);
  for(let i=0;i<4;i++){
   ctx.beginPath();ctx.arc(0,0,r+4,t*2+i*PI/2,t*2+.49+i*PI/2);ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke()
  }
  if(e.type===3){
   ctx.beginPath();ctx.arc(0,0,r-6,-PI/2,-PI/2+TAU*e.progress/5);ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke()
  }else if(e.type===1){
   ctx.translate(0,-r-16);
   facet(color,-13,-6,-5,0,0,-11,6,0,13,-6,9,6,-9,6)
  }else{
   ctx.translate(0,Math.sin(t*5)*4);light(ctx,0,0,36,'#00dcff');
   if(e.type===0){
    facet('#2588e5',0,-21,14,-4,0,19,-14,-4);
    facet('#ceffff',0,-21,2,-4,0,19,-14,-4);facet('#fff',0,-21,14,-4,2,-4)
   }else{
    for(let i=0;i<5;i++){ctx.rotate(TAU/5);facet('#fff4b4',0,-20,7,3,-7,3)}
   }
  }
  ctx.restore()
 }
 // A short directional pointer keeps distant targets reachable on portrait screens.
 let q=e.points.reduce((a,b)=>dist(a,P)<dist(b,P)?a:b);
 if(dist(q,P)>99){
  ctx.save();ctx.translate(P.x,P.y);ctx.rotate(Math.atan2(q.y-P.y,q.x-P.x));
  facet('#051326',85,0,61,-12,64,0,61,12);
  facet(e.type===1?'#fb97ff':'#78ffff',82,0,63,-9,68,0,63,9);ctx.restore()
 }
}
function trialHUD(){
 const e=eventRun;
 if(!$('toast').hidden||outpost.hold)return;
 let msg='',c='#87f5ff';
 if(e.active){
  let count=e.type===3?e.progress.toFixed(1)+'/5秒':e.progress+'/'+[4,3,2][e.type];
  msg=trials[e.type]+' '+count+'  ·  '+Math.ceil(e.time)+'s';
  if(e.type===1)c='#f7acff'
 }else if(e.boost>0){msg=powers[e.power]+'  '+e.boost.toFixed(1)+'s';c=skillHues[e.power]}
 else if(P.charge!=null){msg='闪避释放 · '+powers[P.charge];c=skillHues[P.charge]}
 if(!msg)return;
 const y=H>490?H*.76:H-64;
 const w=Math.min(W*.58,210);
 rect((W-w)/2,y-16,w,25,'#061126e8');text(msg,W/2,y+1,Math.min(13,w/15.3),c);
 if(e.active||e.boost>0)rect((W-w)/2,y+9,w*(e.active?e.time/18:e.boost/12),2,c)
}

// Optional one-wave wager. The next checkpoint records the exact modifier and unused upgrades.
const risks=['追踪落雷','交叉弹幕','猎群突袭'];
function riskOffer(){
 if(completedRoute()||(wave+1)%5===0)return '';
 const i=(wave+(P.seed||0))%3;
 return btn('risk',(P.wager!=null?'✓ 已加码':'＋ 加码')+' · '+risks[i]+'　过关任选武器升 1 阶',P.wager!=null?'riskOn':'riskOff')
}
function forgeOffer(){
 return P.stamps?btn('forge','◆  免费升阶 ×'+P.stamps+'　选择武器','forgeBtn'):''
}
function bindOffers(){
 if($('risk'))on('risk',()=>{P.wager=P.wager!=null?null:(wave+(P.seed||0))%3;market()});
 if($('forge'))on('forge',()=>{
  const items=P.guns.map((g,j)=>g.l<5?btn('up'+j,weapons[g.i][0]+'　'+g.l+' 阶 → '+(g.l+1)+' 阶','item'):'').join('');
  show(heading('刘德元的改装台')+'<small>升阶券 ×'+P.stamps+' · 本局有效，可留到以后使用</small>'+(items||'<p>当前武器已全部满阶。</p>')+btn('cash','兑换 '+(30+wave*3)+' 零件'));
  on('close',market);
  on('cash',()=>{parts+=30+wave*3;P.stamps--;market()});
  P.guns.forEach((g,j)=>{if(g.l<5)on('up'+j,()=>{
   g.l++;P.stamps--;market();syncSkills();sfx('reward',.48)
  })})
 })
}
function hazardTick(dt){
 if(P.wager==null)return;
 const e=eventRun;
 e.hazard-=dt;
 for(let h of e.danger){
  h.life-=dt;
  if(h.life<=0){
   if(h.barrage){
    for(let j=-2;j<=2;j++)nasty(h,h.angle+j*.19,155);
    sfx('arc',.31)
   }else{
    if(dist(h,P)<h.r)hurt(.17*P.max);
    effect('ring',h.x,h.y,'#ff5644',.3,h.r);sfx('blast',.29,.15,1.4)
   }
  }
 }
 e.danger=e.danger.filter(h=>h.life>0);
 if(e.hazard>0||left<2)return;
 e.hazard=[3.3,4.6,5.1][P.wager];
 const a=t+(P.seed||0);
 if(P.wager===0){
  for(let j=-1;j<=1;j++)e.danger.push({x:P.x+115*Math.cos(a)*j,y:P.y+115*Math.sin(a)*j,life:1.22,r:65})
 }else if(P.wager===1){
  for(let j=0;j<2;j++){
   const h=nearSite(P,184,a+j*PI*.58);
   Object.assign(h,{b:P.max*.095,angle:Math.atan2(P.y-h.y,P.x-h.x),r:16,life:1.22,barrage:true});
   e.danger.push(h)
  }
 }else{
  for(let j=0;j<7&&mobs.length<225;j++){
   const p=nearSite(P,228,a+j*TAU/7),m=addMob(j%2?8:1,p.x,p.y);
   m.hp=m.max*=6+wave*.63;m.v*=1.9;m.z*=1.33;m.elite=true
  }
  effect('text',P.x,P.y-52,'#ff9d69',.85,'猎群突袭')
 }
}
function showHazards(){
 for(let h of eventRun.danger){
  const k=1-h.life/1.22;
  circle(h.x,h.y,h.r,'#ff202c45');circle(h.x,h.y,h.r,'#ff5c50',2);
  circle(h.x,h.y,h.r*k,'#ffe1a3',2);
  if(h.barrage)for(let j=-2;j<=2;j++){
   const a=h.angle+j*.19;
   line(h.x,h.y,h.x+250*Math.cos(a),h.y+250*Math.sin(a),'#ff414182',1.8)
  }
  if(k>.6)text('!',h.x,h.y+7,20,'#fff')
 }
}
