// Presets and inherited relics belong to each pilot, never to a running checkpoint.
const outfits=meta.outfits||(meta.outfits={});
function buildFor(i){
 if(!outfits[i])outfits[i]={pair:i?crew[i].slice(6,8):kits[meta.kit||0].slice(1,3),found:[],keep:[]};
 return outfits[i]
}
function mannequin(who){
 const {pair,carry}=buildFor(who);
 const keep=meta.run?.P.role===who?meta.run.relics:carry?[carry.id]:[];
 const slot=(id,img,label,color='#7c94af')=>btn(id,img+'<span>'+label+'</span>','mount').replace('<button','<button style="--edge:'+color+'"');
 const suit=k=>{const v=rig.wear[k];return slot('worn'+k,v<0?icon(['shield','heart','dash'][k]):armorIcon(v,wornGrade(k)),fittings[k]+(v<0?'':levelMark('a'+v)),inks[wornGrade(k)])};
 const arm=k=>slot('arm'+k,modelIcon(pair[k]),(k?'左手':'右手')+levelMark('w'+pair[k]),weapons[pair[k]][3]);
 const red=slot('heroSet',redBag[who]?artIcon('relicart',who*3+[0,1,2].find(j=>redBag[who]&(1<<j))):icon('shield'),'神器 '+[1,2,4].filter(k=>legacy[who]&k).length+'/3','#ff7972');
 const f=fit();
 return '<div class="wearHead"><b>'+crew[who][0]+' · '+crew[who][1]+'</b><span>伤害 +'+f.atk+'%　减伤 '+f.guard+'%　移速 +'+f.speed+'%</span></div>'+
 '<div class="figure" style="--aura:'+crew[who][2]+'"><div>'+arm(0)+suit(0)+red+'</div><div class="holo"><i></i><canvas id="doll" width="360" height="400"></canvas><b>下局出战配置</b></div><div>'+arm(1)+suit(1)+suit(2)+'</div></div>'+
 btn('charms','<span>遗物档案<br>'+keep.length+' / 5</span>'+Array.from({length:5},(_,j)=>j<keep.length?talentIcon(12+keep[j]):'<i>＋</i>').join('')+' 〉','charms')
}
function dressDoll(who,target='doll'){
 const el=$(target),g=el.getContext('2d'),{pair}=buildFor(who);
 g.translate(el.width/2,el.height*.53);const z=Math.min(el.width/133,el.height/96);g.scale(z,z);
 g.drawImage(heroAtlas,16*96,4*96,96,96,-45,-45,90,90);
 g.drawImage($('gripAtlas'),8*112,who*224,112,112,-57.4,-57.4,114.8,114.8);
 pair.forEach((id,j)=>{
  const side=j?1:-1;
  g.lineCap='round';g.beginPath();g.moveTo(side*10,-11);g.lineTo(side*16,-4);g.lineTo(side*20,-10);g.lineWidth=9;g.strokeStyle='#182537';g.stroke();
  g.lineWidth=5;g.strokeStyle=crew[who][2];g.stroke();
  g.save();g.translate(side*20,-10);g.scale(side,1);g.rotate(-.74);g.drawImage(forged(id,rankOf(id)),-18,-28,72,56);g.restore()
 })
}
function armory(back=home,who=selected(),hand=0,filter=0){
 state='armory';
 const b=buildFor(who),id=b.pair[hand],q=rankOf(id);
 const top=b.pair.map((j,k)=>btn('hand'+k,'<small>'+palmNames[k]+'</small>'+modelIcon(j)+'<b>'+weapons[j][0]+'</b><small>'+signatures[j]+'</small>',k===hand?'chosen':'').replace('<button','<button style="--ink:'+weapons[j][3]+'"')).join('<canvas id="fitTwin" width="384" height="290"></canvas>');
 const categories=['全部','专精','近战','远程','法杖','术器'];
 const tabs=categories.map((name,k)=>btn('sortArm'+k,name,k===filter?'hot':'')).join('');
 const grid=weapons.map(([n,d,tag,c],j)=>!unlockedArm(j)||!(filter===0||(filter===1?mastery(who,j):kindName(j)===categories[filter]))?'':artTile('take'+j,modelIcon(j),n, kindName(j)+(mastery(who,j)?' ↑'+mastery(who,j)+'%':' +'+levelOf('w'+j)),id===j,c)).join('');
 show(heading(crew[who][0]+' · 开局武器')+'<div class="handPair">'+top+'</div>'+linkHint(b.pair)+'<small>'+training[who]+' · 先选手位，再选武器</small><div class="smithTabs filters">'+tabs+'</div><div class="armGrid">'+grid+'</div><div class="explain"><b>'+weapons[id][0]+'　+'+levelOf('w'+id)+'</b><p>'+weapons[id][1]+'。'+recipe(id)+'</p>'+evolveInfo(id)+'</div>'+btn('done','完成配装','hot'),'locker');
 dressDoll(who,'fitTwin');on('close',back);on('done',back);
 categories.forEach((_,k)=>on('sortArm'+k,()=>armory(back,who,hand,k)));
 for(let j=0;j<2;j++)on('hand'+j,()=>armory(back,who,j,filter));
 weapons.forEach((_,j)=>$('take'+j)&&on('take'+j,()=>{
  if(j===b.pair[1-hand])b.pair.reverse();else b.pair[hand]=j;
  save();armory(back,who,hand,filter)
 }))
}
