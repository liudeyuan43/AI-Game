'use strict';
const $=id=>document.getElementById(id),icons={
play:'M5 2L22 12 5 22Z',pause:'M5 3h5v18H5zm9 0h5v18h-5z',
shop:'M1 2h5l1 4h16l-3 10H7L4 5H1zm9 15a2.5 2.5 0 1 0 .01 5A2.5 2.5 0 0 0 10 17m9 0a2.5 2.5 0 1 0 .01 5A2.5 2.5 0 0 0 19 17',
book:'M1 4q4-3 10 0v17q-5-3-10-1zm12 0q6-3 10 0v16q-5-2-10 1z',
sound:'M2 8h5l6-5v18l-6-5H2zm13-1q6 5 0 10v-3q2-2 0-4zm2-4 2-1q10 10 0 20l-2-1q9-9 0-18',
mute:'M2 8h5l6-5v18l-6-5H2zm14 0 3 3 3-3 1 2-3 2 3 3-1 2-3-3-3 3-1-2 3-3-3-2z',
full:'M2 2h8v3H5v5H2zm12 0h8v8h-3V5h-5zM2 14h3v5h5v3H2zm17 0h3v8h-8v-3h5z',
gem:'M6 2h12l5 7-11 13L1 9zm1 2L4 8h4l2-4zm6 0h-1l-2 4h5zm-3 6 2 8 3-8z',
time:'M9 0h6v2H9zm3 4a10 10 0 1 0 .01 20A10 10 0 0 0 12 4m-1 3h2v6l4 2-1 2-5-3z',
skull:'M3 16V8L7 3h10l4 5v8l-4 2v4h-2v-3h-2v3h-2v-3H9v3H7v-4zM6 10v5h4v-3zm12 0-4 2v3h4z',
bolt:'M11 1h10l-7 9h7L5 24l4-10H3z',
heart:'M12 22 2 12C-3 4 7-2 12 6 17-2 27 4 22 12Z',
shield:'M12 1 2 5v6q0 7 10 12 10-5 10-12V5zm0 4 7 2v5q0 3-7 7z',
dash:'M1 5h6l6 7-6 7H1l6-7zm10 0h6l6 7-6 7h-6l6-7z',
cross:'M8 2h8v6h6v8h-6v6H8v-6H2V8h6z',
star:'M12 0l3 8 9 1-7 6 2 8-7-4-7 4 2-8-7-6 9-1Z',
ring:'M12 1a11 11 0 1 0 .01 22A11 11 0 0 0 12 1m0 4a7 7 0 1 1-.01 14A7 7 0 0 1 12 5m0 4a3 3 0 1 0 .01 6A3 3 0 0 0 12 9',
ice:'M10 1h4v8l7-4 2 4-7 3 7 4-2 3-7-4v8h-4v-8l-7 4-2-3 7-4-7-3 2-4 7 4Z',
burst:'M2 6h5l1-6 5 6 6-4-1 7 6 2-5 4 3 7-8-3-3 5-3-6-8 1 5-7Z',
chip:'M8 0h2v4h4V0h2v4h4v4h4v2h-4v4h4v2h-4v4h-4v4h-2v-4h-4v4H8v-4H4v-4H0v-2h4v-4H0V8h4V4h4zM8 8v8h8V8z',
close:'M3 5l2-2 7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7z'};
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="'+icons[k]+'"/></svg>'}
const gem=n=>'<span class="gem">'+icon('gem')+n+'</span>',btn=(id,t,c='')=>'<button class="'+c+'" id="'+id+'">'+t+'</button>',on=(id,f)=>$(id).onclick=f;
let meta={money:0,perks:[0,0,0,0,0,0],best:0,total:0,sound:true,runs:0},state='home',ac,toastTimer;
try{Object.assign(meta,JSON.parse(localStorage.getItem('ashen1')))}catch(err){}
if(meta.music==null)meta.music=meta.sound;
// @audio
function save(){try{localStorage.setItem('ashen1',JSON.stringify(meta))}catch(err){$('saved').textContent='暂存于本次页面'}}
function beep(f=370,t=.08,type='sine',vol=.045,end=f*.45){
 if(!meta.sound||!ac||ac.state!=='running')return;
 const a=ac.createOscillator(),v=ac.createGain(),now=ac.currentTime;
 a.type=type;a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(end,now+t);v.gain.value=vol;v.gain.exponentialRampToValueAtTime(.0001,now+t);a.connect(v);v.connect(fxBus);a.start();a.stop(now+t)
}

