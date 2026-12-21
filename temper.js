// Persistent levels are per design. A higher grade replaces the item, not the investment.
const levels=meta.temper||(meta.temper={});
const levelOf=key=>levels[key]||0;
const enhanceLimit=12;
const oddsFor=from=>100-10*Math.max(0,from+1-7);
const goldFor=from=>30+from*10+Math.max(0,from-6)*32;
const armorStep=id=>id%3===0?1:.5;
const redStep=slot=>[.75,.25,.5][slot];
const redBase=[12,4,5];
const redValue=(role,slot)=>redBase[slot]+redStep(slot)*levelOf('r'+(role*3+slot));
const weaponBoost=id=>1+(['bench','run','stats','between'].includes(state)?combatRank(id):levelOf('w'+id))/100;
const levelMark=key=>levelOf(key)?' +'+levelOf(key):'';
function temperTarget(tab,id,who,slot,gun){
 if(tab===1){
  const i=who*3+slot;
  return {key:'r'+i,name:vows[who][2+slot],owned:!!(gates()[who]&&(legacy[who]&(1<<slot))),
   step:redStep(slot),stat:['专武伤害','减伤','全伤害'][slot]}
 }
 if(tab===2)return {key:'w'+gun,name:weapons[gun][0],owned:unlockedArm(gun),step:1,stat:'武器伤害'};
 return {key:'a'+id,name:itemTitles[id],owned:rig.items[id]>=0,step:armorStep(id),stat:stats[slot]}
}
function temperPanel(item){
 const {key,name,owned,step,stat}=item,lv=levelOf(key),full=lv>=enhanceLimit;
 const chance=oddsFor(lv),fee=goldFor(lv);
 const bar=Array.from({length:enhanceLimit},(_,i)=>'<i class="'+(i<lv?'filled':i===lv?'next':'')+'"></i>').join('');
 return '<div class="tempering"><div class="temperTitle"><b>金币强化 · '+name+'</b><strong>+'+lv+(full?' 已满级':' → +'+(lv+1))+'</strong></div>'+
  '<div class="bars12">'+bar+'</div><div class="temperData"><span>'+stat+' +'+(lv*step)+'%'+(full?'':' → +'+((lv+1)*step)+'%')+'</span>'+
  (full?'': '<b>成功率 '+chance+'%</b>')+'</div>'+
  (!owned?'<small>获得后可强化，最高 +12</small>':full?'<small>已达强化上限，永久保留</small>':
   btn('temper','强化至 +'+(lv+1)+'　'+purse(fee),'hot')+
   '<small class="'+(chance<100?'risk':'')+'">'+(chance<100?'失败退至 +'+(lv-1)+'，仍扣 '+fee+' 金币':'升至 +7 前必成，冲 +8 起失败降 1 级')+'</small>')+'</div>'
}
function bindTemper(item,reopen){
 const button=$('temper');
 if(!button)return;
 const {key,name,owned}=item,lv=levelOf(key),fee=goldFor(lv);
 on('temper',()=>{
  if(!owned||lv>=enhanceLimit||levelOf(key)!==lv||!button.isConnected||button.disabled)return;
  if(meta.gold<fee)return toast('还差 '+(fee-meta.gold)+' 金币');
  button.disabled=true;
  const success=lv<7||Math.random()*100<oddsFor(lv);
  meta.gold-=fee;
  levels[key]=lv+(success?1:-1);
  if(key[0]==='w'){const h=ledger.history||(ledger.history={});h.plus=Math.max(h.plus||0,levels[key])}
  reconcileSet();save();reopen();
  const box=document.querySelector('.tempering');
  box.classList.add(success?'tempered':'cracked');
  craftFX(name+' +'+levels[key],key[0]==='w'?modelIcon(+key.slice(1)):key[0]==='a'?armorIcon(+key.slice(1)):artIcon('relicart',+key.slice(1)),success);
  if(success)sfx('reward',.4);else beep(210,.28,'triangle',.16,55);
  toast(name+' '+(success?'成功升至':'失败，降至')+' +'+levels[key]);
 })
}
