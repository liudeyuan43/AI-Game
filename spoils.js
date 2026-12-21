// Uncollected coins remain world objects until pickup. Each value is credited exactly once.
if(!Number.isSafeInteger(meta.gold))meta.gold=0;
let corpses=[],coins=[],lootClock=0,lastChime=0,coinBurst=0,coinSum=0,curtain=0;
const purse=amount=>'<span class="goldMoney"><i></i>'+amount+'</span>';
// Scale ordinary loot with the shop, independent of spawn density and boss rewards.
let fieldGold=0,fieldParts=0,waveKills=0;
// Work in twentieths so a single coin never rounds a fractional bonus away.
function resourceFactor(){return 10+Math.min(10,P?.echo??meta.falls??0)}
function produce(amount,key,owner=P){
 const units=amount*resourceFactor()+(owner[key]||0);
 owner[key]=units%20;return Math.floor(units/20)
}
const supply=n=>produce(n,'scrapFraction');
function salvageParts(m){
 waveKills++;
 const budget=11+Math.floor(1.4*wave);
 const every=14+Math.min(10,Math.floor(wave/3));
 if(fieldParts<budget&&(m.elite||waveKills%every===0||streak%Math.round(50+heat()*40)===0)){
  parts+=supply(1);fieldParts++
 }
}
function coinDrop(m,big,elite){
 if(big)return m.final?240:m.big?110:55;
 const budget=36+Math.min(wave,36);
 if(fieldGold>=budget)return waveKills%80===0?1:0;
 const rate=fieldGold<20?9:18;
 const n=elite?4:waveKills<=3||waveKills%rate===0?1:0;
 const earned=Math.min(n,budget-fieldGold);
 fieldGold+=earned;return earned
}
function resetSpoils(){
 fieldGold=fieldParts=waveKills=0;
 corpses=[];coins=[];lootClock=coinBurst=coinSum=curtain=0;lastChime=-1;
 P.sweep=0;P.unbanked=0;P.income=P.income||0;P.fortune=P.fortune||0
}
function bankGold(){
 P.deposited=P.unbanked||0;
 meta.gold+=P.deposited;
 P.income=(P.income||0)+P.deposited;
 P.unbanked=0
}
function addCash(value){
 if(!value)return;
 P.unbanked=(P.unbanked||0)+value;
 if(coinBurst<.2)coinSum=0;
 coinSum+=value;coinBurst=.64;
 if(lootClock-lastChime>.19){
  lastChime=lootClock;beep(1150,.09,'sine',.029,1810);beep(1780,.14,'sine',.013,2210)
 }
}
function knockDown(m,selfDestruct=false){
 const big=m.i>=55,elite=m.elite||m.i>=45;
 const angle=Math.atan2(m.y-P.y,m.x-P.x),z=m.z;
 const shown=Math.abs(m.x-cameraX)<W/(2*S)+z&&Math.abs(m.y-cameraY)<H/(2*S)+z;
 if(shown||big){
  if(corpses.length>=46)corpses.splice(Math.max(0,corpses.findIndex(q=>!q.big)),1);
  corpses.push({x:m.x,y:m.y,z,kind:m.i,big,age:0,span:big?1.24:elite?.92:.78,
   dir:facing(m.heading,4),air:airIDs.has(m.i),rise:z*((airIDs.has(m.i)?.12:0)+(m.lift||0)),
   dx:Math.cos(angle)*z*(big?.19:.5),dy:Math.sin(angle)*z*(big?.12:.32)})
 }
 // No random roll in this path, so cosmetics never affect reward choices or spawns.
 let amount=selfDestruct?0:produce(coinDrop(m,big,elite),'coinFraction');
 if(!amount)return;
 if(P.role===0){
  P.fortune+=amount;
  amount+=Math.floor(P.fortune/5);P.fortune%=5
 }
 const count=Math.min(amount,big?16:elite?4:1);
 for(let j=0;j<count;j++){
  const seed=TAU*(j/count+(m.a||0)),r=(big?82:elite?50:26)*(.8+.2*Math.cos(j*7.7+seed));
  const q={x:m.x,y:m.y,dx:Math.cos(seed)*r,dy:Math.sin(seed)*r*.65,age:-j*.009,
   height:(big?58:35)+Math.sin(seed+j)*10,value:Math.floor(amount/count)+(j<amount%count?1:0),seed,size:big?10:elite?8:7};
  // Clamp landing points to the walking area, including the cut corners.
  const pt={z:56,x:q.x+q.dx,y:q.y+q.dy};keepInside(pt);q.dx=pt.x-q.x;q.dy=pt.y-q.y;
  if(coins.length>=90){
   let pile=null,best=Infinity;
   for(const v of coins)if(v.flight==null){const d=(v.x+v.dx-pt.x)**2+(v.y+v.dy-pt.y)**2;if(d<best){pile=v;best=d}}
   if(pile){pile.value+=q.value;pile.size=Math.min(13,pile.size+1);continue}
  }
  coins.push(q)
 }
}
const magnetRadius=110;
function coinPath(q,f){
 const x=q.x+q.dx,y=q.y+q.dy,v=f*f*(1.55-.55*f),arc=4*f*(1-f);
 return [x+(P.x-x)*v+arc*q.bend,y+(P.y-9-y)*v-arc*31]
}
function advanceSpoils(dt){
 lootClock+=dt;coinBurst-=dt;
 for(let j=corpses.length-1;j>=0;j--){
  const q=corpses[j],before=q.age/q.span;
  q.age+=dt;
  if(before<.42&&q.age/q.span>=.42){
   const x=q.x+q.dx,y=q.y+q.dy+q.z*.27;
   if(q.big){shake=.21;sfx('blast',.51,.15,.64)}
   effect('ring',x,y,q.big?'#ffcf6f':'#bc998d',.21,q.z*.43)
  }
  if(q.age>q.span)corpses.splice(j,1)
 }
 for(let j=coins.length-1;j>=0;j--){
  const q=coins[j];q.age+=dt;
  if(q.age<.48)continue;
  if(q.flight==null){
   const dx=P.x-q.x-q.dx,dy=P.y-q.y-q.dy;
   if(dx*dx+dy*dy>magnetRadius**2)continue;
   q.flight=0;q.bend=17*Math.sin(q.seed+1.1);q.span=.24+.0011*Math.hypot(dx,dy)
  }
  q.flight+=dt;
  if(q.flight>=q.span){
   addCash(q.value);coins.splice(j,1);
   if(quality<2||j%3===0)effect('spark',P.x,P.y-9,'#ffea8c',.21,3,Math.sin(q.seed)*96,-100)
  }
 }
}
function paintFallen(){
 for(const q of corpses){
  const u=q.age/q.span,v=Math.min(1,u/.6),travel=1-(1-v)**3;
  const x=q.x+q.dx*travel,y=q.y+q.dy*travel;
  const lift=q.rise*(1-Math.min(1,(u/.42)**2));
  const n=q.kind-(q.big?55:0),cols=q.big?3:6;
  ctx.globalAlpha=Math.min(1,(1-u)*3.5)*(1-.39*v);
  ctx.drawImage(grounding,x-q.z*.63,y,q.z*1.26,q.z*.63);
  pose($(q.big?'fallboss':'fallen'),q.big?104:50,n%cols*9+Math.round(v*8),Math.floor(n/cols)*4+q.dir,x,y-lift,q.z*1.98)
 }
 ctx.globalAlpha=1
}
// Twelve pre-painted rotation phases keep a large payout to one blit per coin.
const coinFrames=document.createElement('canvas');
coinFrames.width=12*64;coinFrames.height=64;
{
 const g=coinFrames.getContext('2d');
 for(let i=0;i<12;i++){
  g.save();g.translate(i*64+32,32);
  const glow=g.createRadialGradient(0,0,0,0,0,30);
  glow.addColorStop(0,'#ffc23396');glow.addColorStop(1,'#ffb72b00');
  g.fillStyle=glow;g.fillRect(-30,-30,60,60);
  g.scale(.3+.7*Math.abs(Math.cos(i*Math.PI/12)),1);
  for(const [r,y,c] of [[16,2,'#a45c0c'],[15,-1,'#fff3a5'],[12,-1,'#dc7d08'],[10,0,'#ffbd16']]){
   g.beginPath();g.arc(0,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()
  }
  g.rotate(.785);g.fillStyle='#fff8bd';g.fillRect(-5,-5,10,10);g.restore()
 }
}
function golden(x,y,r,a){
 const phase=Math.floor(Math.abs(a)*12/Math.PI)%12;
 ctx.drawImage(coinFrames,64*phase,0,64,64,x-2*r,y-2*r,4*r,4*r)
}
function paintCoins(){
 for(const q of coins){
  if(q.age<0)continue;
  const u=q.age,spread=Math.min(1,u/.33);
  let px=q.x+q.dx*spread*(2-spread),py=q.y+q.dy*spread;
  if(q.flight!=null){
   const f=q.flight/q.span;
   [px,py]=coinPath(q,f);
   for(let k=1;k<=3;k++){
    const [x,y]=coinPath(q,Math.max(0,f-k*.067));
    line(x,y,px,py,k===1?'#fffee4':k===2?'#ffd4499c':'#ffae3640',5-k);
   }
  }else{
   if(Math.abs(px-cameraX)>W/(2*S)+25||Math.abs(py-cameraY)>H/(2*S)+80)continue;
   py-=u<.33?4*q.height*spread*(1-spread):u<.48?Math.sin((u-.33)*PI/.15)*11:3+2*Math.sin(t*4+q.seed);
  }
  golden(px,py,q.size,q.seed+u*(q.flight!=null?16:u<.48?13:3.8))
 }
 if(coinBurst>0){
  const burst=(.64-coinBurst)/.24;
  if(burst<1){ctx.globalAlpha=.76*(1-burst);circle(P.x,P.y-9,14+23*burst,'#ffde68',2.2)}
  ctx.globalAlpha=Math.min(1,coinBurst*5);
  text('+'+coinSum,P.x+22,P.y-35-(.64-coinBurst)*34,15,'#ffe773','left');
  ctx.globalAlpha=1
 }
}
function cashHUD(y){
 const right=W-62;
 text('⚙ '+parts,right,y+13,12,'#9cf3ff','right');
 const amount=String(meta.gold+(P.unbanked||0)),size=amount.length>6?11:13;
 text(amount,right,y+33,size,'#ffdc70','right');
 golden(right-ctx.measureText(amount).width-10,y+28,5.4,coinBurst>0?coinBurst*8:0)
}
function curtainTick(dt){
 curtain-=dt;shake-=dt;t+=dt;
 for(const q of fx)q.l-=dt;fx=fx.filter(q=>q.l>0);
 if(curtain<=0){curtain=0;beginSweep()}
}

function beginSweep(){
 if(!coins.length)return endSweep();
 P.sweep=5;mobs=[];shots=[];pools=[];warnings=[];hazes=[];fx=[];accents=[];swing=null;
 P.dashing=0;P.cool=0;P.slow=0;P.inv=0;nextBackup=t;clearInput()
}
function endSweep(){
 P.sweep=0;coins=[];clearInput();
 if(P.final){bankGold();ending()}else between()
}
function sweepTick(dt){
 P.sweep=Math.max(.001,P.sweep-dt);t+=dt;shake=0;
 const x=joy?.dx||(+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft));
 const y=joy?.dy||(+!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp));
 walkPlayer(x,y,Math.max(P.speed,240)/Math.max(1,Math.hypot(x,y)),dt);
 pointPlayer(null,dt);constrainCamera();
 if(P.ally){P.ally.x+=(P.x-38-P.ally.x)*dt*8;P.ally.y+=(P.y-20-P.ally.y)*dt*8}
 for(const q of fx)q.l-=dt;compact(fx,activeParticle);
 if(!coins.length||P.sweep<=.001&&!coins.some(q=>q.flight!=null))endSweep()
}
function sweepHUD(){
 let nearestCoin=null,d=Infinity;
 for(const q of coins)if(q.flight==null){
  const x=q.x+q.dx-P.x,y=q.y+q.dy-P.y,r=x*x+y*y;
  if(r<d){d=r;nearestCoin=Math.atan2(y,x)}
 }
 if(nearestCoin!=null&&d>magnetRadius**2){
  ctx.save();ctx.translate(W/2+(P.x-cameraX)*S,H/2+(P.y-cameraY)*S);
  ctx.rotate(nearestCoin);facet('#ffda66',64,0,48,-8,51,0,48,8);ctx.restore()
 }
 const [x,y]=dashPos();
 rect(x-34,y-20,68,40,'#101928df');text('结束拾取',x,y+5,14,'#ffdf8c');
 rect(W/2-113,H*.205-17,226,27,'#061221db');
 text('靠近吸取金币　'+Math.ceil(P.sweep)+' 秒',W/2,H*.205,15,'#ffdf8c')
}
