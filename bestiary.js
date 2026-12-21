// Stable species keys are used for discovery. Elite modifiers never create entries.
enemies.push(
 ['尾针沙蝎','绕到侧面，甩出尾针',44,54,47,8],
 ['跳岩螽','蹲伏后连续蹦跳扑咬',26,60,37,8],
 ['锈鬃兽','锁定方向短距撞击',69,59,49,12],
 ['翡翠甲虫','合拢甲壳减伤，开壳加速',72,41,44,10],
 ['翼鳐','弧线滑行，两翼交替射击',36,77,45,8],
 ['赤脊蜈蚣','沿蛇形轨迹扑咬并拖慢移速',56,73,51,9],
 ['血蛭','伸缩爬行，近身吸血恢复',40,53,39,8],
 ['日轮锯','绕圈收紧，近身旋切',45,78,43,9],
 ['绯信蛇','停在中距离，预判走位喷毒',46,42,45,10],
 ['月耳兽','左右跳步后飞扑',31,71,42,8],
 ['盘角羊','后撤蓄力，斜冲撞击',87,57,55,13],
 ['钳卫','横向逼近，双侧夹击',77,43,51,11],
 ['雷针蜂','俯冲后向后退射',33,84,39,8],
 ['晶壳蜗','缓行，在身后留下爆晶',94,33,47,9],
 ['棘瓣花','扎根开花，环射花刺',48,43,43,8],
 ['沼沫虫','蜿蜒爬行，靠近时喷散酸雾',52,50,41,9],
 ['骨鳍鱼','摆尾掠过，发射两侧骨刺',37,89,46,9],
 ['巡弋双足','侧移停步，校准后双发',62,48,48,9],
 ['翠尾蜥','急转突进，甩尾扫击',49,72,46,10],
 ['星泉水母','悬停治疗附近受伤异兽',67,43,49,8],
 ['蓝壁卫','展开屏障，短暂保护同伴',89,45,51,10],
 ['埋火虫','拉开距离，沿追击路线埋雷',58,54,46,10],
 ['裂界祭司','绕行施法，召来两只夜蛛',76,39,49,9],
 ['引力眼','脉冲牵引，闪避可以挣脱',77,46,52,9],
 ['针棘球','滚动扑近，死亡时刺向六方',45,65,43,9],
 ['冰棱灵','游移施放减速冰阵',60,48,45,9],
 ['折影兽','消失后折跃到玩家侧后方',62,61,46,10],
 ['绛巢母','缓行孵化，死亡时释放雷针蜂',96,34,53,10],
 ['逐风弓灵','游走，用远距离预判箭拦路',62,57,47,11],
 ['缚丝蛛','交叉移动，向两侧铺减速蛛网',63,52,50,9],
 ['战鼓兽','踏步击鼓，让附近异兽加速',93,42,54,11],
 ['双面镜','左右镜像弹道向你合拢',67,49,47,10],
 ['蚀心须','靠近时汲取生命，离开红圈',81,58,49,9],
 ['漏刻灵','延迟轰击你刚才站过的位置',69,40,46,11],
 ['破城甲王','顶盾直冲，撞击后震地',185,55,66,14],
 ['霆羽隼','盘旋后连续三次俯冲',146,76,61,13],
 ['紫拳巨像','左右交替落拳，避开双圈',230,40,71,16],
 ['三首毒蛟','扭身后由三颗头分别喷毒',176,58,65,13],
 ['星轨炮台','旋转炮口，交错环射',201,43,62,12],
 ['螺旋血刃','螺旋切近，沿切线撒弹',158,74,64,14],
 ['霜背古兽','践踏，沿直线掀起冰阵',240,42,73,16],
 ['星核使','漂浮召唤三颗延时落星',170,48,66,13],
 ['烬拳暴君','越受伤越快，近身打出火环',212,58,69,15],
 ['折光裁决者','瞬移换边，十字光束封路',183,61,65,14],
 ['赤砂钳王','两钳合击，向前冲撞',1120,40,99,21],
 ['雷翼先知','空中巡航，沿斜线召唤雷击',1180,56,106,22],
 ['熔炉看守','跃击后喷出三排熔火',1240,42,107,23],
 ['昼时使徒','顺时针巡行，光环从外向内收缩',700,52,102,23],
 ['夜时使徒','接替昼时使徒，逆向巡行并释放暗星',720,61,108,24],
 ['赤砂巨神','重甲猛冲，扇形地裂与虫群',1160,36,121,23],
 ['荧晶之眼','牵引后射出旋转双层星环',1210,39,125,24],
 ['五首灾龙','蛇形逼近，五首喷火封锁走位',1240,46,128,25],
 ['深渊领主','踏步逼近，召唤虫群与交叉震波',1200,37,132,23],
 ['星蚀女皇','三阶段星雨，公主协助击穿护盾',2150000,42,163,117]
);
const debut=[1,1,2,2,3,3,4,6,7,8,9,
 1,2,3,4,6,7,8,9,11,12,13,14,16,17,18,19,21,22,23,
 4,7,9,11,13,16,18,21,23,24,26,28,31,33,36,
 3,6,9,12,16,19,22,26,31,34,5,15,25,35,35,10,20,30,40,41];
