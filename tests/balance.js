(mode)=>{
 const data=[];
 meta.sound=meta.music=false;
 for(const waveNo of [11,21,25,31]){
  rig.wear=[3,4,5];rig.amp.fill(8);rig.items.fill(3);legacy[0]=7;
  startRun();wave=waveNo;tier=Math.floor((wave-1)/10)*3+((wave-1)%10>=5?1:0);
  level=42;need=1e5;P.guns=[0,1,2,4,6,8].map(i=>({i,l:5,cd:0}));
  P.deck=[0,1,2,3,4,5,6,7,8];P.legends=[1,2];P.hp=P.max=420;P.regen=21;P.speed=210;P.crit=.85;P.rate=3.5;P.atk=4.1;
  relics=[1,2,4,7];syncSkills(false);newWave();
  let low=P.max;
  for(let j=0;j<1800&&state==='run';j++){
   if(mode==='move'){
    let a=elapsed*1.35;joy={dx:Math.cos(a),dy:Math.sin(a)};
    if(P.cool<=0&&hazes.some(h=>h.life<.25&&dist(P,h)<h.r))dash()
   }
   update(.033);low=Math.min(low,P.hp)
  }
  data.push([wave,Math.round(t),state,Math.round(100*low/P.max),kills]);
 }
 state='qa';return data
}
