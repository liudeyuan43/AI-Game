"""Run with Python and Playwright from the project root after building the APK."""
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
from mimetypes import guess_type
import re
z=ZipFile((__import__('sys').argv[1:]+['AshenFront-1.10.0-Full.apk'])[0])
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
 def ev(code):return a.evaluate('()=>{'+code+'}')
 def snap(name):
  if __import__('os').getenv('SHOTS'):
   a.screenshot(path='/dev/shm/'+name+'194.png',scale='css',timeout=100000)
 print('boot',err)
 ev("meta.music=meta.sound=false;startRun();state='qa'")
 assert ev("""const base=populations.slice(0,4).flat(2);
 if(new Set(base).size!==55||base.length!==55)return false;
 let last=null;
 for(let r=0;r<80;r++){
  beginJourney();if(last&&(P.weather[0]===last[0]||P.lead===last[1]))throw Error("repeat");
  last=[P.weather[0],P.lead];P.habitat=null;
  for(wave=1;wave<=40;wave++){
   P.location=zoneForWave(wave);populateZone();
   if(!wild.length||wild.some(i=>!populations[P.location][0].includes(i)))return false;
   if(wave%10===0&&new Set([...wild,...rare,...champions]).size!==populations[P.location].flat().length)return false;
   const row=JSON.stringify(P.habitat);populateZone();if(JSON.stringify(P.habitat)!==row)return false
  }
 }return true""")
 print('80 starts, four disjoint populations and region persistence OK')
 assert ev("""delete meta.run;home();ledger.high=500;ledger.cleared=5;ledger.cards=[0,1,2,3,4,5,6,7];ledger.events=[0,1];meta.falls=5;legacy.fill(7);meta.hired.fill(true);
 for(let r=0;r<6;r++){
  meta.pilot=r;
  delete meta.run;home();
  buildFor(r).pair=[r+9,r];startRun();state='qa';draw();
  if(P.role!==r||P.guns[0].i!==r+9)return false
 }
 meta.pilot=0;startRun();state='qa';P.rate=1;P.atk=1;P.hp=P.max=99999;
 for(let i=0;i<40;i++){
  for(let l of [0,5,10,12]){
   levels['w'+i]=l;P.guns=[{i,cd:0,l:2}];P.links=[];swing=null;shots=[];pools=[];fx=[];accents=[];
   mobs=[];const m=addMob(0,P.x+65,P.y);m.hp=m.max=100000;
   t=.01;fire(P.guns[0],0,m);
   for(let v=0;v<12;v++){update(.025);if(v===3&&l===12)draw()}
   if(!Number.isFinite(m.hp)||m.hp===100000&&i!==4)throw Error('damage '+i+' '+l)
  }
 }
 return true""")
 print('six roles and 160 weapon stages OK')
 ev("""P.guns=[{i:8,l:5,cd:0}];wave=30;newWave();state='qa';mobs=[];P.advance=0;
 for(let i=55;i<65;i++){boss=addMob(i,P.x+10,P.y-140);t+=.7;draw();mobs=[]}
 boss=addMob(62,P.x+30,P.y-142);t+=.6;draw()""")
 snap('boss')
 assert ev("""P.wounded=false;boss.hp=1;boss.shield=0;boss.counter=true;hit(boss,10000,'#fff');
 if(!ledger.history.clean||!ledger.history.single)return false;
 return true""")
 print('boss portraits, hidden triggers OK')
 assert not err,err
 b.close();httpd.shutdown()
