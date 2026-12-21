// Planetary resistance. Only plain data is persisted with the expedition.
const natives=[
 ['芽音','林地医者','#75efba',17,'每 9 秒回复 3 点生命，每级多 1 点。'],
 ['弦盾','晶窟守卫','#80ddff',24,'抵挡一次伤害，18 秒后重建护盾，每级快 1 秒。'],
 ['赤焰','火山猎手','#ff9765',16,'全队武器伤害 +10%，每级再加 1%。'],
 ['霜翎','雪原哨兵','#a5bbff',25,'主动和闪避冷却回复加快 16%，每级再加 2%，每 7 秒冻结近敌。'],
 ['夜祈','星殿祭司','#e2a1ff',21,'每 6 秒标记近敌 4 秒，受到伤害增加 15%，每级多 2%。']
];
const familiars=[];
function spiritImage(id){
 if(familiars[id])return familiars[id];
 const el=document.createElement('canvas');el.width=el.height=144;
 const g=el.getContext('2d'),c=natives[id][2];
 g.translate(72,72);g.scale(2.45,2.45);g.lineJoin='round';
 function draw(d,fill,edge='#091528',w=1.3){
  const p=new Path2D(d);g.fillStyle=fill;g.fill(p);g.strokeStyle=edge;g.lineWidth=w;g.stroke(p)
 }
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  draw(['M7 4Q21 -11 27 -8Q25 9 8 12Z','M8 1L22 -10L26 1L19 16L8 13Z','M8 12Q25 12 21 -8Q33 5 19 17Z','M7 2L28 -14L24 1L16 4L23 5L11 13Z','M8 4L26 -9L22 1L26 10L14 8L8 16Z'][id],c);
  draw('M8 4L22 -3L12 8Z','#fff',c);
  g.restore()
 }
 draw('M-11 3Q-12 12 -18 19L-8 17L-1 26L7 18L16 20L10 5Z','#243655',c);
 draw('M-7 4L0 20L7 4Z',c);draw('M0 5L4 10L0 14L-4 10Z','#fff');
 draw('M-16 -7Q-15 -21 0 -19Q14 -21 16 -7L13 5Q0 16 -13 5Z',c);
 draw('M-13 -4Q0 -12 13 -4L10 5Q0 10 -10 5Z','#10213b');
 for(let j of [-6,6]){g.fillStyle='#fff';g.beginPath();g.ellipse(j,0,2,3.7,0,0,TAU);g.fill()}
 draw(['M0 -13Q-18 -12 -16 -25Q-4 -26 0 -16Q7 -29 17 -24Q15 -12 0 -13Z','M-17 -7L-19 -21L-7 -17L0 -27L7 -17L19 -21L17 -7L0 -13Z','M-14 -12L-21 -22L-9 -17L-8 -26L0 -19L9 -27L8 -16L21 -22L14 -10L0 -14Z','M-14 -7L-24 -22L-9 -17L0 -25L9 -17L24 -22L14 -7L0 -15Z','M-19 -19Q0 -7 19 -19Q0 1 -19 -19Z'][id],c);
 draw('M0 -20L5 -13L0 -8L-5 -13Z','#fff9d0','#624965');
 el.uri=el.toDataURL();return familiars[id]=el
}
const companionPic=id=>'<img class="nativePic" src="'+spiritImage(id).uri+'">';
const allyPower=a=>(.26+.025*(a.lv-1));
function chooseAlly(id=-1){
 if(P.ally||cleared<5)return;
 state='buddy';
 const card=j=>{
  const [name,title,c,i,d]=natives[j];
  return btn('meet'+j,companionPic(j)+'<span><b>'+name+' · '+title+'</b><small>'+d+'</small></span><span>'+modelIcon(i)+'<small>'+weapons[i][0]+'</small></span>','nativeRow').replace('<button','<button style="--sp:'+c+'"')
 };
 const intro='<p>恶魔占领蚀星后，原住民退守地下。五位反抗军听到了你的求援信号，愿用念力替你驾驭四件武器。</p>';
 show(heading('蚀星反抗军',id<0?'五选一':'确认同行',false)+intro+'<div class="oathWarn">本局只能选一次，阵亡或结算前不可更换。请谨慎选择。</div>'+
  (id<0?natives.map((v,j)=>card(j)).join(''):card(id)+'<div class="explain">携带「'+weapons[natives[id][3]][0]+'」加入。战后或暂停时打开工坊，分配武器，用星珀提升伙伴等级。续玩将保留伙伴。</div><div class="row">'+btn('rethink','再看看')+btn('pledge','与'+natives[id][0]+'同行','hot')+'</div>'),'locker');
 if(id<0)natives.forEach((v,j)=>on('meet'+j,()=>chooseAlly(j)));
 else{
  on('rethink',()=>chooseAlly());
  on('pledge',()=>{
   if(P.ally||state!=='buddy')return;
   const i=natives[id][3];
   P.ally={id,lv:1,x:P.x,y:P.y,clock:0,guns:[{i,l:1,cd:.25}]};
   logItem('arms',i);market();craftFX(natives[id][0]+' · 同行',companionPic(id))
  })
 }
}
function allyStep(dt,focus){
 const a=P.ally;if(!a)return;
 // Follow the nearest threat ahead of the player. A short leash protects the back line.
 const lead=focus?.hp>0?focus:nearest(P),reach=a.guns.some(g=>isClose(g.i)||g.i===2)?185:94;
 let x=P.x-42+9*Math.cos(t*1.8),y=P.y-22+6*Math.sin(t*2.4);
 if(lead){
  const d=Math.max(1,dist(P,lead)),ux=(lead.x-P.x)/d,uy=(lead.y-P.y)/d;
  const stride=Math.min(reach,Math.max(0,d-53));
  x=P.x+ux*stride-uy*34;y=P.y+uy*stride+ux*34
 }
 const smooth=1-Math.exp(-11*dt);
 a.x+=(x-a.x)*smooth;a.y+=(y-a.y)*smooth;
 a.z=32;keepInside(a);
 let target,empty=false;
 if(!a.shield&&(a.clock-=dt)<=0){
  const j=a.id,c=natives[j][2];
  a.clock=[9,19-a.lv,60,7,6][j];
  if(j===0)heal(2+a.lv);
  if(j===1)a.shield=true;
  if(j===3){
   const r=135+a.lv*12;
   for(const v of mobs)if(v.hp>0&&v.i<55&&dist(v,P)<r)v.ice=Math.max(1.2,v.ice);
   flare(17,P,r,c,0,.53)
  }
  if(j===4){
   target=nearest(a);
   if(target){target.moon=t+4;target.expose=.13+.02*a.lv;flare(21,target,58,c,0,.48)}
   else a.clock=.42
  }
  if(j<2)effect('ring',P.x,P.y,c,.36,54)
 }
 for(let j=0;j<a.guns.length;j++){
  const g=a.guns[j];g.cd=Math.max(-dt,g.cd-dt);
  if(g.cd>0)continue;
  if(empty)continue;
  if(!target||target.hp<=0)target=nearest(a);
  if(!target){empty=true;continue}
  fire(g,j,target,a);if(g.cd===0)g.cd=.05
 }
}
function paintAlly(){
 const a=P.ally;if(!a)return;
 const y=a.y-10+3*Math.sin(t*4);
 if(a.shield)circle(P.x,P.y-8,27,'#76dfffaa',1.4);
 for(let j=0;j<a.guns.length;j++){
  const g=a.guns[j],z=t*1.7+j*TAU/a.guns.length;
  if(g.i===4)for(let k=0,n=3+(rankOf(4)?1:0)+(rankOf(4)===3?1:0);k<n;k++)drawOrb(orbit(g,j+k*TAU/(2.4*n),a),g);
  const pulse=g.signal==null||t<g.signal?0:Math.max(0,1-(t-g.signal)*5);
  ctx.save();ctx.translate(a.x+Math.cos(z)*24,y+Math.sin(z)*17);ctx.rotate(z+.85+Math.atan2(Math.sin(g.direction-z-.85||0),Math.cos(g.direction-z-.85||0))*pulse);
  if(pulse){ctx.translate(9*pulse,0);line(-13,0,13,0,weapons[g.i][3],3*pulse)}
  ctx.drawImage(compactModel(g.i,rankOf(g.i),true),-10,-10,26,20);ctx.restore()
 }
 ctx.drawImage(spiritImage(a.id),a.x-14,y-14,28,28)
}
