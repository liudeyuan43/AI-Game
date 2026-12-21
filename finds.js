// A short receipt for every real award. FX may expire before the player gets to camp.
function noteFind(m,kind,id,q,name,extra={}){
 const row={kind,id,q,name,source:m===boss?'首领':m.elite?'精英':'怪物',...extra};
 (P.haul??=[]).push(row);
 return row
}
function locateFind(row){
 if(row.token==null)return null;
 for(const [list,group] of [[P.guns,0],[P.rack||[],1],[P.ally?.guns||[],2]]){
  const idx=list.findIndex(x=>x.token===row.token);
  if(idx>=0)return {list,group,idx,g:list[idx]}
 }
 return null
}
function findPicture(row){
 return row.kind==='arm'?modelIcon(row.id):row.kind==='armor'?armorIcon(row.id,row.q):artIcon('relicart',row.id)
}
function findCaption(r){
 if(r.kind==='red')return redStatus(P.role,r.id%3)==='已绑定'?'已绑定':'职业神器';
 if(r.kind==='arm'){
  const where=locateFind(r);
  return !where?'已回收':where.group===1?'专属星痕':where.group===2?'伙伴装备':'角色装备'
 }
 if(!r.fresh)return '晶砂 +'+r.dust;
 return [0,1,2].every(j=>ownsGrade(r.id-r.id%3+j,r.q))?'套装齐全':'新收藏'
}
function findTabs(active=-1){
 return '<div class="bountyTabs" style="--count:'+P.haul.length+'">'+P.haul.map((r,j)=>
  btn('bounty'+j,findPicture(r)+'<span><small>'+findCaption(r)+'</small><b>'+(r.kind==='arm'?weapons[r.id][0]:r.name)+'</b></span>',active===j?'seen':'')
   .replace('<button','<button style="--hue:'+inks[r.q]+'"')).join('')+'</div>'
}
function haulSummary(){
 if(!P.haul?.length)return rareFind();
 return '<div class="bountyStrip"><div class="wearHead"><b>本波战利品　'+P.haul.length+' 件</b><span>已拾取 · 点选查看</span></div>'+findTabs()+'</div>'
}
function bindFindTabs(){
 P.haul?.forEach((r,j)=>on('bounty'+j,()=>inspectFind(j)))
}
function gearComparison(id,q){
 const k=id%3,before=fit(),wear=rig.wear.slice(),grades=[0,1,2].map(wornGrade);
 if(wear[k]===id&&grades[k]===q)return '正在穿戴 · '+setSummary(before);
 wear[k]=id;grades[k]=q;
 const after=fit(wear,grades),lines=[];
 for(const [key,stat] of [['atk','伤害'],['guard','减伤'],['speed','移速'],['crit','暴击']]){
  const n=Math.round((after[key]-before[key])*(key==='crit'?1000:10))/10;
  if(n)lines.push('<b class="'+(n>0?'gain':'loss')+'">'+stat+(n>0?' +':' ')+n+'%</b>')
 }
 if(!lines.length)lines.push('常驻属性不变');
 if(before.full!==after.full){
  if(before.full>=0)lines.push('<br><b class="loss">失去「'+suits[before.full][4]+'」</b>');
  if(after.full>=0)lines.push('<b class="gain">激活「'+suits[after.full][4]+'」</b>')
 }
 return '换上此件　'+lines.join('　')
}
function inspectFind(j){
 const r=P.haul?.[j];if(!r||state!=='between')return;
 const {id,q,kind}=r,arm=kind==='arm',red=kind==='red',loc=arm&&locateFind(r);
 let note='',detail='',actions='',moves=[],other=-1;
 const button=(key,label,hot=false)=>btn(key,label,hot?'hot':'');
 if(arm){
  const g=loc?.g,boost=mastery(P.role,id),[x,y,title]=links.find(([x,y])=>x===id||y===id);
  other=x===id?y:x;
  const pair=[...P.guns,...(P.ally?.guns||[])].filter(v=>v.i===other);
  const match=pair.length?'队伍已有':'寻找';
  note=kindName(id)+'　'+(g?g.l+' 阶　强化 +'+combatRank(id):'已回收');
  detail=sigilInfo({sigil:r.sigil})+'<p>'+weapons[id][1]+'。'+styleLabel({style:q})+'。'+(boost?crew[P.role][0]+'使用时伤害 +'+boost+'%。':'')+'</p>'+
   (unlockedArm(other)?'<div class="findRecipe">'+modelIcon(other)+'<div><b>'+match+'「'+weapons[other][0]+'」</b><small>各升到 2 阶，触发「'+title+'」</small></div></div>':'<small>联动搭档待发现 · 详见图鉴</small>');
  if(g){
   if(loc.group===1){
    for(const [label,list,index] of [['右手',P.guns,0],['左手',P.guns,1]]){
     const old=list[index];
     moves.push([label,list,index,old]);
    }
    if(P.ally&&P.ally.guns.length<4)moves.push(['交给'+natives[P.ally.id][0],P.ally.guns,P.ally.guns.length,null]);
    actions+='<div class="grabArm">'+moves.map(([name,list,k,old],n)=>button('claim'+n,name+'<small>'+(old?'换下'+weapons[old.i][0]:'空位装入')+'</small>',n===0)).join('')+'</div>'
   }
   actions+=button('inspectRack','在武器工坊查看 · 升阶 / 强化')
  }
 }else if(red){
  const slot=id%3,v=vows[P.role];
  note=crew[P.role][0]+'专属　'+redStatus(P.role,slot);
  detail='<p>'+['专武伤害','常驻减伤','全武器伤害'][slot]+' +'+redValue(P.role,slot)+'%'+(!slot?'　适用「'+weapons[v[0]][0]+'」':'')+'</p><div class="findRecipe">'+icon('star')+'<div>'+v[1]+' · '+[1,2,4].filter(k=>k&legacy[P.role]).length+'/3<small>'+v[8]+'</small></div></div>';
  actions=button('inspectRack','查看职业神器与绑定状态',true)
 }else{
  const k=id%3,set=Math.floor(id/3),ids=[0,1,2].map(n=>3*set+n),missing=ids.filter(n=>!ownsGrade(n,q));
  note=fittings[k]+'　'+stats[k]+' +'+valueOfGear(id,q)+'%';
  detail='<div class="wearHead"><b>'+variants[set][q]+'　'+(3-missing.length)+'/3</b><span>'+suits[set][4]+'</span></div><div class="findTrio">'+ids.filter(n=>ownsGrade(n,q)).map(n=>'<span class="'+(ownsGrade(n,q)?'':'needIt')+'">'+armorIcon(n,q)+'<small>'+itemTitles[n]+(ownsGrade(n,q)?' ✓':' · 缺')+'</small></span>').join('')+'</div>'+
   '<p>'+suitStory(set,q)+'。'+(missing.length?'穿齐三件同品质装备后激活。':'')+'</p><div class="compare">'+gearComparison(id,q)+'</div>';
  if(!missing.length&&(worn.full!==set||worn.grade!==q))actions+=button('takeSet','穿戴整套 · '+suits[set][4],true);
  if(rig.wear[k]!==id||wornGrade(k)!==q)actions+=button('takePiece','只穿戴'+itemTitles[id],!!missing.length);
  actions+=button('inspectRack','查看装备与强化')
 }
 const color=inks[q],label=red?'红装':ranks[q]+'装';
 show(heading('第 '+wave+' 波 · 战利品','<small>'+r.source+'掉落</small>')+
  '<div class="reveal" style="--hue:'+color+'"><div class="prism"><i></i><i></i>'+findPicture(r)+'</div><div><small>'+label+'　/　'+findCaption(r)+'</small><strong>'+r.name+'</strong><b>'+note+'</b></div></div>'+
  '<div class="findInfo">'+detail+'</div>'+actions+(P.haul.length>1?findTabs(j):''),'locker finds');
 on('close',market);if(P.haul.length>1)bindFindTabs();
 const back=()=>{state='between';market()};
 if($('inspectRack'))on('inspectRack',()=>{
  if(arm)return workshop(false,market,loc.group,loc.idx);
  locker(back,red?rig.focus:Math.floor(id/3),id%3,red?1:0,P.role,0,red?-1:q)
 });
 if($('takeSet'))on('takeSet',()=>{
  const set=Math.floor(id/3);
  if(!equipComplete(set,q))return;
  market();craftFX(suits[set][4]+' · 已激活',armorIcon(set*3+1,q))
 });
 if($('takePiece'))on('takePiece',()=>{
  if(!ownsGrade(id,q))return;
  rig.wear[id%3]=id;rig.equippedGrade[id%3]=q;reconcileSet();market();craftFX('穿戴 · '+r.name,findPicture(r))
 });
 moves.forEach(([label,dst,k,old],n)=>on('claim'+n,()=>{
  if(state!=='between'||loc.list[loc.idx]!==loc.g||dst[k]!==old&&!(old==null&&k===dst.length))return;
  if(old)loc.list[loc.idx]=old;else loc.list.splice(loc.idx,1);
  dst[k]=loc.g;
  if(dst===P.guns&&swing?.j===k)swing=null;
  P.lastArm=null;syncSkills(false);market();
  craftFX(bond(id)?'已联动 · '+nameOfLink(id):'已装备 · '+weapons[id][0],findPicture(r))
 }))
}
