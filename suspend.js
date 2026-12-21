// Save all unclaimed coins, including flights. Render-only particles
// are transient. The wallet and unbanked wave income stay in the same save.
let nextBackup=0;
function snapshot(){
 const index=m=>mobs.indexOf(m);
 const hunt=eventRun.type===1;
 const battle={
  coins,t,left,spawn,healTick,fever,streak,combo,mobs,shots,pools,warnings,
  bossIndex:index(boss),fallenBoss:boss&&boss.hp<=0?boss:null,curtain,
  fieldGold,fieldParts,waveKills,gearTimer,aura,wings,assault,scorch,raidSide,
  squadClock,spirits,outpost,station,trialRings,
  eventRun:hunt?{...eventRun,points:eventRun.points.map(index)}:eventRun,
  hazes:hazes.map(q=>({...q,host:index(q.host)})),
  swing:swing&&{...swing,struck:[...swing.struck].map(index).filter(i=>i>=0)}
 };
 nextBackup=t+6;
 return checkpoint('battle',battle)
}
function restoreBattle(b){
 prepareSprites();loadTerrain(P.location);constrainCamera();populateZone();
 ({t,left,spawn,healTick,fever,streak,combo,mobs,shots,pools,warnings,curtain,
  fieldGold,fieldParts,waveKills,gearTimer,aura,wings,assault,scorch,raidSide,
  squadClock,spirits,outpost,station,trialRings,eventRun,hazes,swing}=b);
 boss=mobs[b.bossIndex]||b.fallenBoss||null;
 if(eventRun.type===1)eventRun.points=eventRun.points.map(i=>mobs[i]).filter(Boolean);
 hazes.forEach(q=>q.host=mobs[q.host]||null);
 if(swing)swing.struck=new Set(swing.struck.map(i=>mobs[i]));
 notified=qualified();reconcileSet();clearInfo();
 cardFlight=null;accents=[];coins=b.coins||[];corpses=[];hitLabels=[];fx=[];
 nextNumber=nextBossNumber=nextBoom=shake=gunSound=coinBurst=coinSum=lootClock=0;
 lastChime=-1;nextBackup=t+6;
 // Let players orient themselves before re-entering a moving fight.
 state='ready';draw();
 show('<small>已恢复进度 · '+missionClock()+'</small><h2>'+waveTitle()+' · '+actor()[0]+'</h2><p>生命 '+Math.ceil(P.hp)+' / '+P.max+'　击杀 '+kills+'　'+(boss?'首领战':'剩余 '+Math.ceil(left)+' 秒')+'</p>'+
  '<small>战斗已暂停，准备好再出发</small>'+btn('resume','继续战斗','hot')+btn('close','返回主页'),'center');
 on('resume',resume);on('close',home)
}
function keepRun(){
 if(!save())return toast('保存失败，请检查存储空间后重试');
 home();toast('已保存 · '+waveTitle()+' · '+missionClock())
}
function confirmEnd(){
 state='confirmEnd';
 show(heading('结束这局？')+'<p>撤离后结算金币和晶核，无法再继续这局。</p>'+
  btn('saveQuit','保存并返回主页','hot')+btn('settleNow','确认撤离结算'),'center');
 on('close',()=>{state='run';pause()});on('saveQuit',keepRun);on('settleNow',()=>finish(true))
}
addEventListener('pagehide',()=>{if(state==='run')snapshot()});