const classes=['普通','特殊','精英','小首领','大首领','终极'];
const groupOf=i=>i<30?0:i<45?1:i<55?2:i<60?3:i<64?4:5;
const airIDs=new Set([4,8,15,18,23,27,30,33,34,36,37,42,43,44,46,50,52,54,56,58,59,61,64]);
const catalog=()=>meta.beasts||(meta.beasts=[]);
let wild=[],rare=[],champions=[],marks=[],discoverSave=0;
// Four disjoint main habitats. Species IDs stay stable for existing collections.
// Endless arenas recombine selected species into new themed groups.
const populations=[
 [[0,1,11,12,2,13,14,21],[32,35,41],[45,46]],
 [[20,6,15,4,23,24,25],[30,31,34,36],[47,51]],
 [[5,8,16,17,3,7,26],[38,39,40],[48,50,53]],
 [[18,22,27,29,9,10,19,28],[33,37,42,43,44],[49,52,54]],
 [[6,11,8,12,15,26],[31,36,38,41],[45,48,51]],
 [[6,15,20,23,24,27],[30,34,36,37],[46,51]],
 [[2,9,13,14,18,22,28],[31,32,35,42],[45,49,53]],
 [[3,7,16,17,25,26,29],[33,38,39,40],[47,48,50]]
];
const winds=[
 ['流星雨','远程增伤 12%，小怪移速 +6%'],
 ['炽热地壳','近战增伤 18%，精英生命 +10%'],
 ['极光','闪避冷却少 0.35 秒，特殊怪增多'],
 ['双生潮','普通怪更多，生命降低 16%'],
 ['低重力','移速 +12%，小怪移速 +8%'],
 ['雷暴','暴击率 +8%，小怪生命 +7%']
];
function beginJourney(){
 const prev=meta.lastWind;
 P.weather=shuffle([0,1,2,3,4,5]);
 if(P.weather[0]===prev)[P.weather[0],P.weather[1]]=[P.weather[1],P.weather[0]];
 meta.lastWind=P.weather[0];
 P.lead=pick([0,1,11,12].filter(i=>i!==meta.lastLead));meta.lastLead=P.lead;
 P.seed=Math.floor(rand(9999999))
}
function populateZone(){
 marks=[];hazes=[];
 const lap=Math.floor((wave-1)/10),step=(wave-1)%10;
 const id=P.location,sector=(P.endless?'e':'m')+lap+'-'+id;
 if(!P.weather)beginJourney();
 if(P.habitat?.sector!==sector){
  const orders=populations[id].map(row=>shuffle(row.slice()));
  const first=orders[0];
  if(!id&&!P.endless){
   first.splice(first.indexOf(P.lead),1);first.unshift(P.lead);
   for(const i of [1,2])if(![0,1,11,12].includes(first[i])){
    const j=first.findIndex((k,j)=>j>i&&[0,1,11,12].includes(k));
    [first[i],first[j]]=[first[j],first[i]]
   }
  }
  P.habitat={sector,orders,wind:P.weather[(lap+(P.endless?2:0))%6]}
 }
 const {orders,wind}=P.habitat;P.wind=wind;
 const all=P.endless||id===4;
 const spawnAt=(k,j)=>k===0?Math.max(0,j-2):k===1?1+j:2+3*j;
 const groups=orders.map((row,k)=>row.filter((i,j)=>{
  const start=spawnAt(k,j);
  if(!all&&start===step)marks.push(i);
  return all||start<=step
 }));
 const lead=groups[0][(step+(step?P.seed:0))%groups[0].length];
 wild=[...groups[0],lead,lead];rare=groups[1];champions=groups[2];
 P.foremost=lead;
}
function climate(){
 const [n,d]=winds[P.wind??0];
 return '<small>本区 · '+n+'　'+d+'<br>主要敌人 · '+[...new Set(wild)].map(i=>enemies[i][0]).join('、')+'</small>'
}
function zoneArrival(){
 if(!P.final&&wave%10===1){
  const [name,desc]=winds[P.wind];
  toast(zone.name+' · '+name+'　'+desc)
 }
}
function expedition(){
 if(discoverSave){save();discoverSave=0}
 for(const i of marks){
  if(i===P.foremost)continue;
  const m=addMob(i,undefined,undefined,149+i%3*29);
  if(i>=45)m.cd=.75
 }
}
function gateID(){return wave%10===0?60+(Math.floor(wave/10)-1)%4:55+Math.floor((wave-1)/10)%(P.endless?5:4)}
function specimen(i){
 if(i>=55)return ['gates',136,(i-55)%4*8,Math.floor((i-55)/4)*8,8];
 if(i<11)return ['mobFrames',64,i%4*12,Math.floor(i/4)*12,12];
 const gate=i>=55,j=i-(gate?55:11),cols=gate?4:6;
 return [gate?'gates':'fauna',gate?100:52,j%cols*8,Math.floor(j/cols)*8,8]
}
const atlasData=enemies.map((_,i)=>specimen(i));
function collection(k=0){
 state='collection';
 const found=catalog();
 const list=enemies.map((_,i)=>i).filter(i=>groupOf(i)===k);
 show(heading('异兽图鉴','<small>遭遇 '+found.length+' / 65</small>')+
 '<div class="beastTabs">'+classes.map((name,i)=>btn('species'+i,name,k===i?'hot':'')).join('')+'</div>'+
 '<small>'+classes[k]+' · '+list.length+' 种　主线首次出场波次</small><div class="list specimens">'+list.map(i=>{
  const seen=found.includes(i);
  return '<div class="specimen"><canvas width="136" height="136" data-mon="'+i+'"></canvas><div><strong>'+enemies[i][0]+'</strong> <em>'+(seen?'已遭遇':'未遇见')+'</em><small>'+enemies[i][1]+'</small><small class="where">'+(i<55?zones[populations.findIndex(row=>row.some(g=>g.includes(i)))].name:i===64?'最终战':i===59?'第 35 波 · 接力':'第 '+debut[i]+' 波')+'</small></div></div>'
 }).join('')+'</div>','zoo');
 classes.forEach((_,n)=>on('species'+n,()=>collection(n)));
 on('close',()=>book());
 const root=document.querySelector('.specimens'),cells=Array.from(root.querySelectorAll('canvas'));
 let lastFrame=-1;
 function loop(now){
  if(!root.isConnected)return;
  const frame=Math.floor(now/105);
  if(frame!==lastFrame){
   lastFrame=frame;
   const box=root.getBoundingClientRect();
   for(const node of cells){
    const r=node.getBoundingClientRect();if(r.bottom<box.top||r.top>box.bottom)continue;
    let [id,size,x,y,count]=atlasData[+node.dataset.mon],g=node.getContext('2d');
    g.clearRect(0,0,136,136);
    if(+node.dataset.mon>=55){const j=+node.dataset.mon-55;g.drawImage($("dominion"),j%2*512+105,Math.floor(j/2)*307+3,302,302,0,0,136,136);continue}
    g.drawImage($(id),size*(x+frame%count),size*(y+Math.round(count*.36)),size,size,-13,-13,162,162)
   }
  }
  requestAnimationFrame(loop)
 }
 loop(0)
}
let hazes=[],pullBudget=0;
function markBlast(m,x,y,r,delay,kind='strike'){
 if(hazes.length>=24&&m!==boss||hazes.length>=40)return;
 hazes.push({x,y,r,kind,d:delay,life:delay,n:m.b,host:kind==='drain'?m:null})
}
function resolveFields(dt){
 for(const q of hazes){
  q.life-=dt;
  if(q.life>0)continue;
  let inside=dist(q,P)<q.r;
  if(inside&&P.inv<=0){
   const before=P.hp;
   hurt(q.n,q.kind==='ice');
   if(q.kind==='sear'&&P.hp<before){
    scorch=3.5;effect('text',P.x,P.y-52,'#ff9975',1.2,'灼伤 · 回复降低')
   }
   if(q.kind==='drain'&&q.host&&q.host.hp>0)q.host.hp=Math.min(q.host.max,q.host.hp+q.n*3)
  }
  effect('ring',q.x,q.y,q.kind==='ice'?'#9ceeff':'#ff7155',.27,q.r)
 }
 hazes=hazes.filter(q=>q.life>0)
}
function fieldDraw(){
 for(let q of hazes){
  let c=q.kind==='ice'?'#7bd4ff':q.kind==='drain'?'#ff85cb':'#ff6745';
  circle(q.x,q.y,q.r,c+'29');circle(q.x,q.y,q.r,c,1.7);circle(q.x,q.y,q.r*(1-q.life/q.d),'#ffde96',2);
  if(q.life<.32)text('!',q.x,q.y+6,18,'#fff')
 }
}
function volleyFrom(m,a,n,step,speed){
 for(let j=0;j<n;j++)nasty(m,a+step*(j-(n-1)/2),speed)
}
function spinBurst(m,a,n,v){volleyFrom(m,a,n,TAU/n,v)}
function swarm(m,i,n){
 for(let j=0;j<n&&mobs.length<213;j++)addMob(i,m.x+35*Math.cos(TAU*j/n),m.y+35*Math.sin(TAU*j/n))
}
function flank(m,a,r){
 const point=nearSite(P,r,a);effect('ring',m.x,m.y,'#cf93ff',.25,45);
 m.x=point.x;m.y=point.y;keepInside(m);effect('ring',m.x,m.y,'#cf93ff',.25,46)
}
function drawIn(m,d,dt,power){
 if(d<215&&d>18&&P.dashing<=0){
  const len=Math.min(dt*power,pullBudget);pullBudget-=len;let pull=len/d;P.x+=(m.x-P.x)*pull;P.y+=(m.y-P.y)*pull;keepInside(P)
 }
}
function speciesStep(m,dt,d,a,v){
 let {i,x,y}=m,phase=m.clock,side=m.a<PI?1:-1;
 const w=Math.sin(phase*(2+i%7)+m.a),b=Math.cos(phase*3+m.a);
 let speed=v,theta=a;
 const shoot=m.cd<=0&&d<372;
 const attack=(cd)=>{m.cd=cd;m.action=.28;m.cycle=(m.cycle||0)+1};
 const aim=Math.atan2(P.y+P.vy*.33-y,P.x+P.vx*.33-x);
 const strafe=(r)=>{theta+=side*Math.max(0,1.65-d/r);if(d<r*.58)theta+=side*.65};
 const lunge=(cd,dur,angle=a)=>{attack(cd);m.dir=angle;m.charge=dur};
 const stamp=(x,y,r,delay=1,kind)=>markBlast(m,x,y,r,delay,kind);
 const rain=(angle,count,rad,step,kind)=>{
  for(let j=0;j<count;j++){let z=(j-(count-1)/2)*step;stamp(P.x+Math.cos(angle)*z,P.y+Math.sin(angle)*z,rad,.93+.145*j,kind)}
 };
 m.lift=0;m.action=Math.max(0,(m.action||0)-dt);
 if(m.shield>0&&i>=55)speed*=.58;
 switch(i){
 case 11:strafe(146);if(shoot){nasty(m,a,162);attack(2.6)}break;
 case 12:speed*=.18+2.42*Math.max(0,Math.sin(phase*9));m.lift=Math.max(0,Math.sin(phase*9))*.28;break;
 case 13:if(shoot&&d<157)lunge(2.7,.32);else theta+=w*.13;break;
 case 14:m.armored=Math.sin(phase*3)>.23;speed*=m.armored?.32:1.62;break;
 case 15:theta+=.7*b;if(shoot){nasty(m,a+(m.cycle%2?.185:-.185),140);attack(1.93)}break;
 case 16:theta+=.97*Math.sin(phase*8);break;
 case 17:speed*=1+.86*b;break;
 case 18:theta+=side*clamp(d/136,.17,1.03);speed*=1.38;break;
 case 19:if(d<201)speed=0;if(shoot){nasty(m,aim,199);attack(2.94)}break;
 case 20:theta+=Math.sign(w)*.81;m.lift=Math.abs(w)*.19;if(shoot&&d<112)lunge(2.4,.21,aim);break;
 case 21:if(shoot&&d<183){m.wait=.43;lunge(3.3,.47,a+.09*side)}break;
 case 22:theta+=side*Math.sign(b)*.95;if(shoot&&d<118){rain(a+PI*.5,2,39,54);attack(2.76)}break;
 case 23:if(d<95&&shoot){nasty(m,a,173);attack(2.2);m.back=.62}if(m.back>0){m.back-=dt;speed*=-1.6}break;
 case 24:if(shoot){stamp(x,y,57,1.84);attack(3.67)}break;
 case 25:if(d<206){speed=0;if(shoot){spinBurst(m,phase,6,104);attack(3.88)}}break;
 case 26:theta+=.63*b;if(d<118&&shoot){volleyFrom(m,a,3,.44,92);attack(3.4)}break;
 case 27:speed*=1+.28*w;theta+=side*.37;if(shoot){volleyFrom(m,a,2,.84,162);attack(2.72)}break;
 case 28:strafe(209);if(m.cd<.52)speed=0;if(shoot){nasty(m,a,132);nasty(m,a,209);attack(3.38)}break;
 case 29:theta+=w*.46;if(shoot&&d<138){lunge(2.51,.24,aim);stamp(x,y,83,.76)}break;
 case 30:case 31:case 41:{
  if(i===30)strafe(215);else if(i===31)speed*=.84;else speed*=1+.5*w;
  if(shoot){
   let n=0;
   for(let ally of mobs){
    if(ally===m||ally.hp<=0||ally.i>=45||dist(ally,m)>153)continue;
    if(i===30){if(ally.hp>=ally.max)continue;ally.hp=Math.min(ally.max,ally.hp+ally.max*.32)}
    if(i===31)ally.shield=.72;
    if(i===41)ally.haste=2.3;
    beam(m,ally,i===30?'#6dffc4':i===31?'#83bfff':'#ffb469',1.6,.24);
    if(++n>=4)break
   }
   effect('ring',x,y,i===30?'#6dffc4':i===31?'#83bfff':'#ffb469',.43,126);attack(3.82)
  }break}
 case 32:strafe(112);if(shoot){stamp((x+P.x)/2,(y+P.y)/2,49,1.43);attack(2.63)}break;
 case 33:strafe(301);if(shoot){swarm(m,0,2);attack(5)}break;
 case 34:if(d<194)speed*=.25;if(shoot){attack(4);m.pull=.86;effect('ring',x,y,'#cc88ff',.7,191)}if(m.pull>0){m.pull-=dt;drawIn(m,d,dt,66)}break;
 case 35:theta+=w*.41;speed*=1+.43*b;break;
 case 36:theta+=.9*w;if(shoot){stamp(P.x,P.y,67,1.26,'ice');attack(4.3)}break;
 case 37:if(shoot&&d>115){flank(m,a+side*.85,138);attack(4.3);return}speed*=1+.35*b;break;
 case 38:speed*=.8+.52*Math.abs(w);theta+=.31*side;break;
 case 39:strafe(285);if(shoot){nasty(m,aim,273);attack(2.45)}break;
 case 40:theta+=w*1.03;if(shoot){rain(a+.86,2,48,85,'ice');attack(4.54)}break;
 case 42:theta+=Math.sign(w)*.83;if(shoot){for(let s of [-1,1]){
   let q={x:x+s*88*Math.sin(a),y:y-s*88*Math.cos(a),b:m.b};
   beam(m,q,'#bf8bff',2,.15);nasty(q,Math.atan2(P.y-q.y,P.x-q.x),134)
  }attack(3.47)}break;
 case 43:if(d<129&&shoot){stamp(x,y,115,1.1,'drain');attack(3.14)}if(m.cd>2.02)speed=0;break;
 case 44:strafe(315);if(shoot){stamp(P.x,P.y,76,1.53);attack(2.33)}break;
 case 45:if(shoot){lunge(3.48,.55);m.wait=.56;m.shield=.53;m.slam=true}break;
 case 46:strafe(207);if(m.charge>0)m.lift=.21;if(shoot){lunge(m.cycle%3===2?3.46:.91,.29,aim);m.lift=.21}break;
 case 47:speed*=.9+.24*w;if(shoot){rain(a+PI*.5,2,69,121);attack(2.73)}break;
 case 48:theta+=.83*b;if(shoot){for(let j=-1;j<=1;j++)nasty(m,a+j*.32,138+j*32);attack(2.81)}break;
 case 49:if(d<264)speed=.2*v;if(shoot){spinBurst(m,phase,8,123);attack(2.51)}break;
 case 50:theta+=side*.99;speed*=1.6;if(shoot){volleyFrom(m,theta,4,.31,148);attack(2.34)}break;
 case 51:if(shoot){rain(a,3,57,95,'ice');attack(3.94)}if(m.action)speed=0;break;
 case 52:strafe(232);if(shoot){for(let j=0;j<3;j++){let u=a+j*TAU/3;stamp(P.x+62*Math.cos(u),P.y+62*Math.sin(u),59,1+j*.25)}attack(4.13)}break;
 case 53:speed*=1.68-.76*m.hp/m.max;if(d<165&&shoot){spinBurst(m,a,10,116);attack(2.95)}break;
 case 54:if(shoot){flank(m,a+PI/2*side,158);rain(0,3,38,81);rain(PI*.5,3,38,81);attack(5.4);return}theta+=w*.38;break;
 case 55:if(shoot){rain(a+PI*.5,2,64,107);lunge(3.3,.36);m.wait=.75}break;
 case 56:strafe(254);speed*=1.4;if(shoot){rain(m.cycle%2?.78:-.78,5,59,82);volleyFrom(m,a,3,.48,142);attack(2.83)}break;
 case 57:if(shoot){stamp(P.x,P.y,92,1);lunge(3.75,.48,aim);m.wait=.45;m.slam=true}
  if(m.cd>2.26&&m.cd<2.82&&m.volley!==m.cycle){m.volley=m.cycle;for(let j=0;j<3;j++)volleyFrom(m,a,5,.33,94+j*44)}break;
 case 58:theta+=1.13;speed*=1.5;if(shoot){
  for(let j=0;j<9;j++){const u=j*TAU/9+t;let q={x:P.x+218*Math.cos(u),y:P.y+218*Math.sin(u),b:m.b};nasty(q,u+PI,113)}
  attack(2.7)}break;
 case 59:theta-=1.19;speed*=1.53;if(shoot){spinBurst(m,-phase,7,162);stamp(P.x,P.y,71,1.5);attack(1.92)}break;
 case 60:if(shoot){for(let j=-2;j<=2;j++)stamp(x+146*Math.cos(a+.46*j),y+146*Math.sin(a+.46*j),63,1.12);
   swarm(m,11,2);lunge(3.4,.56,aim);m.wait=.71}break;
 case 61:strafe(275);if(shoot){m.pull=1;attack(3.44);effect('ring',x,y,'#c66efa',.95,217)}
  if(m.pull>0){drawIn(m,d,dt,83);m.pull-=dt;if(m.pull<=0){spinBurst(m,phase,13,117);spinBurst(m,-phase,11,164)}}break;
 case 62:theta+=.84*Math.sin(phase*2.45);if(shoot){
  for(let j=-2;j<=2;j++){let u=a+j*.43;volleyFrom(m,u,2,.128,172);stamp(x+194*Math.cos(u),y+194*Math.sin(u),48,1.42)}
  attack(2.8)}break;
 case 63:speed*=1+.24*Math.sin(phase*5);if(shoot){
  spinBurst(m,a,16,101);rain(0,3,61,135);rain(PI*.5,3,61,135);swarm(m,29,3);attack(2.76)}break
 }
 if(m.wait>0){m.wait-=dt;speed=i===21?-62:0}
 else if(m.charge>0){
  m.charge-=dt;theta=m.dir;speed=i===46?493:357;
  if(m.charge<=0&&m.slam){stamp(x,y,93,.68);m.slam=false}
 }
 if(d<12+m.z*.3){
  const hp=P.hp;hurt(m.b,i===16);
  if(i===17&&P.hp<hp)m.hp=Math.min(m.max,m.hp+m.b*2);
  if(!m.charge)speed=-27
 }
 m.x+=Math.cos(theta)*speed*dt;m.y+=Math.sin(theta)*speed*dt;
 walkMob(m,m.x-x,m.y-y,groundAngle(Math.cos(theta),Math.sin(theta)),dt);
 if(i<55&&d>Math.hypot(W,H)/S+155){const q=chooseSpawn(292,m.z);m.x=q.x;m.y=q.y}
}
const sovereign=['#ff5739','#43c8ff','#ffa131','#ffdc74','#baa0ff','#ff8540','#49ffae','#ff461f','#ff1762','#f572ff'];
function royalAura(m){
 const c=sovereign[m.i-55],r=m.z*.59,n=m.big?12:6;
 ctx.save();ctx.translate(m.x,m.y+m.z*.21);ctx.scale(1,.54);
 light(ctx,0,0,r*1.62,c+'82');circle(0,0,r,c+'6c',1.7);
 ctx.rotate(t*.42);
 for(let j=0;j<n;j++){
  ctx.rotate(TAU/n);const u=r*(1.03+.09*Math.sin(3*t+j));
  facet(c+'86',r*.9,-5,u+10,0,r*.9,5,r*.94,0);
  line(r*.80,0,r*.93,0,'#fffcca',1.7)
 }
 ctx.restore();
 ctx.save();ctx.translate(m.x,m.y-m.z*.1);
 const k=m.big?7:4;
 for(let j=0;j<k;j++){
  let a=PI+(j+.5)*PI/k,z=r*(1.01+.05*Math.cos(t*2+j));
  ctx.save();ctx.rotate(a);
  facet(c+'91',z*.67,-5,z*(m.big?1.32:1.11),0,z*.67,5);
  line(z*.76,0,z*1.08,0,'#ffffea',1.5);ctx.restore()
 }
 ctx.restore()
}
function bossBanner(){
 if(!boss||boss.hp<=0||boss.arrival==null)return;
 const u=t-boss.arrival;
 if(u<0||u>2.25)return;
 const j=boss.i-55,c=sovereign[j],w=Math.min(W*.93,450),h=Math.min(H*.145,w*.33),x=(W-w)*.5,y=Math.max(86,$('pause').offsetTop+83);
 ctx.save();ctx.globalAlpha=clamp(Math.min(u*6,(2.25-u)*3),0,1);
 ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 ctx.drawImage($('dominion'),j%2*512+1,Math.floor(j/2)*307+3,509,301,x,y-h*.24,w*.71,h*1.44);
 const grad=ctx.createLinearGradient(x,0,x+w,0);grad.addColorStop(0,'#070a13a0');grad.addColorStop(.28,'transparent');grad.addColorStop(.66,'#090a14');grad.addColorStop(1,'#1a101e');
 rect(x,y,w,h,grad);rect(x,y,w,2,c);rect(x,y+h-2,w,2,c);
 text(j===9?'终 焉 降 临':boss.big?'领 主 降 临':'首 领 入 侵',x+w*.775,y+h*.34,Math.min(13,h*.19),c);
 text(enemies[boss.i][0],x+w*.775,y+h*.73,Math.min(23,h*.29,w*.061),'#fff1d6');
 ctx.restore()
}
