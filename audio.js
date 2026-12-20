// Use pre-rendered local samples. Fetching file URLs from Android WebView is unnecessary.
const bank=/* @soundbank */{};
const audioBuffers={},pendingAudio={},soundTimes={},offsets={};
const tracks=['orbit','cavern','alarm','hearth'];
let song=null,fxBus,musicBus,previousMix='',minimize=false,duckAt=-1;
function readClip(name){
 if(audioBuffers[name])return Promise.resolve(audioBuffers[name]);
 if(pendingAudio[name])return pendingAudio[name];
 pendingAudio[name]=new Promise((resolve,reject)=>{
  const b=atob(bank[name]),data=new Uint8Array(b.length);
  for(let k=0;k<b.length;k++)data[k]=b.charCodeAt(k);
  ac.decodeAudioData(data.buffer,buf=>{audioBuffers[name]=buf;resolve(buf)},reject)
 }).catch(()=>null);
 return pendingAudio[name]
}
function activateAudio(){
 try{
  if(!ac){
   const Ctx=window.AudioContext||window.webkitAudioContext;
   if(!Ctx)return;
   ac=new Ctx({latencyHint:'interactive'});
   const comp=ac.createDynamicsCompressor();comp.threshold.value=-13;comp.knee.value=10;comp.ratio.value=5;
   comp.attack.value=.003;comp.release.value=.16;comp.connect(ac.destination);
   fxBus=ac.createGain();fxBus.connect(comp);
   musicBus=ac.createGain();musicBus.connect(comp);
   for(const key in bank)if(!tracks.includes(key))readClip(key)
  }
  if(ac.state!=='running')ac.resume().catch(()=>{});
 }catch(error){}
}
function sfx(name,vol=.3,interval=.074,pitch=1){
 if(!ac||ac.state!=='running'||!meta.sound||!audioBuffers[name]||minimize)return;
 const time=ac.currentTime;
 if(time-(soundTimes[name]||-2)<interval)return;
 soundTimes[name]=time;
 const src=ac.createBufferSource(),g=ac.createGain();
 src.buffer=audioBuffers[name];src.playbackRate.value=pitch*(.952+Math.random()*.096);
 g.gain.value=vol;src.connect(g);g.connect(fxBus);src.start();
 if((name==='blast'||name==='break'||name==='reward')&&time-duckAt>.36){
  duckAt=time;
  musicBus.gain.cancelScheduledValues(time);
  musicBus.gain.setTargetAtTime(.54,time,.026);
  musicBus.gain.setTargetAtTime(1,time+.2,.16)
 }
}
function changeScore(){
 if(!ac||!fxBus)return;
 const fighting=state==='run',tender=['story','choice','album','prize'].includes(state);
 const scene=tender?'hearth':fighting?(boss||outpost&&outpost.hold?'alarm':(P.location%2===0?'orbit':'cavern')):'';
 const name=!meta.music||minimize?'':scene;
 const tag=name+'|'+meta.sound+'|'+minimize;
 if(tag===previousMix)return;
 previousMix=tag;
 const now=ac.currentTime;
 fxBus.gain.setTargetAtTime(meta.sound&&!minimize?1:0,now,.008);
 if(song&&song.name===name)return;
 if(song){
  const fade=minimize||!meta.music?.045:.23;
  const g=song.gain.gain;g.cancelScheduledValues(now);g.setTargetAtTime(0,now,fade/4);
  offsets[song.name]=(now-song.start)%song.src.buffer.duration;
  song.src.stop(now+fade);song=null
 }
 if(!name)return;
 readClip(name).then(buf=>{
  if(!buf||previousMix!==tag||song||minimize)return;
  const src=ac.createBufferSource(),gain=ac.createGain(),start=ac.currentTime;
  src.buffer=buf;src.loop=true;src.connect(gain);gain.connect(musicBus);
  const volume=name==='hearth'?.47:name==='alarm'?.272:.245;
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(volume,start+.32);
  const at=offsets[name]||0;src.start(start,at);
  song={name,src,gain,start:start-at}
 })
}
function silenceApp(){
 minimize=true;
 if(state==='run')pause();
 changeScore();
 if(ac&&ac.state==='running')ac.suspend().catch(()=>{})
}
function showApp(){minimize=false;if(ac&&ac.state==='suspended')ac.resume().catch(()=>{})}
document.addEventListener('pointerdown',()=>{minimize=false;activateAudio()},{passive:true});
document.addEventListener('keydown',activateAudio);
document.addEventListener('visibilitychange',()=>document.hidden?silenceApp():showApp());
addEventListener('blur',silenceApp);addEventListener('focus',showApp);
addEventListener('pageshow',showApp);
function toggleMusic(){
 meta.music=!meta.music;save();changeScore();
 if($('musicToggle'))$('musicToggle').textContent=meta.music?'音乐 开':'音乐 关'
}
