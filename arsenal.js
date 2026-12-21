// New models use the same logical grip at the origin as the original roster.
frontier.push(
 ['燕群弩','扇形飞燕，贴近可多枚命中','#57facc',.65,26,.74,'燕返齐射',['三枚变五枚','贯穿一名敌人','收束弹道，追加中路重矢'],
 'M-10 -4H9L14 -17L26 -13L17 -5H40V5H17L26 13L14 17L9 4H-10Z','M10 0L17 -14L24 -12L19 -4L40 -2Z','M-5 -1H45V1H-5ZM9 -10H14V10H9Z'],
 ['赤核投射器','赤核炸开后留下灼热地面','#ff6e46',1.38,71,.88,'太阳碎片',['扩大爆点','余火持续更久','迸发六枚碎片'],
 'M-9 -7H26L35 -11L41 -4V6L27 11L19 6H6L0 13L-5 12L-2 5H-9Z','M-6 -5H22L26 0H-6Z','M24 0L31 -7L38 0L31 7ZM0 -2H16V2H0Z'],
 ['霓虹针','高速双针，每第四次射击附带短暂定身','#ee96ff',.24,17,.7,'虹光交织',['追加穿透','第三次即定身','定身时追加针雨'],
 'M-7 -5L9 -8L21 -4L45 -3L29 0L45 3L21 4L9 8L-7 5Z','M-6 -3L12 -6L40 -3Z','M-6 0L15 -2L22 0L15 2ZM4 -7V8H7V-7Z'],
 ['引力飞盘','飞盘弹跳，越靠后伤害越高','#5bb4ff',.98,49,.81,'蓝环折跃',['多弹一次','弹跳伤害提高','末击产生爆震'],
 'M-9 -3H9L15 -12L29 -15L41 -6L43 5L30 14L16 13L9 3H-9Z','M10 -2L17 -10L29 -13L39 -4L25 -7Z','M12 0L27 -9L39 0L27 9ZM19 0L27 5L34 0L27 -5Z'],
 ['风暴长弓','穿透直线，命中越远伤害越高','#9affd7',.89,85,.98,'追云破空',['光束加宽','远距倍率提高','平行追加一束'],
 'M-10 -2H10L3 -18L17 -12L26 0L17 12L3 18L10 2H-10Z','M6 -15L16 -10L23 0L12 -5Z','M-8 -1H37L33 -5L46 0L33 5L37 1H-8Z'],
 ['星砂手炮','抛出星砂，落点向四周散射','#ffdb76',1.15,69,.9,'流星砂雨',['多两枚星砂','星砂能穿透','增加一次中心爆发'],
 'M-9 -6H26L33 -10L40 -6V7L33 10L19 4H10L1 14H-4L0 4H-9Z','M-7 -5H22L15 0H-7Z','M9 0L19 -7L25 0L19 7ZM31 -7H36V7H31Z'],
 ['森罗法杖','荆棘缠绕近敌，让它们短暂停步','#72ec79',1.64,75,.81,'翠藤绽放',['扩大荆棘范围','缠绕延长','留下荆棘地带'],
 'M-11 -2L23 -4L20 -16L32 -9L36 -15L42 -3L30 2L38 11L31 14L22 3L-11 2Z','M-5 -1L27 -2L24 -12L34 -4Z','M23 0L34 -7L40 0L34 7Z'],
 ['裂地法杖','沿直线生成连续震点，可重复命中','#de955c',1.52,52,.92,'岩脉爆裂',['增加震点','扩大震波','末段碎岩翻倍'],
 'M-10 -3H21L25 -12L37 -14L44 -2L37 14L26 11L20 3H-10Z','M21 0L28 -10L37 -12L42 -2Z','M24 -4L38 -6L31 1L39 5L25 7L32 0Z'],
 ['雾海法杖','冰雾向外涌出，冻住前方扇区','#a6eaff',1.31,69,.76,'海潮凝雾',['射程增加','冰雾扩至半圆','对冻结目标追加冰爆'],
 'M-10 -2H19Q36 -21 43 -6Q30 -9 28 0Q30 10 43 6Q36 21 19 2H-10Z','M-2 -1L33 -10L23 -1Z','M26 0L35 -6L43 0L35 6Z'],
 ['离火法杖','追踪离火点燃敌人，优先引爆已有灼烧','#ff6159',.85,61,.83,'焰心追魂',['同时锁定两人','灼烧目标增伤','火种向外蔓延'],
 'M-10 -2L18 -3L24 -15L28 -6L45 -9L34 0L45 9L28 6L24 15L18 3L-10 2Z','M-8 -1H21L24 -11L31 -2Z','M18 0L30 -5L40 0L30 5Z'],
 ['折光扇','绕目标召唤三面镜刃向内合击','#ffb1dd',1.29,31,.79,'镜花回切',['召唤第四刃','扩大伤害范围','合击后再斩两次'],
 'M-9 -3H8L31 -18L40 -11L44 0L40 11L31 18L8 3H-9Z','M10 -1L32 -15L40 -4Z','M10 0L35 -11L14 0L42 0L14 1L35 11Z'],
 ['黄昏砂钟','降下时间印记，减速并让目标易伤','#e5ba76',1.93,88,.97,'昼夜交替',['时间场扩大','易伤延长','印记结束前追加爆发'],
 'M-8 -3H9V-13H16L25 -4L34 -13H40V13H34L25 4L16 13H9V3H-8Z','M12 -9L24 0L12 8Z','M16 -8L36 6V-6L16 8ZM23 -3H27V3H23Z']
);
links.push([28,29,'火燕掠阵','飞燕穿透 +1，火域扩大'],[30,31,'磁极共振','虹针与飞盘攻击间隔缩短 15%'],[32,33,'流沙风暴','星砂额外分裂两枚，风暴光束增伤 20%'],[34,35,'山林共鸣','震点和荆棘对定身目标增伤 40%'],[36,37,'雾火双生','冰雾引燃，离火附加短暂冻结'],[38,39,'时光镜界','镜刃与砂钟对易伤目标增伤 35%']);
function castExtra(g,p,m,a,l,q,c,power){
 const i=g.i,n=gunPower[i]*power,link=bond(i),dx=Math.cos(a),dy=Math.sin(a);
 const flash=(v,r)=>flare(i,v,r,c,a,.42);
 const field=(r,d,mult)=>{if(pools.length<20)pools.push({x:m.x,y:m.y,r,d,cd:.1,n:n*mult,c,fire:true,vine:i===34})};
 const burst=(o,r,d,f=0)=>{for(const v of mobs)if(v.hp>0&&dist(v,o)<r+v.z*.28){
  hit(v,d*(link&&((i===34||i===35)&&v.ice>0)?1.4:link&&(i===38||i===39)&&v.moon>t?1.35:1),c);
  if(f&&v!==boss)v.ice=Math.max(v.ice,f)
 }};
 if(i===28||i===30){
  flash(p,44);g.volley=(g.volley||0)+1;
  if(i===28){
   const side=q?2:1;
   for(let j=-side;j<=side;j++)sparkShot(i,p,a+j*(q===3?.09:.17),c,n,q>=2?1+Number(link):Number(link));
   if(q===3)sparkShot(i,p,a,c,n*1.45,2)
  }else{
   for(let j of [-1,1])sparkShot(i,p,a+.037*j,c,n,q?1:0);
   if(g.volley%(q>=2?3:4)===0){if(m!==boss)m.ice=Math.max(m.ice,.48);if(q===3)burst(m,84,n*2)}
  }
 }else if(i===29||i===33){
  const r=i===29?(q?112:84)+(link?25:0):65;
  flash(m,r);burst(m,r,n);
  if(i===29)field(r,q>=2?2.1:1.1,.13);
  const count=i===33?4+(q?2:0)+(link?2:0):q===3?6:0;
  for(let j=0;j<count;j++)sparkShot(i,m,a+j*TAU/count,c,n*.54,q>=2?1:0);
  if(i===33&&q===3)burst(m,95,n*.8)
 }else if(i===31){
  const used=new Set();let o=p;
  for(let j=0;m&&j<(q?4:3);j++){
   used.add(m);beam(o,m,c,4,.17);flash(m,35);hit(m,n*(1+j*(q>=2?.32:.16)),c);o=m;
   m=nearest(m,used);if(m&&dist(o,m)>260)break
  }
  if(q===3)burst(o,97,n)
 }else if(i===32||i===36){
  const r=i===32?630:q?360:250;
  flash(p,r);
  for(const v of mobs){
   const x=v.x-p.x,y=v.y-p.y,h=dx*x+dy*y,d=dist(v,p),off=x*dy-y*dx;
   if(v.hp<=0||h<0||d>r)continue;
   if(i===32){
    const w=q?27:15,damage=n*(1+Math.min(1,d/370)*(q>=2?1.1:.58))*(link?1.2:1);
    if(Math.abs(off)<w)hit(v,damage,c);
    if(q===3&&Math.abs(off-45)<w)hit(v,damage*.82,c)
   }else if(h>d*(q>=2?0:.55)){
    if(q===3&&v.ice>0)burst(v,50,n*.35);
    hit(v,n,c);if(v!==boss)v.ice=Math.max(.79,v.ice);
    if(link){v.burn=2;v.ember=.35}
   }
  }
 }else if(i===34){
  const r=q?144:102;flash(m,r);burst(m,r,n,q>=2?1.75:.82);if(q===3)field(r,2,.15)
 }else if(i===35){
  for(let j=0;j<(q?5:3);j++){
   const o={x:p.x+dx*(56+j*62),y:p.y+dy*(56+j*62)};
   flash(o,51);burst(o,q>=2?66:48,n*(j===4&&q===3?2:1))
  }
 }else if(i===37){
  const first=m;
  for(let j=0;j<(q?2:1)&&m;j++){
   beam(p,m,c,3,.21);flash(m,50);
   hit(m,n*(m.burn>0?(q>=2?1.85:1.25):1),c);m.burn=2;m.ember=.35;
   if(link&&m!==boss)m.ice=Math.max(.68,m.ice);
   if(q===3)burst(m,72,n*.39);m=nearest(first,new Set([first]))
  }
 }else if(i===38){
  flash(m,92);
  for(let j=0;j<(q===3?6:q?4:3);j++)burst(m,q>=2?96:62,n)
 }else{
  const r=q?156:115;
  flash(m,r);burst(m,r,n,.62);
  for(const v of mobs)if(v.hp>0&&dist(m,v)<r){v.moon=t+(q>=2?4:2);v.expose=.17}
  if(q===3)field(r,.6,.22)
 }
}
function extraFlash(i,r,c,u,k){
 const b=r*(.3+.7*Math.sqrt(u));
 if(i===32){
  for(const y of [0,-45]){if(y&&rankOf(32)!==3)continue;line(0,y,r,y,c+'70',13*k+2);line(0,y,r,y,'#fff',3*k)}
 }else if(i===36){
  ctx.beginPath();ctx.arc(0,0,b,-1.49,1.49);ctx.strokeStyle=c;ctx.lineWidth=14*k;ctx.stroke();
  for(let j=-3;j<=3;j++)comet(b*Math.cos(j*.45),b*Math.sin(j*.45),16,7,c)
 }else if(i===39){
  circle(0,0,b,c,2);ctx.rotate(-u*2);
  for(let j=0;j<12;j++){line(b*.83,0,b,0,c,2);ctx.rotate(TAU/12)}
  line(0,0,b*.77,0,'#fff',3);line(0,0,0,-b*.42,c,4)
 }else if(i===31){
  for(let j=0;j<3;j++){ctx.rotate(TAU/3);ctx.beginPath();ctx.arc(0,0,b+j*3,u*6,u*6+1.55);ctx.strokeStyle=c;ctx.lineWidth=5;ctx.stroke()}
 }else if(i===28||i===30){
  for(let h=-1;h<=1;h++){if(i===28)facet(c,6,0,b,h*17,b*.46,h*3);else line(7,h*6,b,h*2,c,2)}
 }else{
  const count=i===38?(rankOf(i)?4:3):i===34?7:i===33?9:i===35?4:6;
  ctx.rotate(i===38?u*3:i===37?u*6:u);
  for(let j=0;j<count;j++){
   ctx.rotate(TAU/count);
   if(i===34){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(b*.5,-40,b,0);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke();facet(c,b,0,b-21,-13,b-11,4)}
   if(i===35)facet(c,9,-4,b,-14,b*1.16,0,b*.62,13,4,2);
   if(i===38)facet(c,k*r,0,k*r+23,-16,k*r+39,-19,k*r+15,2);
   if(i===37)comet(r*k,0,23,11,c);
   if(i===33)comet(b,0,14,4,c);
   if(i===29){circle(b*.68,0,k*19,c+'ae');circle(0,0,b,c,1)}
  }
 }
}
