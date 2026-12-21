// Starter sets count as owned once the pilot joins. Preserve legacy saved loadouts.
function unlockedArm(i){
 return ledger.arms.includes(i)||P?.guns?.some(g=>g.i===i)||P?.ally?.guns.some(g=>g.i===i)||P?.rack?.some(g=>g.i===i)||levelOf('w'+i)>0||gates().some((ok,k)=>ok&&(
  (k?crew[k].slice(6,8):kits[0].slice(1,3)).includes(i)||outfits[k]?.pair?.includes(i)))
}
function sharedGear(active=-1,pick=-1){
 const a=P.ally;
 function line(group,list,n,label,detail){
  let slots='';
  for(let k=0;k<n;k++){
   const g=list[k],sel=group===active&&k===pick&&g;
   const tag=group===0?(k===0?'主':k===1?'副':'辅'):group===2?'念':'';
   slots+=btn(g&&group===active?'sel'+k:'gear'+group+'_'+k,g?
    '<em>'+tag+'</em>'+modelIcon(g.i)+'<b>'+weapons[g.i][0]+'</b><small>'+(g.sigil!=null?'✦ ':'')+g.l+'阶 +'+combatRank(g.i)+'</small>':'＋',
    'equipCell'+(sel?' picked':'')+(g?'':' free')).replace('<button','<button style="--hue:'+(g?inks[styleOf(g)]:'#3b566a')+'"')
  }
  return '<div class="wearHead"><b>'+label+'</b><span>'+detail+'</span></div><div class="gearSlots g'+group+'">'+slots+'</div>'
 }
 const bag=P.rack||[];
 return '<div class="teamGear">'+line(0,P.guns,6,crew[P.role][0]+' · '+P.guns.length+'/6','主手 / 副手 / 支援')+linkHint(P.guns.map(g=>g.i))+
 (a?line(2,a.guns,4,companionPic(a.id)+natives[a.id][0]+' Lv.'+a.lv,teamBonus()):'')+
 (bag.length?line(1,bag,bag.length,'共用背包 · '+bag.length,'轻触武器分配或强化'):'<small>共用背包为空</small>')+'</div>'
}
function bindShared(fight,back,active=-1){
 for(const el of document.querySelectorAll('.teamGear button')){
  const [group,k]=el.id.startsWith('sel')?[active,+el.id.slice(3)]:el.id.slice(4).split('_').map(Number);
  el.onclick=()=>{
   if(el.classList.contains('free')){
    if(P.rack?.length)return workshop(fight,back,1,0);
    return toast('选择已装备的武器即可转交')
   }
   workshop(fight,back,group,k)
  }
 }
}
