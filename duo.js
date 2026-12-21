// Keys are sorted card IDs. One equipped pair per run, independent of passive recipes.
const duos={
 '01':['焰电','攻击间隔缩短 10%，每秒发出火星',{rate:.1,fire:1}],
 '02':['灼瞳','暴击附带灼烧',{ignite:2}],
 '03':['熔甲','减伤 8%，受伤时震出火环',{guard:.08,retort:1}],
 '04':['烬泉','每 5 秒回复 3 点并释放火环',{heal:3,pulse:1}],
 '05':['踏火','移速 +8%，攻击附带灼烧',{move:.08,ignite:1}],
 '06':['焰星','每 5 秒在最近敌人处爆炸',{pulse:2}],
 '07':['赤刃','近战附带灼烧，近战伤害 +12%',{blade:.12,ignite:3}],
 '08':['冰火','冻结目标受到灼烧，额外增伤 15%',{cold:.15,ignite:4}],
 '12':['锁心','暴击率 +8%，攻速提高 5%',{crit:.08,rate:.05}],
 '13':['雷甲','受伤时麻痹近敌，减伤 6%',{guard:.06,retort:2}],
 '14':['电泉','每 5 秒回复 4 生命，攻速 +5%',{heal:4,rate:.05}],
 '15':['风雷','移动时攻速 +18%',{sprint:.18}],
 '16':['聚能','远程伤害 +10%，攻速 +6%',{far:.10,rate:.06}],
 '17':['雷斩','近战伤害 +10%，攻速 +9%',{blade:.1,rate:.09}],
 '18':['电霜','攻速 +8%，每 5 秒释放冰雷',{rate:.08,pulse:3}],
 '23':['守望','生命低于一半时暴击率 +25%',{risk:.25}],
 '24':['复苏','暴击率 +5%，每 5 秒回复 4 生命',{crit:.05,heal:4}],
 '25':['隼翼','移速 +20%，移动时暴击率 +5%',{move:.20,eye:.05}],
 '26':['破星','对首领和精英伤害 +20%',{hunt:.20}],
 '27':['月瞳','近战暴击率 +15%',{edge:.15}],
 '28':['雪镜','对冻结目标暴击率 +22%',{frost:.22}],
 '34':['净土','减伤 7%，每 5 秒回复 4 生命',{guard:.07,heal:4}],
 '35':['风墙','移动时减伤 14%，移速 +5%',{rush:.14,move:.05}],
 '36':['重甲','减伤 16%，移速降低 6%',{guard:.16,move:-.06}],
 '37':['格杀','减伤 7%，近战伤害 +15%',{guard:.07,blade:.15}],
 '38':['冰城','受伤时冻结近敌，减伤 9%',{guard:.09,retort:3}],
 '45':['流光','移速 +12%，每 5 秒回复 5 生命',{move:.12,heal:5}],
 '46':['引潮','每 5 秒回复 8 生命',{heal:8}],
 '47':['月泉','近战伤害 +14%，每 5 秒回复 4 生命',{blade:.14,heal:4}],
 '48':['冰莲','每 5 秒回复 3 生命，释放冰雷',{heal:3,pulse:3}],
 '56':['御风','移动速度 +26%',{move:.26}],
 '57':['追月','移速 +13%，近战伤害 +13%',{move:.13,blade:.13}],
 '58':['雪步','移速 +10%，免疫减速',{move:.1,noSlow:1}],
 '67':['碎月','近战伤害 +24%',{blade:.24}],
 '68':['寒星','远程伤害 +15%，冻结增伤 12%',{far:.15,cold:.12}],
 '78':['霜刃','近战命中小怪冻结 0.9 秒，冻结增伤 16%',{freeze:.9,cold:.16}]
};
const duoKey=pair=>pair.length!==2?'':pair.slice().sort((a,b)=>a-b).join(pair.some(x=>x>=10)?'-':'');
function unpackPair(key){return key.split(key.includes('-')?'-':'').map(Number)}
function tune(pair){
 const key=duoKey(pair);
 if(!duos[key]||!pair.every(owned))return;
 P.dual=key;P.dream=duos[key][2];logItem('unions',key)
}
function duoPanel(back,library=false){
 const deck=library?[]:P.deck;
 let pair=(!library&&P.dual)?unpackPair(P.dual):deck.slice(0,2),cursor=0;
 const render=()=>{
  const tile=(j,i)=>btn('dSlot'+j,i==null?'选择卡牌':icon(cards[i][1])+cards[i][0],j===cursor?'hot':'');
  const row='<div class="dualTop">'+tile(0,pair[0])+'＋'+tile(1,pair[1])+'</div>';
  const grid=cards.map(([name,k],i)=>!library&&!owned(i)?'':btn('dCard'+i,icon(k)+name+'<small>'+(deck.includes(i)?'持有':library?'预览':'未获得')+'</small>',pair.includes(i)?'chosen':'').replace('<button','<button style="--ink:'+hues[Math.floor(i/3)]+'"')).join('');
  const key=duoKey(pair),info=duos[key],use=info&&!library&&pair.every(owned);
  show(heading(library?'共鸣图鉴 · 预览':'双卡共鸣','<small>'+(library?'共 190 种':'本局 '+deck.length+' 张')+'</small>')+row+
   '<div class="dualResult">'+(info?'<b>'+info[0]+'</b>　'+info[1]:'点选下方任意两张不同的牌')+'</div><div class="dualDeck">'+(grid||'<small class="cardEmpty">本局暂无卡牌</small>')+'</div><small>上滑查看更多 · 暂停可更换，同一时间只激活一组。</small>'+
   (use?btn('dApply',P.dual===key?'正在使用':'装备「'+info[0]+'」','hot'):'<small>集齐两张牌后可装备</small>'));
  on('close',back);
  for(let j=0;j<2;j++)on('dSlot'+j,()=>{cursor=j;render()});
  cards.forEach((v,i)=>(library||owned(i))&&on('dCard'+i,()=>{
   if(pair.includes(i))cursor=1-pair.indexOf(i);
   else{pair[Math.min(cursor,pair.length)]=i;cursor=pair.length===1?1:1-cursor}
   render()
  }));
  if(use)on('dApply',()=>{tune(pair);if(state==='pause')snapshot();back();toast('共鸣 · '+info[0])})
 };render()
}
function duoTick(dt){
 const d=P.dream;
 P.runeCD=(P.runeCD??5)-dt;
 if(P.runeCD<=0){
  P.runeCD=5;
  if(d.heal)heal(d.heal);
  const v=d.pulse===2?nearest(P):P;
  if(d.pulse&&v){
   const frost=d.pulse===3,c=frost?'#7deaff':'#ff7d39';
   flare(frost?2:3,v,136,c,0,.45);area(v,136,90+level*2,c,frost?.65:0)
  }
 }
 if(d.fire&&Math.floor(t)!==Math.floor(t-dt))for(let j=0;j<5;j++)sparkShot(16,P,j*TAU/5+t,'#ff8835',16+level,0);
 for(const m of mobs)if(m.burn>0&&m.hp>0){
  m.burn-=dt;m.ember-=dt;
  if(m.ember<=0){
   m.ember+=.45;
   effect('spark',m.x,m.y,'#ff7939',.38,5,0,-105);
   hit(m,9+level*.55,'#ff7e32',false,false,true)
  }
 }
}
