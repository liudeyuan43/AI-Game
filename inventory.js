function outfitRow(data){
 return '<div class="wearHead"><b>当前穿戴</b><span>伤害 +'+data.atk+'%　减伤 '+data.guard+'%　移速 +'+data.speed+'%</span></div>'+
 '<div class="wearRow">'+rig.wear.map((v,k)=>btn('worn'+k,(v<0?'<i class="empty">＋</i>':armorIcon(v,wornGrade(k)))+'<span>'+fittings[k]+(v<0?'':levelMark('a'+v))+'<small style="color:'+(v<0?'#aebdce':inks[wornGrade(k)])+'">'+(v<0?'空位':itemTitles[v])+'</small></span>')).join('')+'</div>'
}
const setSummary=d=>d.full>=0?variants[d.full][d.grade]+' · '+suits[d.full][4]:d.mixed?'三系混搭 · 伤害 +5%':d.count.includes(3)?'品质不同 · 套装未激活':'同系列同品质三件激活套装';
function bagView(back,top,who,filter=-1,quality=-1,pickId=-1,page=0){
 const list=[];
 for(let q=3;q>=0;q--)for(let i=0;i<15;i++)if(ownsGrade(i,q))list.push(q*15+i);
 const filtered=list.filter(n=>(filter<0||n%3===filter)&&(quality<0||Math.floor(n/15)===quality));
 if(!filtered.includes(pickId))pickId=filtered[page*10]??filtered[0]??-1;
 const id=pickId%15,q=Math.floor(pickId/15),k=id%3,s=Math.floor(id/3);
 const equipped=n=>rig.wear[n%3]===n%15&&wornGrade(n%3)===Math.floor(n/15);
 const now=fit(),active=equipped(pickId),pages=Math.max(1,Math.ceil(filtered.length/10));
 page=pickId<0?0:Math.floor(filtered.indexOf(pickId)/10);
 const row=(labels,prefix,sel)=>'<div class="filters">'+labels.map((n,i)=>btn(prefix+i,n,sel===i-1?'chosen':'')).join('')+'</div>';
 const grid='<div class="bagGrid">'+filtered.slice(page*10,page*10+10).map(n=>{
  const v=n%15,g=Math.floor(n/15);
  return btn('bag'+n,armorIcon(v,g)+'<span>'+itemTitles[v]+'</span>'+(equipped(n)?'<i>穿</i>':'')+(levelOf('a'+v)?'<b>+'+levelOf('a'+v)+'</b>':''),'bagItem'+(pickId===n?' chosen':'')).replace('<button','<button style="--edge:'+inks[g]+'"')
 }).join('')+'</div>';
 const a=mannequin(who)+'<div class="resonance">'+setSummary(now)+'</div>'+
 '<div class="wearHead"><b>防具背包　'+list.length+' / 60</b><span>筛选结果 '+filtered.length+' 件</span></div>'+
 row(['全部',...fittings],'filter',filter)+row(['品质',...ranks.slice(0,4).map(r=>r+'装')],'grade',quality)+
 (filtered.length?grid:'<div class="emptyBag">'+(list.length?'当前筛选下没有装备':'击败怪群和首领，收集第一件装备')+'</div>')+
 (pages>1?'<div class="bagPage">'+btn('prev','上页')+(page+1)+' / '+pages+btn('more','下页')+'</div>':'');
 let b='';
 if(pickId>=0){
  const next=rig.wear.slice(),qualities=rig.wear.map((_,j)=>wornGrade(j));
  next[k]=active?-1:id;qualities[k]=active?-1:q;
  const after=fit(next,qualities);
  const change=[['伤害','atk'],['减伤','guard'],['移速','speed'],['暴击','crit']].map(([label,key])=>{
   const diff=Math.round((after[key]-now[key])*(key==='crit'?1000:10))/10;
   return diff?'<span class="'+(diff>0?'gain':'loss')+'">'+label+(diff>0?' +':' ')+diff+'%</span>':''
  }).filter(Boolean).join('　');
  b='<div class="feature" style="--tone:'+inks[q]+'">'+armorIcon(id,q)+'<div><small>'+ranks[q]+'装 · '+variants[s][q]+' · '+(active?'穿戴中':'背包')+'</small><strong>'+itemTitles[id]+levelMark('a'+id)+'</strong><b>'+stats[k]+' +'+valueOfGear(id,q)+'%</b><small>基础 '+baseStats[k][q]+'%　增幅 +'+rig.amp[k]*(k?1:2)+'%　强化 +'+armorStep(id)*levelOf('a'+id)+'%</small></div></div>'+
   '<div class="oath" style="--tint:'+suits[s][2]+'"><div>'+suits[s][0]+'　'+now.count[s]+'/3</div><p>③ '+suits[s][3]+'</p><p>③ '+suitStory(s,q)+'</p><p>同系列同品质三件才有套装加成和特效。</p></div>'+
   '<div class="compare">'+(active?'卸下后':'换装后')+'　'+(change||'常驻属性不变')+(setSummary(now)!==setSummary(after)?'<br>'+setSummary(now)+' → '+setSummary(after):'')+'</div>'+
   '<div class="vaultBtns">'+btn('change',active?'卸下':'穿戴','hot')+btn('seeSuit','强化与套装')+'</div>';
 }else b=btn('seeSuit','查看套装图鉴','hot');
 const redCount=redBag.reduce((n,r)=>n+[1,2,4].filter(bit=>bit&r).length,0);
 b+=btn('toRed','红装图鉴　'+redCount+'/18　·　查看与绑定 〉','park')+
 '<small>击杀敌人有机会掉落装备。同款不同品质分别保留，完全重复的自动分解。三种不同系列混穿可激活三系共鸣。</small>';
 const old=document.querySelector('.locker'),pos=old?.dataset.tab==='3'?old.scrollTop:0;
 show(top+'<div class="vaultLayout" style="--tone:#ffd17c"><div>'+a+'</div><div>'+b+'</div></div>','locker');
 const panel=document.querySelector('.locker');panel.dataset.tab=3;panel.scrollTop=pos;
 const redraw=(f=filter,g=quality,n=pickId,p=page)=>bagView(back,top,who,f,g,n,p);
 dressDoll(who);on("heroSet",()=>locker(back,0,0,1,who));on("charms",()=>charmRack(who,()=>redraw()));for(let j=0;j<2;j++)on("arm"+j,()=>armory(()=>redraw(),who,j));
 on('close',()=>{reconcileSet();back()});
 for(let j=0;j<4;j++)on('vault'+j,()=>locker(back,rig.focus,0,j,who));
 for(let j=0;j<4;j++)on('filter'+j,()=>redraw(j-1,quality,-1,0));
 for(let j=0;j<5;j++)on('grade'+j,()=>redraw(filter,j-1,-1,0));
 rig.wear.forEach((v,j)=>on('worn'+j,()=>redraw(j,-1,v<0?-1:v+15*wornGrade(j),0)));
 filtered.slice(page*10,page*10+10).forEach(n=>on('bag'+n,()=>redraw(filter,quality,n)));
 if(pages>1){
  on('prev',()=>redraw(filter,quality,-1,(page+pages-1)%pages));
  on('more',()=>redraw(filter,quality,-1,(page+1)%pages))
 }
 if($('change'))on('change',()=>{
  if(!ownsGrade(id,q))return;
  rig.wear[k]=active?-1:id;rig.equippedGrade[k]=active?-1:q;
  reconcileSet();save();redraw();sfx('reward',.24)
 });
 on('seeSuit',()=>locker(back,id<0?rig.focus:s,id<0?0:k,0,who,0,q));
 on('toRed',()=>locker(back,rig.focus,0,1,who))
}
