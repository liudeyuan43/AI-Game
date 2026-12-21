// Cards belong to the current run. Evaluate each recipe independently so one card
// can complete two pairs and a trio at once. Passive stats are applied only on pick.
const cards=[
 ['烈焰','burst','全武器伤害 +12%',()=>P.atk+=.12],
 ['电涌','bolt','攻击速度 +12%',()=>P.rate+=.12],
 ['鹰眼','ring','暴击率 +10%',()=>P.crit+=.10],
 ['星盾','shield','生命上限和当前生命 +25',()=>{P.max+=25;heal(25)}],
 ['灵泉','cross','每 5 秒回复 3 生命',()=>P.regen+=3],
 ['疾风','dash','移动速度 +18',()=>P.speed+=18],
 ['引力','star','每 4 次击杀多获 1 经验'],
 ['月刃','blade','近战伤害 +25%'],
 ['霜华','ice','暴击冻结小怪 0.45 秒'],
 ['猎星','ring','远程伤害 +14%'],
 ['碎甲','burst','对精英伤害 +22%'],
 ['余光','star','对首领伤害 +13%'],
 ['轻羽','dash','闪避冷却减少 0.3 秒',()=>P.dodge+=.3],
 ['磐石','shield','受到的伤害降低 7%'],
 ['血誓','heart','生命不足 35% 时增伤 22%'],
 ['鸣雷','bolt','每 18 杀对最近的敌人放电'],
 ['潮汐','cross','每次闪避恢复 3 点生命'],
 ['利齿','blade','对低于 30% 生命的敌人增伤 25%'],
 ['心火','burst','狂热延长 1.5 秒'],
 ['星尘','chip','每次升级额外恢复 6 点生命']
];
icons.blade='M22 1 19 9 10 17 7 14 15 5ZM3 10l11 11-2 2-4-4-4 4-3-3 4-4-4-4Z';
const families=['破坏','守护','异能','狩猎','坚守','风暴','星火'],hues=['#ff9655','#58ead0','#bf9bff','#ffe27c','#a1ceff','#ff9fa3','#cbff96'];
const combos=[
 ['volley',[0,1],'超载弹幕','每 12 杀向四周发射 12 枚能量弹'],
 ['surge',[1,2],'致命电流','暴击从 2 倍变为 2.6 倍伤害'],
 ['hunt',[0,2],'猎王','对首领额外造成 35% 伤害'],
 ['shield',[3,4],'星光屏障','抵挡一次伤害，每 12 秒恢复'],
 ['trail',[4,5],'流动之泉','每移动 300 距离，回复 4 生命'],
 ['bash',[3,5],'破阵','闪避时震伤并冻结附近小怪'],
 ['scrap',[6,7],'丰收','每 30 杀多获 1～2 零件，每波最多 6 次'],
 ['chill',[7,8],'寒锋','近战命中冻结小怪 0.6 秒'],
 ['mist',[6,8],'霜降','每次升级时释放大范围冰爆'],
 ['fury',[0,7],'灼热刀锋','近战额外造成 35% 伤害'],
 ['haste',[1,5],'闪电步','闪避冷却缩短 0.7 秒，最低 1 秒'],
 ['shatter',[2,8],'碎冰','对已冻结的敌人增伤 50%'],
 ['eclipse',[9,2],'透镜','远程暴击率 +6%'],
 ['break',[10,9],'破围','对精英额外增伤 12%'],
 ['judge',[11,10],'裁决','对首领再增伤 10%'],
 ['swift',[12,5],'风驰','闪避结束后额外无敌 0.2 秒'],
 ['iron',[13,3],'坚城','低于半血时额外减伤 9%'],
 ['blood',[14,13],'孤勇','低于半血时攻速 +12%'],
 ['lance',[15,1],'雷矛','放电同时震伤附近敌人'],
 ['tide',[16,4],'涌泉','闪避再回复 3 点生命'],
 ['fang',[17,7],'獠牙','近战对残血敌人的增伤再加 18%'],
 ['heat',[18,0],'燃尽','狂热期间伤害额外提高 10%'],
 ['return',[19,12],'返航','升级时重置闪避冷却'],
 ['frenzy',[0,1,2],'赤焰风暴','触发狂热只需 30 连斩'],
 ['aegis',[3,4,5],'不屈之躯','受击伤害降低 30%'],
 ['nova',[6,7,8],'极地漩涡','每 6 秒引爆一次全方位冰环']
];
const owned=id=>P.deck.includes(id);
function syncDeck(){
 if(!Array.isArray(P.deck))P.deck=[];
 if(P.dual&&!unpackPair(P.dual).every(owned))P.dual=null;
 P.bonus={};P.dream=duos[P.dual]?.[2]||{};if(!P.dual&&P.deck.length>=2)tune(P.deck.slice(0,2));
 for(const [key,required] of combos)if(required.every(owned))P.bonus[key]=true;
 P.guard=P.guard||0;P.steps=P.steps||0;P.nova=P.nova||6
}
function combosFor(id){
 return combos.filter(([,ids])=>ids.includes(id)&&ids.every(i=>i===id||owned(i)))
}
function takeCard(id){
 if(owned(id))return;
 const activated=combosFor(id);
 P.deck.push(id);logItem('cards',id);
 if(cards[id][3])cards[id][3]();
 syncDeck();
 if(activated.length){
  toast('激活 · '+activated.map(r=>r[2]).join(' / '));
  beep(520,.46,'triangle',.14,1460)
 }else toast('已获得「'+cards[id][0]+'」')
}
function cardTicks(dt,dx,dy){
 duoTick(dt);
 const b=P.bonus;
 if(b.shield)P.guard=Math.max(0,P.guard-dt);
 if(b.trail){
  P.steps+=Math.hypot(dx,dy);
  if(P.steps>=300){P.steps-=300;heal(4);effect('text',P.x,P.y-28,'#69efc3',.48,'+4')}
 }
 if(b.nova){
  P.nova-=dt;
  if(P.nova<=0){P.nova+=6;area(P,236,92,'#8acfff',1.2)}
 }
}
function cardKill(){
 const b=P.bonus;
 if(owned(15)&&kills%18===0){
  const v=nearest(P);if(v){discharge(P,v);hit(v,65+level*2,'#83eeff');if(b.lance)area(v,99,41,'#a2deff')}
 }
 if(owned(6)&&kills%4===0)xp++;
 if(b.scrap&&waveKills<=180&&waveKills%30===0)parts+=supply(2);
 if(b.volley&&kills%12===0){
  for(let j=0;j<12;j++){
   const a=TAU*j/12+t;
   shots.push({x:P.x,y:P.y,vx:Math.cos(a)*430,vy:Math.sin(a)*430,d:.76,n:42,c:'#ff9348'})
  }
  effect('ring',P.x,P.y,'#ffac51',.22,68)
 }
}

