// Append-only ids keep saved loadouts, compendiums and reinforcement keys stable.
// name, first effect, accent, seconds, power, tier slope, motif, +5/+10/+12, model, facet, light
const frontier=[
 ['烬羽法杖','火羽点燃目标，每半秒灼烧，持续 2 秒','#ff904d',.91,57,.76,'火羽燎原',['引燃周围目标','灼烧延长至 4 秒','引爆已燃目标，追加两倍伤害'],
 'M-11 -2H18L22 -10L32 -15L27 -5L43 0L27 5L32 15L22 10L18 2H-11Z','M-8 -1H20L31 -12L24 -2L39 0H-8Z','M19 0L26 -5L37 0L26 5ZM0 -4H4V4H0Z'],
 ['冰镜法杖','冰镜封锁目标周围，持续 0.8 秒','#6eeaff',1.63,68,.8,'镜雪凝华',['冰镜扩大 38','冰冻延长 0.7 秒','碎镜向六方射出冰晶'],
 'M-11 -2H17L26 -13L41 0L26 13L17 2H-11ZM21 0L27 8L36 0L27 -8Z','M-9 -1H19L26 -12L39 0L26 -7L19 1Z','M21 0L27 -6L33 0L27 6ZM10 0L14 -5L18 0L14 5Z'],
 ['牧魂法杖','汲取目标魂光，命中每 4 次回复 2 生命','#b6ff9a',.86,64,.88,'灵魂虹吸',['再汲取一名敌人','回复提升到 4 点','收割低于 35% 生命的目标时伤害翻倍'],
 'M-10 -2H17Q22 -18 38 -10L29 -7L26 0L29 7L38 10Q22 18 17 2H-10Z','M-7 -1H19Q28 -17 37 -10L29 -9L21 1Z','M29 0Q32 -9 42 0Q32 9 29 0ZM2 -3H6V3H2Z'],
 ['白骨法杖','一列骨刺破土，贯穿直线上的敌人','#f2d7ae',1.12,84,.82,'骸骨地脊',['延长 100 距离','沿途敌人定身','身后同步刺出第二列'],
 'M-11 -2L13 -3L18 -12L27 -8L39 -11L32 -3L38 0L32 3L39 11L27 8L18 12L13 3L-11 2Z','M-9 0L15 -2L18 -10L29 -7L22 -1Z','M21 -6L29 -4L24 -1ZM21 6L29 4L24 1ZM12 0L17 -4L19 0L17 4Z'],
 ['引雷法杖','落雷劈中附近两个目标，优先精英','#91a6ff',1.24,73,.73,'天穹落雷',['额外一道落雷','雷击目标麻痹','雷击引发局部爆炸'],
 'M-11 -2H16L25 -12L22 -4L42 -7L31 3L36 11L19 7L16 2H-11Z','M-10 0L20 -2L22 -8L17 2Z','M15 2L30 -12L27 -3L41 -6L24 11L26 1Z'],
 ['月蚀法杖','月印使目标承受的所有伤害提高 12%，持续 2 秒','#ce95ff',1.4,102,.74,'蚀月之印',['印记扩散 90 范围','持续 4 秒','易伤提升至 26%'],
 'M-11 -2H14Q22 -21 41 -10Q20 0 41 10Q22 21 14 2H-11Z','M-10 0L15 -1Q23 -18 38 -10Q23 -12 21 0Z','M27 0L35 -6L42 0L35 6ZM8 0L12 -5L17 0L12 5Z'],
 ['裂岩拳铠','贴身连击，每第三拳爆发震波','#ffb13e',.38,42,.92,'三重破岩',['拳风加宽','第二拳起触发震波','震波击晕周围敌人'],
 'M-8 -6L6 -7L10 -13L29 -11L36 -4V10L16 13L8 7L-8 6Z','M1 -5L12 -11L29 -9L22 0L7 2Z','M20 -9H24V8H20ZM27 -8H31V7H27ZM6 0L12 -5L17 0L12 5Z'],
 ['回星轮','近战回旋切割，朝面前连续斩击两次','#60e6bf',.84,43,.86,'双星回旋',['回旋半径增加','追加第三段','末段对精英伤害翻倍'],
 'M-8 -2H10Q15 -19 31 -14L29 -9L40 0L29 9L31 14Q15 19 10 2H-8Z','M10 0Q14 -18 30 -12L26 -6L18 -7Z','M13 0L23 -9L34 0L23 9ZM20 0L23 4L27 0L23 -4Z'],
 ['逐日大剑','前方宽斩，满血时伤害提高 45%','#ffe789',1.08,95,1.03,'金焰重斩',['斩击距离增加','生命高于一半即增伤','追加贯穿剑芒'],
 'M-11 -2H4L5 -12L13 -6H36L49 0L36 6H13L5 12L4 2H-11Z','M7 -1L14 -5H36L47 0Z','M4 0L10 -5L16 0L10 5ZM18 -1H41V1H18Z'],
 ['逐风连弩','快速射出贯穿一名敌人的风矢','#79ffc8',.31,32,.72,'追风分矢',['命中再穿一人','同时射出两箭','增加中间一箭'],
 'M-8 -4H8L18 -16L28 -18L20 -4H40V4H20L28 18L18 16L8 4H-8Z','M2 -2L25 -16L16 -2L36 0Z','M8 0L32 -3L45 0L32 3ZM14 -11L18 -12L11 -3Z'],
 ['潮音琴','音弦向附近三名敌人跳跃，逐次增伤 10%','#75caff',1.06,39,.82,'潮汐和弦',['额外传两人','每跳增伤提高到 22%','终点引发水波'],
 'M-8 -2H10L16 -14L39 -11L31 -6L24 -7L20 0L24 7L31 6L39 11L16 14L10 2H-8Z','M-6 0L15 -11L34 -10L17 -7Z','M22 -10H24V10H22ZM27 -9H29V9H27ZM32 -8H34V8H32Z'],
 ['星轨魔典','在目标处展开星阵，持续造成多段伤害','#ff87c7',2.12,24,.77,'流星结界',['星阵扩大','追加两次脉冲','星阵闭合时坍缩爆发'],
 'M-5 -9Q7 -14 18 -9Q28 -14 40 -9V11Q30 7 18 13Q6 7 -5 11Z','M-3 -8L16 -7V9L-3 6Z','M17 -10H20V12H17ZM21 0L29 -8L37 0L29 8ZM1 -4H13V-2H1ZM1 1H13V3H1Z']
];
// @arsenal
for(const [name,d,c,cd,n,step,s,e,...shape] of frontier){
 weapons.push([name,d,'star',c,cd]);gunPower.push(n);attackNotes.push(s+'。');signatures.push(s);forms.push(shape);evolutions.push(e)
}
links.push([16,17,'霜火裂变','火羽击中冻结目标额外伤害 60%，冰镜伤害 +20%'],
 [18,19,'亡者行军','虹吸和骨刺命中月印或半血以下的敌人时伤害 +40%'],
 [20,21,'雷月同辉','雷击和月印影响的目标数上限各增加 2'],
 [22,24,'山海崩','拳铠和大剑共用连击，每次震波伤害 +60%'],
 [23,25,'逆风飞轮','回星轮与风矢冷却缩短 18%'],
 [26,27,'天海乐章','潮音与星阵每次命中附加 0.35 秒冻结']);