document.addEventListener('click',e=>{if(e.target.closest('button'))beep(550,.065,'triangle')},true);
function toast(msg){clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,1550)}
function show(html,cls=''){
 $('toast').hidden=true;$('overlay').hidden=false;$('overlay').innerHTML='<div class="panel '+cls+'">'+html+'</div>';clearInput()
}
function heading(title,right='',back=true){return '<div class="heading"><i class="bars"></i>'+title+'<div class="spacer"></div>'+right+(back?btn('close',icon('close'),'sq'):'')+'</div>'}
function home(){
 state='home';$('overlay').hidden=$('arena').hidden=true;$('home').hidden=false;
 $('money').innerHTML=gem(meta.money);$('stats').innerHTML=icon('time')+'最高波次 <b>'+String(meta.best).padStart(2,0)+'</b><i></i>'+icon('skull')+'累计击杀 <b>'+meta.total+'</b>';
 if(!meta.run){
  $('stats').innerHTML=icon('time')+'最高 '+meta.best+' 波'+btn('kits','开局 · '+kits[meta.kit||0][0]+'  〉');
  on('kits',armory)
 }
 $('start').innerHTML=icon('play')+(meta.run?(meta.run.stage==='choice'?'通关选择':meta.run.P.endless?'继续无尽 '+meta.run.wave:meta.run.P.final?'继续终战':'继续第 '+meta.run.wave+' 波'):'开始生存');
 $('rank').textContent='地球战士 · LV. '+String(1+meta.perks.reduce((a,b)=>a+b,0)).padStart(2,0);
 $('sound').innerHTML=icon(meta.sound||meta.music?'sound':'mute')
}
for(let [id,k,t] of [['start','play','开始生存'],['shop','shop','德元商店'],['book','book','图鉴'],['pause','pause',''],['full','full','']])$(id).innerHTML=icon(k)+t;
function mute(){meta.sound=!meta.sound;save();changeScore();$('sound').innerHTML=icon(meta.sound||meta.music?'sound':'mute')}
on('sound',()=>{
  if(meta.sound||meta.music){meta.sound=false;meta.music=false}
  else {meta.sound=true;meta.music=true}
  save();changeScore();$('sound').innerHTML=icon(meta.sound||meta.music?'sound':'mute');toast(meta.sound?'音效和音乐已开启':'已静音')
 });on('full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(err){toast('请通过浏览器菜单进入全屏')}})
const perks=[['burst','火力增幅','全武器伤害 +8%'],['heart','强化体魄','初始生命 +15'],['dash','动力装甲','移速 +5%'],['bolt','超频模块','攻击速度 +6%'],['cross','自愈细胞','每 5 秒回复 1 生命'],['chip','备用零件','开局多带 8 零件']];
function store(){
 const pos=$('goods')?$('goods').scrollTop:0;state='store';
 show(heading('德元商店',gem(meta.money))+'<div class="store"><div class="npc">老板 · 刘德元<small>德林，挑件趁手的！这里的强化永久有效。</small></div><div class="list" id="goods">'+perks.map(([k,n,d],i)=>btn('buy'+i,icon(k)+'<div>'+n+' <em>Lv.'+meta.perks[i]+'</em><small>'+d+'</small></div><div class="spacer"></div>'+(meta.perks[i]>=10?'已满级':gem(cost(i))),'item')).join('')+'</div><small>每局结算至少获得 5 晶核 · 强化自动保存</small>');
 on('close',home);$('goods').scrollTop=pos;perks.forEach((_,i)=>on('buy'+i,()=>{if(meta.perks[i]>=10)return;if(meta.money<cost(i))return toast('晶核不足，去战场多带点回来');meta.money-=cost(i);meta.perks[i]++;save();beep(490,.24,'sine',.09,1100);store()}))
}
const cost=i=>5+meta.perks[i]*6;
on('shop',store);
const weapons=[
 ['脉冲机炮','持续速射，优先锁定近敌','dash','#ffc05b',.17],
 ['电弧发生器','在多个敌人之间弹射闪电','bolt','#78e8ff',.87],
 ['霜冻新星','环形冲击，冻结附近敌群','ice','#84bfff',3.2],
 ['熔岩爆弹','抛出爆弹，造成范围伤害','burst','#ff7636',1.28],
 ['轨道光刃','环绕自身，持续切割怪物','ring','#59ffd5',.22],
 ['棱镜射线','直线贯穿，扫清整排敌人','dash','#fc80e0',1.1],
 ['蜂群僚机','独立飞行，自动追击远敌','chip','#7cfdff',.26],
 ['虚空漩涡','生成黑洞，聚拢并撕裂敌人','star','#be93ff',4.3],
 ['光弧战刃','近战 · 扇形连斩，击退近敌','dash','#79fff1',.62],
 ['震地重锤','近战 · 震荡四周，短暂眩晕','burst','#ffad63',1.45],
 ['星芒长矛','近战 · 向前突刺，穿透一列','bolt','#eafb9e',.52],
 ['离子旋斧','近战 · 回旋横扫，收割残血','ring','#ff8fc7',1.06]
];
// 名称、能力、生命、速度、尺寸、接触伤害
const enemies=[
 ['夜蛛','从两侧包抄，贴身撕咬',20,45,35,7],['赤爪','快速追击，近身短扑',15,83,34,7],['岩铠','缓慢逼近，抬脚震地',91,30,52,15],['毒囊','远程喷射腐蚀液',35,42,40,9],['浮脑','横移发射扇形弹幕',52,58,42,10],['爆裂虫','靠近后延时自爆',24,79,32,18],['冰镰','命中后短暂减速',68,65,44,11],['巢虫','死亡分裂成幼蛛',64,41,47,12],['血翼','蛇形飞行',29,97,36,8],['金角','蓄力后直线冲锋',108,46,54,18],['幽灵','隐身时加速冲向你',43,76,39,12]
];
// @bestiary
function book(tab=0){
 if(tab===1)return collection();
 state='book';document.body.style.setProperty('--sheet','url('+sheet.src+')');show(heading('战地手册')+'<div class="row" id="tabs">'+btn('tab0','武器 · 12',tab?'':'hot')+btn('tab1','异兽 · 65','')+btn('tab2','联动 · 06',tab===2?'hot':'')+btn('cardsBook','卡牌')+btn('album','回忆录')+'</div><div class="list book">'+(tab===2?links.map(([a,b,n,d])=>[n,weapons[a][0]+' + '+weapons[b][0]+' · '+d,'star','#ffaa4f']):weapons).map(([n,d,k,c],i)=>'<div class="item row">'+('<span style="color:'+c+'">'+icon(k)+'</span>')+'<div>'+n+'<small>'+d+'</small></div></div>').join('')+'</div><small>两件武器各升至 2 阶可联动 · 每 5 波小首领，逢 10 波大首领</small>');on('tab0',()=>book(0));on('tab1',()=>book(1));on('tab2',()=>book(2));on('cardsBook',()=>comboPanel(()=>book(tab),true));on('album',album);on('close',home)
}
on('book',()=>book());
const canvas=$('world'),ctx=canvas.getContext('2d'),sheet=$('sheet'),PI=Math.PI,TAU=PI*2,rnd=Math.random,rand=n=>rnd()*n,pick=a=>a[Math.floor(rand(a.length))],clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let relics,levelRoll,warnings,prevStreak,fever,tier, W,H,S,D,P,wave,t,left,mobs,shots,fx,pools,kills,parts,earned,level,xp,need,spawn,boss,elapsed,stock,rerolls,last,shake,streak,combo,healTick,gunSound,joy,aim,keys={},stars=[],choiceReturn,cleared;
function resize(){W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1);canvas.width=W*D;canvas.height=H*D;S=clamp(Math.min(W,H)/430,.66,2.5);clearInput()}
function clearInput(){joy=aim=null;keys={}}
resize();addEventListener('resize',()=>{resize();if(terrainId>=0){mapScale();constrainCamera()}});
const dashPos=()=>[W-Math.min(89,W*.17),H-Math.min(85,H*.17)];
canvas.onpointerdown=e=>{
 if(state!=='run')return;
 let x=e.clientX,y=e.clientY,[dx,dy]=dashPos();
 if(Math.hypot(x-dx,y-dy)<48)return dash();
 canvas.setPointerCapture(e.pointerId);
 if(x>W*.58&&joy)aim={x,y,id:e.pointerId};else joy={x,y,dx:0,dy:0,id:e.pointerId}
}
canvas.onpointermove=e=>{
 if(joy&&joy.id===e.pointerId){let x=e.clientX-joy.x,y=e.clientY-joy.y,l=Math.max(40,Math.hypot(x,y));joy.dx=x/l;joy.dy=y/l}
 if(aim&&aim.id===e.pointerId){aim.x=e.clientX;aim.y=e.clientY}
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(joy&&e.pointerId===joy.id)joy=null;if(aim&&e.pointerId===aim.id)aim=null};
addEventListener('keydown',e=>{if(e.repeat)return;keys[e.code]=1;if(e.code==='Escape'){if(state==='run')pause();else if(state==='pause')resume()}if(e.code==='Space'&&state==='run'){e.preventDefault();dash()}});
addEventListener('keyup',e=>delete keys[e.code]);