// One successful field card per wave. Rolls happen on death, not when resuming a save.
let cardFlight=null;
function rollCard(m){
 if(P.cardWave||P.deck.length>=cards.length)return;
 const chance=m.i>=60?.65:m.i>=55?.40:m.elite?.014:.0012;
 if(rnd()>=chance)return;
 const pool=cards.map((_,i)=>i).filter(i=>!owned(i)),id=pick(pool);
 P.cardWave=true;
 takeCard(id);
 cardFlight={id,x:m.x,y:m.y,start:t};
 nextBackup=t;sfx('reward',.30,.4,1.16)
}
function paintCard(){
 if(!cardFlight)return;
 const {id,x,y,start}=cardFlight,u=(t-start)/.77;
 if(u>=1||u<0){cardFlight=null;return}
 const k=ease01((u-.36)/.64),c=hues[Math.floor(id/3)];
 ctx.save();ctx.translate(x+(P.x-x)*k,y+(P.y-y)*k-42*Math.sin(PI*u)-14);ctx.rotate(.34*(1-k)*Math.cos(u*6));
 const z=(1-k*.7)*Math.min(1,.45+u*6);ctx.scale(z,z);
 rect(-15,-21,30,42,c);rect(-13,-19,26,38,'#10182e');
 facet(c,0,-14,10,0,0,14,-10,0);facet('#fff5da',0,-9,4,0,0,9,-4,0);
 ctx.restore()
}
function comboPanel(back,library=false){
 const deck=library?[]:P.deck;
 const active=ids=>ids.every(i=>deck.includes(i));
 const order=combos.filter(([,ids])=>library||active(ids));
 const page=tab=>{
  const buttons='<div class="row deckTabs">'+btn('collection',library?'全部 20 张':'已获得 '+deck.length+' 张',tab?'hot':'')+btn('pairs',library?'联动图鉴':'生效联动 '+order.length,tab?'':'hot')+'</div>';
  const list=tab?(library?cards.map((_,i)=>i):deck).map(i=>{
   const [n,k,d]=cards[i];return '<div class="comboRow '+(library?'':'held')+'"><strong style="color:'+hues[Math.floor(i/3)]+'">'+icon(k)+n+'</strong><small>'+d+'</small><b>'+(library?'图鉴':families[Math.floor(i/3)])+'</b></div>'
  }):order.map(([key,ids,name,d])=>'<div class="comboRow '+(library?'':'ready')+'"><strong>'+name+'</strong><small>'+d+'</small><b>'+ids.map(i=>cards[i][0]).join(' + ')+'</b></div>');
  show(heading(library?'卡牌图鉴 · 仅预览':'本局卡组')+btn('duo',library?'预览 190 种共鸣':'双卡共鸣 · '+(duos[P.dual]?.[0]||'尚未激活'),'hot')+buttons+
   '<div class="list deckList">'+(list.join('')||'<div class="cardEmpty">'+icon('blade')+'<b>'+(tab?'本局还没捡到卡牌':'暂无生效联动')+'</b><small>击败怪物有机会掉卡，自动拾取。<br>每 10 波也可在刘德元商店购买。</small></div>')+'</div><small>普通怪 0.12% · 精英 1.4% · 小首领 40% · 大首领 65%<br>每波最多掉 1 张，开新局清空。商店购买另计。</small>');
  on('duo',()=>duoPanel(()=>page(tab),library));on('close',back);on('pairs',()=>page(0));on('collection',()=>page(1))
 };
 page(1)
}
// Each card contributes one distinct modifier to the additional two-card recipes.
const echoesOfCards=[
 ['far',.075,'远程 +7.5%'],['rate',.075,'攻速 +7.5%'],['crit',.055,'暴击 +5.5%'],['guard',.065,'减伤 6.5%'],
 ['heal',4,'每 5 秒恢复 4'],['move',.13,'移速 +13%'],['pulse',2,'每 5 秒星爆'],['blade',.13,'近战 +13%'],
 ['freeze',.52,'近战冻结 0.52 秒'],['eye',.11,'移动暴击 +11%'],['hunt',.17,'猎杀精英首领 +17%'],
 ['frost',.17,'对冻结目标暴击 +17%'],['noSlow',1,'免疫减速'],['rush',.13,'移动减伤 13%'],
 ['risk',.21,'残血暴击 +21%'],['retort',2,'受击雷震'],['sprint',.13,'移动攻速 +13%'],
 ['edge',.11,'近战暴击 +11%'],['ignite',1,'命中灼烧'],['fire',1,'每秒释放星火']
];
for(let a=0;a<20;a++)for(let b=Math.max(9,a+1);b<20;b++){
 const [x,m,left]=echoesOfCards[a],[y,n,right]=echoesOfCards[b];
 duos[duoKey([a,b])]=[cards[a][0]+'·'+cards[b][0],left+'，'+right,{[x]:m,[y]:n}]
}
