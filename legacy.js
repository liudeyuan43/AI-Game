// Per-character signature weapon, two bonded relics and active ability.
const vows=[
 [0,'曙光之誓','破晓','联盟金印','归航星章','号令',22,'6 秒内伤害 +35%，清除敌弹','号令延长 3 秒'],
 [6,'北辰猎手','天隼','观星镜','远望之眼','猎星',18,'5 秒内远程暴击率 +40%，开火加速 40%','猎星期间远程伤害再加 20%'],
 [8,'不动山河','镇岳','磐石印','山河战旗','金身',24,'无敌 2 秒并震退近敌','金身延长至 3 秒'],
 [1,'万象星图','天枢','霜火玉','天象仪','星陨',21,'冰封全屏小怪并轰击全场','星陨追加一道雷击'],
 [7,'幽冥引渡','忘川','引魂铃','归魂灯','夜行',23,'召满 4 名灵卫，集火并加速 6 秒','夜行期间灵卫伤害翻倍'],
 [4,'太虚真仙','诛星','白玉拂尘','乾坤葫芦','归一',6,'万剑归一，荡平全场并回满生命','万剑护身 · 归一额外展开剑阵']
];
// A drop goes to inventory. Only explicit binding activates its effects.
const legacy=meta.legacy||(meta.legacy=Array(6).fill(0));
const signature=i=>vows[i][0],reds=()=>legacy.slice(0,5).filter(x=>x&1).length;
const bonded=(i,id)=>id===signature(i)&&(legacy[i]&1);
const redBag=meta.redBag||(meta.redBag=legacy.slice());
function redRule(i,k){
 return '击杀怪物或首领，掷出装备时有机会获得本职业未收集的神器。初期 1%，之后每波加 0.3 个百分点，最高 10%。每波最多一件红装，入包后手动绑定。'
}
function redStatus(i,k){
 const mask=1<<k;
 return legacy[i]&mask?'已绑定':redBag[i]&mask?'待绑定':'未获得'
}
function redPanel(i){
 if(!redBag[i])return '';
 if(i===5&&!gates()[5])return '<div class="blood">五器归一　'+reds()+'/5<br>'+vows.slice(0,5).map(([id],j)=>'<span class="'+(legacy[j]&1?'litRed':'')+'">'+crew[j][0]+' · '+weapons[id][0]+(legacy[j]&1?' ✓':'')+'</span>').join('　')+'</div>';
 const [id,n,w,a,b,k,cd,d,complete]=vows[i];
 return '<div class="blood"><b>专属红装 · '+n+'</b><br>'+[w,a,b].map((x,j)=>!(redBag[i]&(1<<j))?'':'<span class="'+(legacy[i]&(1<<j)?'litRed':'')+'">'+x+(legacy[i]&(1<<j)?' ✓':'')+'</span>').join('　')+
 
 '<div class="'+(legacy[i]===7?'litRed':'')+'">三件套 · '+complete+'</div></div>'
}
function skillPos(){
 const [x,y]=dashPos();
 return H<460?[x-91,y]:[x,y-92]
}
function invoke(){
 if(state!=='run'||curtain>0||P.hp<=0||squadClock.cool>0)return;
 const r=P.role,e=squadClock,v=vows[r],complete=legacy[r]===7;
 if(complete)redBurst(r);e.cool=v[6]*(P.echo>=16&&P.firstCast?.75:1);P.firstCast=false;e.boost=[complete?9:6,5,complete?3:2,1,6,1][r];
 effect('ring',P.x,P.y,crew[r][2],.6,190);effect('text',P.x,P.y-56,crew[r][2],1,v[5]);sfx('reward',.42);
 if(r===0)shots=shots.filter(q=>!q.enemy);
 if(r===2){
  P.inv=Math.max(P.inv,e.boost);
  for(const m of mobs.slice())if(dist(P,m)<180){
   hit(m,90*(1+heat()*4),'#ffc775',true);
   if(m!==boss){const a=Math.atan2(m.y-P.y,m.x-P.x);m.x+=75*Math.cos(a);m.y+=75*Math.sin(a);keepInside(m)}
  }
 }
 if(r===3||r===5){
  if(r===5){P.hp=P.max;effect("ring",P.x,P.y,"#ffee99",.58,220);shots=shots.filter(q=>!q.enemy)}
  for(const m of mobs.slice()){
   if(r===3&&(Math.abs(m.x-cameraX)>W/(2*S)+m.z||Math.abs(m.y-cameraY)>H/(2*S)+m.z))continue;
   if(m!==boss)m.ice=2;
   flare(3,m,65,'#bdefff',0,.4);
   hit(m,r===5?1e8:110*(1+pressure()*.22),'#8ddcff');
   if(r===3&&complete){discharge(P,m);hit(m,50*(1+pressure()*.22),'#b3eaff')}
  }
 }
 if(r===4){while(spirits.length<4)raiseSoul();squadDash();e.focus=6}
}
function rebirth(){
 P.revived=true;P.hp=Math.ceil(P.max*.5);P.inv=2.5;scorch=0;
 if(meta.run){meta.run.P.revived=true;save()}
 effect('ring',P.x,P.y,'#a0ffca',.9,212);sfx('reward',.5);toast('归魂 · 复活机会已使用')
}
