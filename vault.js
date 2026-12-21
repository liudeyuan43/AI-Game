function armorIcon(id,q=rig.items[id]){
 if(id>=12){
  const j=Math.max(0,q),y=[0,357,689,1030,1448],h=y[j+1]-y[j];
  return '<i class="artIcon" style="--pic:var(--raven);--cols:300%;--rows:'+144800/h+'%;--x:'+id%3*50+'%;--y:'+100*y[j]/(1448-h)+'%"></i>'
 }
 return artIcon(['basic','advance','epic','armor'][Math.max(0,Math.min(q,3))],id)
}
function weaponIcon(id,tier=1){
 if(id>=12)return modelIcon(id,Math.max(rankOf(id),Math.floor(tier*.6))); 
 if(tier===3)return artIcon('weaponart',id);
 const high=tier>3,row=Math.floor(id/3),col=id%3*2+(tier%2===0?1:0);
 // Advanced weapons have the upgraded design on the right, just like the starter pair.
 const x=high?id%3*2+(tier-4):col;
 const y=high?[0,249,487,734,1010]:[0,251,496,736,1010];
 const a=y[row],h=y[row+1]-a;
 const left=high&&row===3?[0,260,522,737,1024,1270,1536]:[0,256,512,768,1024,1280,1536];
 const u=left[x],w=left[x+1]-u;
 return '<i class="artIcon" style="--pic:var(--'+(high?'exalt':'early')+');--cols:'+153600/w+'%;--rows:'+102400/h+'%;--x:'+100*u/(1536-w)+'%;--y:'+100*a/(1024-h)+'%"></i>'
}
function appearanceStrip(n,choice,picture,caption){
 return '<div class="looks" style="--n:'+n+'">'+Array.from({length:n},(_,i)=>
 btn('look'+i,picture(i)+'<span>'+caption(i)+'</span>',choice===i?'chosen':'')).join('')+'</div>'
}
function artIcon(kind,id){
 const row=Math.floor(id/3),col=id%3;
 let y=row*100/(kind==='relicart'?5:3),size=kind==='relicart'?600:400;
 if(kind==='weaponart'){
  // The last row holds taller weapons. Use its own UV bounds.
  const a=[0,336,670,992][row],b=[333,669,992,1448][row];
  size=144800/(b-a);y=100*a/(1448-b+a)
 }
 return '<i class="artIcon" style="--pic:var(--'+kind+');--cols:300%;--rows:'+size+'%;--x:'+col*50+'%;--y:'+y+'%"></i>'
}
const itemTitles=['圣羽护手','曙光圣甲','逐日战靴','碧垒护手','磐岩重甲','守望战靴','霆光护手','奔雷战甲','闪电战靴','熔火护手','焚心战甲','余烬战靴','影鸦护手','夜幕鸦袍','逐月暗靴'];
const gunPower=[25,40,68,65,47,78,34,17,46,84,62,53,62,32,57,50];
const attackNotes=['满阶后每次三向齐射，每颗独立命中。','初始最多弹射 5 个目标，每升一阶增加 1 个。','新星冻结小怪 1.65 秒，每阶扩大 12 范围。','爆炸半径从 90 起，每升一阶扩大 6。','三枚光刃绕身，靠近敌人持续切割。','沿目标方向贯穿，最多延伸 310 距离。','独立索敌，满阶三向齐射。','持续 2.4 秒，每 0.22 秒造成一次伤害。','挥刀将命中的小怪击退，同一次挥刀只命中一次。','全周重击，使小怪眩晕 0.65 秒。','沿前方窄扇区刺击，初始距离 176。','全周旋斩，敌人血量低于 40% 时造成三倍伤害。','攻击前方并牵引小怪。','交叉二连斩。','直线贯穿。','音波向周围扩散。'];
function armourPreview(id,view){
 const k=id%3,q=rig.items[id],cur=rig.wear[k],plus=rig.amp[k]*(k?1:2);
 const bonus=levelOf('a'+id)*armorStep(id);
 const sample=!ownsGrade(id,view);
 const before=fit(),next=rig.wear.slice();next[k]=id;
 const after=fit(next,next.map((v,j)=>j===k?view:wornGrade(j))),diff=[];
 for(const [name,prop] of [['伤害','atk'],['减伤','guard'],['移速','speed'],['暴击','crit']]){
  const d=(after[prop]-before[prop])*(prop==='crit'?100:1);
  if(d)diff.push('<em class="'+(d>0?'gain':'loss')+'">'+name+(d>0?' +':' ')+d+'%</em>')
 }
 if(before.full!==after.full){
  if(before.full>=0)diff.push('<em class="loss">失去 '+suits[before.full][0]+'三件效果</em>');
  if(after.full>=0)diff.push('<em class="gain">激活 '+suits[after.full][0]+'三件效果</em>')
 }
 return '<div class="feature">'+armorIcon(id,view)+'<div><small>'+(sample?ranks[view]+'装 · 外观预览':ranks[view]+'装 · '+(cur===id&&view===wornGrade(k)?'已穿戴':'已收藏'))+'　'+fittings[k]+'</small><strong>'+itemTitles[id]+levelMark('a'+id)+'</strong><div>'+stats[k]+' <b>+'+(baseStats[k][view]+plus+bonus)+'%</b></div><small>基础 '+baseStats[k][view]+'%　增幅 +'+plus+'%<br>强化 +'+bonus+'%</small></div></div>'+
 '<div class="compare">'+(sample?'预览中 · '+(q<0?'未获得':'最高持有'+ranks[q]+'装')+'，属性与穿戴保持不变':cur===id&&view===wornGrade(k)?'已穿戴 · '+stats[k]+'增幅上限 +'+(k?10:20)+'%':(q<0?'打造并穿戴':'换装后')+'　'+(diff.join('　')||'常驻属性不变'))+'</div>'
}
function artTile(id,img,label,sub,sel,tone,cls=''){
 return btn(id,img+'<strong>'+label+'</strong><small>'+sub+'</small>','tile '+cls+(sel?' chosen':'')).replace('<button','<button style="--grade:'+tone+'"')
}
function locker(back=home,index=rig.focus,slot=0,tab=0,who=meta.run?.P.role??selected(),gun=0,preview=-1){
 const old=state==='locker'?document.querySelector('.locker'):null,pos=old?.scrollTop||0;
 state='locker';
 const data=fit(),[name,symbol,tint,pair,all]=suits[index],count=data.count[index];
 const id=index*3+slot,q=rig.items[id],lv=rig.amp[slot],cost=4+lv*3,price=cost*32;
 const reopen=(i=index,k=slot,b=tab,r=who,w=gun)=>locker(back,i,k,b,r,w);
 const target=temperTarget(tab,id,who,slot,gun);
 const live=tab===2?Math.max(1,...(meta.run?.P.guns||[]).filter(g=>g.i===gun).map(g=>g.l)):Math.max(0,q);
 const view=preview<0?(tab===2?live-1:live):preview;
 const top=heading(tab===3?'装备背包':'装备图鉴','<div class="wallet">'+purse(meta.gold)+'<span>◆ '+rig.dust+' 晶砂</span></div>')+
 '<div class="vaultTabs">'+[3,0,1,2].map(j=>btn('vault'+j,['套装图鉴','红装图鉴','武器图鉴','背包'][j],tab===j?'current':'')).join('')+'</div>';
 if(tab===3)return bagView(back,top,who);
 let a='',b='';
 if(!tab){
  a=outfitRow(data)+
  '<div class="suitList">'+suits.map(([n,s,c],i)=>btn('suit'+i,'<span style="color:'+c+'">'+n+'</span><small>'+(i===rig.focus?'追踪 ':'')+data.count[i]+'/3</small>',index===i?'chosen':'')).join('')+'</div>'+
  '<div class="showcase">'+fittings.map((_,k)=>{const j=index*3+k,q=rig.items[j];return artTile('piece'+k,armorIcon(j),itemTitles[j]+levelMark('a'+j),q<0?'未获得':ranks[q]+'装 · '+(rig.wear[k]===j&&wornGrade(k)===q?'已穿戴':'已收藏'),k===slot,inks[q]||'#8192a3')}).join('')+'</div>'+
  '<div class="oath" style="--tint:'+tint+'"><div>'+icon(symbol)+variants[index][view]+'　'+count+'/3'+btn('track',rig.focus===index?'已追踪':'追踪本套')+'</div><p class="'+(data.full===index&&data.grade===view?'lit':'')+'">③　'+pair+'</p><p class="'+(data.full===index&&data.grade===view?'lit':'')+'">③　'+suitStory(index,view)+'</p><p>套装要求同品质三件 · 同款强化共享</p></div>';
  const complete=[0,1,2].every(k=>ownsGrade(index*3+k,view));
  b=(complete&&(data.full!==index||data.grade!==view)?btn('fullSet','一键穿戴 · '+variants[index][view]+'三件套','hot'):'')+armourPreview(id,view)+appearanceStrip(4,view,j=>armorIcon(id,j),j=>'<b style="color:'+inks[j]+'">'+ranks[j]+' +'+baseStats[slot][j]+'%</b>')+
   (ownsGrade(id,view)?(rig.wear[slot]===id&&wornGrade(slot)===view?'':btn('equip','穿戴 · '+ranks[view]+'装 '+itemTitles[id],'hot'))+temperPanel(target):
    (view!==live?btn('resetLook','返回'+ranks[live]+'装 · '+itemTitles[id]):'<small>尚未获得 · 通关波次后概率掉落</small>'))+
   '<div class="ampHead">'+fittings[slot]+'部位增幅 '+(lv===10?'已满级':'+'+lv+' → +'+(lv+1)+'　'+stats[slot]+'再加 '+(slot?1:2)+'%')+'</div>'+
   (lv<10?'<div class="vaultBtns">'+btn('amplify','◆ '+cost+' 晶砂增幅')+btn('goldamp',purse(price)+' 增幅')+'</div>':'')+
   '<small>金币由击杀自动获得，过关、撤离或阵亡时存入。普通怪 0.07%、精英 0.9% 掉装，每波最多一次。小首领另判 68%，大首领 86%。前期白绿为主，中期粉黄增加。已掉装备前 5 波有 1% 为职业红装，后期最高 10%。追踪提高本系列概率，重复分解。</small>';
 }else if(tab===1){
  const v=vows[who],unlocked=gates()[who],owned=legacy[who],yes=owned&(1<<slot),r=who*3+slot;
  a='<div class="jobPick">'+crew.map(([n],i)=>i===5&&!gates()[5]?'':btn('hero'+i,badgeArt(i)+n,who===i?'chosen':'')).join('')+'</div>'+
   '<div class="wearHead"><b>'+v[1]+'</b><span>'+crew[who][0]+'　'+(unlocked?'已解锁':'待解锁')+'</span></div>'+
   '<div class="showcase">'+[0,1,2].map(k=>artTile('red'+k,artIcon('relicart',who*3+k),v[2+k]+levelMark('r'+(who*3+k)),redStatus(who,k),slot===k,'#ff747a')).join('')+'</div>'+
   '<div class="oath" style="--tint:#ff9292"><div>三件套 · '+v[5]+'　'+[1,2,4].filter(k=>k&owned).length+'/3</div><p class="'+(owned===7?'lit':'')+'">'+v[8]+'</p></div>';
  const g=meta.run?.P.role===who?Math.max(0,...meta.run.P.guns.filter(g=>g.i===v[0]).map(g=>g.l)):0;
  b='<div class="feature">'+artIcon('relicart',r)+'<div><small>红装 · '+(slot?'专属信物':'专武')+' · '+(redStatus(who,slot))+'</small><strong>'+v[slot+2]+levelMark(target.key)+'</strong><b>'+target.stat+' +'+redValue(who,slot)+'%</b><small>基础 '+redBase[slot]+'%　强化 +'+(target.step*levelOf(target.key))+'%</small></div></div>'+
   (!yes&&(redBag[who]&(1<<slot))?btn('bindRed','绑定给'+crew[who][0]+' · '+v[slot+2],'hot'):temperPanel(target))+
   '<div class="explain"><b>获取条件 · 1%～10%</b><p>使用'+crew[who][0]+'，'+redRule(who,slot)+(g?'当前专武 '+g+' 阶。':'')+'</p><b>效果说明</b><p>'+['使用原武器时获得加成。下局阶数重新成长，红装永久保留。','与胸甲的减伤分别计算，伤害取整前生效。','提升队员的攻击伤害，与常规装备加成相乘。'][slot]+'</p><b>主动 · '+v[5]+'　冷却 '+v[6]+' 秒</b><p>'+v[7]+'</p></div>';
 }else{
  const [n,desc,,c,cd]=weapons[gun],sig=vows.findIndex((v,i)=>v[0]===gun&&(i!==5||gates()[5]));
  a='<div class="wearHead"><b>武器档案</b><span>已收集 '+weapons.filter((_,i)=>unlockedArm(i)).length+'/40</span></div><div class="gunGallery">'+weapons.map(([n,,,c],i)=>artTile('gun'+i,weaponIcon(i,Math.max(1,...(meta.run?.P.guns||[]).filter(g=>g.i===i).map(g=>g.l))),n+levelMark('w'+i),ledger.arms.includes(i)?'已收集':'未获得',gun===i,c)).join('')+'</div>';
  b='<div class="feature">'+weaponIcon(gun,view+1)+'<div><small>'+(kindName(gun))+' · 基础间隔 '+cd+' 秒</small><strong>'+n+levelMark(target.key)+'</strong><b>'+(view+1)+' 阶 · 伤害 '+Math.round(gunPower[gun]*(stagePower(gun,view+1))*weaponBoost(gun))+'</b><small>含金币强化，未计角色加成</small></div></div>'+evolveInfo(gun)+appearanceStrip(5,view,j=>weaponIcon(gun,j+1),j=>(j+1)+' 阶')+temperPanel(target)+
  '<div class="explain"><b>攻击方式</b><p>'+desc+'。'+attackNotes[gun]+'</p><b>各阶基础伤害 · 取整参考</b><div class="gunSteps">'+[0,1,2,3,4].map(j=>'<span>'+ (j+1)+' 阶<br>'+Math.round(gunPower[gun]*(stagePower(gun,j+1)))+'</span>').join('')+'</div><b>武器联动</b><p>'+recipe(gun)+'</p><b>获取</b><p>开局装备、等级奖励或补给站。'+(sig<0?'':crew[sig][0]+'可刷取红武「'+vows[sig][2]+'」。')+'</p></div>';
 }
 show(top+'<div class="vaultLayout" style="--tone:'+(tab===1?'#ff8889':tab===2?weapons[gun][3]:tint)+'"><div>'+a+'</div><div>'+b+'</div></div>','locker');
 const panel=document.querySelector('.locker');panel.scrollTop=old&&old.dataset.tab===String(tab)?pos:0;panel.dataset.tab=tab;
 on('close',()=>{reconcileSet();back()});
 for(let j=0;j<4;j++)on('vault'+j,()=>reopen(index,0,j));
 bindTemper(target,()=>locker(back,index,slot,tab,who,gun,preview));
 if($('resetLook'))on('resetLook',()=>reopen());
 if(tab!==1)for(let j=0;j<(tab===2?5:4);j++)on('look'+j,()=>locker(back,index,slot,tab,who,gun,j));
 if(tab===2){weapons.forEach((_,j)=>on('gun'+j,()=>reopen(index,0,2,who,j)));return}
 if(tab===1){
  if($('bindRed'))on('bindRed',()=>{
   const bit=1<<slot;
   if(!gates()[who]||!(redBag[who]&bit)||legacy[who]&bit)return;
   legacy[who]|=bit;save();reopen();sfx('reward',.62);
   toast(qualified()[5]&&!gates()[5]?'五器齐鸣 · 可邀请刘德元':vows[who][slot+2]+' 已绑定')
  });
  crew.forEach((_,j)=>{if($('hero'+j))on('hero'+j,()=>reopen(index,0,1,j))});
  for(let j=0;j<3;j++)on('red'+j,()=>reopen(index,j));
  return
 }
 suits.forEach((_,i)=>on('suit'+i,()=>reopen(i)));
 fittings.forEach((_,k)=>{
  on('piece'+k,()=>reopen(index,k));
  on('worn'+k,()=>locker(back,rig.wear[k]<0?index:Math.floor(rig.wear[k]/3),k,0,who,gun,wornGrade(k)))
 });
 const commit=msg=>{save();reopen();toast(msg);sfx('reward',.32)};
 on('track',()=>{rig.focus=index;commit('追踪 · '+name)});
 if($('fullSet'))on('fullSet',()=>{
  if(!equipComplete(index,view))return;
  locker(back,index,slot,0,who,gun,view);craftFX(suits[index][4]+' · 已激活',armorIcon(index*3+1,view))
 });
 if($('equip'))on('equip',()=>{
  if(!ownsGrade(id,view))return;
  rig.wear[slot]=id;rig.equippedGrade[slot]=view;reconcileSet();save();
  locker(back,index,slot,0,who,gun,view);toast('已穿戴 '+itemTitles[id]);sfx('reward',.32)
 });
 if(lv<10)for(const [button,bag,key,n] of [['amplify',rig,'dust',cost],['goldamp',meta,'gold',price]])on(button,()=>{
  if(rig.wear[slot]<0)return toast('请先穿戴一件'+fittings[slot]);
  if(bag[key]<n)return toast('还差 '+(n-bag[key])+(key==='gold'?' 金币':' 晶砂'));
  if(lv!==rig.amp[slot])return;
  bag[key]-=n;rig.amp[slot]++;commit(fittings[slot]+'增幅 +'+(lv+1));craftFX('部位增幅 +'+(lv+1),armorIcon(id,view))
 })
}
