const gratitude=['感谢老板！','好眼光，老板！','祝您凯旋！','多谢惠顾！','下回再来啊！','这趟，稳了！'];
let voiceUntil=0;
function thankCustomer(j){
 if(!meta.sound)return;
 activateAudio();if(!ac)return;
 readClip('thanks'+j).then(buf=>{
  if(!buf||!meta.sound||!fxBus)return;
  const src=ac.createBufferSource(),v=ac.createGain();
  src.buffer=buf;v.gain.value=.82;src.connect(v);v.connect(fxBus);
  const start=Math.max(ac.currentTime,voiceUntil);
  src.start(start);voiceUntil=start+buf.duration+.025
 })
}
function shopFloor(reply=''){
 if(!openTrader())return;
 rerolls??=0;state='between';P.stall=true;checkpoint('market');
 const cost=24+rerolls*16;
 show('<div class="traderTop"><div class="heading"><i class="bars"></i>刘德元的商店<div class="spacer"></div>'+icon('chip')+parts+btn('close',icon('close'),'sq')+'</div>'+
 '<div class="counter"><div class="keeper"></div><div class="speech"><strong>刘德元</strong><p aria-live="polite">'+(reply||'远道而来，辛苦啦！<br>来挑件趁手的宝贝。')+'</p><small>第 '+wave+' 波　·　远征补给站</small></div></div></div>'+
 '<div class="stallShelf"><div class="wearHead"><b>本轮好物</b><span>本局有效　·　使用零件购买</span></div>'+goods()+'</div>'+
 '<div class="stallFoot">'+btn('roll','换一批　'+icon('chip')+cost)+btn('toCamp','返回整备 〉','hot')+'</div>','stall');
 const leave=()=>{P.stall=false;market()};
 on('close',leave);on('toCamp',leave);
 on('roll',()=>{if(parts<cost)return toast('还差 '+(cost-parts)+' 零件');parts-=cost;rerolls++;roll();shopFloor('新货到了，慢慢挑！')});
 stock.forEach((o,i)=>on('offer'+i,()=>{if(o.sold)return toast('这件已经买过了');inspectDeal(i)}))
}
function relicGoal(i){return (greater(i)?95:70)+relicLevel(i)*25}
function relicProgress(m){
 if(!relics.length)return;
 const exp=P.relicXP??={};
 for(const i of relics){
  const l=relicLevel(i);if(l>=7)continue;
  const goal=relicGoal(i);
  exp[i]=(exp[i]||0)+(m===boss?55:m.elite?7:1);
  if(exp[i]<goal)continue;
  exp[i]-=goal;setRelic(i,l+1,relicGrade(i));
  effect('text',P.x,P.y-68,'#bca1ff',1.2,treasures[i][0]+' ↑ +'+(l+1));sfx('reward',.23,.4)
 }
}
function relicMeter(i){
 const n=P.relicXP?.[i]||0,goal=relicGoal(i);
 return '<div class="soulMeter">魂能 '+n+'/'+goal+'<div><i style="width:'+Math.min(100,n/goal*100)+'%"></i></div></div>'
}
