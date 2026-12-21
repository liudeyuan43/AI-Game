"""Run with Python and Playwright from the project root after building the APK."""
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
from mimetypes import guess_type
import re
z=ZipFile(__import__('sys').argv[1])
files={name[7:]:z.read(name) for name in z.namelist() if name.startswith('assets/')}
# Expose the engine to the tests in a loopback-only server.
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
class AssetHandler(BaseHTTPRequestHandler):
 def do_GET(self):
  name=urlparse(self.path).path[1:]
  if name not in files:
   self.send_error(404);return
  data=files[name]
  if name.endswith('.js'):
   data=data.removeprefix(b'(function(){\n').removesuffix(b'\n})();')
  self.send_response(200)
  self.send_header('Content-Type',guess_type(name)[0])
  self.send_header('Content-Length',str(len(data)))
  self.end_headers()
  self.wfile.write(data)
 def log_message(self,*args):pass
httpd=ThreadingHTTPServer(('127.0.0.1',0),AssetHandler)
Thread(target=httpd.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('shutil').which('chromium'))
 a=b.new_page(**p.devices['Pixel 7'])
 err=[]
 a.on('pageerror',lambda e:err.append(e))
 a.add_init_script('(()=>{let n=90; Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})()')
 a.goto(f"http://127.0.0.1:{httpd.server_port}/index.html",timeout=90000)
 a.locator('#start').wait_for()
 a.wait_for_function("document.getElementById('boot').hidden")
 # Fixed 60 Hz input. Measures JS and draw submission, not physical display FPS.
 print(a.evaluate("""()=>{
  meta.sound=meta.music=false;ledger.cleared=5;meta.hired[2]=true;meta.pilot=2;startRun();
  if(P.role!==2)throw Error('pilot');
  wave=16;newWave();mobs=[];P.advance=0;need=1e8;P.hp=P.max=1e7;
  spawn=1e4;P.surgeAt=1e5;nextBackup=999;P.rate=2.3;
  P.guns=[{i:8,l:5,cd:.02},{i:9,l:4,cd:.1}];
  for(let i=0;i<60;i++){
   const a=i*2.4,r=38+1.8*i;
   let m=addMob(wild[0],P.x+Math.cos(a)*r,P.y+Math.sin(a)*r);
   m.hp=m.max=1e7;m.v=0;m.cd=1000;m.i=0
  }
  const base=update,fireBase=fire;
  let calls=0,attacks=[0,0];
  update=dt=>{calls++;base(dt)};window.requestAnimationFrame=()=>0;
  fire=(g,j,v,a)=>{fireBase(g,j,v,a);if(!a&&g.cd>0)attacks[j]++};
  // Rewind between samples so the third measurement cannot run into a later event.
  snapshot();const scene=JSON.stringify(meta.run);
  const run=(ids,party)=>{
   meta.run=JSON.parse(scene);restoreRun();resume();nextBackup=999;
   P.guns=ids.map(i=>({i,l:5,cd:.01}));P.hp=P.max;swing=null;shots=[];
   P.ally=party?{id:2,x:P.x,y:P.y,lv:5,clock:0,guns:[16,17,25,27].map(i=>({i,l:3,cd:.2}))}:null;
   syncSkills(false);pools=[];fx=[];accents=[];calls=0;attacks=[0,0];const times=[];
   for(let j=0;j<615;j++){
    if(j%60===0)for(let k=0;k<60;k++){
     const a=k*2.4+j*.01,r=38+1.8*k;
     mobs[k].x=P.x+Math.cos(a)*r;mobs[k].y=P.y+Math.sin(a)*r
    }
    const begin=performance.now();frame(last+1000/60);
    if(j>=15)times.push(performance.now()-begin);
    if(state!=='run')throw Error(state)
   }
   if(attacks.some(n=>n<5))throw Error('Missing hand attacks');
   times.sort((a,b)=>a-b);
   return {party,screen:[canvas.width,canvas.height],ids,attacks,quality,calls,mobs:mobs.length,median:times[300],p95:times[569],worst:times[599],framesAboveBudget:times.filter(n=>n>1000/60).length}
  };
  const report=[run([8,9],false),run([8,9],true),run([14,8],true)];state='qa';return report
 }"""))
 assert not err,err
 b.close();httpd.shutdown()
