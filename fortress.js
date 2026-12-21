// A sector spans ten waves. Map features are deterministic across retries and rotations.
let outpost,station,trialRings=[],hitLabels=[],nextNumber=0,nextBossNumber=0,nextBoom=0;
const legendary=[
 ['八重天击','800%','每第 8 次命中造成 8 倍伤害。','burst'],
 ['斩星','+240%','所有近战攻击伤害提高 240%。','blade'],
 ['轰雷','+300%','暴击倍率额外增加 3 倍基础伤害。','bolt'],
 ['瞬闪','+250%','闪避后 1.2 秒，所有攻击伤害提高 250%。','dash'],
 ['逆转','+400%','生命不高于一半时，所有伤害提高 400%。','heart'],
 ['猎神','+200%','对首领和金环精英伤害提高 200%。','skull'],
 ['斩浪','+180%','达到 30 连斩后，伤害提高 180%，直到断连。','star'],
 ['零度湮灭','+350%','对冻结的敌人伤害提高 350%。攻击有 20% 概率冰冻小怪。','ice']
];
const legendaryActive=i=>P.legends.includes(i)||P.rental===i;
function sectorKey(){return (P.endless?'E':'S')+Math.floor((wave-1)/10)}
function prepareMarks(){
 if(!Array.isArray(P.legends))P.legends=[];
 if(P.sector!==sectorKey()){
  P.sector=sectorKey();P.captured=false;P.rental=null
 }
}
function landmarkSites(id,z){
 const angle=[-1.83,-.47,2.66,-2.55,.84,1.09,-2.11,2.27][id];
 const x=Math.cos(angle),y=Math.sin(angle),r=z.rim;
 return [{x:Math.round(x*r.u*.48),y:Math.round(y*r.v*.47),r:135},
  {x:Math.round(-x*r.u*.57),y:Math.round(-y*r.v*.58),r:90}]
}
function startOutposts(){
 const sites=landmarkSites(P.location,zone);
 outpost=Object.assign(sites[0],{inside:false,charge:0,hold:0,elapsed:0,grace:0,cool:0,ready:0,burst:0,hitCount:0,flash:0,shots:0,chain:0});
 station=Object.assign(sites[1],{reserve:P.max*.3,inside:false,healAt:0});
 trialRings=[];hitLabels=[];nextNumber=nextBossNumber=nextBoom=0
}
const canHold=()=>!P.final&&!P.captured&&!boss&&wave%5!==0;
const damageZone=()=>outpost&&outpost.inside?(outpost.burst>0?4:2.5):1;
function flashStep(){if(outpost)outpost.flash=1.2}
function bonusPower(m,melee,crit){
 const a=outpost;
 let multiplier=1;
 if(melee&&legendaryActive(1))multiplier+=2.4;
 if(a.flash>0&&legendaryActive(3))multiplier+=2.5;
 if(P.hp<=P.max*.5&&legendaryActive(4))multiplier+=4;
 if((m===boss||m.elite)&&legendaryActive(5))multiplier+=2;
 if(streak>=30&&legendaryActive(6))multiplier+=1.8;
 if(legendaryActive(7)){
  if(m.i<55&&rnd()<.2)m.ice=Math.max(m.ice,.86);
  if(m.ice>0)multiplier+=3.5
 }
 if(legendaryActive(0)&&++a.hitCount%8===0)multiplier*=8;
 return damageZone()*multiplier*(crit?((P.bonus.surge?2.6:2)+(legendaryActive(2)?3:0)):1)
}
function strikeFeedback(m,n,crit,melee,c){
 if(n<=0||Math.abs(m.x-cameraX)>W/(2*S)+38||Math.abs(m.y-cameraY)>H/(2*S)+42)return;
 const big=n>=1000||crit&&outpost.inside||melee&&crit;
 if(crit)sfx('crit',.245,.143);else if(!melee)sfx('impact',.22,.084);
 if(big&&t>=nextBoom){
  nextBoom=t+.215;shake=Math.max(shake,.051);
  for(let i=0;i<4;i++){let a=i*PI*.5+t;effect('spark',m.x,m.y-10,'#ffe599',.19,3,170*Math.cos(a),170*Math.sin(a))}
 }
 if(m===boss){
  if(t<nextBossNumber&&m.hp>0)return;
  nextBossNumber=t+.088
 }else{
  if(t<nextNumber)return;
  nextNumber=t+(quality===2?.086:big?.057:.045)
 }
 if(hitLabels.length>=(quality===2?7:13))hitLabels.shift();
 const lane=outpost.shots++%5-2;
 const val=Math.round(n);
 hitLabels.push({x:m.x+lane*10,y:m.y-m.z*.48-5-Math.abs(lane)*8,n:String(val).replace(/\B(?=(\d{3})+(?!\d))/g,','),crit,big,c,
  dx:lane*10,start:t,d:big?.7:.47})
}
function numbers(){
 for(let l of hitLabels){
  const f=(t-l.start)/l.d;
  if(f>1)continue;
  ctx.save();ctx.translate(l.x+l.dx*f,l.y-(l.big?56:38)*Math.sqrt(f));
  ctx.globalAlpha=Math.min(1,3.4*(1-f));
  const k=1+(l.big?.44:.19)*Math.exp(-f*9)*Math.sin(f*17);
  ctx.scale(k,k);
  if(l.big||l.crit)ctx.transform(1,0,-.15,1,0,0);
  const size=l.big?22:l.crit?17:13;
  if(l.big&&quality<2){
   ctx.textAlign='center';ctx.font='1000 22px system-ui,sans-serif';ctx.lineWidth=5;ctx.lineJoin='round';
   ctx.strokeStyle='#4b130d';ctx.strokeText(l.n,0,2);ctx.fillStyle='#ff681d';ctx.fillText(l.n,0,2)
  }
  text(l.n,0,0,size,l.big?'#ffe971':l.crit?'#ffc853':l.c);ctx.restore()
 }
}
function chooseLegend(){
 const a=outpost;
 a.hold=0;a.charge=0;a.burst=15;trialRings=[];P.captured=true;
 state='legend';sfx('reward',.62,0);effect('ring',P.x,P.y,'#ffe68a',.62,225);
 // Endless sectors grant a temporary extra perk even after a full campaign.
 const ids=shuffle(legendary.map((v,i)=>i).filter(i=>!legendaryActive(i))).slice(0,3);
 const desc=P.endless?'本区生效，换地图时更换':'本局生效，可带进无尽模式';
 show(heading('要塞夺回','<small>传奇词条 · 三选一</small>',false)+
  '<div class="legendIntro">接下来 15 秒，要塞内伤害升至 <b>4 倍</b></div><div class="legends">'+ids.map((id,i)=>{
   const [name,value,info,kind]=legendary[id];
   return btn('gold'+i,'<span class="medal">'+icon(kind)+'</span><strong>'+name+'</strong><em>'+value+'</em><small>'+info+'</small>','legendCard')
  }).join('')+'</div><small>'+desc+'。位置加成仅在要塞圈内有效。</small>','goldPanel');
 ids.forEach((id,i)=>on('gold'+i,()=>{
  if(state!=='legend')return;
  logItem('legends',id);if(P.endless)P.rental=id;else P.legends.push(id);
  // Grant the perk only once even if the OS closes the game during this wave.
  if(meta.run&&meta.run.stage==='wave'&&meta.run.P.sector===P.sector){
   Object.assign(meta.run.P,{legends:P.legends.slice(),rental:P.rental,captured:true});save()
  }
  sfx('reward',.42,0,1.22);resume();toast('已激活 · '+legendary[id][0]+' '+legendary[id][1])
 }))
}
function spawnRaider(j){
 if(mobs.length>=214)return;
 const a=outpost,theta=t*.7+j*2.4,m=addMob([1,6,9,8][(j+P.location)%4],
  a.x+Math.cos(theta)*234,a.y+Math.sin(theta)*234);
 m.z*=1.24;m.elite=true;m.hp*=3.5;m.max=m.hp;m.v*=1.46;
 if(dist(m,P)<86){const q=chooseSpawn(230,m.z);m.x=q.x;m.y=q.y}
}
function volley(index){
 const a=outpost,phase=P.location%3;
 const x=clamp(P.x-a.x,-108,108),y=clamp(P.y-a.y,-108,108);
 const mark=(dx,dy,r,delay)=>trialRings.push({x:a.x+dx,y:a.y+dy,r,delay,ttl:delay});
 const k=index%2?1:-1;
 mark(x,y,51+phase*4,1.15);
 if(phase===1||index>1)mark(-k*64,k*52,49,1.31);
 if(phase===2||index===3)mark(k*58,k*64,44,1.44);
 if(index%2===1||phase===0)for(let j=0;j<3;j++)spawnRaider(index+j);
 sfx('arc',.16,.32,.68)
}
function outpostTick(dt){
 const a=outpost,b=station;
 a.inside=dist(P,a)<=a.r;b.inside=dist(P,b)<=b.r;
 a.flash=Math.max(0,a.flash-dt);a.burst=Math.max(0,a.burst-dt);a.cool=Math.max(0,a.cool-dt);
 if(b.inside&&b.reserve>0&&P.hp<P.max&&t>=b.healAt){
  const h=Math.min(b.reserve,P.max-P.hp,P.max*.05);
  heal(h,true);b.reserve-=h;if(b.reserve<.001)b.reserve=0;
  b.healAt=t+.46;effect('text',P.x,P.y-38,'#67ffc1',.5,'+'+Math.ceil(h));beep(425,.11,'sine',.048,742)
 }
 for(let q of trialRings){
  q.ttl-=dt;
  if(q.ttl<=0){
   if(dist(P,q)<q.r){
    const hp=P.hp;
    hurt(P.max*(P.endless?.23:.14)+tier*.55);
    if(P.hp<hp)a.strikes++
   }
   effect('ring',q.x,q.y,'#ff5947',.3,q.r);sfx('blast',.29,.18,1.34)
  }
 }
 trialRings=trialRings.filter(q=>q.ttl>0);
 if(!canHold())return;
 if(!a.hold){
  if(left<12||a.cool>0||!a.inside){a.charge=0;return}
  a.charge+=dt;
  if(a.charge<1.25)return;
  a.hold=1;a.charge=0;a.elapsed=0;a.ready=0;a.grace=0;a.chain=0;a.strikes=0;
  sfx('reward',.29,0,.76);
  for(let j=0;j<5;j++)spawnRaider(j)
 }
 if(a.inside){a.grace=0;a.elapsed+=dt}else a.grace+=dt;
 if(a.grace>2||left<10-a.elapsed||a.strikes>=3){
  a.hold=0;a.charge=0;a.cool=5;trialRings=[];
  toast((a.strikes>=3?'红圈命中 3 次':'守卫中断')+(left<17?' · 下个普通波可再战':' · 5 秒后可再战'));return
 }
 if(a.elapsed>=10&&P.hp>0)return chooseLegend();
 if(a.elapsed>=a.ready&&a.inside&&a.chain<5){
  volley(a.chain++);a.ready+=2
 }
}
function sectorGuide(){
 state='sectorGuide';
 const active=legendary.filter((_,i)=>legendaryActive(i));
 show(heading('据点与词条')+
  '<div class="stationGuide"><b>◆  破晓要塞</b><p>金圈内伤害 +150%。普通波剩余至少 12 秒时，在圈内停留 1.25 秒开始挑战。躲开红圈和精英，累计守住 10 秒。红圈造成 3 次伤害或连续离圈超过 2 秒会中断，5 秒后可重试。</p><b>✚  星泉补给站</b><p>在绿圈内持续治疗，每波最多回复 30% 最大生命。</p><b>✦ 限时事件</b><p>普通波跟随彩色箭头完成挑战，获得零件和一次大招。下一次闪避自动释放，持续 12 秒或到本波结束。可留到下波再用，携带期间不会出现新事件。跳过挑战不扣分。</p><b>本局传奇词条 · '+active.length+'</b>'+
 (active.length?active.map(([name,val,info])=>'<div><strong>'+name+'　'+val+'</strong><small>'+info+'</small></div>').join(''):'<p>首次夺回每张地图的要塞可选 1 项。主线获得的词条保留到本局结束，无尽每张地图另有 1 项临时词条。</p>')+'</div>','sectorPanel');
 on('close',()=>{state='run';pause()})
}
// Bake the segmented plates and lamp housings into the terrain once per sector.
function platform(g,site,med){
 const {x,y,r}=site,ink=med?'#54ffd2':'#ffb444';
 g.save();g.translate(x,y);
 function ring(radius,col,w){
  g.beginPath();g.arc(0,0,radius,0,TAU);
  if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke()}else{g.fillStyle=col;g.fill()}
 }
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 ring(r+13,'#00071699');ring(r+6,'#182231b5');ring(r-10,med?'#065b565d':'#7943135d');
 ring(r-19,ink+'61',1.3);ring(r-25,'#0914218c',3);
 ring(r*.53,'#090f1a66');ring(r*.53,ink+'6b',1);ring(r*.46,ink+'4b',1);
 for(let i=0;i<32;i++){
  g.save();g.rotate(TAU*i/32);
  g.beginPath();g.arc(0,0,r+3,0,.174);g.strokeStyle=i%4===0?'#080f1d':'#3b4859';g.lineWidth=12;g.stroke();
  g.beginPath();g.arc(0,0,r+8,0,.174);g.strokeStyle='#8c9bad';g.lineWidth=1;g.stroke();
  box(r-15,0,4,2,ink);
  if(i%4===0){
   box(r*.53,0,r*.29,2,'#090d18d4');
   box(r*.69,3,r*.14,2,ink+'8c');
   box(r*.7,-4,r*.1,2,ink+'65')
  }
  if(i%8===4){
   box(r-9,-15,30,36,'#000814b8');box(r-8,-18,24,36,'#0d1725');box(r-7,-16,21,32,'#586779');
   box(r-5,-15,19,29,'#253346');box(r-2,-11,9,22,'#070e19');box(0,-9,5,18,ink);
   for(const k of [-1,1])box(r+9,k*11-1,3,3,'#9fa9b5')
  }
  g.restore()
 }
 g.fillStyle=ink+'8a';
 if(med){box(-21,-7,42,14,ink+'a5');box(-7,-21,14,42,ink+'a5')}
 else{
  for(let k=0;k<2;k++){
   g.save();g.translate(0,k*26-18);g.beginPath();g.moveTo(0,-18);g.lineTo(34,2);g.lineTo(34,18);g.lineTo(0,-1);g.lineTo(-34,18);g.lineTo(-34,2);g.fill();g.restore()
  }
 }
 g.restore()
}
function paintSites(){
 for(let s of [outpost,station]){
  if(Math.abs(s.x-cameraX)>W/S/2+s.r+45||Math.abs(s.y-cameraY)>H/S/2+s.r+45)continue;
  const med=s===station,r=s.r,disabled=med&&s.reserve<=0;
  const col=disabled?'#81959a':med?'#62ffd4':s.hold?'#ff8c42':s.burst>0?'#ffe978':'#ffbb48';
  ctx.save();ctx.translate(s.x,s.y);
  circle(0,0,r,col+(s.inside?'18':'09'));
  circle(0,0,r,col+'44',7+1.4*Math.sin(t*5));circle(0,0,r,col,1.65);
  if(!compactBattle)for(let i=0;i<4;i++){
   const rot=i*PI*.5+t*(s.inside?1.09:.39);
   ctx.beginPath();ctx.arc(0,0,r-7,rot,rot+.56);ctx.strokeStyle=col;ctx.lineWidth=3.2;ctx.stroke();
   const a=(i+.5)*PI*.5,x=Math.cos(a)*(r+3),y=Math.sin(a)*(r+3);
   light(ctx,x,y,26,col+'aa');circle(x,y,3,'#fff8c9');
   if(!disabled){
    const h=17+4*Math.sin(3*t+i);
    line(x,y,x,y-h,col+'55',10);line(x,y,x,y-h,col,1);
    circle(x,y-h,2.3,'#fffbe3')
   }
  }
  let label=med?(disabled?'补给耗尽':'星泉 · 回复生命'):s.burst>0?'要塞 · 伤害 ×4':'要塞 · 伤害 ×2.5';
  const w=med?114:137;
  const labelY=H/2+(s.y-cameraY-r-38)*S,labelX=W/2+(s.x-cameraX)*S;
  const covered=[skillPos(),passivePos(),dashPos()].some(([x,y])=>Math.abs(labelX-x)<w*S/2+34&&Math.abs(labelY+13*S-y)<38+13*S);
  if(!covered&&!s.inside&&!s.hold&&labelY>(boss?100:65)&&labelX>w*S/2&&labelX<W-w*S/2){
   rect(-w/2,-r-38,w,26,'#060d19ea');rect(-w/2,-r-38,3,26,col);
   text(label,0,-r-20,14,col)
  }
  if(med||s.hold||s.charge>0){
   const p=med?s.reserve/(P.max*.3):s.hold?s.elapsed/10:s.charge/1.25;
   if(p>0){ctx.beginPath();ctx.arc(0,0,r-15,-PI/2,-PI/2+TAU*p);ctx.strokeStyle=col;ctx.lineWidth=5;ctx.stroke()}
  }
  ctx.restore()
 }
 for(const q of trialRings){
  const p=clamp(1-q.ttl/q.delay,0,1);
  circle(q.x,q.y,q.r,'#de13284d');circle(q.x,q.y,q.r,'#ff4035',2.4);
  circle(q.x,q.y,q.r*p,'#ffdc80',3);
  for(let k=0;k<4;k++){let dx=Math.cos(k*PI/2),dy=Math.sin(k*PI/2);
   line(q.x+dx*(q.r-10),q.y+dy*(q.r-10),q.x+dx*(q.r+4),q.y+dy*(q.r+4),'#ffb588',2.5)}
  if(p>.65)text('!',q.x,q.y+8,23,'#fff3bf')
 }
}
function radar(y){
 const a=outpost,b=station,thin=W<620,w=Math.min(120,W*.24),{u,v,c}=zone.rim;
 const s=(w-12)/(2*u),height=Math.round(v*s*2+12),top=y+(boss&&thin?81:52);
 ctx.save();ctx.translate(12+w/2,top+height/2);
 rect(-w/2,-height/2,w,height,'#071120be');
 ctx.beginPath();
 for(const [x,y] of [[-u+c,-v],[u-c,-v],[u,-v+c],[u,v-c],[u-c,v],[-u+c,v],[-u,v-c],[-u,-v+c]])ctx.lineTo(x*s,y*s);
 ctx.closePath();ctx.strokeStyle=zone.accent+'b8';ctx.lineWidth=1;ctx.stroke();
 ctx.save();ctx.clip();rect((cameraX-W/(2*S))*s,(cameraY-H/(2*S))*s,W*s/S,H*s/S,'#afdeff1c');
 ctx.restore();
 const gx=a.x*s,gy=a.y*s,hx=b.x*s,hy=b.y*s;
 ctx.save();ctx.translate(gx,gy);ctx.rotate(PI*.25);
 rect(-3.6,-3.6,7.2,7.2,'#ffc151');ctx.restore();
 if(!P.captured&&canHold())circle(gx,gy,6+Math.sin(t*4)*1.5,'#ffc151aa',1);
 if(b.reserve>0){rect(hx-4,hy-1.4,8,2.8,'#60ffca');rect(hx-1.4,hy-4,2.8,8,'#60ffca')}
 if(boss&&boss.hp>0)circle(boss.x*s,boss.y*s,3.5,'#ff3838');
 circle(P.x*s,P.y*s,4.2,'#020b17');circle(P.x*s,P.y*s,2.9,'#eeffff');ctx.restore();
 let message='',tone='#ffcd72';
 if(a.hold){
  message=a.inside?'守卫 '+(10-a.elapsed).toFixed(1)+' 秒  ·  红圈受伤 '+a.strikes+'/3':'返回要塞  '+Math.max(0,2-a.grace).toFixed(1)+' 秒';
  if(!a.inside||a.strikes===2)tone='#ff9676'
 }else if(b.inside){message=b.reserve>0?'补给剩余 '+Math.ceil(b.reserve/P.max*100)+'%':'本波补给耗尽';tone='#78ffda'}
 else if(a.inside){
  message=a.burst>0?'伤害 ×4   '+a.burst.toFixed(1)+' 秒':a.cool>0?'伤害 ×2.5  ·  '+Math.ceil(a.cool)+' 秒后可重试':canHold()&&left>=12?'伤害 ×2.5  ·  即将守卫':'要塞内伤害 ×2.5'
 }else if(!P.captured&&canHold()&&t<10&&H>470)message='◆ 要塞 ×2.5  ·  守 10 秒选传奇词条';
 if(message&&$('toast').hidden){
  const mid=W/2,base=H>470?H*.19:y+(boss?98:65);
  const sz=thin?12:14;
  ctx.font='bold '+sz+'px system-ui,sans-serif';
  const ww=ctx.measureText(message).width+22;
  let cy=base;
  if(mid-ww/2<w+18)cy=Math.max(cy,top+height+17);
  rect(mid-ww/2,cy-16,ww,24,'#081121e6');text(message,mid,cy+1,sz,tone);
  if(a.hold){rect(mid-ww/2,cy+7,ww,3,'#603627');rect(mid-ww/2,cy+7,ww*a.elapsed/10,3,tone)}
 }
}