const isStaff=i=>i>=16&&i<=21||i>=34&&i<=37;
const magic=i=>isStaff(i)||i>=38||[1,2,3,5,7,15,26,27].includes(i);
const kindName=i=>isStaff(i)?'法杖':isClose(i)?'近战':magic(i)?'术器':'远程';
const training=['远程伤害 +16%','远程伤害 +25%','近战伤害 +50%','法杖与术器伤害 +25%','法杖伤害 +35%','万器精通 · 全武器伤害 +10%'];
function mastery(role,i){
 const eligible=role===5||(role===4?isStaff(i):role===3?magic(i):role===2?isClose(i):!isClose(i));
 return eligible?[16,25,50,25,35,10][role]:0
}
const stagePower=(i,l)=>1+(l-1)*(i<16?.84:frontier[i-16][5]);
const tempers=['坚守 · 静止','疾行 · 移动','围猎 · 目标半血以下','先机 · 目标半血以上'];
const styleOf=g=>g.style??0;
function stylePower(g,m){
 const k=styleOf(g);
 return (k===0?!P.moving:k===1?P.moving:k===2?m.hp<m.max*.5:m.hp>=m.max*.5)?1.12:1
}
const styleLabel=g=>ranks[styleOf(g)]+' · '+tempers[styleOf(g)]+'时增伤 12%';
function weaponPower(g,m,ally){
 const i=g.i;
 return (P.ally?.id===2?1.09+.01*P.ally.lv:1)*stagePower(i,g.l)*weaponBoost(i)*stylePower(g,m)*(ally?allyPower(ally):1+mastery(P.role,i)/100)*
  (!ally&&bonded(P.role,i)?1+redValue(P.role,0)/100:1)*
  ((i===13||i===14)&&bond(i)?1.25:1)
}
function castFront(g,p,m,a,l,q,c,k){
 const i=g.i,n=gunPower[i]*k,link=bond(i),dx=Math.cos(a),dy=Math.sin(a);
 const splash=(o,r,d,f=0)=>{for(const v of mobs)if(v.hp>0&&dist(o,v)<r+v.z*.3){hit(v,d,c,isClose(i));if(f&&v!==boss)v.ice=Math.max(v.ice,f)}};
 const near=(limit,r,fn)=>{
  let count=0;for(const v of mobs)if(v!==m&&v.hp>0&&dist(v,m)<r){fn(v);if(++count>=limit)break}
 };
 const flash=(v=m,r=55)=>flare(i,v,r,c,a,.38);
 const lifeBonus=v=>link&&(v.moon>t||v.hp<v.max*.5)?1.4:1;
 if(i===16){
  beam(p,m,c,3,.15);flash(m,75);
  const kindle=v=>{const burning=v.burn>0;v.burn=q>=2?4:2;v.ember=.35;
   hit(v,n*(link&&v.ice>0?1.6:1)*(q===3&&burning?3:1),c)};
  if(q)near(3,80,kindle);kindle(m)
 }else if(i===17){
  const r=(q?131:93)+l*6;flash(m,r);splash(m,r,n*(link?1.2:1),q>=2?1.5:.8);
  if(q===3)for(let j=0;j<6;j++)sparkShot(2,m,TAU*j/6,c,n*.5,1)
 }else if(i===18){
  const drain=v=>{beam(v,p,c,3,.24);flash(v,34);hit(v,n*lifeBonus(v)*(q===3&&v.hp<v.max*.35?2:1),c);
   g.drain=(g.drain||0)+1;if(g.drain>=4){heal(q>=2?4:2);g.drain=0}};
  drain(m);if(q)near(1,185,drain)
 }else if(i===19){
  const r=(q?350:250)+5*l;flash(p,r);if(q===3)flare(i,p,r,c,a+PI,.38);
  for(const v of mobs){
   const x=v.x-p.x,y=v.y-p.y,h=x*dx+y*dy;
   if(v.hp<=0||h>r||h<(q===3?-r:0)||Math.abs(x*dy-y*dx)>31+v.z*.3)continue;
   hit(v,n*lifeBonus(v),c);if(q>=2&&v!==boss)v.ice=Math.max(.6,v.ice)
  }
 }else if(i===20){
  const zap=v=>{flash(v,70);discharge({x:v.x-24,y:v.y-190},v);hit(v,n,c);
   if(q>=2&&v!==boss)v.ice=Math.max(v.ice,.55);if(q===3)splash(v,64,n*.32)};
  const lim=2+(q?1:0)+(link?2:0);
  const elite=mobs.find(v=>v.hp>0&&v.elite&&dist(p,v)<360)||m;
  zap(elite);let used=1;for(const v of mobs)if(v!==elite&&v.hp>0&&dist(p,v)<360){zap(v);if(++used>=lim)break}
 }else if(i===21){
  const mark=v=>{v.moon=t+(q>=2?4:2);v.expose=q===3?.26:.12;flash(v,40);hit(v,n,c)};
  if(q||link)near((q?3:0)+(link?2:0),q?90:65,mark);mark(m)
 }else if(i===22||i===24){
  const fist=i===22,r=(fist?94:q?178:137)+l*5;
  const counter=link?P:g;
  counter.cadence=(counter.cadence||0)+1;
  flash(p,r);
  for(const v of mobs){
   const x=v.x-p.x,y=v.y-p.y,d=dist(p,v);
   if(v.hp>0&&d<r+v.z*.36&&x*dx+y*dy>d*(fist?(q?.05:.55):-.12))hit(v,n*(!fist&&P.hp>=P.max*(q>=2?.5:1)?1.45:1),c,true)
  }
  if(fist&&counter.cadence>=(q>=2?2:3)){
   counter.cadence=0;splash(p,r*1.28,n*(link?1.6:1),q===3?.8:0);effect('ring',p.x,p.y,c,.32,r*1.28)
  }
  if(!fist&&q===3)sparkShot(8,p,a,c,n*.66,3)
 }else if(i===23){
  const radius=(q?146:113)+l*5;flash(p,radius);
  for(const v of mobs)if(v.hp>0&&dist(v,p)<radius+v.z*.35&&((v.x-p.x)*dx+(v.y-p.y)*dy)>-20){
   const count=q>=2?3:2;
   for(let j=0;j<count&&v.hp>0;j++)hit(v,n*(q===3&&v.elite&&j===count-1?2:1),c,true)
  }
 }else if(i===25){
  flash(p,49);
  for(const angle of (q===3?[-.15,0,.15]:q>=2?[-.054,.054]:[0]))sparkShot(i,p,a+angle,c,n,q?2:1)
 }else if(i===26){
  const used=new Set();let o=p;
  for(let j=0;m&&j<(q?5:3);j++){
   used.add(m);beam(o,m,c,3,.2);flash(m,29);hit(m,n*(1+j*(q>=2?.22:.10)),c);
   if(link&&m!==boss)m.ice=Math.max(m.ice,.35);o=m;m=nearest(m,used);
   if(m&&dist(o,m)>195)break
  }
  if(q===3)splash(o,92,n,link?.35:0)
 }else{
  const r=q?143:106;flash(m,r);
  if(pools.length<22)pools.push({x:m.x,y:m.y,r,d:q>=2?1.48:1.04,cd:0,n,c,stellar:true,fire:true,chill:link,collapse:q===3})
 }

}
function runeAccent(i,r,c,u,k){
 const d=r*(.28+.72*Math.sqrt(u));
 if(i===19){
  for(let j=1;j<=6;j++){const x=r*j/6,h=36*Math.max(0,1-Math.abs(u-j*.09-.2)*2);
   if(h)facet(c,x-19,8,x+4,-h,x+9,7,x+3,-h*.44)}
 }else if(i===21||i===23||i===24){
  ctx.rotate(-1.6+u*3.2);
  for(let j=0;j<(i===23?3:1);j++){
   ctx.beginPath();ctx.arc(0,0,d,-1.45,.69);ctx.quadraticCurveTo(d*.92,d*.18,d*.12,-d*.99);ctx.fillStyle=c+'ac';ctx.fill();
   ctx.beginPath();ctx.arc(0,0,d,-1.1,.56);ctx.strokeStyle='#fff5d9';ctx.lineWidth=i===24?4:1.8;ctx.stroke();
   ctx.rotate(2.1)
  }
 }else if(i===22||i===25){
  for(let j=-1;j<=1;j++){ctx.rotate((j===-1?-.32:.32));comet(d*.76,0,d*.42,i===22?10:4,c)}
 }else if(i===26){
  for(let j=0;j<3;j++)circle(0,0,d+j*6,c,1.5);
  line(0,0,0,-19,'#fff',2);line(0,-19,8,-15,'#fff',3);circle(-3,0,5,'#fff')
 }else{
  const n=i===16?5:i===17?6:i===20?4:i===18?3:8;
  ctx.rotate(i===17?0:u*3);
  circle(0,0,d*.73,c,1.4);
  for(let j=0;j<n;j++){
   ctx.rotate(TAU/n);
   if(i===16)facet(c,0,0,d*.65,-12,d,7,d*.54,-2);
   else if(i===20)facet(c,d,0,d*.5,-9,d*.5,-1,0,-9,d*.6,13,d*.6,6);
   else if(i===18)comet(r*k*.85,0,15,6,c);
   else{facet(c,d,0,d*.64,7,d*.19,0,d*.64,-7);line(d*.49,0,d,0,'#fff',1.6)}
  }
 }
}
const constellations=new Map();
function starField(q){
 if(quality){
  let el=constellations.get(q.r);
  if(!el){
   el=document.createElement('canvas');el.width=el.height=q.r*2+8;
   const g=el.getContext('2d');g.translate(q.r+4,q.r+4);
   g.fillStyle='#dc72fe28';g.strokeStyle=q.c;g.lineWidth=1.8;
   g.beginPath();g.arc(0,0,q.r,0,TAU);g.fill();g.stroke();g.beginPath();
   for(let j=0;j<5;j++)g.lineTo(q.r*Math.cos(j*TAU*.4),q.r*Math.sin(j*TAU*.4));
   g.closePath();g.strokeStyle='#e099ff88';g.stroke();g.fillStyle='#fff';
   for(let j=0;j<5;j++){g.beginPath();g.arc(q.r*Math.cos(j*TAU*.4),q.r*Math.sin(j*TAU*.4),3,0,TAU);g.fill()}
   constellations.set(q.r,el)
  }
  ctx.save();ctx.translate(q.x,q.y);ctx.rotate(t*2);
  ctx.drawImage(el,-q.r-4,-q.r-4);ctx.restore();return
 }
 circle(q.x,q.y,q.r,'#dc72fe28');circle(q.x,q.y,q.r,q.c,1.5);
 for(let j=0;j<5;j++){
  const a=t*2+j*TAU/5,b=a+TAU*.4,x=q.x+q.r*Math.cos(a),y=q.y+q.r*Math.sin(a);
  line(x,y,q.x+q.r*Math.cos(b),q.y+q.r*Math.sin(b),'#e099ff88',1);
  circle(x,y,3,'#fff')
 }
}