function dash(){
 if(state!=='run'||P.cool>0)return;
 flashStep();releasePower();P.cool=Math.max(1,3-P.dodge-(has(0)?.8:0)-(P.bonus.haste?.7:0));
 if(P.bonus.bash)area(P,156,86,'#6cffe9',.95);
 if(has(0))area(P,175,140,'#85eaff',1.2);
 if(has(6))heal(6)
 P.inv=has(6)?1.4:.43;P.dashing=.18;P.dir=Math.atan2(P.vy,P.vx||(!P.vy?P.face:0));sfx('dash',.36)
}
const stories=[
 [0,'地球战士的早餐','天还没亮，刘德林就穿上围裙。锅里躺着两只煎蛋，一只圆，一只像地图。','“这一块像咱们家。”公主拿筷子在焦边上画了个圈。','地球战士看了半天，把那块夹进自己碗里。“那我得把家看好了。”'],
 [1,'公主的领地','公主把屋顶划成十二个小格，种上她从各地收来的番茄。刘德林也领到一格。','“这格归我管？”他郑重地接过水壶。','“嗯。上次你浇了三遍，今天只许你管一格。”'],
 [2,'第三颗流星','“头两颗都许给别人了。第三颗，许个你自己的愿望吧。”公主说。','刘德林闭上眼睛。好一会儿，他小声说，想明天睡到自然醒。','回家的路上，她偷偷把两个人的闹钟都关了。'],
 [3,'客厅舞会','公主从旧货市场淘回来一台唱机。第一支曲子刚响，刘德林就踩了她两脚。','“要不我去洗碗？”他耳朵红了。','她把脚踩在他的拖鞋上，仰起脸笑。“好了，现在咱们只有两只脚了。”'],
 [1,'第一颗红果子','第一颗番茄熟了。公主拿出小秤，又收了回去，张嘴咬了一半。','刘德林接过剩下的一半，酸得眯起眼睛。“这一季能收多少？”','“够做六瓶酱。五瓶留家里，一瓶给德元，他老拿饼干当晚饭。”'],
 [0,'商店老板的回礼','刘德元送来一只新平底锅，附了张收据。价格栏里写着“一顿早饭”。','公主翻过收据，背面还有一行小字。“麻烦公主掌勺。”','刘德林沉默了一会儿，又默默多打了两个蛋。今天他偏要练会翻面。'],
 [3,'停电的晚上','小区停了电。公主把收藏的太阳能小灯全挂了出来，客厅亮得像一片星空。','刘德林哼起上次那支曲子，伸手请她跳舞。','“你偷练了？”她问。他点点头。“楼下那家说，能不能白天练。”'],
 [2,'潮汐表','公主在画一本海边植物图鉴。为了等一朵只在退潮时开的花，他们裹着毯子坐了半夜。','刘德林一手替她举灯，一手在纸角画了只歪歪扭扭的螃蟹。','第二天，她把那只螃蟹印在了封面上。'],
 [0,'轮休日','终于轮到公主休息。刘德林在冰箱上贴了一张行程表，从早上七点排到晚上九点。','她拿笔把十几行全部划掉，换成四个字。“一起发呆。”','午后的阳光爬过餐桌，两个人真的坐到茶都凉了。他把这张表收进了相册。'],
 [1,'屋顶音乐会','公主坚信听音乐的番茄长得更甜。刘德林不信，专门挑了两盆做对照。','秋天，他们蒙着眼睛试吃，连猜五次全错了。','可第二天清早，她还是听见屋顶上有人给番茄唱歌。'],
 [2,'害怕的时候','“出发前，我有时候会在门口站好久。”刘德林用鞋尖拨着小石子。','公主把手放进他掌心。“我知道。下次敲两下门，我就出来陪你站一会儿。”','那晚两人安安静静地坐着，直到海面上的灯一盏盏亮起来。'],
 [3,'纪念日','公主拆开礼物，是一本手绘的舞步册。红色脚印是她的，蓝色脚印是他的。','最后一页密密麻麻全是脚印，中间还有一个小圆圈。','“这是什么舞？”她问。“那天你笑得蹲下去了。我只好绕着你转。”'],
 [1,'新邻居','一只灰雀在空花盆里安了家。公主蹲在窗边画它，刘德林在旁边写观察记录。','她翻开本子，发现整整三页都是“今天也很可爱”。','“你到底在写谁？”他低头笑了笑，没回答。'],
 [0,'拿手菜','今天的煎蛋两面金黄，边缘圆得像拿尺子量过。刘德林得意地把盘子端上桌。','公主认真吃完，忽然说有点想念第一回那块焦边。','他从身后端出另一只盘子。“我就知道。你看，这回连屋顶的菜园都有。”'],
 [3,'给未来的录音','他们在唱片末尾录下一句话，约好十年以后再听。','公主说：“那时候屋顶一定有一棵很大的柠檬树。”刘德林说：“我还想跟你跳这支舞。”','录音没关。后面足足三分钟，全是两个人挪沙发的声音。'],
 [2,'回家的灯','海边的旧灯塔重新亮了。公主摊开新画的地图，让刘德林在最喜欢的地方贴一颗星。','他找了很久，最后把星星贴在两栋高楼之间的小窗户上。','“这么小也找得到？”他握住她的手。“嗯。每天回来，都先看那儿。”']
];
function story(idx,view=false){
 let [pic,title,...lines]=stories[idx];state=view?'album':'story';
 show('<div class="memory"><div class="photo" style="background-position:'+(pic%2*100)+'% '+(pic>1?100:0)+'%"></div><div class="words"><small>'+(view?'回忆手册':(wave%10?'小':'大')+'首领击破')+'　/　家的片段 '+String(idx+1).padStart(2,'0')+'</small><h2>'+title+'</h2>'+lines.map(a=>'<p>'+a+'</p>').join('')+'<div class="row">'+(view?btn('album','返回回忆录','hot'):btn('skip','跳过')+btn('take','选择遗物 '+icon('play'),'hot'))+'</div></div></div>','story');
 if(view)on('album',album);else{on('skip',prize);on('take',prize)}
}
function album(){
 state='album';
 let count=Math.min(meta.pages||0,stories.length);
 show(heading('家的片段','<small>'+count+' / '+stories.length+'</small>')+'<small>地球战士刘德林与公主的日常 · 每次通关首领波解锁一篇</small><div class="list book">'+stories.map(([p,n],i)=>btn('mem'+i,(i<count?'✦ ':'◇ ')+String(i+1).padStart(2,'0')+'　'+(i<count?n:'尚未解锁'),'item')).join('')+'</div>');
 on('close',()=>book());for(let i=0;i<count;i++)on('mem'+i,()=>story(i,true))
}
function checkpoint(stage){
 meta.run=JSON.parse(JSON.stringify({P,level,xp,need,kills,earned,cleared,elapsed,parts,wave,tier,relics,stage,stock,rerolls}));save()
}
function restoreRun(){
 if(!meta.run)return startRun();
 let r=JSON.parse(JSON.stringify(meta.run));
 ({P,level,xp,need,kills,earned,cleared,elapsed,parts,wave,tier,relics,stock,rerolls}=r);
 syncDeck();recoverCampaign();prepareMarks();
 $('home').hidden=true;$('arena').hidden=false;
 if(r.stage==='choice')return victoryChoice();
 if(r.stage==='story')return story((meta.pages-1)%stories.length);
 if(r.stage==='market'){state='between';return market()}
 newWave()
}

function startRun(){
 const [a,h,s,b,r,m]=meta.perks;
 P={x:0,y:0,vx:0,vy:0,face:1,atk:1+a*.08,max:100+h*15,speed:144*(1+s*.05),rate:1+b*.06,regen:r,crit:.06,dodge:0,inv:0,cool:0,dashing:0,slow:0,guns:[],links:[],walk:0};
 P.hp=P.max;P.score=0;P.location=-1;const kit=kits[meta.kit||0];giveGun(kit[1]);giveGun(kit[2]);
 relics=[];tier=0;wave=1;level=1;xp=0;need=6;elapsed=kills=earned=cleared=0;parts=m*8;
 $('home').hidden=true;$('arena').hidden=false;newWave()
}
// Android may deliver touchend but suppress the synthetic click after a small drift.
let tap=null;
document.addEventListener('touchstart',e=>{
 const button=e.target.closest('button');
 const finger=e.touches[0];
 tap=button&&e.touches.length===1?{button,id:finger.identifier,x:finger.clientX,y:finger.clientY}:null;
},{capture:true,passive:true});
document.addEventListener('touchcancel',()=>{tap=null},true);
document.addEventListener('pointercancel',()=>{tap=null},true);
document.addEventListener('touchmove',e=>{
 if(!tap)return;
 const f=e.touches[0];
 if(e.touches.length!==1||Math.hypot(f.clientX-tap.x,f.clientY-tap.y)>24)tap=null;
},{capture:true,passive:true});
document.addEventListener('touchend',e=>{
 const pending=tap;tap=null;
 if(!pending||e.touches.length)return;
 const f=e.changedTouches[0],button=pending.button;
 if(f.identifier!==pending.id||!button.contains(document.elementFromPoint(f.clientX,f.clientY)))return;
 // Cancel the compatibility click so one tap cannot also activate the next screen.
 if(e.cancelable)e.preventDefault();
 button.click();
},{capture:true,passive:false});

