// A pair must actually fire from both hands before triggering. No support-slot procs.
const handArts={
 '近战近战':['裂阵','环形震击与短暂定身'],
 '近战远程':['追锋','沿目标方向发射三道剑芒'],
 '近战法杖':['霜刃','冻结身边敌人'],
 '近战术器':['折影','将附近敌人聚到目标处'],
 '远程远程':['星雨','目标周围放射八枚星矢'],
 '远程法杖':['雷羽','向至多四个目标放电'],
 '远程术器':['燃轨','目标脚下留下火域'],
 '法杖法杖':['蚀月','群体易伤 18%，持续 3 秒'],
 '法杖术器':['回响','提前回复主动技能 0.65 秒'],
 '术器术器':['引潮','放出引力场牵引敌群']
};
function handArt(a,b){
 if(a==null||b==null)return null;
 const x=kindName(a),y=kindName(b);
 return handArts[x+y]||handArts[y+x]
}
function linkHint(ids){
 const entry=handArt(ids[0],ids[1]);
 return entry?'<div class="twinHint"><b>双持 · '+entry[0]+'</b>　'+entry[1]+'<small>双手各攻击一次触发，冷却 3 秒</small></div>':''
}
function handStrike(j,m){
 const x=P.guns[0]?.i,y=P.guns[1]?.i,art=handArt(x,y);
 if(!art)return;
 const key=x*64+y;
 if(P.handKey!==key){P.handKey=key;P.handMask=0}
 P.handMask|=1<<j;
 if(P.handMask!==3||elapsed<(P.handReady||0))return;
 P.handMask=0;P.handReady=elapsed+3;
 const c=weapons[y][3],n=26+6*(P.guns[0].l+P.guns[1].l),a=Math.atan2(m.y-P.y,m.x-P.x);
 effect('text',P.x,P.y-52,c,.75,art[0]);
 switch(art[0]){
  case '裂阵':flare(22,P,143,c,a,.34);area(P,143,n,c,.42);break;
  case '追锋':for(let k=-1;k<=1;k++)sparkShot(8,P,a+k*.32,c,n*.76,2);break;
  case '霜刃':flare(17,P,159,c,0,.42);area(P,159,n*.75,c,.92);break;
  case '折影':flare(23,m,124,c,a,.41);for(const v of mobs)if(v!==boss&&dist(v,m)<124){v.x+=(m.x-v.x)*.45;v.y+=(m.y-v.y)*.45}area(m,85,n,c);break;
  case '星雨':for(let k=0;k<8;k++)sparkShot(33,m,k*PI/4,c,n*.52,0);break;
  case '雷羽':{let r=P;const seen=new Set();for(let k=0;k<4;k++){const v=nearest(r,seen);if(!v)break;seen.add(v);discharge(r,v);hit(v,n,c);r=v}break}
  case '蚀月':for(const v of mobs)if(dist(m,v)<128){v.moon=t+3;v.expose=Math.max(v.expose||0,.18)}flare(21,m,128,c,0,.45);break;
  case '回响':squadClock.cool=Math.max(0,squadClock.cool-.65);flare(39,P,92,c,0,.42);area(m,81,n,c);break;
  default:if(pools.length<22)pools.push({x:m.x,y:m.y,r:105,d:1.38,cd:0,n:n*.18,c,fire:art[0]==='燃轨',gravity:2.2})
 }
}
const cooldownTempo=()=>P.ally?.id===3?1.14+.02*P.ally.lv:1;
function teamBonus(){
 const a=P.ally;
 return a?[('每 9 秒回复 '+(2+a.lv)+' 生命'),('护盾冷却 '+(19-a.lv)+' 秒'),('全队武器增伤 '+(9+a.lv)+'%'),('主动、闪避冷却回复加快 '+(14+a.lv*2)+'%'),('近敌易伤 '+(13+a.lv*2)+'%')][a.id]:''
}
function onWeaponAction(g,j,m,a){
 if(g.cd<=0)return;
 const i=g.i;
 if(i!==8||a)sfx('arm'+i,a?.19:j<2?.38:.23,a?.15:.082,1+rankOf(i)*.035);
 if(a){
  g.signal=t;g.direction=Math.atan2(m.y-a.y,m.x-a.x);
  if(i===6)flare(6,a,33,weapons[i][3],g.direction,.19)
 }else if(j<2)handStrike(j,m)
}
