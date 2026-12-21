const goal=19000;
const routes=[
 '地球联盟派出五人小队营救公主。刘俊鹏锁定空港，吴楠打开闸门，李东辉解读星图，张宏志唤醒信标。队长刘德林听见了公主的暗号。',
 '击穿停机坪下的闸门后，刘德林听见晶石在唱歌。那是公主在客厅教他跳舞时放的曲子。',
 '隧道尽头是还在跳动的星核。公主把自己的定位藏进心跳里，正从囚室内解除王座的封印。',
 '星库里存着几千张虚假航线。刘德元从地球发来一串坐标：“德林，找那盏你每天回家都会先看的灯。”',
 '囚室的门已经裂开一道缝。刘德林听见公主说：“我会击穿它的护盾。你只管接住我。”'
];
const endlessMaps=[5,6,7,2,1,3,0,4];
const zoneForWave=n=>P.endless?endlessMaps[Math.floor((n-1)/10)%endlessMaps.length]:Math.min(4,Math.floor((n-1)/10));
const waveTitle=()=>P.final?'最终战':P.endless?'无尽 '+wave:'第 '+wave+' 波';
const missionClock=()=>Math.floor(elapsed/60)+'分'+Math.floor(elapsed%60)+'秒';
const activeTime=()=>P.endless?45:51+Math.min(3,Math.floor((wave-1)/10))*2;
const progressLabel=()=>P.endless?'无尽战绩':'救援航线';
const pressure=()=>P.endless?40+wave:wave;
const clearPoints=n=>n%10===0?750:n%5===0?500:350;
function recoverCampaign(){
 if(!Number.isFinite(P.score)){
  let complete=Math.min(49,cleared);
  P.score=0;
  for(let k=1;k<=complete;k++)P.score+=clearPoints(k);
  P.score+=Math.min(100*(complete-Math.floor(complete/5)),Math.floor(kills/3));
  P.score=Math.min(goal,P.score);
  if(completedRoute())P.final=true;
  P.location=-1
 }
}
function completedRoute(){return !P.endless&&P.score>=goal&&cleared>=40}
function waveBonus(){return P.final||wave%5===0?0:Math.min(100,Math.floor((kills-P.baseKills)/3))}
function liveScore(){return P.score+(cleared<wave?waveBonus():0)}
function enterMap(){
 recoverCampaign();
 const id=P.final?4:zoneForWave(wave);
 loadTerrain(id);
 if(P.location!==id||P.final&&!P.throne){
  if(P.final)P.throne=true;
  P.x=P.final&&W>H?-104:0;P.y=P.final&&W<=H?101:0;P.location=id;
  P.hp=P.max
 }
 keepInside(P);constrainCamera();P.baseKills=kills;swing=null;
}
function settleWave(){
 const award=clearPoints(wave)+waveBonus();
 P.score+=award;P.lastAward=award;
}
function goalMeter(){
 const n=liveScore(),c=zone.accent;
 let w=Math.min(190,W*.42),x=W/2-w*.5,y=H-Math.max(16,H*.027);
 rect(x-5,y-23,w+10,32,'#060b18bc');
 text(zone.name+'  '+(P.final||P.endless?n+' 分':n+' / '+goal),W/2,y-7,Math.min(13,W/31),c);
 rect(x,y,w,4,'#39435b');rect(x,y,w*(P.endless?((wave-1)%10+1)/10:Math.min(1,n/goal)),4,c)
}
function routePanel(){
 const id=P.location;
 if(P.endless){
  show(heading('无尽战绩')+'<h2>'+zone.name+' · 第 '+wave+' 波</h2><p>救援完成　/　累计积分 '+liveScore()+'</p><small>历史最高 '+(meta.bestEndless||0)+' 波　·　总用时 '+missionClock()+'<br>每 5 波迎战首领，每 10 波换地图。下一站为'+zones[zoneForWave(wave+10)].name+'。<br>已结算的通关奖励永久保留，可以随时撤离。</small>');
  on('close',()=>{state='run';pause()});return
 }
 show(heading('救援航线')+'<div class="journey">'+zones.slice(0,5).map((z,i)=>'<div class="stop '+(z.extra?'extra ':'')+(i===id?'here':'')+'" style="--accent:'+z.accent+';background-position:'+((z.cell==null?i:z.cell)%2*100)+'% '+((z.cell==null?i:z.cell)>=2?100:0)+'%">'+z.name+'<small>'+(i<id?'已通过':i===id?'当前位置':['第 1 波','第 11 波','第 21 波','第 31 波','19000 分'][i])+'</small></div>').join('')+'</div><p class="routeText">'+routes[id]+'</p><b>救援积分 '+liveScore()+' / '+goal+'</b><small>普通波通过 +350，每击杀 3 只再得 1 分，每波最多额外 100 分。小首领 +500，大首领 +750。过关结算，达标后从补给站进入终战。用时 '+missionClock()+'。</small>');
 on('close',()=>{state='run';pause()})
}
function campaignMarket(){
 const ready=completedRoute();
 const next=ready?4:zoneForWave(wave+1);
 const label=ready?'终战已开启':next!==P.location?'下一站 · '+zones[next].name:P.endless?'无尽第 '+wave+' 波':'距终战 '+(goal-P.score)+' 分';
 return '<div class="scoreStatus" style="--accent:'+zones[next].accent+'"><span>'+(P.endless?'无尽 '+P.score:'救援 '+P.score+' / '+goal)+'　+'+(P.lastAward||0)+'</span><span>'+label+'</span></div>'
}
function makeWarden(){
 boss=addMob(64,W>H?113:0,W>H?0:-121);boss.final=true;boss.big=true;boss.z=163;
 boss.v=42;boss.hp=boss.max=2150000;boss.b=117;boss.phaseNo=1;
 boss.cast=1.7;boss.cd=.68;boss.shield=1.8;boss.timer=0;boss.aid=22;
}
function wardenHit(m,n){
 if(m.shield>0)return 0;
 const limit=m.max*(3-m.phaseNo)/3;
 if(m.phaseNo<3&&m.hp-n<=limit){
  m.phaseNo++;m.shield=6;m.cd=.45;m.cast=.8;
  shots=shots.filter(s=>!s.enemy);warnings=[];
  effect('ring',m.x,m.y,'#e89cff',.65,257);
  toast(m.phaseNo===2?'公主：护盾交给我，小心交错的星雨！':'公主：最后一层了，德林！');
  return m.hp-limit
 }
 return n
}
function wardenAI(m,dt,a){
 m.timer+=dt;
 if(m.shield>0){
  m.shield-=dt;
  if(m.shield<=0){
   beam({x:0,y:-zone.rim.v},m,'#ffe177',9,.38);
   effect('ring',m.x,m.y,'#fff6bf',.48,165);
   sfx('break',.74,0,.89)
  }
 }else if(m.timer>=m.aid){
  // Let the princess finish dismantling the seal even for a low damage build.
  m.aid=m.timer+6;
  beam({x:0,y:-zone.rim.v},m,'#fee992',10,.31);
  effect('text',m.x,m.y-40,'#ffe177',.95,'公主支援');
  hit(m,m.max*.105/P.atk,'#ffde78',false,true)
 }
 const phase=m.phaseNo;
 m.cd-=dt;m.cast-=dt;
 if(m.cd<=0){
  if(phase===3){
   for(let k=0;k<8;k++)nasty(m,m.timer*.64+k*TAU/8,182)
  }
  let n=10+phase*3;
  for(let j=0;j<n;j++)nasty(m,m.timer*.86+TAU*j/n,92+12*phase);
  if(phase>1)for(let k=-1;k<=1;k++)nasty(m,a+k*.24,147);
  m.cd=2.48-.38*phase
 }
 if(m.cast<=0){
  const n=phase===1?1:phase===2?5:7;
  for(let k=0;k<n;k++){
   let r=k?151:0,angle=TAU*k/(n-1||1)+m.timer;
   warnings.push({x:P.x+r*Math.cos(angle),y:P.y+r*Math.sin(angle),r:phase===3?69:59,d:1.42+(k?.19:0)})
  }
  m.cast=3.7-.43*phase
 }
 const d=dist(m,P),dir=a+.68*Math.sin(m.timer*1.4);
 const v=d<73?0:38+phase*8;
 m.x+=Math.cos(dir)*dt*v;m.y+=Math.sin(dir)*dt*v;
 if(d<62&&m.shield<=0)hurt(m.b);
}

