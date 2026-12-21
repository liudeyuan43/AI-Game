// Earth Alliance rescue team. Role is part of a run, selection applies to the next launch only.
const crew=[
 ['刘德林','地球战士','#ffb35e','财运','金币、结算晶核和每波补给零件 +20%。远程伤害 +16%。','公主失联前发来两声敲击。只有德林知道，那是他们每晚回家的暗号。他亲手把营救申请递给了地球联盟。'],
 ['刘俊鹏','远程游侠','#65f8e7','鹰眼 · 追星','远程伤害 +25%。每 2.6 秒追踪锁定至多 3 个目标，优先照顾首领。','撤离船上的领航员。他从一片杂音里听出两声敲击，连夜反推出蚀星坐标。小队的第一条航线就画在他的手套上。',0,6],
 ['吴楠','近战先锋','#ff8951','铁壁 · 破阵','生命 +35，近战伤害 +50%。闪避结束时震地，短暂击晕周围小怪。','联盟救援站的破障手。公主曾陪他把困在矿井里的孩子一个个背出来。这次，他要亲手为她打开最后一道门。',8,9],
 ['李东辉','元素法师','#8ccaff','奥术 · 三相','法杖与术器伤害 +25%。每 3 秒轮换施法。冰环冻结近敌，闪电跳跃 6 次，最后用陨火轰击敌群。','负责解读星图的元素学者。他和公主约定过，谁先找到会唱歌的晶石，就给另一个人录一首歌。那段旋律成了地窟里的路标。',1,2],
 ['张宏志','死灵法师','#c99bff','招魂 · 夜巡','法杖伤害 +35%。每局可半血复活一次。每波自带 1 名灵卫，每 8 杀增加 1 名，上限 4 名。闪避集火。','他守着联盟失联者的呼号。出征前，四盏沉寂多年的信标再次亮起。他向老队友们许诺，这回要带所有人回家。',18,19],
 ['刘德元','太虚仙君','#ffdf8a','仙人之体','全武器伤害 +10%，生命 9999，基础伤害 ×30，攻速 ×3，必定暴击，减伤 95%。','刘德元放下算盘，抖开一袭旧道袍。五件兵器在柜台上共鸣，他收起五枚信物：“今天打烊，接公主这趟，我亲自去。”',4,5]
];
const ledger=meta.archive||(meta.archive={});
for(const k of ['unions','arms','cards','relics','legends','events','veterans','paid'])if(!Array.isArray(ledger[k]))ledger[k]=[];
function logItem(key,i){
 if(i!=null&&!ledger[key].includes(i)){ledger[key].push(i);return true}
 return false
}
function importRun(r){
 if(!r)return;
 const p=r.P;
 for(const g of [...p.guns,...(p.ally?.guns||[]),...(p.rack||[])])logItem('arms',g.i);
 for(const i of p.deck||[])logItem('cards',i);
 for(const i of r.relics||[])logItem('relics',i);
 for(const i of p.legends||[])logItem('legends',i);
 logItem('legends',p.rental);
 if(!p.endless)ledger.cleared=Math.max(ledger.cleared||0,r.cleared||0);
 if(r.cleared>=5||p.endless)logItem('veterans',p.role||0);
 if(r.stage!=='choice')ledger.high=Math.max(ledger.high||0,meta.total+r.kills-(p.bankKills||0))
}
importRun(meta.run);
ledger.cleared=Math.max(ledger.cleared||0,meta.wins?40:Math.max(0,meta.best-1),meta.pages?5:0);
ledger.high=Math.max(meta.total,ledger.high||0);
if(!meta.archiveVersion&&ledger.cleared>=5)logItem('veterans',0);
meta.archiveVersion=1;
const selected=()=>meta.pilot||0;
const actor=()=>crew[P.role||0];
// Verify progress even for accounts that paid for a role on 1.9.4.
const oldRecruitment=!!meta.hired;if(!meta.hired)meta.hired=[true,false,false,false,false,false];
if(!meta.gateVersion){
 if(!oldRecruitment&&reds()!==5&&selected()!==5&&meta.run?.P.role!==5)legacy[5]=redBag[5]=0;
 meta.gateVersion=2
}
function milestones(){
 return [true,ledger.high>=500,ledger.cleared>=5,ledger.cards.length>=8&&ledger.events.length>=2,(meta.falls||0)>=5]
}
function gates(){
 const ready=milestones().map((ok,i)=>ok&&(!i||!!meta.hired[i]));
 return [...ready,!!meta.hired[5]&&ready.every(Boolean)&&reds()===5]
}
function qualified(){return [...milestones(),gates().slice(0,5).every(Boolean)&&reds()===5]}
const countLabel=(v,n)=>Math.min(v,n)+'/'+n;
function requirements(){
 return ['小队队长，初始开放','累计击杀 '+countLabel(ledger.high,500),'通过第 5 波 · '+countLabel(ledger.cleared,5),'收集不同卡牌 '+countLabel(ledger.cards.length,8)+' · 完成不同事件 '+countLabel(ledger.events.length,2),'有效阵亡 '+countLabel(meta.falls||0,5)+' · 需有击杀，撤离和复活不算','五人达标并分别绑定职业红武 · '+reds()+'/5']
}
function checkRoster(){
 const can=qualified();
 for(let i=1;i<6;i++)if(!can[i])meta.hired[i]=false;
 if(!gates()[selected()])meta.pilot=0
}
function records(){
 return [
 ['首次接敌','累计击杀',ledger.high,100,15],
 ['航线确认','累计击杀',ledger.high,300,25],
 ['破开裂隙','主线通过波次',ledger.cleared,5,30],
 ['破晓要塞','收集传奇词条',ledger.legends.length,1,35],
 ['组牌入门','收集不同卡牌',ledger.cards.length,4,25],
 ['战地急援','完成不同限时事件',ledger.events.length,2,40],
 ['突破空港','主线通过波次',ledger.cleared,10,50],
 ['孤星图谱','遭遇不同异兽',catalog().length,30,35],
 ['全员集结','解锁职业',gates().slice(0,5).filter(Boolean).length,5,80],
 ['万事俱备','收集武器',ledger.arms.length,12,55],
 ['卡牌大师','收集卡牌',ledger.cards.length,20,55],
 ['古物研究员','收集遗物',ledger.relics.length,8,80],
 ['传说尽收','收集传奇词条',ledger.legends.length,8,100],
 ['一只不漏','遭遇不同异兽',catalog().length,65,100],
 ['两声敲门','主线通关',meta.wins||0,1,150],
 ['并肩作战','用不同队员通过第 5 波',ledger.veterans.filter(i=>i<5).length,5,180],...chronicle()
 ]
}
function unpaid(){return records().filter(([title,desc,n,goal],i)=>n>=goal&&!ledger.paid.includes(i)).length}
function badgeArt(i){
 return '<span class="badgeArt" style="--hero:'+i*20+'%;--tone:'+crew[i][2]+'"></span>'
}
function roleHUD(){
 const current=meta.run?.P?.role||0,i=meta.run?current:selected(),n=unpaid();
 $('crewName').textContent=crew[i][0]+'  〉';
 $('rank').textContent=crew[i][1]+' · LV. '+(1+meta.perks.reduce((a,b)=>a+b,0));
 $('avatar').innerHTML=badgeArt(i);
 $('stats').innerHTML=btn('roster','救援小队 '+gates().filter(Boolean).length+'/6')+btn('archive','图鉴 · 成就'+(n?' <b>+'+n+'</b>':''))+
 (!meta.run?btn('kits','开局武器'):'');
 on('roster',()=>roster());on('archive',()=>roster(selected(),1));if($('kits'))on('kits',()=>armory());
}
function shelves(){
 return [
  ['队员',crew.map((x,i)=>i===5&&!gates()[5]?'？？？':x[0]),gates().map((b,i)=>b?i:-1).filter(i=>i>=0)],
  ['武器',weapons.map(x=>x[0]),weapons.map((_,i)=>i).filter(unlockedArm)],
  ['卡牌',cards.map(x=>x[0]),ledger.cards],
  ['遗物',treasures.map(x=>x[0]),ledger.relics],
  ['传奇',legendary.map(x=>x[0]),ledger.legends],
  ['事件',trials,ledger.events],
  ['异兽',enemies.map(x=>x[0]),catalog()],
  ['回忆',stories.map(x=>x[1]),stories.map((_,i)=>i).slice(0,meta.pages||0)]
 ]
}
function roster(i=selected(),tab=0,shelf=0){
 state='roster';if(!tab&&!gates()[i])tab=3;
 const [name,role,tone,talent,skill,story,u,v]=crew[i],access=gates(),ready=access[i],canClaim=unpaid();
 let content='';
 const top=heading('地球联盟','<small>公主营救小队</small>')+'<div class="teamTabs">'+['队员','图鉴','成就'+(canClaim?' · '+canClaim:'')].map((s,k)=>btn('team'+k,s,k===(tab===3?1:tab)?'hot':'')).join('')+'</div>';
 if(tab===0||tab===3){
  content='<div class="squadBrief">公主被困蚀星，地球联盟派出五人救援小队。选择一名队员领队，更多队员请前往图鉴查看解锁条件。</div>'+
   '<div class="rollcall">'+crew.map(([n],j)=>!access[j]&&tab!==3?'':btn('role'+j,badgeArt(j)+'<b>'+(j===5&&!access[j]?'？？？':n)+'</b><small>'+(access[j]?(j===selected()?'已选':'待命'):qualified()[j]?'可解锁':'未解锁')+'</small>',(i===j?'focusRole ':'')+(j===5&&!access[j]?'veiled':''))).join('')+'</div>'+
   (i===5&&!ready?'':(i===5?'<div class="sageBanner">刘德元<small>太虚仙君 · 出山</small></div>':'')+'<div class="bio" style="--tone:'+tone+'"><strong>'+name+'　'+role+'</strong><small>'+story+'</small>'+arts(i)+'<small>开局装备　'+buildFor(i).pair.map(j=>weapons[j][0]).join(' ＋ ')+'</small></div>')+redPanel(i)+
   '<div class="unlock">'+(ready?'已解锁 · '+(ledger.veterans.includes(i)?'已获出征勋章':'通过第 5 波获得出征勋章'):requirements()[i])+'</div>'+
   (ready?btn('deploy',meta.run?'选为下局队员 · 本局不变':i===selected()?'已选择 · 返回主页':'选择 '+name,'hot'):
    qualified()[i]?btn('hire',i===5?'邀请刘德元出山':'达成条件 · 免费解锁 '+name,'hot'):'')
 }else if(tab===1){
  const data=shelves(),[category,items,owned]=data[shelf];
  const total=data.reduce((s,a)=>s+a[1].length,0),found=data.reduce((s,a)=>s+a[2].length,0);
  content='<div class="row">永久收藏　'+found+' / '+total+'<div class="spacer"></div><small>亮色表示已收集</small></div>'+
   '<div class="shelfTabs">'+data.map(([title,n,a],k)=>btn('shelf'+k,title+' '+a.length+'/'+n.length,k===shelf?'focusRole':'')).join('')+'</div>'+
   '<small>'+['点选下方队员查看条件，达成后可免费邀请','在任意一局获得武器，回收后仍保留记录','战斗随机掉落或在远征商店购买','首领战后选择遗物','完成要塞守卫并选择传奇词条','完成不同种类的限时事件','遭遇即收录，完整动作可在主页图鉴中查看','每通过一个首领波，解锁一段队长与公主的回忆'][shelf]+'</small>'+
   '<div class="relicGrid">'+items.map((n,k)=>shelf===0?btn('bio'+k,n+'<small>'+(owned.includes(k)?'已解锁':qualified()[k]?'可解锁':'查看条件')+'</small>'):shelf===3?'<button data-info="'+(12+k)+'" class="'+(owned.includes(k)?'found':'')+'">'+talentIcon(12+k)+n+'</button>':'<div class="'+(owned.includes(k)?'found':'')+'">'+(owned.includes(k)?'✦ ':'◇ ')+n+'</div>').join('')+'</div>'
 }else{
  const all=records(),hidden=all.filter(v=>v[5]);
  content='<div class="row">达成 '+all.filter(a=>a[2]>=a[3]).length+' / '+all.length+'　隐藏 '+hidden.filter(v=>v[2]).length+' / '+hidden.length+'<div class="spacer"></div>'+btn('receive',canClaim?'全部领取':'暂无可领',canClaim?'hot':'')+'</div>'+
  '<div class="teamTabs">'+['全部','待领取','隐藏'].map((s,k)=>btn('med'+k,s,shelf===k?'hot':'')).join('')+'</div><div class="medals">'+all.map(([title,desc,n,goal,prize],k)=>{
   const done=n>=goal,paid=ledger.paid.includes(k);
   if(shelf===1&&(!done||paid)||shelf===2&&!all[k][5])return '';
   return '<div class="medalEntry '+(done?'earned':'')+'"><div><b>'+title+'</b><small>'+desc+'　'+countLabel(n,goal)+'</small><i><u style="width:'+Math.min(100,n/goal*100)+'%"></u></i></div>'+btn('claim'+k,paid?'已领取':(done?'领 ':'')+gem(prize),done&&!paid?'hot':'')+'</div>'
  }).join('')+'</div>'
 }
 show(top+content,'squadPanel');
 on('close',tab===3?()=>roster(selected(),1):home);
 if(tab===1&&!shelf)crew.forEach((_,k)=>on('bio'+k,()=>roster(k,3)));
 for(let j=0;j<3;j++)on('team'+j,()=>roster(i,j));
 if(!tab||tab===3){
  crew.forEach((_,j)=>$('role'+j)&&on('role'+j,()=>roster(j,tab)));
  if($('hire'))on('hire',()=>{
   if(meta.hired[i]||!qualified()[i])return;
   meta.hired[i]=true;save();roster(i);
   toast(crew[i][0]+' 已加入救援小队');sfx('reward',.5)
  });
  if(ready)on('deploy',()=>{if(!gates()[i])return;meta.pilot=i;save();home()})
 }else if(tab===1)shelves().forEach((_,k)=>on('shelf'+k,()=>roster(i,1,k)));
 else{
  const receive=(only=-1)=>{
   let sum=0;const scroll=document.querySelector('.squadPanel').scrollTop;
   records().forEach(([,d,n,g,value],k)=>{if((only<0||k===only)&&n>=g&&logItem('paid',k))sum+=value});
   if(!sum)return;
   meta.money+=sum;save();roster(i,2,shelf);document.querySelector('.squadPanel').scrollTop=scroll;
   sfx('reward',.46);toast('成就奖励 · 晶核 +'+sum)
  };
  on('receive',()=>receive());records().forEach((v,k)=>{if($('claim'+k))on('claim'+k,()=>receive(k))});for(let j=0;j<3;j++)on('med'+j,()=>roster(i,2,j))
 }
}
let squadClock,spirits,notified;
function prepareCrew(){
 squadClock={cool:0,boost:0,cd:1.3,school:0,last:kills,guard:true,slam:false,focus:0,tick:0};
 spirits=[];notified=qualified();
 if(P.role===4)raiseSoul()
}
function raiseSoul(){
 spirits.push({x:P.x,y:P.y,cd:.3+spirits.length*.12});
 effect('ring',P.x,P.y,'#89ffd1',.34,56)
}
function squadDash(){
 if(P.role===2)squadClock.slam=true;
 if(P.role===4){squadClock.focus=Math.max(1,squadClock.focus);spirits.forEach(q=>q.cd=0)}
}
function squadStep(dt){
 const e=squadClock;
 e.cool-=dt*cooldownTempo();e.boost-=dt;e.tick-=dt;
 if(e.tick<=0){
  e.tick=.55;
  const now=qualified();
  for(let i=1;i<6;i++)if(now[i]&&!notified[i]){
   notified[i]=true;save();toast('可解锁 · '+crew[i][0]+'　'+crew[i][1]);sfx('reward',.38)
  }
 }
 if(P.hp<=0)return;
 const strength=1+Math.min(9,pressure()*.165);
 e.cd-=dt;
 if(P.role===5&&e.cd<=0){
  if(mobs.length){
   e.cd=2.8;effect("ring",P.x,P.y,"#ffe5a1",.5,207);for(const m of mobs.slice())hit(m,3000,'#ffda70')
  }
 }else if(P.role===1&&e.cd<=0){
  let used=new Set();
  for(let j=0;j<3;j++){
   let q=!j&&boss&&boss.hp>0?boss:nearest(P,used);if(!q)break;
   used.add(q);beam(P,q,'#4fffea',2.7,.19);flare(8,q,44,'#79ffec',j*.91,.22);hit(q,47*strength,'#6fffdc')
  }
  if(used.size){sfx('pulse',.31,.09,1.45);e.cd=2.6}
 }else if(P.role===2&&e.slam&&P.dashing<=0){
  e.slam=false;flare(9,P,146,'#ffab48',P.dir,.42);sfx('blast',.38,.23,.93);
  for(const q of mobs)if(dist(P,q)<146+q.z*.3){hit(q,76*strength,'#ffbc5d',true);if(q!==boss)q.ice=Math.max(.85,q.ice)}
 }else if(P.role===3&&e.cd<=0){
  let q=nearest(P);if(!q)return;
  if(e.school===0){
   flare(2,P,212,'#82eaff',0,.51);area(P,212,75*strength,'#82eaff',1.42);sfx('break',.25,.25,1.3)
  }else if(e.school===1){
   const used=new Set();let origin=P;
   for(let j=0;j<6&&q;j++){used.add(q);discharge(origin,q);hit(q,68*strength,'#71e2ff');origin=q;q=nearest(q,used)}
   sfx('arc',.36)
  }else{
   flare(3,q,133,'#ff994b',0,.51);area(q,133,134*strength,'#ff994b');sfx('blast',.44)
  }
  e.school=(e.school+1)%3;e.cd=3
 }else if(P.role===4){
  while(spirits.length<4&&kills-e.last>=8){e.last+=8;raiseSoul()}
  e.focus-=dt;
  let focus=e.focus>0?(boss||nearest(P)):null;
  for(let j=0;j<spirits.length;j++){
   const q=spirits[j],a=t*1.51+j*TAU/spirits.length;
   q.x+=(P.x+Math.cos(a)*68-q.x)*Math.min(1,dt*9);q.y+=(P.y+Math.sin(a)*51-q.y)*Math.min(1,dt*9);
   q.cd-=dt;if(q.cd>0)continue;
   const target=focus&&focus.hp>0?focus:nearest(q);
   if(target){
    beam(q,target,'#9dffbc',1.8,.14);hit(target,19*strength*(e.boost>0&&legacy[4]===7?2:1),'#a0ffc9');q.cd=e.boost>0?.36:.87;
    sfx('arc',.15,.16,.69)
   }
  }
 }
}
function paintCrew(){
 if(P.role!==4)return;
 for(let q of spirits){
  ctx.save();ctx.translate(q.x,q.y+Math.sin(t*6+q.x*.01)*4);
  light(ctx,0,0,24,'#7cffae88');
  for(let j=-1;j<=1;j++)facet('#6cfaba98',j*8,-2,j*8+Math.sin(t*6+j)*5,16-j*4,j*8+6,0);
  circle(0,-3,10,'#102331');circle(0,-3,10,'#8af5bd',1.6);
  for(let j of [-1,1])line(j*2,-2,j*6,-5,'#94ffaf',2.6);
  ctx.restore()
 }
}
// Keep the original sixteen indices stable for existing claim receipts.
function chronicle(){
 const h=ledger.history||(ledger.history={});
 const peak=(k,n)=>h[k]=Math.max(n,h[k]||0);
 const eq=Array.from({length:4},(_,g)=>rig.items.filter((q,i)=>ownsGrade(i,g)).length);
 const best=weapons.map((_,i)=>levelOf('w'+i)),redsFound=redBag.reduce((s,n)=>s+[1,2,4].filter(k=>n&k).length,0);
 const charms=Math.max(0,...Object.values(outfits).map(v=>v.found.length));
 const list=[];
 const series=(names,desc,n,goals)=>names.forEach((name,j)=>list.push([name,desc,n,goals[j],6+j*4]));
 series(['初次轮回','余烬未灭','逆风归来','百折不挠'],'累计阵亡',meta.falls||0,[1,5,10,20]);
 series(['万夫莫开','地平线外','星海守卫'],'累计击杀',ledger.high,[1000,10000,50000]);
 series(['烈火长廊','黑日将临','最后防线'],'主线通过波次',ledger.cleared,[15,25,35]);
 series(['第一道光','炉心共鸣','登峰造极'],'单把武器最高强化',peak('plus',Math.max(...best)),[5,10,12]);
 series(['回响','两两相生','万象合一'],'激活不同双卡',ledger.unions.length,[1,12,190]);
 series(['随身旧物','五格记忆','永恒行囊'],'单角色传承遗物',charms,[1,5,8]);
 series(['初见神迹','红光满地','传奇宝库'],'获得职业神器',redsFound,[1,5,15]);
 series(['武库齐备'],'收集不同武器',ledger.arms.length,[16]);
 series(['穿搭达人','琳琅满目','收藏家'],'收集防具',eq.reduce((n,v)=>n+v,0),[5,30,60]);
 series(['无尽长夜','不见黎明'],'无尽模式最高波次',meta.bestEndless||0,[10,30]);
 series(['压阵','斩将','首领克星'],'击败首领',h.bosses||0,[5,25,100]);
 const secrets=[
 ['一线生机','残血也有机会','以不超过 10% 生命击败首领',h.last],
 ['片叶不沾','让预警都落空','整波无伤击败首领',h.clean],
 ['一身轻','试试卸下防具','空着三个防具槽击败大首领',h.bare],
 ['一骑当千','别让连击停下','连斩达到 500',h.chain],
 ['只此一把','补给站可以回收','只带一把武器击败首领',h.single],
 ['三色旗','不要执着于同一系列','穿三种不同系列防具击败首领',h.mix],
 ['落日余晖','试着让冰火共存','以冰火共鸣击败首领',h.sun],
 ['迎风而上','走近一点','只用近战武器通过第 10 波',h.melee],
 ['夜行者','死亡有时不是终点','张宏志复活后再击败首领',h.soul],
 ['不留遗憾','五个槽位，一段旅途','携带五件遗物击败首领',h.five],
 ['掌柜出征','今天商店关门','刘德元击败首领',h.sage],
 ['金色传说','向最深处寻宝','收齐一套黄装',suits.some((_,s)=>[0,1,2].every(j=>ownsGrade(s*3+j,3)))]
 ];
 return list.concat(secrets.map(([name,clue,rule,v])=>[v?'✦ '+name:'隐藏成就 · ？？？',v?rule:'线索 · '+clue,Number(!!v),1,12,true]))
}
function bossRecord(){
 const h=ledger.history||(ledger.history={});
 h.bosses=(h.bosses||0)+1;
 for(const [k,v] of Object.entries({last:P.hp>0&&P.hp<=P.max*.1,clean:!P.wounded,bare:boss.big&&rig.wear.every(x=>x<0),single:P.guns.length===1,mix:worn.mixed,sun:P.dual==='08',melee:wave===10&&P.guns.every(g=>isClose(g.i)),soul:P.role===4&&P.revived,five:relics.length===5,sage:P.role===5}))if(v)h[k]=true
}
