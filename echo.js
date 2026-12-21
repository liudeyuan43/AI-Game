// Persistent death milestones affect the next run, not an in-progress save.
const echoes=[
 [1,7,'不屈','初始生命 +10'],
 [2,4,'破甲','对精英额外造成 12% 伤害'],
 [3,0,'行囊','开局多带 10 零件'],
 [5,6,'轻身','初始移速 +8'],
 [8,1,'穿隙','闪避穿过重击预警，回复 3 生命'],
 [12,5,'猎首','对首领额外造成 8% 伤害'],
 [16,3,'先手','每波主动技能首次释放，冷却缩短 25%'],
 [20,2,'余烬','每局首次低于 25% 生命时，获得 2 秒保护']
];
function recordFall(retreat){
 if(retreat||P.hp>0||kills<1)return '';
 const n=meta.falls=(meta.falls||0)+1;
 const found=echoes.find(e=>e[0]===n),next=echoes.find(e=>e[0]>n);
 return '<div class="echoAward">'+talentIcon(12+(found?found[1]:2))+'<span>第 '+n+' 次阵亡 · 下局资源 ×'+(1+Math.min(n,10)/10).toFixed(1)+' · '+(n<=25?'永久伤害 +0.5%':'额外晶核 +5')+'<small>'+
  (found?'觉醒「'+found[2]+'」'+found[3]:next?'再阵亡 '+(next[0]-n)+' 次解锁「'+next[2]+'」':'觉醒已全部收集')+'</small></span></div>'
}
function echoBook(back){
 const n=meta.falls||0;
 show(heading('余烬传承')+'<p>阵亡 '+n+' 次　资源 ×'+(1+Math.min(n,10)/10).toFixed(1)+'　永久伤害 +'+Math.min(25,n)*.5+'%</p><small>每次有效阵亡使后续对局的金币、战斗零件、结算晶核及晶砂提高 10%，10 次达到双倍。装备掉率不受影响。有击杀的阵亡才计入，撤离、保存、战斗中复活都不计入。第 26 次起改为额外获得 5 晶核。觉醒从下局生效，可同时叠加。</small>'+
 echoes.map(([need,id,name,desc])=>'<div class="echoAward '+(n<need?'dim':'')+'">'+talentIcon(12+id)+'<span>'+name+' · '+(n>=need?'已觉醒':'阵亡 '+need+' 次')+'<small>'+desc+'</small></span></div>').join(''));
 on('close',back)
}
function beginEcho(){
 P.echo=meta.falls||0;
 P.atk+=Math.min(P.echo,25)*.005;
 if(P.echo>=1)P.max+=10;
 if(P.echo>=3)parts+=10;
 if(P.echo>=5)P.speed+=8;
 P.hp=P.max
}