function ending(){
 if(state==='choice'||state==='end')return;
 salvage();cleared=wave;earned+=100;
 P.prize=reward();
 meta.money+=P.prize;meta.wins=(meta.wins||0)+1;
 meta.runs++;meta.best=Math.max(meta.best,wave);meta.total+=kills;
 meta.bestScore=Math.max(P.score,meta.bestScore||0);
 // Bank the campaign once, persisting the decision before showing it.
 checkpoint('choice');victoryChoice();beep(350,.9,'sine',.1,990)
}
function victoryChoice(){
 state='choice';
 show('<div class="memory"><div class="photo reunion"></div><div class="words">'+(P.redDrop!=null?'<b>神器入库 · '+vows[P.role][P.redDrop+2]+'</b>':'')+'<small>'+actor()[0]+' 领队　/　通关 '+missionClock()+'　·　已存入 '+gem(P.prize)+'　'+purse('+'+(P.income||0))+'</small><h2>两声敲门</h2><p>小队会合后，王座背后传来两声轻响。刘德林也敲了两下，公主从里面推开了门。</p><p>“这回轮到我来陪你了。”她抱住他。耳机里传来刘德元的声音：“两位，早饭快凉了。”</p><b>是否进入无尽模式？</b><small>保留等级、武器、卡牌和遗物，满血迎战。通关奖励已经到账。</small><div class="row">'+btn('return','结算回家')+btn('endless','进入无尽模式','hot')+'</div></div></div>','story victory');
 on('return',()=>{
  if(state!=='choice')return;
  delete meta.run;save();state='end';
  show('<small>救援小队与公主平安返航</small><h2>蚀星救援完成</h2><p>'+P.score+' 分　·　'+kills+' 击杀</p><p>'+missionClock()+'　·　已获得 '+gem(P.prize)+'</p>'+btn('backHome','返回主页','hot')+btn('again','再次出发'),'center');
  on('backHome',home);on('again',startRun)
 });
 on('endless',()=>{
  if(state!=='choice')return;
  P.final=false;P.endless=true;P.bankKills=kills;P.location=-1;
  P.hp=P.max;wave=1;cleared=earned=0;tier++;newWave()
 })
}
