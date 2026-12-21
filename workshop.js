function benchLink(){
 const a=P.ally;
 return btn('bench',(a?companionPic(a.id):icon('chip'))+'<span>武器工坊 · '+(a?natives[a.id][0]+' Lv.'+a.lv:'第 5 波后招募伙伴')+'<small>'+(P.lastArm?'新入包 · '+P.lastArm:'换装 / 升阶 / 强化')+'</small></span><b>背包 '+(P.rack?.length||0)+' 〉</b>','benchLink')
}
function craftFX(msg,pic,ok=true){
 $('smithFlare')?.remove();
 const el=document.createElement('div');el.id='smithFlare';
 el.className=ok?'':'fail';
 el.innerHTML='<div>'+pic+Array.from({length:12},(_,i)=>'<i style="--a:'+i*30+'deg"></i>').join('')+'</div><b>'+msg+'</b>';
 document.body.appendChild(el);setTimeout(()=>el.remove(),1070);
 if(ok){beep(460,.21,'triangle',.08,1050);beep(1175,.38,'sine',.05,1550)}
 else beep(218,.32,'triangle',.12,54)
}
function stash(i,q,l,ready=false){
 const list=ready&&P.guns.length<6?P.guns:(P.rack??=[]);
 const g={i,style:q,l:1,cd:.15};
 list.push(g);(P.tempLevel??={})[i]=Math.max(P.tempLevel[i]||0,l);
 logItem('arms',i);if(list===P.rack)P.lastArm=ranks[q]+' · '+weapons[i][0];
 return g
}
function fieldWeapon(m){
 const big=m===boss;
 if(big||P.ally&&m.elite&&P.shardCount<4&&rnd()<.09){
  const gain=big&&wave%10===0?3:1;
  P.shards=(P.shards||0)+gain;P.shardCount+=gain;
  effect('text',m.x,m.y-32,'#7df7ed',1,'星珀 +'+gain)
 }
 if(P.weaponFound||rnd()>=(big?.5:m.elite?.012:.0009))return;
 P.weaponFound=true;
 const i=Math.floor(rand(weapons.length)),q=dropGrade();
 const g=stash(i,q,Math.floor(rand(big?6:3)));
 g.sigil=Math.floor(rand(sigils.length));
 const name=sigils[g.sigil][0]+' · '+weapons[i][0];
 P.lastArm=name;nextBackup=t;
 g.token=P.findNumber=(P.findNumber||0)+1;
 noteFind(m,'arm',i,q,name,{token:g.token,sigil:g.sigil});
 const [x,y,n]=links.find(([a,b])=>a===i||b===i),other=x===i?y:x;
 const active=P.guns.some(g=>g.i===other)||P.ally?.guns.some(g=>g.i===other);
 announceLoot(m,q,name,active?'可与'+weapons[other][0]+'联动 · '+n:!unlockedArm(other)?'联动搭档待发现 · 详见图鉴':'与'+weapons[other][0]+'搭配 · '+n,'arm',i)
}
function workshop(fight,back,tab=0,j=0){
 state='bench';
 const a=P.ally,pack=P.rack??=[],lists=[P.guns,pack,a?.guns||[]],list=lists[tab];
 const g=list[j],i=g?.i,lv=g?combatRank(i):0;
 const labels=['角色','背包',a?natives[a.id][0]:'伙伴'],caps=[6,Infinity,4];
 const tabs=labels.map((name,k)=>btn('group'+k,name+' '+lists[k].length+(k===1?'':'/'+caps[k]),k===tab?'hot':'')).join('');
 let body='',price=0,cost=0;
 if(tab===2){
  if(!a)body='<p>通过第 5 波，选择一位原住民伙伴。</p>';
  else{
   const [name,title,c,start,passive]=natives[a.id];price=2+a.lv;
   body='<div class="nativeRow" style="--sp:'+c+'">'+companionPic(a.id)+'<span><b>'+name+'　Lv.'+a.lv+' / 7</b><small>'+passive+'</small></span></div><div class="wearHead"><b>念力伤害 '+Math.round(100*allyPower(a))+'%</b><span>星珀 '+(P.shards||0)+'　·　精英与首领掉落</span></div>'+(a.lv<7?btn('grow','消耗 '+price+' 星珀 · 升级伙伴'):'')
  }
 }
 body=sharedGear(tab,j)+body;
 const moves=[];
 if(g){
  const [name,d,,c,cd]=weapons[i],bonus=mastery(P.role,i);
  price=2+(a?.lv||0);cost=6+lv*2;
  body+='<div class="smithInfo" style="--tone:'+inks[styleOf(g)]+'"><div class="feature">'+modelIcon(i)+'<div><small>'+kindName(i)+' · '+g.l+' 阶　强化 +'+lv+'</small><strong>'+name+'</strong><b>'+styleLabel(g)+'</b></div></div><p>'+d+'。基础伤害 '+Math.round(gunPower[i]*stagePower(i,g.l)*(1+lv/100))+' / '+cd+' 秒。'+(tab===2?'念力操控，间隔 ×0.90':bonus?crew[P.role][0]+'使用时伤害 +'+bonus+'%':'无职业加成')+'</p>'+sigilInfo(g)+'<small>'+(bond(i)?'已激活 · ':'')+recipe(i)+'</small>'+evolveInfo(i)+'</div>';
  for(let k of [0,2,1])if(k!==tab&&(k!==2||a)){
   const dst=lists[k],full=dst.length>=caps[k],last=tab===0&&list.length===1;
   if(!full&&!last)moves.push([k,-1,k===1?'收进背包':'交给'+labels[k]]);
   if(k!==1&&(full||last))dst.forEach((v,n)=>moves.push([k,n,'换下'+labels[k]+' · '+weapons[v.i][0]]))
  }
  body+='<div class="smithBtns">'+moves.map(([k,n,title],h)=>btn('swap'+h,title,'hot')).join('')+'</div><div class="smithBtns">'+
  (g.l<5?btn('raise','升至 '+(g.l+1)+' 阶 · '+(10+g.l*7)+' 零件'):'')+(lv<12?btn('improve','强化 +'+(lv+1)+' · '+cost+' 零件'):'')+'</div><small>零件强化本局同名武器，'+(lv<12?'成功率 '+oddsFor(lv)+'%，失败降一级，不低于永久强化。':'已满级。')+'金币永久强化请前往装备库。</small>'
 }else if(tab===1)body+='<p>击杀怪物有几率掉落武器。拾取后可在这里分配给角色或伙伴。</p>';
 show(heading('武器工坊',icon('chip')+parts+' 零件')+'<div class="row smithTabs">'+tabs+'</div><small>'+crew[P.role][0]+' · '+training[P.role]+'　／　双方共享武器联动</small>'+body,'locker smith');
 const page=(k=tab,n=j)=>workshop(fight,back,k,n);
 const commit=(k=tab,n=j)=>{syncSkills(false);if(fight)snapshot();else checkpoint('market');page(k,n)};
 on('close',back);
 labels.forEach((_,k)=>on('group'+k,()=>page(k,0)));
 bindShared(fight,back,tab);
 if($('grow'))on('grow',()=>{
  if((P.shards||0)<price)return toast('还差 '+(price-(P.shards||0))+' 星珀');
  P.shards-=price;a.lv++;commit();craftFX('伙伴成长 · Lv.'+a.lv,companionPic(a.id))
 });
 if(!g)return;
 moves.forEach(([k,n],h)=>on('swap'+h,()=>{
  const dst=lists[k],blade=swing&&P.guns[swing.j];
  if(n<0){list.splice(j,1);dst.push(g)}else [list[j],dst[n]]=[dst[n],g];
  if(swing){swing.j=P.guns.indexOf(blade);if(swing.j<0)swing=null}
  if(tab===1)P.lastArm=null;
  commit(k,dst.indexOf(g));toast(bond(i)?'联动已激活 · '+nameOfLink(i):'已移至'+labels[k])
 }));
 const pay=n=>{if(parts<n){toast('还差 '+(n-parts)+' 零件');return false}parts-=n;return true};
 if($('raise'))on('raise',()=>{
  if(!pay(10+g.l*7))return;
  g.l++;commit();craftFX(weapons[i][0]+' · '+g.l+' 阶',modelIcon(i))
 });
 if($('improve'))on('improve',()=>{
  if(!pay(cost))return;
  const ok=lv<7||rnd()*100<oddsFor(lv);
  (P.tempLevel??={})[i]=Math.max(levelOf('w'+i),lv+(ok?1:-1));
  commit();craftFX((ok?'强化成功':'强化失败')+' +'+combatRank(i),modelIcon(i),ok)
 })
}
function nameOfLink(i){return links.find(([a,b])=>a===i||b===i)[2]}
// Record the award before animating it. A suspend or a wave ending cannot lose or duplicate it.
function announceLoot(m,q,name,desc,kind,id){
 const drops=P.treasuresFX??=[];
 const fast=m===boss;
 const side=m.x>cameraX+W/(2*S)-128?-1:m.x<cameraX-W/(2*S)+128?1:drops.length%2?-1:1;
 const v={x:m.x,y:m.y,q,name,desc,kind,id,age:0,fast,side};
 drops.push(v);
 if(drops.length>4)drops.shift();
 sfx(q>=2?'reward':'break',q>=2?.52:.27,.08,.8+.14*q);
 if(q>=2){
  findChime(q);
  for(let j=0;j<12;j++)effect('spark',m.x,m.y,inks[q],.5,3,120*Math.cos(j*.524),120*Math.sin(j*.524)-48)
 }
}
function armorLoot(m){
 const prior=P.redDrop;rollDrop();
 const red=prior==null&&P.redDrop!=null;
 if(red)noteFind(m,'red',P.role*3+P.redDrop,4,vows[P.role][P.redDrop+2]);
 if(red)return announceLoot(m,4,vows[P.role][P.redDrop+2],'职业神器 · 已入库，战后可绑定','red',P.role*3+P.redDrop);
 const d=P.latestPiece,id=d.id,q=d.rank,set=Math.floor(id/3),total=[0,1,2].filter(k=>ownsGrade(set*3+k,q)).length;
 if(total===3&&d.upgrade){P.finishedSuit={set,q};P.finding=d;beep(988,.65,'triangle',.09,1976)}
 else if(P.finishedSuit&&P.previousPrize)P.finding=P.previousPrize;
 P.previousPrize=P.finding;
 d.note=variants[set][q]+'　'+(total===3?(d.upgrade?'集齐！穿齐触发 ':'穿齐触发 ')+suits[set][4]:total+'/3 · '+(d.upgrade?'新收藏':'重复转为 '+d.gain+' 晶砂'));
 noteFind(m,'armor',id,q,itemTitles[id],{fresh:d.upgrade,dust:d.gain});
 announceLoot(m,q,itemTitles[id],d.note,'armor',id)
}
function lootTick(dt){
 const items=P.treasuresFX;
 if(!items?.length)return;
 for(const v of items){
  v.age+=dt;
  if(!v.caught&&v.age>=(dropSpan(v))){
   v.caught=true;beep(680+v.q*128,.21,'sine',.05,1580);
   effect('ring',P.x,P.y,inks[v.q],.28,34)
  }
 }
 if(items[0].age>3.65)items.shift()
}
function lootSprite(v,z){
 if(v.kind==='arm'){
  ctx.save();ctx.rotate(-.72);ctx.drawImage(forged(v.id,rankOf(v.id)),-.8*z,-.6*z,1.6*z,1.2*z);ctx.restore();return
 }
 const {id,q}=v,red=v.kind==='red',raven=!red&&id>=12;
 const el=$(red?'relicart':raven?'raven':['basic','advance','epic','armor'][q]);
 const w=el.naturalWidth/3,h=el.naturalHeight/(red?6:4),ys=[0,357,689,1030,1448];
 ctx.drawImage(el,w*(id%3),raven?ys[q]:h*Math.floor(id/3),w,raven?ys[q+1]-ys[q]:h,-z/2,-z/2,z,z)
}
function lootDraw(){
 if(!P.treasuresFX?.length)return;
 for(const v of P.treasuresFX){
  if(v.caught)continue;
  const q=v.q,c=inks[q],a=v.age/(dropSpan(v)),up=Math.min(1,a*3),pull=Math.max(0,(a-.69)/.31)**2;
  const x=(v.x+v.side*52*up)*(1-pull)+P.x*pull,y=(v.y+23*up)*(1-pull)+P.y*pull;
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=1-pull*.55;
  if(q>=3)beacon(q,c,a);
  const h=(62+q*23)*Math.min(1,a*6);
  const grad=ctx.createLinearGradient(0,0,0,-h);grad.addColorStop(0,c+'bf');grad.addColorStop(1,c+'00');
  facet(grad,-11,0,-21,-h,21,-h,11,0);rect(-1,-h,2,h,grad);
  ctx.save();ctx.scale(1,.42);circle(0,0,20+4*Math.sin(t*7),c,1.6);circle(0,0,17,c+'55');ctx.restore();
  for(let j=0;j<4+2*q;j++)circle(Math.cos(j*5)*19,-h*((a*1.47+j*.38)%1),j%2?1.5:1,j%2?c:'#fff');
  ctx.translate(0,-18-50*4*up*(1-up)-4*Math.sin(a*12));
  if(q>=2&&a<.8){
   const r=25+q*1.6;
   ctx.save();ctx.rotate(a*1.7);
   for(let j=0;j<4;j++){
    ctx.rotate(PI*.5);
    const h=6+4*Math.cos(t*8+j*PI);
    facet(c,r-h,0,r-1,-2,r,-h*1.4,r+2,-2,r+h,0,r+2,2,r,h*1.4,r-1,2);
    circle(r,0,1.8,'#fff');
   }
   ctx.restore()
  }
  if(up===1&&a<.7){
   const title=(q>=3?ranks[q]+' · ':'')+v.name;
   const width=title.length*14+16;
   const labelX=clamp(x,cameraX-W/(2*S)+width*.5+3,cameraX+W/(2*S)-width*.5-3)-x;
   rect(labelX-width*.5,-53,width,22,'#050e1ade');rect(labelX-width*.5,-32,width,1,c);
   text(title,labelX,-37,13,c)
  }
  lootSprite(v,32+q*2);ctx.restore()
 }
}
function lootRibbon(){
 let j=0;if(!P.treasuresFX?.length)return;
 for(const v of P.treasuresFX){
  if(!v.caught&&v.q<3||P.sweep&&j>=2)continue;
  const c=inks[v.q],w=Math.min(302,W-24);
  ctx.save();ctx.globalAlpha=clamp((3.6-v.age)*3,0,1);if(P.sweep){
   const scale=Math.min(1,H/640);
   ctx.translate((W-w*scale)/2,H*.64+54*scale*j++);ctx.scale(scale,scale)
  }else ctx.translate((W-w)/2,H*.23+54*j++);
  const g=ctx.createLinearGradient(0,0,w,0);g.addColorStop(0,'#060e1bf0');g.addColorStop(.8,'#081322df');g.addColorStop(1,'#08132211');
  rect(0,0,w,50,g);rect(0,0,3,50,c);rect(3,0,w-3,1,c+'88');
  text(ranks[v.q]+' · '+v.name,54,21,15,c,'left');text(v.desc,54,40,11,'#e4edf7','left');
  ctx.translate(27,25);lootSprite(v,35);ctx.restore()
 }
}
// Each field find has one intrinsic effect, independent of its grade, hand or owner.
const sigils=[
 ['霜牢','在命中点升起冰环，冻结周围小怪 1.1 秒。','#98e5ff'],
 ['雷引','向目标周围至多三名敌人弹射电弧。','#cfbcff'],
 ['双子','追加两枚交错飞行的贯穿星矢。','#ffdf8b'],
 ['黑潮','在目标脚下生成持续 1.3 秒的引力旋涡。','#909aff'],
 ['余烬','在目标周围留下持续 1.6 秒的燃烧地带。','#ff905e']
];
function sigilCast(g,m,a){
 const k=g.sigil;
 if(k==null||g.cd<=0||elapsed<(g.nextSigil||0))return;
 g.nextSigil=elapsed+6;
 const o=a||P,c=sigils[k][2],n=weaponPower(g,m,a)*21;
 if(k===0){area(m,84,n,c,1.1);flare(17,m,84,c,0,.36)}
 if(k===1){
  const seen=new Set();let v=m;
  for(let j=0;j<3;j++){
   seen.add(v);const next=nearest(v,seen);
   if(!next||dist(v,next)>178)break;
   discharge(v,next);hit(next,n*1.45,c);v=next
  }
 }
 if(k===2){
  const angle=Math.atan2(m.y-o.y,m.x-o.x);
  sparkShot(25,o,angle-.14,c,n,2);sparkShot(25,o,angle+.14,c,n,2)
 }
 if(k>=3&&pools.length<22)pools.push({x:m.x,y:m.y,r:97,d:k===3?1.3:1.6,cd:0,n:n*(k===3?.21:.32),gravity:2.5,c,fire:k===4});
 effect('text',m.x,m.y-32,c,.68,sigils[k][0])
}

