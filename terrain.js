const zones=[
 {name:'赤砂着陆场',w:834,h:556,accent:'#ff9c48',cut:62,signal:'公主的求救信号来自蚀星地下。穿过空港，找到入口。'},
 {name:'荧晶地窟',w:738,h:492,accent:'#4bf6da',cut:154,signal:'“德林，蓝色晶簇能传声。沿着我的声音往下走。”'},
 {name:'熔血巢心',w:678,h:452,accent:'#ff6363',cut:103,signal:'“我正在从里面破解封印。穿过熔池，就能找到我的星图。”'},
 {name:'逆时星库',w:720,h:480,accent:'#ffc460',cut:145,signal:'“看见金色星盘了吗？攒够 19000 分就能打开王座。”',extra:true,cell:0},
 {name:'星蚀王座',cell:3,w:567,h:378,accent:'#d9a1ff',cut:112,signal:'“最后一层交给我。它的眼睛睁开时，就是机会。”'}
,{name:'极夜冰湖',w:754,h:503,accent:'#8cddff',cut:106,extra:true,cell:1},
 {name:'废星船坞',w:798,h:532,accent:'#ff7858',cut:65,extra:true,cell:2},
 {name:'幽沼遗迹',w:671,h:447,accent:'#b0ff6d',cut:139,extra:true,cell:3}
];
// Enlarge each arena while retaining the original crop and keeping the canvas under 3k.
for(const z of zones){z.w=Math.round(z.w*1.35);z.h=Math.round(z.h*1.35);z.cut=Math.round(z.cut*1.22)}
let zone=zones[0],terrainId=-1,cameraX=0,cameraY=0;
const terrain=document.createElement('canvas');
function mapScale(){
 S=Math.max(clamp(Math.min(W,H)/430,.66,2.5),W/(zone.w*2-14),H/(zone.h*2-14))
}
function constrainCamera(){
 const dx=Math.max(0,zone.w-W/(2*S)-6),dy=Math.max(0,zone.h-H/(2*S)-6);
 cameraX=clamp(P.x,-dx,dx);cameraY=clamp(P.y,-dy,dy)
}
function manualAngle(){
 return Math.atan2(aim.y-H/2-(P.y-cameraY)*S,aim.x-W/2-(P.x-cameraX)*S)
}
// Use the very same clipped corners for the illuminated rim, dash and enemy bounds.
function shape(z){
 return {u:z.w-108,v:z.h-94,c:z.cut}
}
function keepInside(p){
 const {u,v,c}=zone.rim;
 const margin=p===P?19:p.z*.29;
 const dx=Math.min(u-margin,Math.abs(p.x)),dy=Math.min(v-margin,Math.abs(p.y));
 const extra=Math.max(0,dx+dy-(u+v-c-margin*Math.SQRT2))*.5;
 p.x=Math.sign(p.x)*(dx-extra);p.y=Math.sign(p.y)*(dy-extra)
}
function chooseSpawn(r,size){
 let pt={x:0,y:0,z:size};
 for(let k=0;k<12;k++){
  let a=rand(TAU),x=Math.cos(a),y=Math.sin(a);
  let length=r||Math.min((W/S*.5+36)/Math.abs(x),(H/S*.5+36)/Math.abs(y));
  pt.x=P.x+x*length;pt.y=P.y+y*length;keepInside(pt);
  if(dist(pt,P)>Math.min(181,length*.86))return pt
 }
 pt.x=P.x>0?-zone.rim.u:zone.rim.u;pt.y=rand(zone.rim.v*1.6)-zone.rim.v*.8;
 keepInside(pt);return pt
}
// The map is static. Move its compositor layer with the exact same camera as the actors.
terrain.id='ground';
terrain.style.cssText='pointer-events:none;transform-origin:0 0;will-change:transform;inset:0 auto auto 0;width:auto;height:auto';
canvas.before(terrain);
let lastMapTransform='';
function moveTerrain(dx,dy){
 const matrix='matrix('+S+',0,0,'+S+','+(dx-zone.w*S)+','+(dy-zone.h*S)+')';
 if(matrix!==lastMapTransform)terrain.style.transform=lastMapTransform=matrix
}
function loadTerrain(id){
 zone=zones[id];mapScale();zone.rim=shape(zone);
 if(terrainId===id)return;
 terrainId=id;
 const {w,h,accent,rim:{u,v,c}}=zone;
 terrain.width=w*2;terrain.height=h*2;
 const g=terrain.getContext('2d'),source=$(zone.extra?'extraMaps':'arenas'),cell=zone.cell==null?id:zone.cell;
 g.drawImage(source,(cell%2)*768+3,Math.floor(cell/2)*512+3,762,506,0,0,w*2,h*2);
 g.translate(w,h);
 // Riveted paths connect the two facilities.
 const sites=landmarkSites(id,zone);
 g.save();g.rotate(Math.atan2(sites[0].y,sites[0].x));
 const length=Math.hypot(sites[0].x,sites[0].y);
 for(let k=-length*1.15+20;k<length-30;k+=46){
  for(const side of [-1,1]){
   g.fillStyle='#08111c66';g.fillRect(k,side*32,37,5);
   g.fillStyle=accent+'60';g.fillRect(k,side*32+1,20,2)
  }
 }
 g.restore();platform(g,sites[0],false);platform(g,sites[1],true);
 let corners=[[-u+c,-v],[u-c,-v],[u,-v+c],[u,v-c],[u-c,v],[-u+c,v],[-u,v-c],[-u,-v+c]];
 g.beginPath();g.rect(-w,-h,w*2,h*2);g.moveTo(...corners[0]);
 for(let p of corners)g.lineTo(...p);g.closePath();
 g.fillStyle='#05091846';g.fill('evenodd');
 g.beginPath();g.moveTo(...corners[0]);for(let p of corners)g.lineTo(...p);g.closePath();
 g.strokeStyle='#080914dd';g.lineWidth=15;g.stroke();
 g.strokeStyle=accent+'9c';g.lineWidth=5;g.shadowColor=accent;g.shadowBlur=21;g.stroke();
 g.strokeStyle=accent;g.lineWidth=2;g.setLineDash([32,5,5,5]);g.stroke();g.setLineDash([]);
 g.shadowBlur=0;
 for(let j=0;j<8;j++){
  let [x,y]=corners[j],[a,b]=corners[(j+1)%8],n=Math.ceil(Math.hypot(a-x,b-y)/138);
  for(let k=0;k<n;k++){
   const px=x+(a-x)*k/n,py=y+(b-y)*k/n;
   g.save();g.translate(px,py);g.rotate(Math.atan2(b-y,a-x));
   g.fillStyle='#0f1223';g.fillRect(-14,-8,28,16);
   g.fillStyle=accent;g.fillRect(-9,-2,18,4);g.restore();
   light(g,px,py,47,accent+'53')
  }
 }
}
function paintTerrain(){
 const accent=zone.accent;
 for(let j=0;j<(quality?36:98);j++){
  let x=Math.cos(j*417)*zone.w+9*Math.sin(t*1.4+j),y=zone.h-((j*177+t*(12+j%9))%(zone.h*2));
  if(Math.abs(x-cameraX)>W/(S*2)||Math.abs(y-cameraY)>H/(S*2))continue;
  ctx.globalAlpha=.34+.29*Math.sin(t*1.97+j);rect(x,y,j%3+1,2,accent)
 }
 ctx.globalAlpha=1
}
