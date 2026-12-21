const treasures=['冰霜引擎','生命汲取','狂热之心','不死鸟','猎王印记','连锁爆破','幻影步','战神契约'].map(name=>[name]);
const relicStats=[
 [[.8,140],[1,185],[1.2,235]],
 [[25,4],[23,5],[21,6]],
 [[7],[8],[9]],
 [[60,3],[75,3.5],[90,4]],
 [[42],[52],[65]],
 [[18,55],[16,70],[14,85]],
 [[6,1.4],[8,1.5],[10,1.6]],
 [[45,20],[56,25],[68,30]]
];
// The first three ranks remain compatible with saves from 1.9.4.
const greater=i=>[2,3,4,7].includes(i);
const relicClass=i=>greater(i)?'大遗物':'小遗物';
for(let j=1;j<=4;j++){
 const row=[[1.2+j*.1,235+j*42],[21-j,6+j],[9+j],[Math.min(100,90+j*3),4+j*.25],[65+j*6],[14-j,85+j*15],[10+j*2,1.6+j*.1],[68+j*6,30+j*3]];
 row.forEach((r,i)=>relicStats[i].push(r.map(v=>Math.round(v*10)/10)))
}
function has(i){return relics.includes(i)}
function relicLevel(i){return has(i)?P.relicRanks?.[i]||1:0}
function relicGrade(i){return P.relicGrades?.[i]??0}
function relicStat(i,l,q=0){
 const values=relicStats[i][l-1].slice(),k=[0,1,5].includes(i)?1:0;
 if(i===3)values[1]=+(values[1]+q*.25).toFixed(2);
 else values[k]+=q*[18,1,1,0,4,10,2,4][i];
 return values
}
function relicValue(i,k=0){return relicStat(i,Math.max(1,relicLevel(i)),relicGrade(i))[k]}
function relicEffect(i,level,q=0){
 const [a,b]=relicStat(i,level,q);
 return ['闪避冷却缩短 '+a+' 秒，冰爆基础伤害 '+b+'，冻结小怪 1.2 秒',
 '每击杀 '+a+' 只怪物，回复 '+b+' 生命',
 '连斩触发的狂热持续 '+a+' 秒，伤害 +32%，攻速 +40%',
 '阵亡时消耗此遗物，恢复 '+a+'% 生命并无敌 '+b+' 秒',
 '对所有首领额外造成 '+a+'% 伤害',
 '每击杀 '+a+' 只怪物触发爆炸，造成 '+b+' 基础伤害',
 '闪避回复 '+a+' 生命，无敌时间延长至 '+b+' 秒',
 '伤害 +'+a+'%，攻速 +'+b+'%'][i]
}
function relicDetail(i){
 const active=['pause','prize','upgradeRelic','stats','between'].includes(state),l=active?relicLevel(i):0,q=l?relicGrade(i):0;
 return '<div class="skillHero">'+talentIcon(12+i)+'<div><small>'+relicClass(i)+' · '+ranks[q]+'装</small><h2>'+treasures[i][0]+'</h2><b>'+(l?'当前 +'+l:ledger.relics.includes(i)?'已收集':'未收集')+'</b></div></div>'+
 Array.from({length:7},(_,j)=>'<p class="'+(l===j+1?'gain':'')+'"><b>+'+(j+1)+'　</b>'+relicEffect(i,j+1,q)+'</p>').join('')+
 '<small>持有期间击杀普通怪获得 1 魂能，精英 7，首领 55。集满自动升级，不扣金币或零件。阵亡时可选一件满级遗物带入下局，或抽一件随机遗物。</small>'
}
function relicBar(){
 return !relics.length?'':'<div class="relicBar">'+relics.map(i=>'<button data-info="'+(12+i)+'">'+talentIcon(12+i)+'<span style="color:'+inks[relicGrade(i)]+'">'+treasures[i][0]+'<small>'+relicClass(i)+' +'+relicLevel(i)+'</small></span></button>').join('')+'</div>'
}
function setRelic(i,l,q){
 if(!P.relicRanks)P.relicRanks={};
 if(!P.relicGrades)P.relicGrades={};
 const old=has(i)?relicStat(i,relicLevel(i),relicGrade(i)):[0,0];
 if(l){
  if(!has(i))relics.push(i);
  logItem('relics',i);P.relicRanks[i]=l;P.relicGrades[i]=q
 }else{
  relics=relics.filter(k=>k!==i);delete P.relicRanks[i];delete P.relicGrades[i];if(P.relicXP)delete P.relicXP[i]
 }
 if(i===7){
  const v=l?relicStat(i,l,q):[0,0];
  P.atk+=(v[0]-old[0])/100;P.rate+=(v[1]-old[1])/100
 }
}
function gainRelic(o,drop){
 if(!has(o.id)&&relics.length>=5){
  if(!has(drop))return false;
  setRelic(drop,0,0)
 }
 const l=relicLevel(o.id);
 setRelic(o.id,Math.min(7,Math.max(o.l,l+1)),Math.max(relicGrade(o.id),o.q));
 return true
}
function replaceRelic(o,back,done){
 show(heading('更换遗物')+'<small>本局最多五件。选择要放弃的遗物，换入「'+treasures[o.id][0]+'」</small><div class="charmList">'+relics.map(i=>btn('swap'+i,talentIcon(12+i)+'<span>'+treasures[i][0]+' +'+relicLevel(i)+'<small>'+relicEffect(i,relicLevel(i),relicGrade(i))+'</small></span>')).join('')+'</div>');
 on('close',back);relics.forEach(i=>on('swap'+i,()=>done(i)))
}
function prize(){
 state='prize';
 const big=wave%10===0;
 if(!P.relicOffers){
  P.relicOffers=shuffle(treasures.map((_,i)=>i).filter(i=>greater(i)===big&&relicLevel(i)<7)).slice(0,3).map(id=>({id,l:big?2:1,q:dropGrade()}));
  checkpoint('story')
 }
 if(!P.relicOffers.length){state='between';market();toast('本类遗物已满级');return}
 const offers=P.relicOffers;
 show(heading((big?'大首领 · 大遗物':'小首领 · 小遗物'),'选择一件',false)+'<div class="cards relicChoices">'+offers.map(({id:i,l,q})=>{
  const next=Math.max(l,relicLevel(i)+1),rank=Math.max(q,relicGrade(i));
  return '<button class="card" data-pick data-info="'+(12+i)+'" style="--c:'+inks[rank]+'" id="prize'+i+'">'+talentIcon(12+i)+'<span>'+ranks[rank]+' · '+(has(i)?'升级':'获得')+' +'+next+'</span>'+treasures[i][0]+'<small>'+relicEffect(i,next,rank)+'</small></button>'
 }).join('')+'</div><small>长按查看 7 级效果 · 可消耗零件升级</small>'+btn('skipRelic','保留原有配置'));
 const finishPick=()=>{P.relicOffers=null;state='between';market()};
 on('skipRelic',finishPick);
 for(const o of offers)on('prize'+o.id,()=>{
  const take=k=>{if(state!=='prize'||!gainRelic(o,k))return;sfx('reward',.45);finishPick()};
  if(!has(o.id)&&relics.length>=5)replaceRelic(o,prize,take);else take()
 })
}
function recoverCharm(){
 const b=buildFor(P.role);
 b.pending=relics.filter(i=>relicLevel(i)===7).map(id=>({id,l:7,q:relicGrade(id)}));
 if(!b.pending.length){
  chooseCarry(P.role,-1);
  return '<p>下局随机遗物 · '+charmName(b.carry)+'</p>'
 }
 return '<p id="giftStatus">可传承一件满级遗物，或抽取随机遗物</p>'
}
const charmName=o=>ranks[o.q]+' · '+treasures[o.id][0]+' +'+o.l;
function chooseCarry(role,k){
 const b=buildFor(role);
 if(!b.pending)return;
 const r=b.pending[k]||{id:Math.floor(rand(8)),l:1+Math.floor(rand(3)),q:dropGrade(10)};
 b.carry=r;delete b.pending;if(!b.found.includes(r.id))b.found.push(r.id);logItem('relics',r.id)
}
function carryChoice(role,back){
 const b=buildFor(role);
 state='inherit';
 show(heading(crew[role][0]+' · 轮回抉择','',false)+'<small>二选一。传承一件满级遗物，或放弃它抽一件随机遗物。只在该角色下次出战时生效。</small><div class="charmList">'+b.pending.map((o,j)=>btn('pickCarry'+j,talentIcon(12+o.id)+'<span>传承 · '+charmName(o)+'<small>'+relicEffect(o.id,7,o.q)+'</small></span>')).join('')+'</div>'+btn('drawCarry','随机遗物 · 随机品质 +1 至 +3','hot'));
 const select=k=>{if(!b.pending)return;chooseCarry(role,k);save();back();toast('已传承 '+charmName(b.carry))};
 b.pending.forEach((_,j)=>on('pickCarry'+j,()=>select(j)));on('drawCarry',()=>select(-1))
}
function startCharms(){
 const b=buildFor(P.role),gift=b.carry;
 P.relicRanks={};P.relicGrades={};relics=[];
 if(gift){setRelic(gift.id,gift.l,gift.q);delete b.carry}
}
function charmRack(who,back){
 const b=buildFor(who);if(b.pending)return carryChoice(who,back);
 const found=b.found;
 show(heading('遗物档案 · '+crew[who][0])+'<small>下局传承 · '+(b.carry?charmName(b.carry):'暂无')+'　已传承 '+found.length+'/8<br>每局最多五件。小首领给小遗物，大首领给大遗物。+7 阵亡可选一件带走，否则随机获得。</small><div class="charmList">'+treasures.map(([n],i)=>!(found.includes(i)||ledger.relics.includes(i))?'':'<button data-info="'+(12+i)+'">'+talentIcon(i+12)+'<span>'+n+' · '+relicClass(i)+'<small>'+relicEffect(i,1)+'</small></span><em>'+(found.includes(i)?'已传承':'查看')+'</em></button>').join('')+'</div>','locker');
 on('close',back)
}