function launch(){
 if(state!=='home')return;
 try{
  if(!ctx||!sheet.naturalWidth)throw Error('画面未加载');
  restoreRun();
  if(state==='run')draw();
 }catch(err){
  console.error(err);
  state='launchError';
  show('<h2>未能进入战斗</h2><p>存档会保留。请重新加载，或用 Chrome 打开游戏链接。</p>'+btn('retry','重新加载','hot')+btn('back','返回主页'),'center');
  on('retry',()=>location.reload());on('back',home)
 }
}
on('start',launch);
function giveGun(i){P.guns.push({i,l:1,cd:rand(.1)})}
function newWave(){
 initPose();syncDeck();enterMap();prepareMarks();startOutposts();resetEvent();populateZone();
 checkpoint("wave");
 t=0;left=activeTime();spawn=.2;healTick=5;shake=streak=combo=gunSound=0;
 warnings=[];fever=prevStreak=0;mobs=[];fx=[];shots=[];pools=[];boss=null;P.inv=1;P.cool=P.dashing=P.slow=0;
 if(P.final){makeWarden();resume();return}
 expedition();
 for(let i=0;i<Math.min(42,6+pressure());i++)addMob(i<4?0:mobType(),undefined,undefined,i===0?96:155+rand(110));
 P.advance=wave%5===0?9:0;P.surgeAt=16;
 resume()
}
function resume(){clearInput();state='run';$('overlay').hidden=true;last=performance.now()}
function pause(){
 if(state!=='run')return;state='pause';
 show('<h2>战斗暂停</h2><p>'+waveTitle()+' · 击杀 '+kills+' · '+gem(reward())+'</p><small>伤害 '+Math.round(P.atk*damageZone()*100)+'% · 攻速 '+Math.round(P.rate*100)+'% · 暴击 '+Math.min(100,Math.round(P.crit*100))+'%<br>联动 · '+(links.filter(v=>bond(v[0])).map(v=>v[2]).join('、')||'未激活')+'<br>遗物 · '+(relics.map(i=>treasures[i][0]).join('、')||'未获得')+'<br>拖动或 WASD 移动，空格闪避。'+(P.bonus.frenzy?30:60)+' 连斩进入狂热。</small>'+btn('resume','继续战斗','hot')+btn('route',progressLabel()+' · '+liveScore()+(P.endless?'':' / '+goal))+'<div class="row">'+btn('myDeck','卡组 · '+Object.keys(P.bonus).length+' 组激活')+btn('sites','据点与词条 · '+(P.legends.length+(P.rental!=null?1:0)))+'</div>'+'<div class="row">'+btn('mute',meta.sound?'音效 开':'音效 关')+btn('musicToggle',meta.music?'音乐 开':'音乐 关')+btn('exit','撤离结算')+'</div>','center');
 on('sites',sectorGuide);on('route',routePanel);on('myDeck',()=>comboPanel(()=>{state='run';pause()}));on('resume',resume);on('musicToggle',toggleMusic);on('mute',()=>{mute();$('mute').textContent=meta.sound?'音效 开':'音效 关'});on('exit',()=>finish(true))
}
on('pause',pause);
function reward(){return (P.endless?0:5)+earned+Math.floor((kills-(P.bankKills||0))/18)+cleared*2}
function finish(retreat=false){
 if(state==='end')return;
 state='end';delete meta.run;meta.bestScore=Math.max(meta.bestScore||0,liveScore());meta.money+=reward();
 if(P.endless)meta.bestEndless=Math.max(meta.bestEndless||0,wave);
 else{meta.runs++;meta.best=Math.max(meta.best,wave)}
 meta.total+=kills-(P.bankKills||0);save();beep(190,.55,'triangle',.2,45);
 show('<small>刘德林　 /　 第 '+meta.runs+' 次出战</small><h2>'+(P.endless?'无尽结算':retreat?'成功撤离':'阵亡结算')+'</h2><p>'+waveTitle()+'　·　'+kills+' 击杀　·　'+missionClock()+'</p><p>累计积分 '+liveScore()+'　·　获得 '+gem('+'+reward())+'</p><small>刘德元：回来就好，攒的晶核能换永久强化。</small>'+btn('again','再来一局','hot')+'<div class="row">'+btn('upgrade','德元商店')+btn('return','返回主页')+'</div>','center');
 on('again',startRun);on('return',home);on('upgrade',()=>{home();store()})
}
// @cards
const buffs=[
 ['狂热','bolt','所有武器攻速 +15%',()=>P.rate+=.15],
 ['过载','burst','全部伤害 +18%',()=>P.atk+=.18],
 ['再生','cross','每 5 秒回复 3 生命，立即回复 25',()=>{P.regen+=3;heal(25)}],
 ['铁壁','heart','生命上限 +25，立即回复 40',()=>{P.max+=25;heal(40)}],
 ['暴击','star','双倍暴击率 +10%',()=>P.crit+=.1],
 ['疾行','dash','移动速度 +12%，闪避冷却缩短',()=>{P.speed+=17;P.dodge+=.14}]
];
const colors=['','#e1e9ee','#62f4be','#87baff','#de8eff','#ffb242'];
function heal(n){P.hp=Math.min(P.max,P.hp+n)}
const links=[
 [0,6,'蜂群弹幕','机炮与僚机三向齐射'],
 [1,2,'极寒雷暴','电弧引爆冻结的怪物'],
 [3,7,'湮灭核心','爆弹范围扩大 65%'],
 [4,11,'绞肉风暴','光刃加速并扩大攻击范围'],
 [5,10,'折光突刺','长矛造成额外光能伤害'],
 [8,9,'血色震荡','战刃吸血，重锤追加震波']
];
const treasures=[
 ['冰霜引擎','ice','闪避时冰爆，冷却缩短 0.8 秒'],
 ['生命汲取','heart','每击杀 25 只怪物，回复 4 生命'],
 ['狂热之心','bolt','60 连斩触发的狂热延长至 7 秒'],
 ['不死鸟','cross','阵亡时复活一次，恢复 60% 生命'],
 ['猎王印记','skull','对所有首领额外造成 42% 伤害'],
 ['连锁爆破','burst','每击杀 18 只怪物引发一次爆炸'],
 ['幻影步','dash','闪避回复 6 生命，无敌延长至 1.4 秒'],
 ['战神契约','star','伤害 +45%，攻速 +20%']
];
function has(i){return relics.includes(i)}
function prize(){
 state='prize';
 let ids=shuffle(treasures.map((_,i)=>i).filter(i=>!has(i)||i===7)).slice(0,3);
 show(heading((wave%10?'小':'大')+'首领击破 · 选择遗物','',false)+'<div class="cards">'+ids.map(i=>{
 let [n,k,d]=treasures[i];return '<button class="card" style="--c:#ffb85a" id="prize'+i+'">'+icon(k)+n+'<small>'+d+'</small></button>'
 }).join('')+'</div><small>本局生效　·　下一波难度 '+tier+' 阶</small>');
 ids.forEach(i=>on('prize'+i,()=>{if(i===7){P.atk+=.45;P.rate+=.2}relics.push(i);state='between';market()}))
}
function recipe(i){
 let [a,b,n,d]=links.find(([a,b])=>i===a||i===b);return '与'+weapons[i===a?b:a][0]+'各升至 2 阶，激活「'+n+'」 · '+d
}
const bond=i=>P.links.includes(i);
function syncSkills(){
 let old=P.links;P.links=[];
 for(let [a,b,n,d] of links)if([a,b].every(i=>P.guns.some(g=>g.i===i&&g.l>=2))){
 P.links.push(a,b);if(!old.includes(a))toast('联动已激活 · '+n)
 }
}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(rand(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function canGun(i){return P.guns.length<6||P.guns.some(g=>g.i===i&&g.l<5)}
function addGun(i){
 if(P.guns.length===6){let g=P.guns.find(g=>g.i===i&&g.l<5);if(!g)return false;g.l++}
 else giveGun(i);
 return true
}
function buffPool(){return shuffle(buffs.map((_,i)=>i).filter(i=>!(i===4&&P.crit>=1||i===5&&P.speed>255)))}
function levelUp(redraw=false){
 if(!redraw){levelRoll=1;
 xp-=need;level++;need=Math.floor(9+level*8+level*level*.31);state='level';heal(8)}beep(440,.3,'triangle',.12,1320);
 if(!redraw&&P.bonus.mist)area(P,225,85,'#96e1ff',1.7);
 if(level%2===0&&P.deck.length<cards.length)return draftCard();
 let choices=[],pool=buffPool(),gun=pick(weapons.map((_,i)=>i).filter(canGun));
 if(gun!=null&&(P.guns.length<6||rnd()<.4)){
 let [n,d,k,c]=weapons[gun];choices.push([n,k,d,()=>addGun(gun),c,P.guns.length<6?'获得武器':'武器升阶'])}
 const lucky=level%5===0||rnd()<.12;
 while(choices.length<3){
 let [n,k,d,apply]=buffs[pool.pop()];
 choices.push([n,k,d,()=>{apply();if(lucky)apply()},lucky?'#ffb84f':'#70e8ff',lucky?'稀有 · 双倍效果':'属性强化'])}
 show(heading('升级 · 三选一','<small>LV. '+level+'</small>',false)+'<div class="cards">'+choices.map(([n,k,d,f,c,tag],i)=>'<button class="card" style="--c:'+c+'" id="pick'+i+'">'+icon(k)+'<span>'+tag+'</span>'+n+'<small>'+d+'</small></button>').join('')+'</div><small>本局生效　·　升级回复 8 生命</small>'+(levelRoll?btn('redraw','免费重抽一次'):'')+'');
 if(levelRoll)on('redraw',()=>{levelRoll--;levelUp(true)});
 choices.forEach((v,i)=>on('pick'+i,()=>{v[3]();syncSkills();resume()}))
}
function roll(){
 let ids=shuffle(weapons.map((_,i)=>i).filter(canGun)),pool=buffPool();
 stock=Array.from({length:3},(_,i)=>{let w=i<2&&ids.length>0;
 return {w,id:w?ids.pop():pool.pop(),price:(w?22:16)+Math.floor(wave*2.8)}})
}
function between(){
 if(P.final)return ending();
 if(P.wager!=null){P.stamps=(P.stamps||0)+1;P.wager=null;sfx('reward',.5)}
 settleWave();state='between';cleared=wave;
 if(wave%5===0){tier+=wave%10===0?2:1;earned+=wave%10===0?25:10}
 parts+=12+wave;heal(Math.round(P.max*.32));rerolls=0;roll();beep(330,.42,'triangle',.12,990);if(wave%5===0){meta.pages=(meta.pages||0)+1;checkpoint('story');return story((meta.pages-1)%stories.length)}market()
}
function market(){
 checkpoint("market");
 let slots=Array.from({length:6},(_,i)=>{
 let g=P.guns[i],w=g&&weapons[g.i];return btn('slot'+i,g?'<span style="color:'+w[3]+'">'+icon(w[2])+'</span><span style="color:'+colors[g.l]+'">'+w[0]+' '+(g.l===5?'MAX':'+'+g.l)+'</span>':'＋','slot')}).join('');
 let price=4+rerolls*3;
 show(heading('刘德元的补给站','<span class="gem">'+icon('chip')+parts+'</span>',false)+campaignMarket()+
 '<div class="row sub">'+(wave%5===0?(wave%10?'小':'大')+'首领击破！难度升至 '+tier+' 阶':'第 '+wave+' 波完成 · 难度 '+tier+' 阶')+'　生命 '+Math.ceil(P.hp)+' / '+P.max+'</div>'+
 '<div class="shelf">'+stock.map(({w,id,price,sold},i)=>{
 let [n,a,b,c]=w?weapons[id]:buffs[id];return btn('offer'+i,sold?'已购买':'<span style="color:'+(w?c:'#fab')+'">'+icon(w?b:a)+'</span><b>'+n+'</b><small>'+(w?a:b)+'</small><span class="gem">'+icon('chip')+price+'</span>','offer')}).join('')+'</div><div class="slots">'+slots+'</div><small>点同款合成，满槽自动升阶。点单件查看联动或回收。</small>'+forgeOffer()+riskOffer()+'<div class="row">'+btn('roll','刷新 '+icon('chip')+price)+btn('next',(completedRoute()?'决战星蚀女皇 ':'进入第 '+(wave+1)+' 波 ')+icon('play'),'hot')+'</div>');
 bindOffers();
 stock.forEach((o,i)=>on('offer'+i,()=>{
 if(o.sold)return;if(parts<o.price)return toast('零件不足');
 if(o.w){if(!addGun(o.id))return toast('武器槽已满，请先合成')}else buffs[o.id][3]();
 o.sold=true;parts-=o.price;beep(670,.18,'sine',.08,1000);market();syncSkills()
 }));
 P.guns.forEach((g,i)=>on('slot'+i,()=>{
 let j=P.guns.findIndex((v,k)=>k!==i&&v.i===g.i&&v.l+g.l<=5);
 if(j<0){
 let n=10*g.l;
 show(heading(weapons[g.i][0]+' · '+g.l+' 阶','',false)+'<p>'+weapons[g.i][1]+'</p><small>'+recipe(g.i)+'</small>'+btn('sell','回收武器　+'+n+' 零件')+btn('keep','保留','hot'),'center');
 on('keep',market);on('sell',()=>{if(P.guns.length===1)return toast('请保留至少一件武器');P.guns.splice(i,1);parts+=n;market();syncSkills()});return
 }
 g.l+=P.guns[j].l;P.guns.splice(j,1);market();syncSkills();toast(weapons[g.i][0]+' 已升至 '+g.l+' 阶')
 }));
 on('roll',()=>{if(parts<price)return toast('零件不足');parts-=price;rerolls++;roll();market()});on('next',()=>{P.final=completedRoute();wave++;newWave()})
}
function mobType(){
 const z=rnd();
 if(rare.length&&z<.088)return pick(rare);
 if(z<.38)return pick([0,0,1]);
 return pick(wild)
}
function addMob(i,x,y,r){
 // Optional events and fortress reinforcements obey campaign unlocks too.
 if(i<55&&!P.endless&&debut[i]>wave)i=pick(wild);
 let a=rand(TAU),[n,d,h,v,z,b]=enemies[i],big=i>=60;
 if(x==null){const pt=chooseSpawn(r,z*(big?1.35:1));x=pt.x;y=pt.y}
 let hp=h*(1+tier*.68+tier*tier*.15)*(i>=55?(big?24:10):1)*(P.endless?1.18**Math.min(80,Math.floor((wave-1)/5)):1);
 let m={x,y,i,hp,phase:rand(1),clock:rand(2),heading:groundAngle(P.x-x,P.y-y),max:hp,z,v:v*(1+Math.min(.65,tier*.065)),b:b*(1+tier*.1)*(P.endless?1+wave*.035:1),cd:.6+rand(2),a,ice:0,flash:0,charge:0,wind:0,big};
 m.cycle=0;m.elite=i>=45&&i<55;
 if(i>=55)m.cd=.42;
 if(i>=11&&i<55)m.cd=.3+rand(1.45);
 if(!catalog().includes(i)){meta.beasts.push(i);discoverSave=1}
 keepInside(m);mobs.push(m);return m
}
function effect(i,x,y,c,dur,z=0,a=0,b=0){if(fx.length<360)fx.push({i,x,y,c,d:dur,l:dur,z,a,b})}
function hit(m,n,c,melee=false,support=false){
 if(m.hp<=0||m.shield>0)return;
 if(m.armored)n*=.43;
 let crit=rnd()<P.crit,b=P.bonus;
 if(melee)n*=1+(owned(7)?.25:0)+(b.fury?.35:0);
 if(b.shatter&&m.ice>0)n*=1.5;
 if(m===boss&&b.hunt)n*=1.35;
 if(m!==boss&&((crit&&owned(8))||(melee&&b.chill)))m.ice=Math.max(m.ice,melee&&b.chill?.6:.45);
 n=Math.round(support?m.max*.105:n*P.atk*bonusPower(m,melee,crit)*(fever>0?1.32:1)*(m.i>=55?(has(4)?1.42:1):1));if(m.final)n=wardenHit(m,n);
 else if(m.i>=55&&m.big&&!m.counter&&m.hp-n<=m.max*.5){
  // One counter phase per major gate. Echoes are telegraphed before they land.
  n=m.hp-m.max*.5;m.counter=true;m.shield=3.15;m.ice=0;
  m.cd=.18;m.cast=.12;effect('ring',m.x,m.y,zone.accent,.55,165);
  effect('text',m.x,m.y-62,zone.accent,1.1,'反击')
 }
 m.hp-=n;m.flash=.09;
 strikeFeedback(m,n,crit,melee,c);
 if(m.hp>0)return;
 if(m.elite)parts+=2;
 kills++;if(kills%(3+Math.floor(wave*.55))===0)parts++;xp+=m.i>=55?18:1;combo=1.7;streak++;cardKill();
 if(streak%50===0){heal(3);parts+=2}
 if(streak%(P.bonus.frenzy?30:60)===0&&fever<=0){fever=has(2)?7:4;effect('text',P.x,P.y-55,'#ffdf49',1,'狂热爆发！');beep(400,.32,'sine',.11,1220)}
 if(has(1)&&kills%25===0)heal(4);
 if(has(5)&&kills%18===0)area(m,98,55,'#ff9748');
 if(rnd()<.008){heal(7);effect('text',m.x,m.y,'#67ffb7',.7,'+7')}
 if(m.i===35&&dist(m,P)>62&&dist(m,P)<318)spinBurst(m,m.a,6,106);
 if(m.i===38)swarm(m,23,2);
 if(m.i===7)for(let i=0;i<3;i++){let q=addMob(0,m.x+rand(40)-20,m.y+rand(40)-20);q.z=23;q.hp*=.5;q.v*=1.65}
 effect('splat',m.x,m.y,pick(['#6e2936','#822f25','#4f243c']),2.8,m.z);
 for(let i=0;i<4;i++)effect('spark',m.x,m.y,pick([c,'#ff9b3c','#ffeb95']),.12+rand(.2),rand(4)+2,rand(260)-130,rand(260)-130);
 if(m===boss){warnings=[];shake=.3;effect('ring',m.x,m.y,'#ffb835',.7,250);sfx('blast',.92,0,.81);sfx('reward',.45)}
}
function hurt(n,slow=false){
 if(P.inv>0)return;
 if(P.bonus.shield&&P.guard<=0){
  P.guard=12;P.inv=.55;effect('ring',P.x,P.y,'#6effe1',.32,56);
  effect('text',P.x,P.y-25,'#6effe1',.6,'格挡');return
 }
 if(P.bonus.aegis)n*=.7;
 P.hp-=Math.ceil(n);P.inv=.55;if(slow)P.slow=1;shake=.16;sfx('hurt',.53);effect('num',P.x,P.y-28,'#ff715e',.6,'-'+Math.ceil(n),1)
}
function nearest(p,skip=null){
 let a,d=Infinity;
 for(let m of mobs){if(m.hp<=0||(skip&&skip.has(m)))continue;let z=(m.x-p.x)**2+(m.y-p.y)**2;if(z<d){a=m;d=z}}
 return a
}
function beam(p,q,c,w=2,d=.1){effect('beam',p.x,p.y,c,d,w,q.x,q.y)}
function area(p,r,n,c,ice=0){
 effect('ring',p.x,p.y,c,.36,r);
 for(let m of mobs)if(dist(p,m)<r+m.z*.32){hit(m,n,c);m.ice=Math.max(m.ice,m===boss?ice*.3:ice)}
}
function orbit(g,j){let a=t*(g.i===4?(bond(4)?6:3.5):1.6)+j*2.4,r=g.i===4?76:52;return {x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r*.84}}
function fire(g,j,target){
 let {i,l}=g,[,,,c,cd]=weapons[i],power=1+.84*(l-1);
 g.cd+=cd/(P.rate*(fever>0?1.4:1));
 const p=i===6?orbit(g,j):P;
 let m=i===6?nearest(p):target;
 if(!m)return;
 let a=Math.atan2(m.y-p.y,m.x-p.x);
 if(aim&&i!==6)a=manualAngle();
 if(i>=8){
 let radius=[110,109,169,124][i-8]+l*7;
 if(dist(P,m)>radius+m.z*.32){g.cd=0;return}
 if(i===8)return beginSwing(g,a,radius,power,c);
 let arc=[1.37,PI,.22,PI][i-8];
 if(i===9&&bond(9))area(P,radius*1.4,35*power,c);
 flare(i,P,radius,c,a,i===10?.21:.39);if(i===9)shake=Math.max(shake,.1);
 for(let u of mobs){
 let dx=u.x-P.x,dy=u.y-P.y,d=Math.hypot(dx,dy);
 if(d>radius+u.z*.32||dx*Math.cos(a)+dy*Math.sin(a)<Math.cos(arc)*d-u.z*.09)continue;
 hit(u,[46,84,62,53][i-8]*power*(i===11&&u.hp<u.max*.4?3:1),c,true);
 if(i===9&&u!==boss)u.ice=.65;
 if(i===10&&bond(10))hit(u,65*power,c,true)
 }
 sfx(i===9?'blast':'cut',.37,.115,i===9?1.15:1.23)
 }else if(i===0||i===6){
 if(i===0)P.kick=1;
 if(gunSound<=0){sfx('pulse',.34,.077,i===0?1:1.28);gunSound=.085}
 let x=p.x+Math.cos(a)*14,y=p.y+Math.sin(a)*14;
 for(let b of l===5||bond(i)?[-.14,0,.14]:[0])shots.push({kind:i,x,y,vx:Math.cos(a+b)*740,vy:Math.sin(a+b)*740,d:1.12,n:(i===0?25:34)*power,c});
 flare(i,{x,y},24,c,a,.105)
 }else if(i===1){
 let used=new Set(),q=p;
 for(let k=0;k<4+l&&m;k++){
 if(k&&dist(q,m)>190)break;used.add(m);discharge(q,m);if(bond(1)&&m.ice>0)area(m,88,58*power,c);hit(m,40*power,c);q=m;m=nearest(q,used)}
 sfx('arc',.31,.135)
 }else if(i===2){if(dist(P,m)>178+l*12){g.cd=0;return}flare(2,P,190+l*12,c,0,.53);sfx("break",.23,.16,1.4);area(P,190+l*12,68*power,c,1.65)}
 else if(i===3){flare(3,m,(84+l*6)*(bond(3)?1.65:1),c,a,.42);area(m,(84+l*6)*(bond(3)?1.65:1),65*power,c);shake=.06;sfx('blast',.41,.24)}
 else if(i===4){for(let k=0;k<3;k++){let q=orbit(g,j+k*TAU/7.2);for(let u of mobs)if(dist(u,q)<(bond(4)?50:30)+u.z*.4)hit(u,47*power,c,true)}}
 else if(i===5){let x=Math.cos(a),y=Math.sin(a);sfx('arc',.34,.14,.72);flare(5,P,l,c,a,.25);for(let u of mobs){let dx=u.x-P.x,dy=u.y-P.y;if(dx*x+dy*y>0&&Math.abs(dx*y-dy*x)<14+l*3+u.z*.4)hit(u,78*power,c)}}
 else {sfx("arc",.36,.4,.49);pools.push({x:m.x,y:m.y,r:115+l*7,d:2.4,cd:0,n:17*power,c})}
}
let enemyBurst=0;
function nasty(m,a,v=125){if(enemyBurst++>=(m===boss?55:23)||shots.length>203)return;shots.push({x:m.x,y:m.y,vx:v*Math.cos(a),vy:v*Math.sin(a),d:4,c:'#ff5247',enemy:true,n:m.b})}
function moveMob(m,dt){
 const ox=m.x,oy=m.y;
 let d=dist(P,m)||.01,i=m.i,a=Math.atan2(P.y-m.y,P.x-m.x),v=m.v;
 m.flash-=dt;
 if(m.final){
  wardenAI(m,dt,a);
  m.phase=(m.phase+dt*.92)%1;m.heading=turn(m.heading,groundAngle(P.x-m.x,P.y-m.y),dt*6);return
 }
 if(m.shield>0){m.shield-=dt;if(m.shield<=0)sfx('break',.64)}
 m.ice-=dt;if(m.ice>0&&m.i<55)return;
 m.cd-=dt;
 if(m.haste>0){m.haste-=dt;v*=1.42}
 if(i>=11)return speciesStep(m,dt,d,a,v);
 if(i===0)a+=d>45?.44*Math.sign(Math.sin(m.a)):.05;
 if(i===1){if(d<94&&m.cd<=0){m.cd=2.3;m.dir=a;m.charge=.19}if(m.charge>0){m.charge-=dt;a=m.dir;v*=1.84}}
 if(i===2&&d<78&&m.cd<=0){markBlast(m,m.x,m.y,61,.78);m.cd=3.4}
 if(i===6)a+=.36*Math.sin(3*t+m.a);
 if(i===7)v*=.83+.32*Math.cos(t*5);
 if(i===10&&Math.sin(t*3+m.a)<0)v*=1.36;
 if(i===8)a+=Math.sin(t*6+m.a)*.81;
 if(i===3||i===4){
 if(d<200)v*=d<140?-.4:0;
 if(i===4){m.x+=Math.sin(t*3+m.a)*dt*40}
 if(m.cd<=0&&d<345){nasty(m,a);if(i===4){nasty(m,a+.25);nasty(m,a-.25)}m.cd=3.2}
 }
 if(i===5||i===9){
 if(m.wind>0){
 m.wind-=dt;v=0;
 if(m.wind<=0){
 if(i===5){m.hp=0;effect('ring',m.x,m.y,'#ff633c',.3,77);if(d<77)hurt(m.b);return}
 m.charge=.55;m.cd=3.5}
 }else if(m.charge>0){m.charge-=dt;a=m.dir;v=400}
 else if(d<(i===5?50:200)&&m.cd<=0){m.wind=.68;m.dir=a}
 }
 if(d<12+m.z*.3&&i!==5){hurt(m.b,i===6);if(!m.charge)v=-25}
 m.x+=Math.cos(a)*v*dt;m.y+=Math.sin(a)*v*dt;
 walkMob(m,m.x-ox,m.y-oy,groundAngle(Math.cos(a),Math.sin(a)),dt);
 if(d>Math.hypot(W,H)/S+165){m.x=P.x-Math.cos(a)*W/S*.57;m.y=P.y-Math.sin(a)*H/S*.6}
}
function update(dt){
 enemyBurst=0;pullBudget=dt*86;resolveFields(dt);
 if(discoverSave&&Math.floor(t)!==Math.floor(t+dt)){save();discoverSave=0}
 t+=dt;elapsed+=dt;left=Math.max(0,left-dt);spawn-=dt;shake-=dt;fever-=dt;combo-=dt;gunSound-=dt;healTick-=dt;
 if(combo<=0)streak=0;
 if(healTick<=0){heal(P.regen);healTick+=5}
 P.inv-=dt;P.cool-=dt;P.dashing-=dt;P.slow-=dt;
 let x=(joy&&joy.dx)||(+!!(keys.KeyD||keys.ArrowRight)-!!(keys.KeyA||keys.ArrowLeft)),y=(joy&&joy.dy)||(+!!(keys.KeyS||keys.ArrowDown)-!!(keys.KeyW||keys.ArrowUp)),v=P.speed*(P.slow>0?.55:1)/Math.max(1,Math.hypot(x,y));
 if(P.dashing>0){x=Math.cos(P.dir);y=Math.sin(P.dir);v=750;effect('ring',P.x,P.y,'#9deaff',.17,24)}
 walkPlayer(x,y,v,dt);cardTicks(dt,P.vx*dt,P.vy*dt);
 hitLabels=hitLabels.filter(l=>t<l.start+l.d);
 outpostTick(dt);if(state==='legend')return;trialTick(dt);
 if(!P.final&&P.advance&&t>=P.advance){
  P.advance=0;boss=addMob(gateID(),undefined,undefined,197);boss.cast=.35;boss.cd=.14;boss.shield=.72;
  effect('ring',boss.x,boss.y,'#ff673c',.34,110)
 }
 if(!P.final&&!boss&&t>=P.surgeAt){
  P.surgeAt+=20;
  const side=rand(TAU);
  for(let i=0;i<8&&mobs.length<198;i++){
   let a=side+i*TAU/8;
   const unique=champions.length&&i<(wave<10?1:2);
   const m=addMob(unique?pick(champions):[1,6,9,10,8,6,9,7][P.location],P.x+Math.cos(a)*278,P.y+Math.sin(a)*278);
   if(dist(m,P)<153){const pt=chooseSpawn(240,m.z);m.x=pt.x;m.y=pt.y}
   if(!unique){m.z*=1.22;m.hp*=3;m.max=m.hp;m.elite=true}
  }
  effect('text',P.x,P.y-68,'#ffcf7b',1.3,'精英围攻')
 }
 if(P.final&&spawn<=0&&mobs.length<120){
  for(let j=0;j<2+boss.phaseNo;j++)addMob(mobType());
  spawn=2.15
 }
 if(!P.final&&spawn<=0&&mobs.length<210){
 let n=2+Math.floor(rand(4))+Math.min(9,Math.floor(pressure()/4))+(Math.sin(t*.68)>.8?4:0);
 for(let k=0;k<n;k++)addMob(mobType());
 spawn=.74/Math.min(3,1+.095*tier+.018*pressure())*(left<9&&!boss?.68:1)
 }
 for(let q of warnings){
 q.d-=dt;
 if(q.d<=0){if(dist(P,q)<q.r)hurt(boss.b*1.35);effect('ring',q.x,q.y,'#ff4522',.32,q.r);shake=.1}
 }
 warnings=warnings.filter(q=>q.d>0);
 let target=nearest(P);pointPlayer(target,dt);
 P.guns.forEach((g,j)=>{g.cd=Math.max(-dt,g.cd-dt);if(g.cd<=0&&target)fire(g,j,target)});
 stepSwing(dt);
 for(let q of pools){q.d-=dt;q.cd-=dt;for(let m of mobs)if(dist(m,q)<q.r){if(m!==boss){m.x+=(q.x-m.x)*dt*2;m.y+=(q.y-m.y)*dt*2}if(q.cd<=0)hit(m,q.n,q.c)}if(q.cd<=0)q.cd=.22}
 pools=pools.filter(q=>q.d>0);
 for(let s of shots){
 s.d-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
 if(s.enemy){if(dist(s,P)<16){hurt(s.n);s.d=0}}
 else for(let m of mobs){if(m.hp>0&&dist(s,m)<m.z*.4+7){hit(m,s.n,s.c);if(accents.length<31)flare(8,m,28,s.c,Math.atan2(s.vy,s.vx)+.5,.115);s.d=0;break}}
 }
 shots=shots.filter(s=>s.d>0);
 for(let m of mobs)if(m.hp>0)moveMob(m,dt);
 spreadPack(dt);
 for(let m of mobs)keepInside(m);
 mobs=mobs.filter(m=>m.hp>0);
 for(let v of fx)v.l-=dt;fx=fx.filter(v=>v.l>0);
 if(!P.endless&&wave===35&&boss&&boss.i===58&&boss.hp<=0){
  boss=addMob(59,undefined,undefined,205);boss.shield=1.05;hazes=[];shots=shots.filter(s=>!s.enemy);
  toast('公主：天黑了，德林。小心暗星！')
 }
 if(P.final&&boss.hp<=0)return ending();
 if(P.hp<=0){
 if(has(3)){relics.splice(relics.indexOf(3),1);P.hp=P.max*.6;P.inv=3;toast('不死鸟 · 重生')}else return finish()
 }
 if(xp>=need&&!(boss&&boss.hp<=0))return levelUp();
 if((boss&&boss.hp<=0)||(!boss&&left<=0))between()
}
// @fortress
// @terrain
// @campaign
// @strike
// @visuals
// @encounters
function light(g,x,y,r,c){let b=g.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,c);b.addColorStop(1,'transparent');g.fillStyle=b;g.fillRect(x-r,y-r,r*2,r*2)}

function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function circle(x,y,r,c,w=0){
 ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,TAU);if(w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}
}
function line(x,y,a,b,c,w){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
function text(s,x,y,n,c='#fff',align='center'){
 ctx.textAlign=align;ctx.font='bold '+n+'px system-ui,sans-serif';ctx.lineWidth=3;ctx.strokeStyle='#09101cce';ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)
}
function sprite(i,x,y,z,flip=1,stretch=1){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(flip,stretch);
 ctx.drawImage(sheet,i%4*256+1,Math.floor(i/4)*256+1,254,254,-z/2,-z*.58,z,z);
 ctx.restore()
}
// @motion
function entity(m){
 let player=m===P,z=player?52:m.z,x=m.x,y=m.y,i=m.i;

 if(player){
 ctx.beginPath();ctx.ellipse(x,y+17,27,13,0,0,TAU);ctx.lineWidth=1.6;ctx.strokeStyle='#57f7dd88';ctx.stroke();
 if(P.bonus.shield&&P.guard<=0)circle(x,y,32,'#5dfed6ac',1.8);
 if(P.inv>0)circle(x,y,29,'#7afaff',1.8);
 rangerBody(x,y)
 }else{
 if(m.wind>0){
 if(i===5){circle(x,y,77,'#ff482431');circle(x,y,77,'#ff734e',2)}
 else line(x,y,x+220*Math.cos(m.dir),y+220*Math.sin(m.dir),'#ff4e4380',18)
 }
 if(i===10&&Math.sin(t*3+m.a)<0||i===37&&m.cd<.48&&dist(P,m)>115)ctx.globalAlpha=.23;
 if(m.wait>0)line(x,y,x+194*Math.cos(m.dir),y+194*Math.sin(m.dir),'#ff7860a0',12);
 if(m.armored)circle(x,y,z*.49,'#78ffff',1.8);
 if(m.haste>0)circle(x,y,z*.46,'#ff8a4e',1.4);
 if(m.elite)circle(x,y,m.z*.52,'#ffb43399',1.35);
 alienBody(m);
 ctx.globalAlpha=1;
 if(m.shield>0&&!m.final){circle(x,y,z*.55,zone.accent+'25');circle(x,y,z*.55,zone.accent,2)}
 if(m.flash>0)circle(x,y,z*.29,'#ffe9bd66');
 if(m.ice>0&&m.i<55)circle(x,y,z*.46,'#71ddff66');
 if(m.hp<m.max&&m!==boss){rect(x-13,y-z*.59,26,3,'#080d17');rect(x-13,y-z*.59,26*m.hp/m.max,2,'#ff6544')}
 }
}
function paintEffect(q){
 let {x,y,c,a,b,z,i}=q,k=q.l/q.d,f=1-k;
 ctx.globalAlpha=Math.min(1,k*1.8);
 if(i==='splat'){for(let j=0;j<9;j++)circle(x+z*.32*Math.cos(j*4),y+z*.25*Math.sin(j*7),z/(5+j),c)}
 if(i==='beam'){line(x,y,a,b,c+'55',z*3);line(x,y,a,b,c,z);line(x,y,a,b,'#ffffee',z*.4)}
 if(i==='num'||i==='text')text(z,x,y-31*f,a?17:13,c);
 if(i==='spark')rect(x+a*f*.38,y+b*f*.38,z*k,z*k,c);
 if(i==='ring'){circle(x,y,z*(1-k*k),c+'25');circle(x,y,z*(1-k*k),c,4*k)}
 ctx.globalAlpha=1
}
function draw(){
 ctx.setTransform(D,0,0,D,0,0);ctx.imageSmoothingEnabled=true;
 ctx.save();ctx.translate(W/2+rand(1)*Math.max(0,shake)*20,H/2+rand(1)*Math.max(0,shake)*20);ctx.scale(S,S);ctx.translate(-cameraX,-cameraY);
 let X=cameraX-W/(2*S),Y=cameraY-H/(2*S);
 paintTerrain();
 for(let q of fx)if(q.i==='splat')paintEffect(q);
 paintSites();
 for(let q of pools)singularity(q);
 for(let q of warnings){circle(q.x,q.y,q.r,'#ff241a44');circle(q.x,q.y,q.r,'#ff5b39',2);circle(q.x,q.y,q.r*(1-q.d/1.3),'#ffad66',3)}
 const visible=mobs.filter(m=>m.x>X-m.z&&m.y>Y-m.z&&m.x<X+W/S+m.z&&m.y<Y+H/S+m.z);
 visible.sort((a,b)=>a.y-b.y);
 for(let m of visible)feet(m);
 feet(P);
 for(let m of visible)entity(m);
 entity(P);
 P.guns.forEach((g,j)=>{
 if(g.i===6){let q=orbit(g,j);light(ctx,q.x,q.y,21,'#22cfff88');line(q.x,q.y,q.x+10*Math.sin(t*1.6+j*2.4),q.y-10*Math.cos(t*1.6+j*2.4),'#85fcff',3);sprite(3,q.x,q.y,34,P.face)}
 if(g.i===4)for(let k=0;k<3;k++){let q=orbit(g,j+k*TAU/7.2);drawOrb(q,g)}
 });
 for(let q of fx)if(q.i!=='splat')paintEffect(q);
 for(let v of accents)drawAccent(v);
 paintTrial();showHazards();fieldDraw();
 for(let s of shots){
 if(s.enemy){circle(s.x,s.y,10,'#ff231b77');circle(s.x,s.y,6,s.c);circle(s.x,s.y,3,'#fff5c1')}
 else tracer(s)
 }
 numbers();ctx.restore();hud()
}
function hud(){
 let compact=W<620,w=compact?W*.32:Math.min(226,W*.25),y=Math.max(14,$('pause').offsetTop+4);
 if(P.hp<P.max*.25||shake>.1){
 let grad=ctx.createRadialGradient(W/2,H/2,H*.22,W/2,H/2,Math.hypot(W,H)*.5);grad.addColorStop(0,'transparent');grad.addColorStop(1,'#ff311c88');rect(0,0,W,H,grad)
 }
 rect(12,y-3,w+10,48,'#060d16ce');rect(17,y+2,w,16,'#632c2b');rect(17,y+2,w*P.hp/P.max,16,'#e7533c');
 text(Math.max(0,Math.ceil(P.hp))+' / '+P.max,17+w*.5,y+15,12);rect(17,y+22,w,4,'#384456');rect(17,y+22,w*Math.min(xp/need,1),4,'#4ceaf5');text('LV.'+level,17,y+40,11,'#98edff','left');text(kills+' 击杀',17+w,y+40,11,'#ffbf7a','right');
 let cx=compact?W*.56:W/2;
 text(P.wager!=null?risks[P.wager]:waveTitle(),cx,y+12,14,P.wager!=null?'#ff9077':'#ffbb75');text(boss?'首领战':P.advance?'首领 '+Math.ceil(P.advance-t)+'s':left>0?'0'+Math.floor(Math.ceil(left)/60)+':'+String(Math.ceil(left)%60).padStart(2,0):'击败首领',cx,y+37,21);
 text('⚙ '+parts,W-66,y+20,compact?13:17,'#9cf3ff','right');
 if(boss&&boss.hp>0){let w=Math.min(280,W*.58);rect(W/2-w/2,y+64,w,7,'#311422');rect(W/2-w/2,y+64,w*boss.hp/boss.max,7,'#ff453a');text(P.final?'星蚀女皇 · '+boss.phaseNo+' / 3'+(boss.shield>0?'  护盾':''):(boss.big?'大首领':'小首领')+' · '+enemies[boss.i][0]+(boss.shield>0?'  护盾':''),W/2,y+60,12)}
 if(streak>4)text(streak+' 连斩',W-18,y+(boss&&compact?94:62),17,'#ffc044','right');
 if(fever>0){text('狂热 '+fever.toFixed(1),W-18,y+(boss&&compact?115:83),14,'#ff7b35','right');rect(0,H-4,W*fever/(has(2)?7:4),4,'#ff813c')}
 let [dx,dy]=dashPos(),jx=joy?joy.x:W-dx,jy=joy?joy.y:dy;
 const px=W/2+(P.x-cameraX)*S,py=H/2+(P.y-cameraY)*S;
 ctx.globalAlpha=Math.hypot(px-jx,py-jy)<77?.21:1;
 circle(jx,jy,46,'#020d1a52');circle(jx,jy,46,'#d6eafa57',2);circle(jx+40*((joy&&joy.dx)||0),jy+40*((joy&&joy.dy)||0),20,'#afcde16b');
 ctx.globalAlpha=Math.hypot(px-dx,py-dy)<69?.27:1;
 circle(dx,dy,35,'#08121dc7');circle(dx,dy,35,P.cool>0?'#8094a5':'#fd984e',2.5);
 text(P.cool>0?P.cool.toFixed(1):'闪避',dx,dy+5,15,P.cool>0?'#bed3df':'#ffad65');
 ctx.globalAlpha=1;goalMeter();radar(y);trialHUD();
 if(!P.endless&&t<4.8&&(wave===1||wave===11||wave===21||wave===31||P.final)){
  text(zone.signal,W/2,H*.68,Math.min(14,W/(zone.signal.length+3)),'#fff3be')
 }
 if(t<3&&wave===1&&!P.endless)text('拖动移动  ·  自动开火  ·  无限弹药',W/2,H*.75,13,'#ffefa1')
 if(t<2&&(wave>1||P.endless)&&!P.final)text(wave%5?waveTitle():enemies[gateID()][0]+'来袭',W/2,H*.33,24,'#ffb56d')
}
function frame(now){
 changeScore();
 if(state==='run'){
 let delta=Math.min(.08,Math.max(0,(now-last)/1000));last=now;
 while(delta>0&&state==='run'){let step=Math.min(.016,delta);update(step);delta-=step}
 draw()
 }
 requestAnimationFrame(frame)
}
function boot(){
 if(!artwork.every(img=>img.naturalWidth>0)){
  $('boot').textContent='角色图片加载失败，请刷新重试。';
  return;
 }
 home();
 $('boot').hidden=true;
 if(document.body.hasAttribute('data-quickplay'))launch();
 requestAnimationFrame(frame)
}
const artwork=[$('fauna'),$('gates'),sheet,heroAtlas,mobAtlas,bossAtlas,$('slashFrames'),$('endFrames'),$('arenas'),$('extraMaps')];
Promise.all(artwork.map(img=>img.complete?true:new Promise(done=>{
 img.addEventListener('load',done,{once:true});
 img.addEventListener('error',done,{once:true})
}))).then(boot);
