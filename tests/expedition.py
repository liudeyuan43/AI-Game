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
 a.on('pageerror',lambda e:[err.append(e),print(e)])
 a.add_init_script('(()=>{let n=90; Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})()')
 a.goto(f"http://127.0.0.1:{httpd.server_port}/index.html",timeout=90000)
 a.locator('#start').wait_for()
 a.wait_for_function("document.getElementById('boot').hidden")
 def ev(code):return a.evaluate('()=>{'+code+'}')
 def snap(name):
  if __import__('os').getenv('SHOTS'):
   a.screenshot(path='/dev/shm/'+name+'196.png',scale='css',timeout=100000)
 print('boot',err)
 assert ev("""meta.money=9999;meta.music=meta.sound=false;meta.hired.fill(true);checkRoster();
 if(gates().slice(1).some(Boolean))return false;
 ledger.high=500;ledger.cleared=5;ledger.events=[1,2];ledger.cards=[1,2,3,4,5,6,7,8];
 for(let i=1;i<=3;i++){roster(i);$('hire').click()}
 meta.falls=4;roster(4);if($('hire')||gates()[4])return false;
 meta.falls=5;roster(4);$('hire').click();
 if(!gates().slice(0,5).every(Boolean)||meta.money!==9999)return false;
 meta.pilot=2;home();$('start').click();state='qa';return P.role===2"""),err
 print('gates OK')
 print('rate',ev("""const rates=[];
 for(wave of [1,15,40]){
  const freqs=[0,0,0,0,0];
  for(let j=0;j<10000;j++){
   P.redDrop=null;P.finding=null;redBag[P.role]=0;rollDrop();
   freqs[P.redDrop!=null?4:P.finding.rank]++
  }
  rates.push(freqs)
 }
 if(rates[0][4]<65||rates[0][4]>145||rates[2][4]<880||rates[2][4]>1120||legacy[P.role])throw Error('odds');
 return rates"""))
 assert ev("""wave=5;newWave();state='qa';rig.items.fill(3);rig.collected.fill(15);
 for(const w of [[-1,-1,-1],[0,1,-1],[0,1,2]]){
  rig.wear=w;rig.equippedGrade=[0,1,0];dress();equipmentStep(4);if(worn.full!==-1||wings>0)return false
 }
 rig.equippedGrade=[2,2,2];dress();equipmentStep(4);if(worn.full!==0||wings<=0)return false;
 rig.wear[2]=-1;reconcileSet();if(wings>0)return false;
 if(duoKey([12]))return false;for(let i=0;i<20;i++)takeCard(i);
 for(let i=0;i<20;i++)for(let j=i+1;j<20;j++){
  tune([j,i]);if(!duos[P.dual]||!P.dream)throw Error('bad pair')
 }
 state='run';pause();$('myDeck').click();$('duo').click();return Object.keys(duos).length===190&&ledger.unions.length===190"""),err
 print('suits and dual cards OK')
 snap('pair')
 assert ev("""$('close').click();$('close').click();parts=700;$('statsPanel').click();$('pack').click();$('filter3').click();$('grade3').click();$('bag32').click();$('change').click();$('close').click();
 return state==='stats'&&worn.full===0&&$('main0')!=null"""),err
 snap('profile')
 assert ev("""$('close').click();$('resume').click();P.deck=[];P.dual=null;syncDeck();between();$('take').click();
 if(P.relicOffers.some(o=>greater(o.id)))return false;
 $('prize'+P.relicOffers[0].id).click();$('meet1').click();$('pledge').click();if($('offer0')||$('roll')||!$('next'))return false;
 wave=10;newWave();between();$('take').click();if(P.relicOffers.some(o=>!greater(o.id)))return false;
 $('prize'+P.relicOffers[0].id).click();
 return stock.length===6&&openTrader()&&!!$('offer5')"""),err
 print('pools OK')
 snap('vendor')
 assert ev("""const start=parts,items=JSON.stringify(stock);home();restoreRun();
 if(JSON.stringify(stock)!==items)return false;
 let cost=0;
 for(let j=0;j<3;j++){const o=stock[j];cost+=o.price;$('offer'+j).click();$('pay').click();if(!o.sold)return false}
 if(parts!==start-cost||!P.tempLevel||!owned(stock[0].id))return false;
 restoreRun();
 if(stock.slice(0,3).some(o=>!o.sold)||parts!==start-cost)return false;
 $('toCamp').click();$('statsPanel').click();const id=relics[0];
 const wallet=meta.gold,pool=parts;for(let j=0;j<1500;j++)relicProgress({});if(relicLevel(id)!==7||meta.gold!==wallet||parts!==pool)return false;
 $('close').click();$('next').click();kills=50;P.hp=0;finish();
 return state==='inherit'&&$('drawCarry')!=null&&$('pickCarry0')!=null"""),err
 snap('inherit')
 assert ev("""$('pickCarry0').click();$('again').click();
 if(relics.length!==1||relicLevel(relics[0])!==7)return false;
 kills=1;P.hp=0;finish();$('drawCarry').click();$('again').click();
 if(relics.length!==1||relicLevel(relics[0])>3)return false;
 wave=30;newWave();P.advance=0;state='qa';mobs=[];P.hp=P.max=260;
 for(let i=55;i<=64;i++){
  boss=addMob(i,P.x+17,P.y-118);t+=.79;draw();mobs=[]
 }
 boss=addMob(62,P.x+25,P.y-120);t+=.71;$('toast').hidden=true;draw();return true"""),err
 print('purchases, restore, +7 and carry choices OK')
 snap('boss')
 assert not err,err
 b.close();httpd.shutdown()
