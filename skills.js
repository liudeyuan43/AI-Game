// The first 12 cells are the team's passive / active pairs. The last 8 are run relics.
const iconY=[0,266,543,810,1075,1370];
function talentIcon(id){
 const row=Math.floor(id/4),y=iconY[row],h=iconY[row+1]-y;
 return '<i class="artIcon" style="--pic:var(--talents);--cols:400%;--rows:'+140200/h+'%;--x:'+id%4*100/3+'%;--y:'+100*y/(1402-h)+'%"></i>'
}
function arts(role){
 return '<div class="abilityRow" style="--tone:'+crew[role][2]+'">'+[0,1].map(k=>{
  const id=role*2+k;
  return '<button data-info="'+id+'">'+talentIcon(id)+'<span><small>'+(k?'主动 · '+vows[role][6]+' 秒':'被动 · 自动')+'</small>'+ (k?vows[role][5]:crew[role][3])+'</span></button>'
 }).join('')+'</div><small>点按或长按图标查看效果</small>'
}
function skillDetail(id){
 const role=Math.floor(id/2),active=id%2,v=vows[role],inRun=state==='run'||state==='pause',full=legacy[role]===7;
 const notes=['每累计 5 枚基础金币，额外获得 1 枚。奖励跨波累计。','追踪无需瞄准，伤害随波次提升。','震地范围 146，小怪眩晕 0.85 秒。','冰环冻结小怪 1.42 秒，闪电最多命中 6 个目标，陨火范围 133。','闪避后集火 1 秒，优先攻击首领。复活时获得 2.5 秒保护。','每 2.8 秒发动万剑，对全场敌人造成基础伤害 3000。'];
 const cast=['增伤对近战和远程攻击均生效。','只强化远程攻击，暴击率最多 100%。','震击范围 180，首领不受击退影响。','冻结小怪 2 秒，陨星打击可见范围内的敌人。','灵卫优先攻击首领，攻击间隔从 0.87 秒降到 0.36 秒。','同时清除敌方弹幕，生命恢复到上限。'];
 const status=inRun?(active?(squadClock.cool>0?'剩余 '+Math.ceil(squadClock.cool)+' 秒':'可施放'):role===4?(P.revived?'复活已使用':'本局可复活一次'):'生效中'):'';
 return '<div class="skillHero">'+talentIcon(id)+'<div><small>'+crew[role][0]+' · '+(active?'主动':'被动')+'</small><h2>'+(active?v[5]:crew[role][3])+'</h2><b>'+(active?'冷却 '+v[6]+' 秒':'自动触发')+'　'+status+'</b></div></div>'+
 '<p>'+(active?v[7]+'。'+cast[role]:crew[role][4]+notes[role])+'</p>'+
 (active?'<div class="oath" style="--tint:#ffca70"><b>'+v[1]+' · '+(full?'已激活':'集齐三件红装后激活')+'</b><p>'+v[8]+'</p></div>':'')+
 '<small>'+(active?'战斗中轻点右侧技能图标施放，长按只查看说明。':'被动技能无需操作，满足条件时自动生效。')+'</small>'
}
function inspectIcon(id){
 if(state==='detail'||(state==='run'&&curtain>0))return;
 const previous=state,overlay=$('overlay'),old=overlay.firstElementChild,pos=old?.scrollTop||0;
 const body=id<12?skillDetail(id):relicDetail(id-12);
 if(previous==='run')snapshot();
 state='detail';tap=null;
 show(heading(id<12?'技能详情':'遗物详情')+body+btn('understood',previous==='run'?'继续战斗':'知道了','hot'),'infoPanel');
 const close=()=>{
  if(previous==='run')return resume();
  state=previous;overlay.replaceChildren(old);old.scrollTop=pos
 };
 on('close',close);on('understood',close)
}
let infoHold;
function beginInfo(e,id,source){
 if(infoHold)return;
 const entry=infoHold={id,source,x:e.clientX,y:e.clientY,p:e.pointerId,mode:state};
 entry.timer=setTimeout(()=>{
  if(infoHold===entry&&state===entry.mode&&source.isConnected){
   infoHold=null;inspectIcon(id)
  }
 },420)
}
function clearInfo(){
 if(infoHold)clearTimeout(infoHold.timer);
 infoHold=null
}
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-info]');
 if(b)beginInfo(e,+b.dataset.info,b)
});
document.addEventListener('pointermove',e=>{
 const h=infoHold;
 if(h&&h.p===e.pointerId&&Math.hypot(e.clientX-h.x,e.clientY-h.y)>18)clearInfo()
});
for(const kind of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(kind,e=>{
 const h=infoHold;
 if(!h||h.p!==e.pointerId)return;
 clearInfo();
 if(kind==='pointerup'&&h.source===canvas&&state==='run'&&h.mode===state){
  if(h.id%2)invoke();else inspectIcon(h.id)
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-info]');
 if(b&&!b.hasAttribute('data-pick'))inspectIcon(+b.dataset.info)
});
document.addEventListener('contextmenu',e=>{
 if(e.target===canvas||e.target.closest('[data-info]'))e.preventDefault()
});
addEventListener('blur',clearInfo);
function passivePos(){
 const [x,y]=skillPos();
 return H<460?[x-70,y]:[x,y-72]
}
const skillFrames=[];
function skillImage(id,row){
 if(skillFrames[id])return skillFrames[id];
 const el=document.createElement('canvas');el.width=el.height=128;
 const g=el.getContext('2d');g.beginPath();g.arc(64,64,64,0,TAU);g.clip();
 g.drawImage($('talents'),id%4*280.5,iconY[row],280.5,iconY[row+1]-iconY[row],0,0,128,128);
 return skillFrames[id]=el
}
function drawSkill(){
 const role=P.role,c=crew[role][2],e=squadClock;
 for(const active of [0,1]){
  const [x,y]=active?skillPos():passivePos(),r=active?31:22,id=role*2+active,row=Math.floor(id/4);
  ctx.drawImage(skillImage(id,row),x-r,y-r,2*r,2*r);
  if(active&&e.cool>0){circle(x,y,r,'#020912ac');text(Math.ceil(e.cool)+'s',x,y+5,16,'#fff')}
  circle(x,y,r,active&&e.cool>0?'#596979':c,2);
  if(active&&e.cool>0){
   ctx.beginPath();ctx.arc(x,y,r,-PI/2,TAU*(1-e.cool/vows[role][6])-PI/2);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke()
  }
  rect(x-21,y+r-9,42,16,'#06111cf5');
  text(active?(e.boost>0?'生效中':vows[role][5]):'被动',x,y+r+3,11,c)
 }
}