function sigilInfo(g){
 if(g.sigil==null)return '';
 const [name,d,c]=sigils[g.sigil];
 return '<div class="etched" style="--sigil:'+c+'"><b>✦ '+name+'　·　掉落专属</b><small>每 6 秒攻击时触发一次。'+d+'</small></div>'
}
function fullSuitButton(){
 if(!P.finishedSuit)return '';
 const {set,q}=P.finishedSuit;
 if(fit().full===set&&fit().grade===q)return '<small>套装已激活 · '+variants[set][q]+'　'+suits[set][4]+'</small>';
 return btn('dressAll','集齐了 · '+variants[set][q]+'<small>一键穿戴三件，触发「'+suits[set][4]+'」</small>','hot')
}
function equipComplete(set,q){
 const ids=[0,1,2].map(k=>set*3+k);
 if(!ids.every(i=>ownsGrade(i,q)))return false;
 rig.wear=ids;rig.equippedGrade=[q,q,q];reconcileSet();save();return true
}
const dropSpan=v=>v.q>=3?(v.fast?1.13:1.75):(v.fast?.78:1.34);
function beacon(q,c,a){
 const red=q===4,h=(red?298:228)*Math.min(1,a*7);
 ctx.save();ctx.globalAlpha*=Math.min(1,(1-a)*4);
 const glow=ctx.createLinearGradient(0,-h,0,0);
 glow.addColorStop(0,c+'00');glow.addColorStop(.76,c+'88');glow.addColorStop(1,'#fffbea');
 facet(glow,-7,2,-33,-h,33,-h,7,2);
 facet('#fffadd',-3,0,0,-h,3,0);
 for(let i=0;i<2;i++){
  const d=i?-1:1;
  facet(glow,d*22,0,d*41,-h*.75,d*26,0);
  for(let j=0;j<5;j++){
   const f=(a*1.6+j*.2)%1,x=d*(16+16*f+Math.sin(j*6.7+a*9)*11),y=-f*h*.83;
   facet('#ffffef',x-3,y,x,y-9,x+3,y,x,y+9)
  }
 }
 ctx.scale(1,.43);
 const r=39+51*((a*2)%1);
 ctx.save();ctx.globalAlpha*=1-((a*2)%1);circle(0,0,r,c,4);ctx.restore();
 ctx.rotate(a*5);circle(0,0,38,c,2);
 for(let j=0;j<(red?8:4);j++){
  ctx.rotate(PI/(red?4:2));facet(c,31,0,38,-5,red?56:48,0,38,5);circle(38,0,2,'#fff')
 }
 ctx.restore()
}
