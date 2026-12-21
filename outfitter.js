// The training screen and the once-per-sector trader use different currencies.
function openTrader(){return !P.final&&wave%10===0&&wave>0&&cleared===wave}
function roll(){
 stock=[];
 if(!openTrader())return;
 const cardsLeft=shuffle(cards.map((_,i)=>i).filter(i=>!owned(i)));
 const arms=shuffle(weapons.map((_,i)=>i).filter(i=>!P.guns.some(g=>g.i===i&&g.l===5)));
 const charms=shuffle(treasures.map((_,i)=>i).filter(i=>relicLevel(i)<7));
 for(let j=0;j<2;j++)for(const [kind,pool] of [['card',cardsLeft],['arm',arms],['relic',charms]]){
  if(!pool.length)continue;
  const id=pool.pop(),q=kind==='card'?0:dropGrade(),l=kind==='card'?0:kind==='relic'?1+Math.floor(rand(7)):1+Math.floor(rand(12));
  const base=kind==='card'?26:kind==='arm'?34:38;
  stock.push({kind,id,q,l,price:Math.round((base+q*7+l*3)*(1+Math.min(45,wave)*.025))})
 }
}
function goods(){
 return '<div class="bargains">'+stock.map(({kind,id,q,l,sold,price},j)=>{
  const card=kind==='card',arm=kind==='arm';
  const pic=card?icon(cards[id][1]):arm?modelIcon(id,l===12?3:l>=10?2:l>=5?1:0):talentIcon(12+id);
  const title=card?cards[id][0]:arm?weapons[id][0]:treasures[id][0];
  return btn('offer'+j,pic+'<b>'+title+'</b><small>'+(card?'卡牌':(arm?'武器':relicClass(id))+' · '+ranks[q]+' +'+l)+'</small><em>'+(sold?'已售出':icon('chip')+price)+'</em>','deal').replace('<button','<button style="--hue:'+(card?'#9ae4ff':inks[q])+'"')
 }).join('')+'</div>'
}
function inspectDeal(j){
 const o=stock[j];if(!o||o.sold||!openTrader())return;
 const {kind,id,q,l,price}=o,arm=kind==='arm',card=kind==='card';
 const title=card?cards[id][0]:arm?weapons[id][0]:treasures[id][0];
 if(!card&&!arm&&relicLevel(id)>=7&&q<=relicGrade(id))return toast('该遗物已满级，当前品质更高或相同');
 const detail=card?cards[id][2]:arm?weapons[id][1]+'。'+styleLabel({style:q})+'。初始 1 阶，强化 +'+l+'。同款强化取高值，满槽进入背包。'+evolveInfo(id):relicEffect(id,Math.min(7,Math.max(l,relicLevel(id)+1)),Math.max(q,relicGrade(id)));
 const fee=parts>=price;
 show(heading(title,icon('chip')+parts)+'<div class="itemArt" style="color:'+inks[q]+'">'+(arm?modelIcon(id,l===12?3:l>=10?2:l>=5?1:0):card?icon(cards[id][1]):talentIcon(12+id))+'</div><b>'+(card?'战术卡牌':ranks[q]+' · '+(arm?'武器':relicClass(id))+' +'+l)+'</b><div class="explain">'+detail+'</div>'+btn('pay',fee?'购买 · '+price+' 零件':'还差 '+(price-parts)+' 零件','hot')+'<small>购买后立即生效，本局结束后清空。</small>','locker');
 on('close',()=>shopFloor());
 const pay=k=>{
  if(state!=='between'||o.sold||stock[j]!==o||!openTrader()||parts<price)return;
  if(card){if(owned(id))return;takeCard(id)}
  else if(arm){
   stash(id,q,l,true)
  }else if(!gainRelic(o,k))return;
  o.sold=true;parts-=price;
  const line=(P.thanks||0)%gratitude.length;P.thanks=line+1;
  shopFloor(gratitude[line]+'<br><span>已购入 · '+title+'</span>');thankCustomer(line)
 };
 on('pay',()=>{
  if(!fee)return toast('零件不足');
  if(!card&&!arm&&!has(id)&&relics.length>=5)return replaceRelic(o,()=>shopFloor(),pay);
  pay()
 })
}
function combatRank(i){return Math.max(levelOf('w'+i),P?.tempLevel?.[i]||0)}
function profileSheet(fromFight,hand=0){
 state='stats';reconcileSet();
 const savePage=()=>fromFight?snapshot():checkpoint('market');
 const back=()=>{savePage();if(fromFight){state='run';pause()}else market()};
 const reopen=()=>{reconcileSet();savePage();profileSheet(fromFight,hand)};
 const d=P.dream||{},guard=1-(1-worn.guard/100)*(P.bonus.aegis?.7:1)*(owned(13)?.93:1)*(1-(d.guard||0))*(legacy[P.role]&2?1-redValue(P.role,1)/100:1)*(P.role===5?.05:1);
 const speed=Math.round(P.speed*(1+worn.speed/100)*(1+(d.move||0))*(P.wind===4?1.12:1));
 const rows=[['生命',Math.ceil(P.hp)+' / '+P.max],['持续回复',P.regen+' / 5秒'],['移动速度',speed],['常驻减伤',Math.round(100*guard)+'%'],['通用伤害',Math.round(P.atk*gearMultiplier()*(legacy[P.role]&4?1+redValue(P.role,2)/100:1)*100)+'%'],['基础攻速',Math.round(P.rate*(1+(d.rate||0))*100)+'%'],['常驻暴击',Math.min(100,Math.round(100*(P.crit+worn.crit+(P.wind===5?.08:0)+(d.crit||0))))+'%'],['阵亡收益','×'+(resourceFactor()/10).toFixed(1)]];
 const info=rows.map(([n,v])=>'<span>'+n+'<b>'+v+'</b></span>').join('');

 show(heading(actor()[0]+' · 属性',icon('chip')+parts)+'<div class="statGrid">'+info+'</div><small>基础面板不含限时增益、要塞和目标限定效果。</small>'+
 '<div class="wearHead"><b>正在穿戴</b><span>'+setSummary(worn)+'</span></div>'+outfitRow(worn).split('</div>').slice(1).join('</div>')+
 benchLink()+sharedGear()+btn('pack','打开背包 · 穿戴、卸下、强化','hot')+
 '<div class="wearHead"><b>双持 · 选择替换位置</b><span>'+P.guns.length+' / 6</span></div><div class="row hands">'+btn('rightHand',palmNames[0],hand?'':'hot')+btn('leftHand',palmNames[1],hand?'hot':'')+'</div><div class="kitGrid">'+P.guns.map((g,j)=>btn('main'+j,modelIcon(g.i,rankOf(g.i))+'<span>'+weapons[g.i][0]+'<small>'+(j<2?(j?'左手':'右手'):'支援')+' · '+g.l+' 阶 +'+combatRank(g.i)+'</small><small>'+(mastery(P.role,g.i)?'专精 +'+mastery(P.role,g.i)+'% · ':'')+signatures[g.i]+'</small></span>',j===hand?'chosen':'').replace('<button','<button style="--ink:'+weapons[g.i][3]+'"')).join('')+'</div>'+
 '<div class="wearHead"><b>本局遗物 · 击杀自动成长</b><span>'+relics.length+' / 5</span></div>'+
 (relics.length?relics.map(i=>'<div class="relicLine"><button data-info="'+(12+i)+'">'+talentIcon(12+i)+'<span style="color:'+inks[relicGrade(i)]+'">'+treasures[i][0]+' +'+relicLevel(i)+'<small>'+relicEffect(i,relicLevel(i),relicGrade(i))+'</small></span></button>'+(relicLevel(i)<7?relicMeter(i):'<b>满级</b>')+'</div>').join(''):'<small>击败首领或在刘德元商店购买遗物。</small>')+btn('pairing','双卡共鸣 · '+(duos[P.dual]?.[0]||'未选择')),'locker');
 bindShared(fromFight,reopen);on('bench',()=>workshop(fromFight,reopen));on('close',back);on('pack',()=>locker(reopen,rig.focus,0,3,P.role));on('pairing',()=>duoPanel(reopen));
 rig.wear.forEach((v,k)=>on('worn'+k,()=>{locker(reopen,rig.focus,0,3,P.role);$('filter'+(k+1)).click()}));
 on('rightHand',()=>profileSheet(fromFight,0));
 on('leftHand',()=>P.guns.length<2?toast('再获得一把武器就能双持'):profileSheet(fromFight,1));
 P.guns.forEach((g,j)=>on('main'+j,()=>{
  if(j===hand)return;
  [P.guns[j],P.guns[hand]]=[P.guns[hand],P.guns[j]];
  if(swing)swing.j=P.guns.findIndex(v=>v.i===8);
  reopen()
 }));
 }
