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
 a.on('pageerror',lambda e:[err.append(e),print(e)])
 a.add_init_script('(()=>{let n=90; Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})()')
 a.goto(f"http://127.0.0.1:{httpd.server_port}/index.html",timeout=90000)
 a.locator('#start').wait_for()
 a.wait_for_function("document.getElementById('boot').hidden")
 def ev(code):return a.evaluate('()=>{'+code+'}')
 def snap(name):
  if __import__('os').getenv('SHOTS'):
   a.screenshot(path='/dev/shm/'+name+'200.png',scale='css',timeout=100000)
 assert ev("""meta.sound=meta.music=false;ledger.cleared=5;ledger.cards=cards.map((_,i)=>i);meta.hired[2]=true;meta.pilot=2;ledger.arms=weapons.map((_,i)=>i);home();
 $('kits').click();$('take14').click();$('hand1').click();$('take8').click();
 return buildFor(2).pair.join()==='14,8'&&$('fitTwin')&&new Set(weapons.map((_,i)=>modelIcon(i))).size===40"""),err
 snap('hands')
 assert ev("""$('done').click();$('start').click();pause();$('myDeck').click();
 return !P.deck.length&&!P.dual&&!document.querySelector('.comboRow')&&!!document.querySelector('.cardEmpty')"""),err
 snap('empty')
 assert ev("""$('duo').click();if(document.querySelector('[id^=dCard]'))return false;
 $('close').click();$('close').click();$('resume').click();
 mobs=[];state='qa';P.x=P.y=cameraX=cameraY=0;P.upper=.92;P.lower=.92;t=5;P.surgeAt=100;spawn=50;
 for(let j=0;j<11;j++){let a=j*.57,d=84+j*6;const m=addMob(wild[0],Math.cos(a)*d,Math.sin(a)*d);m.hp=m.max=1e6;m.cd=50;m.v=0}
 const a=mobs[1];fire(P.guns[0],0,a);fire(P.guns[1],1,a);
 if(!swing||swing.j!==1||!shots.some(s=>s.kind===14))return false;
 for(let j=0;j<14;j++)update(1/60);$('toast').hidden=true;draw();return grips[0].i===14&&grips[1].i===8&&swing.struck.size>0"""),err
 snap('twin')
 assert ev("""state='run';pause();$('statsPanel').click();giveGun(9);profileSheet(true);$('leftHand').click();$('main2').click();
 if(P.guns.map(g=>g.i).join()!=='14,9,8')return false;
 $('main2').click();return P.guns.map(g=>g.i).join()==='14,8,9'"""),err
 snap('swap')
 assert ev("""$('close').click();$('saveQuit').click();$('start').click();
 if(state!=='ready'||P.guns[0].i!==14||P.guns[1].i!==8||P.deck.length)return false;
 $('resume').click();state='qa';levelUp();if($('myDeck')||document.querySelector('.collect'))return false;
 $('pick0').click();state='qa';return !P.deck.length"""),err
 print('Twin equipment, draw, hits, slot switches, suspend and empty deck OK')
 print('Drops per 10,000 rolls',ev("""const counts=[];
 for(const m of [{i:0},{i:46,elite:true},{i:55},{i:60}]){
  let n=0;
  for(let j=0;j<10000;j++){
   P.cardWave=false;P.deck=[];P.dual=null;syncDeck();rollCard(m);
   if(P.deck.length){n++;for(let k=0;k<5;k++)rollCard(m);if(P.deck.length!==1)throw Error('cap')}
  }counts.push(n)
 }
 if(counts[0]<1||counts[0]>27||counts[1]<80||counts[1]>215||counts[2]<3800||counts[2]>4200||counts[3]<6300||counts[3]>6700)throw Error(counts);
 return counts"""))
 assert ev("""P.deck=[];P.dual=null;P.cardWave=false;syncDeck();
 for(let j=0;j<100&&!P.cardWave;j++)rollCard({i:60});
 const id=P.deck[0];snapshot();home();restoreRun();if(!P.cardWave||P.deck.length!==1||!owned(id))return false;
 takeCard((id+1)%20);state='run';pause();$('myDeck').click();$('duo').click();return document.querySelectorAll('[id^=dCard]').length===2"""),err
 snap('twocards')
 assert ev("""delete meta.run;home();startRun();state='qa';
 if(P.deck.length||P.dual||P.cardWave||Object.keys(P.bonus).length)return false;
 for(let j=0;j<40;j++){
  P.guns=[{i:j,l:1,cd:0},{i:(j+1)%40,l:1,cd:0}];P.guns.forEach(g=>levels['w'+g.i]=12);
  swing=null;shots=[];accents=[];mobs=[];
  const m=addMob(wild[0],P.x+60,P.y);m.hp=m.max=1e5;
  P.guns.forEach((g,k)=>fire(g,k,m));stepSwing(.075);t+=.075;draw();
  if(grips.some(h=>!Number.isFinite(h.hx+h.hy+h.angle+h.length)||h.q!==3))return false
 }return true"""),err
 assert not err,err
 print('Drops, pickup cap, checkpoint, fresh run and all dual poses OK')
 b.close();httpd.shutdown()
