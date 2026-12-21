// Keep each found grade. The original highest-grade index remains compatible with 1.9.3.
const rig=meta.rig||(meta.rig={items:Array(12).fill(-1),wear:[-1,-1,-1],amp:[0,0,0],dust:0,focus:0,pity:0});
while(rig.items.length<15)rig.items.push(-1);
if(!rig.collected)rig.collected=rig.items.map(q=>q<0?0:1<<q);
if(!rig.equippedGrade)rig.equippedGrade=[-1,-1,-1];
const ownsGrade=(id,q)=>q>=0&&(q===rig.items[id]||!!(rig.collected[id]&(1<<q)));
function wornGrade(k){
 const id=rig.wear[k],q=rig.equippedGrade[k];
 return id<0?-1:ownsGrade(id,q)?q:rig.items[id]
}
const suits=[
 ['天使誓约','burst','#ffcf69','暴击 +5%','圣剑齐落'],
 ['铁壁卫队','heart','#61e1c2','减伤 +6%','六棱护盾反震'],
 ['雷霆行者','bolt','#93bcff','伤害 +8%','连锁雷狱'],
 ['赤焰军团','dash','#ff846a','移速 +6%','赤焰星坠'],
 ['永夜鸦群','ring','#d4a2ff','暴击 +4%，移速 +4%','鸦群索敌']
];
const variants=[
 ['白羽侍从','银翼骑士','晨星神谕','天使誓约'],
 ['边境哨卫','动力重装','翠晶古树','铁壁卫队'],
 ['蓝电疾跑','风暴技师','紫电影忍','雷霆行者'],
 ['荒火游侠','熔炉督军','不死火凰','赤焰军团'],
 ['暮色斥候','月影刺客','星夜秘仪','永夜鸦群']
];
function suitStory(i,q){
 return ['每 '+(10-q)+' 秒落下 '+(5+q*2)+' 柄圣剑，打击全屏敌人',
  '每 '+(13-q)+' 秒格挡一次并触发盾击，范围 '+(120+q*25)+'，半血以下再减伤 10%',
  '每 '+(7-q)+' 秒连锁至多 '+(6+q*3)+' 个目标，定身小怪 0.7 秒',
  '每 '+(9-q)+' 秒召唤 '+(2+q)+' 枚火陨石。伤害 +15%，30 连斩后再加 25%',
  '每 '+(8-q)+' 秒放出 '+(3+q)+' 只影鸦，优先追击首领，敌人血量低于 35% 时增伤 15%'][i]
}
const ranks=['白','绿','粉','黄','红'],inks=['#f0f5ff','#67ef9d','#ff9ede','#ffdb53','#ff5a54'];
const fittings=['护腕','胸甲','战靴'],stats=['伤害','减伤','移速'],baseStats=[[4,7,11,16,23],[3,5,8,11,15],[2,3,5,7,10]];
function valueOfGear(id,q=rig.items[id]){
 const k=id%3;
 return q<0?0:baseStats[k][q]+rig.amp[k]*(k===0?2:1)+armorStep(id)*levelOf('a'+id)
}
function fit(wear=rig.wear,grades=wear.map((id,k)=>id===rig.wear[k]?wornGrade(k):rig.items[id])){
 const valid=wear.map((id,k)=>id>=0&&id%3===k&&ownsGrade(id,grades[k]));
 const count=suits.map((_,i)=>wear.filter((id,k)=>valid[k]&&Math.floor(id/3)===i).length);
 const [a,b,c]=wear.map((id,k)=>valid[k]?valueOfGear(id,grades[k]):0);
 const full=grades.every(q=>q===grades[0])?count.indexOf(3):-1,grade=full<0?0:grades[0],mixed=count.filter(Boolean).length===3;
 return {count,full,grade,mixed,atk:a+(full===2?8:0)+(full===3?15:0)+(mixed?5:0),guard:b+(full===1?6:0),speed:c+(full===3?6:0)+(full===4?4:0),crit:full===0?.05:full===4?.04:0}
}
function reconcileSet(){
 const before=worn;worn=fit();
 if(!P)return;
 if(before.full!==worn.full||before.grade!==worn.grade||P.activeSet!==worn.full+':'+worn.grade){
  wings=-1;aura=false;gearTimer=3;
  P.oathFX=(P.oathFX||[]).filter(f=>f.kind==='seal');
  P.activeSet=worn.full+':'+worn.grade
 }
}
let worn=fit(),gearTimer=0,aura=false,wings=-1,assault=0,scorch=0,raidSide=1;
function dress(){
 worn=fit();P.activeSet=worn.full+":"+worn.grade;P.oathFX=[];gearTimer=3;aura=worn.full===1;wings=-1;assault=6;scorch=0;raidSide=1
}
// One monster roll per wave can succeed. The boss has a separate roll.
function redOdds(w=pressure()){return Math.min(.10,.01+Math.max(0,w-5)*.003)}
function dropGrade(d=pressure(),u=rnd()){
 const p=clamp((d-5)/15,0,1),late=clamp((d-20)/20,0,1);
 const white=.68-.55*p-.08*late,green=.26-.04*p-.12*late,pink=.05+.36*p+.04*late;
 return u<white?0:u<white+green?1:u<white+green+pink?2:3
}
function fieldLoot(m){
 if(P.fieldFound||m.i>=55||P.final)return;
 if(rnd()>=(m.elite?.009:.0007)*(P.wager!=null?1.65:1))return;
 P.fieldFound=true;nextBackup=t;
 armorLoot(m)
}
function rollDrop(){
 const who=P.role,miss=[0,1,2].filter(k=>!(redBag[who]&(1<<k)));
 if(miss.length&&P.redDrop==null&&rnd()<redOdds()){
  const k=pick(miss);redBag[who]|=1<<k;P.redDrop=k;
  P.redNotice='神器入库 · '+vows[who][k+2]+'　点击绑定';
  return '红装 · '+vows[who][k+2]
 }
 const group=rnd()<.25?rig.focus:Math.floor(rand(5)),id=group*3+Math.floor(rand(3)),k=id%3;
 const rank=dropGrade(),upgrade=!ownsGrade(id,rank),gain=produce(1+(upgrade?0:1+Math.floor(rank/2)),'dustFraction',rig);
 if(rig.wear[k]===id)rig.equippedGrade[k]=wornGrade(k);
 rig.dust+=gain;rig.collected[id]|=1<<rank;rig.items[id]=Math.max(rig.items[id],rank);
 const drop=P.latestPiece={id,rank,gain,info:upgrade?'已入包':'已分解',upgrade};
 if(!P.finding||rank>=P.finding.rank)P.finding=drop;
 return ranks[rank]+'装 · '+itemTitles[id]+' '+drop.info
}
function salvage(m=null){
 if(P.lootSettled)return;
 P.lootSettled=true;
 if(wave%5===0||P.final){
  if(rnd()<(wave%10===0||P.final?.86:.68)){if(m)armorLoot(m);else rollDrop()}
 }
}
function prizeLine(){
 const d=P.finding;
 if(!d)return '装备库　'+purse('+'+(P.deposited||0))+'　·　查看背包 〉';
 return armorIcon(d.id,d.rank)+'<span style="color:'+inks[d.rank]+'">'+ranks[d.rank]+' · '+itemTitles[d.id]+'</span> '+d.info+'　晶砂 +'+d.gain+'　'+purse('+'+(P.deposited||0))+' ›'+(d.note?'<small>'+d.note+'</small>':'')
}
function rareFind(){
 const d=P.finding,r=P.redDrop,red=r!=null;
 if(!red&&!(d?.upgrade&&d.rank>=2))return '';
 const name=red?vows[P.role][r+2]:itemTitles[d.id],color=inks[red?4:d.rank];
 const pic=red?artIcon('relicart',P.role*3+r):armorIcon(d.id,d.rank);
 return btn('rareFind',pic+'<span><small>'+(red?'职业神器 · '+redStatus(P.role,r):ranks[d.rank]+'装 · '+d.info)+'</small>'+name+'</span><b>查看 〉</b>','shimmer').replace('<button','<button style="--shine:'+color+'"')
}
function equipmentStep(dt){
 wings-=dt;
 stepOathFX(dt);if(worn.full<0)return;
 if((gearTimer-=dt)>0)return;
 const power=(1+pressure()*.24)*(1+worn.grade*.14);
 if(worn.full===1){aura=true;gearTimer=13-worn.grade;return}
 if(!mobs.length)return;
 if(worn.full===0){
  gearTimer=10-worn.grade;wings=1.05;sfx('blade',.58,0,.75);
  for(const m of mobs.slice())if(Math.abs(m.x-cameraX)<W/(2*S)+m.z*.35&&Math.abs(m.y-cameraY)<H/(2*S)+m.z*.35)hit(m,180*power,'#ffe691',true);
 }else if(worn.full>=3){
  const fire=worn.full===3;
  gearTimer=(fire?9:8)-worn.grade;
  const used=new Set();
  for(let j=0;j<(fire?2:3)+worn.grade;j++){
   const m=!fire&&boss&&boss.hp>0?boss:nearest(P,used)||nearest(P);
   if(!m)break;
   used.add(m);
   P.oathFX.push({kind:fire?'meteor':'raven',x:m.x,y:m.y,sx:fire?m.x-88:P.x,sy:fire?m.y-222:P.y,
    time:-j*.095,d:.52,angle:TAU*j/5,n:(fire?117:88)*power})
  }
 }else{
  gearTimer=7-worn.grade;sfx('arc',.5);
  const used=new Set();let a=P;
  for(let j=0;j<6+worn.grade*3;j++){
   const m=nearest(a,used);if(!m)break;
   used.add(m);discharge(a,m);
   P.oathFX.push({kind:'thunder',x:m.x,y:m.y,time:0,d:.45});hit(m,85*power,'#b7eaff');if(m!==boss)m.ice=Math.max(m.ice,.7);a=m
  }
 }
}
function paintOath(){
 paintOathFX();
 if(worn.full!==0||!(wings>0))return;
 ctx.save();ctx.translate(cameraX,cameraY);ctx.scale(1/S,1/S);
 const L=Math.hypot(W,H)*.56;
 const half=worn.full===0?2+worn.grade:3;
 for(let j=-half;j<=half;j++){
  let u=(1.05-wings-Math.abs(j)*.26/half)/.77;if(u<=0||u>=1)continue;
  ctx.save();ctx.globalAlpha=Math.sin(u*Math.PI)*.9;
  ctx.translate(j*W/(2*half+1),H*(.65-u*1.3));
  ctx.rotate(j*.095+(j%2?-1:1)*(u-.5)*2.45);
  const metal=ctx.createLinearGradient(-14,0,14,0);
  ['#e99027','#fff2a1','#ffffff','#ffd564','#ff942e'].forEach((c,i)=>metal.addColorStop(i/4,c));
  ctx.fillStyle=metal;ctx.shadowColor='#ffbc4d';ctx.shadowBlur=10;
  ctx.beginPath();ctx.moveTo(0,-L);ctx.lineTo(13,-L*.54);ctx.lineTo(10,0);ctx.lineTo(-10,0);ctx.lineTo(-13,-L*.54);ctx.closePath();ctx.fill();
  ctx.fillRect(-4,0,8,50);
  for(let side of [-1,1]){
   ctx.save();ctx.scale(side,1);
   for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(0,7);ctx.quadraticCurveTo(32,8+i*6,62-i*12,-35+i*18);ctx.lineTo(17,-6);ctx.fill()}
   ctx.restore()
  }
  circle(0,0,8,'#7aeaff');ctx.restore()
 }
 ctx.restore()
}
// Flat opening act followed by a smooth ramp. Existing endless scaling takes over at 40.
function heat(){return Math.min(1,Math.max(0,(pressure()-5)/35))}
function siege(dt){
 const f=heat();
 scorch=Math.max(0,scorch-dt);
 if(!f||P.final)return;
 if(boss&&boss.hp>0)boss.reserve=Math.min(.16,boss.reserve+dt/(6+f*6));
 if((assault-=dt)>0)return;
 assault=boss?3.15-f*.6:8.5-f*3.1;
 const radius=56+f*23,delay=1.32-f*.24;
 const caster={b:Math.max(13+f*24,P.max*(boss?.26:.15+f*.05))};
 const blast=(x,y,r)=>markBlast(caster,x,y,r,delay,'sear');
 blast(P.x,P.y,radius);
 const theta=Math.atan2(P.vy,P.vx),reach=clamp(Math.hypot(P.vx,P.vy)*delay*.86,128,242);
 raidSide*=-1;
 if(pressure()>=13){
  const angle=theta+raidSide*1.07;
  blast(P.x+Math.cos(angle)*reach,P.y+Math.sin(angle)*reach,radius);
 }
 if(pressure()>=18){
  const angle=theta-raidSide*1.07;
  blast(P.x+Math.cos(angle)*reach,P.y+Math.sin(angle)*reach,radius);
 }
 if(pressure()>=26)blast(P.x-Math.cos(theta)*124,P.y-Math.sin(theta)*124,radius*.85)
}
function redBurst(role){
 if(!P.oathFX)P.oathFX=[];
 P.oathFX.push({kind:'seal',role,time:0,d:1.6});
 
}
function shieldPulse(){
 const r=120+worn.grade*25;
 if(!P.oathFX)P.oathFX=[];
 P.oathFX.push({kind:'pulse',x:P.x,y:P.y,r,time:0,d:.5});
 area(P,r,78*(1+pressure()*.24),'#87ffc2',.5)
}
function stepOathFX(dt){
 if(!P.oathFX)P.oathFX=[];
 for(const f of P.oathFX){
  f.time+=dt;
  if(!f.n)continue;
  if(f.kind==='raven'){
   const target=boss&&boss.hp>0?boss:nearest(f);
   if(target){f.x=target.x;f.y=target.y}
  }
  if(f.time>=f.d){
   const fire=f.kind==='meteor',color=fire?'#ff983e':'#cd8bff';
   area(f,fire?88:53,f.n,color,fire?.16:0);f.n=0;
   effect('ring',f.x,f.y,color,.36,fire?88:53);sfx(fire?'blast':'cut',.29);
   for(let j=0;j<9;j++)effect('spark',f.x,f.y,color,.37,5,Math.cos(j*2.4)*176,Math.sin(j*2.4)*176)
  }
 }
 P.oathFX=P.oathFX.filter(f=>f.time<f.d)
}
function paintOathFX(){
 if(worn.full===1&&aura){
  ctx.save();ctx.translate(P.x,P.y);ctx.rotate(t*.73);
  for(let j=0;j<6;j++){
   ctx.rotate(PI/3);facet('#4df9bb55',26,-13,31,-15,31,15,26,13);
   line(31,-15,31,15,'#adffed',2);circle(31,0,2.4,'#fff')
  }
  ctx.restore()
 }
 for(const f of P.oathFX||[]){
  if(f.time<0)continue;
  const u=f.time/f.d;
  ctx.save();
  if(f.kind==='pulse'||f.kind==='seal'){
   const special=f.kind==='seal',r=special?58+u*42:22+u*(f.r-22),c=special?crew[f.role][2]:'#65ffb6';
   ctx.translate(special?P.x:f.x,special?P.y:f.y);ctx.rotate(t*1.6);ctx.globalAlpha=1-u;
   circle(0,0,r,c,2);circle(0,0,r*.86,c,1);
   const n=special?5+f.role:6;
   for(let j=0;j<n;j++){
    ctx.rotate(TAU/n);facet(c,r-9,0,r,-5,r+14,0,r,5);
    if(special)line(r,0,r*Math.cos(2*TAU/n),r*Math.sin(2*TAU/n),c,1)
   }
  }else if(f.kind==='thunder'){
   ctx.globalAlpha=1-u;let x=f.x,y=f.y;
   for(let j=1;j<9;j++){
    const nx=f.x+Math.sin(13*t+j*3.9)*17,ny=f.y-j*23;
    line(x,y,nx,ny,'#567cff99',8);line(x,y,nx,ny,'#e9ffff',2);x=nx;y=ny
   }
  }else if(f.kind==='meteor'){
   const x=f.sx+(f.x-f.sx)*u,y=f.sy+(f.y-f.sy)*u;
   circle(f.x,f.y,88*(1-u),'#ffce74',1);
   for(let j=7;j>=0;j--)circle(x-j*5,y-j*12,14-j*1.6,j?'#ff6729a0':'#ffbb42');
   circle(x,y,8,'#fff4ad')
  }else{
   const arc=67*Math.sin(u*PI),x=f.sx*(1-u)+u*f.x+arc*Math.cos(f.angle),y=f.sy*(1-u)+u*f.y+arc*Math.sin(f.angle);
   ctx.translate(x,y);ctx.rotate(Math.atan2(f.y-y,f.x-x));light(ctx,0,0,37,'#bb65ff');
   for(let side of [-1,1]){
    ctx.save();ctx.scale(1,side*(.71+.29*Math.cos(u*24)));
    facet('#cb86ff',9,0,5,16,-18,31,-9,16,-22,20,-14,6,-8,0);
    facet('#33205b',8,0,4,12,-13,24,-5,12,-15,14,-9,4,-6,0);ctx.restore()
   }
   facet('#efe0ff',16,0,-12,6,-22,0,-12,-6)
  }
  ctx.restore()
 }
}
