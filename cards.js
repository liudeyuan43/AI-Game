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
 ['霜华','ice','暴击冻结小怪 0.45 秒']
];
icons.blade='M22 1 19 9 10 17 7 14 15 5ZM3 10l11 11-2 2-4-4-4 4-3-3 4-4-4-4Z';
const families=['破坏','守护','异能'],hues=['#ff9655','#58ead0','#bf9bff'];
const combos=[
 ['volley',[0,1],'超载弹幕','每 12 杀向四周发射 12 枚能量弹'],
 ['surge',[1,2],'致命电流','暴击从 2 倍变为 2.6 倍伤害'],
 ['hunt',[0,2],'猎王','对首领额外造成 35% 伤害'],
 ['shield',[3,4],'星光屏障','抵挡一次伤害，每 12 秒恢复'],
 ['trail',[4,5],'流动之泉','每移动 300 距离，回复 4 生命'],
 ['bash',[3,5],'破阵','闪避时震伤并冻结附近小怪'],
 ['scrap',[6,7],'丰收','每 30 杀多获 5 零件'],
 ['chill',[7,8],'寒锋','近战命中冻结小怪 0.6 秒'],
 ['mist',[6,8],'霜降','每次升级时释放大范围冰爆'],
 ['fury',[0,7],'灼热刀锋','近战额外造成 35% 伤害'],
 ['haste',[1,5],'闪电步','闪避冷却缩短 0.7 秒，最低 1 秒'],
 ['shatter',[2,8],'碎冰','对已冻结的敌人增伤 50%'],
 ['frenzy',[0,1,2],'赤焰风暴','触发狂热只需 30 连斩'],
 ['aegis',[3,4,5],'不屈之躯','受击伤害降低 30%'],
 ['nova',[6,7,8],'极地漩涡','每 6 秒引爆一次全方位冰环']
];
const owned=id=>P.deck.includes(id);
function syncDeck(){
 if(!Array.isArray(P.deck))P.deck=[];
 P.bonus={};
 for(const [key,required] of combos)if(required.every(owned))P.bonus[key]=true;
 P.guard=P.guard||0;P.steps=P.steps||0;P.nova=P.nova||6
}
function combosFor(id){
 return combos.filter(([,ids])=>ids.includes(id)&&ids.every(i=>i===id||owned(i)))
}
function takeCard(id){
 if(owned(id))return;
 const activated=combosFor(id);
 P.deck.push(id);
 if(cards[id][3])cards[id][3]();
 syncDeck();
 if(activated.length){
  toast('激活 · '+activated.map(r=>r[2]).join(' / '));
  beep(520,.46,'triangle',.14,1460)
 }else toast('已获得「'+cards[id][0]+'」')
}
function cardTicks(dt,dx,dy){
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
 if(owned(6)&&kills%4===0)xp++;
 if(b.scrap&&kills%30===0)parts+=5;
 if(b.volley&&kills%12===0){
  for(let j=0;j<12;j++){
   const a=TAU*j/12+t;
   shots.push({x:P.x,y:P.y,vx:Math.cos(a)*430,vy:Math.sin(a)*430,d:.76,n:42,c:'#ff9348'})
  }
  effect('ring',P.x,P.y,'#ffac51',.22,68)
 }
}
function comboPanel(back,library=false){
 const deck=library?[]:P.deck;
 const active=ids=>ids.every(i=>deck.includes(i));
 const order=combos.slice().sort((a,b)=>Number(active(b[1]))-Number(active(a[1])));
 const page=tab=>{
  const buttons='<div class="row deckTabs">'+btn('pairs','组合 · '+order.filter(r=>active(r[1])).length+'/15',tab?'':'hot')+btn('collection','卡牌 · '+deck.length+'/9',tab?'hot':'')+'</div>';
  const list=tab?cards.map(([n,k,d],i)=>'<div class="comboRow '+(deck.includes(i)?'held':'')+'"><strong style="color:'+hues[Math.floor(i/3)]+'">'+icon(k)+n+'</strong><small>'+d+'</small><b>'+(deck.includes(i)?'已持有':families[Math.floor(i/3)])+'</b></div>'):
   order.map(([key,ids,name,d])=>'<div class="comboRow '+(active(ids)?'ready':'')+'"><strong>'+name+'</strong><small>'+d+'</small><b>'+ids.map(i=>'<span style="color:'+(deck.includes(i)?'#6dffd8':'#b2bdce')+'">'+cards[i][0]+'</span>').join(' + ')+'</b></div>');
  show(heading(library?'卡牌图鉴':'本局卡组')+buttons+'<div class="list deckList">'+list.join('')+'</div><small>偶数级选牌 · 凑齐自动激活 · 同一张牌可参与多组组合</small>');
  on('close',back);on('pairs',()=>page(0));on('collection',()=>page(1))
 };
 page(0)
}
function draftCard(lastIds=[]){
 let pool=shuffle(cards.map((_,i)=>i).filter(i=>!owned(i)));
 // Offer at least one match when possible. Prefer unseen cards after a reroll.
 if(lastIds.length)pool.sort((a,b)=>Number(lastIds.includes(a))-Number(lastIds.includes(b)));
 let best=pool.find(i=>combosFor(i).length);
 if(best!==undefined){pool.splice(pool.indexOf(best),1);pool.unshift(best)}
 let ids=shuffle(pool.slice(0,3));
 let options=ids.map(id=>{
  const [name,k,d]=cards[id],family=Math.floor(id/3),hits=combosFor(id);
  const need=combos.find(([,a])=>a.includes(id)&&a.length===2);
  hits.sort((a,b)=>b[1].length-a[1].length);
  const line=hits.length?'与'+hits[0][1].filter(i=>i!==id).map(i=>cards[i][0]).join('、')+' · '+hits[0][2]+(hits.length>1?' +'+(hits.length-1):''):
    '搭配'+cards[need[1].find(i=>i!==id)][0]+' · '+need[2];
  return [name,k,d,hues[family],families[family],line,hits.length?hits[0][3]:need[3],()=>takeCard(id),hits.length]
 });
 // The final two draws still provide three useful choices.
 const alternatives=buffPool();
 while(options.length<3){
  const [n,k,d,f]=buffs[alternatives.pop()];
  options.push([n,k,d,'#89caff','属性','即时强化','不消耗剩余卡牌',f,0])
 }
 const render=()=>{
  const body=options.map(([n,k,d,c,tag,label,desc,apply,count],i)=>
   '<button class="collect '+(count?'match':'')+'" style="--hue:'+c+'" id="pick'+i+'"><div class="sigil">'+icon(k)+'</div><div class="cardName"><small>'+tag+(count?' · 可激活':'')+'</small> '+n+'</div><div>'+d+'</div><div class="detail"><b>'+label+'</b><small>'+desc+'</small></div></button>').join('');
  show(heading('战术选牌 · 三选一','<small>LV. '+level+'</small>',false)+'<div class="draft">'+body+'</div><div class="row deckTabs">'+btn('myDeck','查看组合 · '+P.deck.length+' 张')+(levelRoll?btn('redraw','免费重抽一次'):'')+'</div>');
  on('myDeck',()=>comboPanel(render));
  if(levelRoll)on('redraw',()=>{levelRoll=0;draftCard(ids)});
  options.forEach((o,i)=>on('pick'+i,()=>{o[7]();resume()}))
 };
 render()
}
