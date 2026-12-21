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
 report=a.evaluate("""()=>{
 let report={};
 ledger.high=500;meta.falls=5;ledger.cleared=10;ledger.cards=[0,1,2,3,4,5,6,7];ledger.events=[0,1];meta.beasts=Array.from({length:30},(_,j)=>j);
 legacy.fill(7);meta.hired.fill(true);meta.hired[5]=false;legacy[0]=0;meta.pilot=0;startRun();
 wave=4;P.stamps=1;P.guns[0].l=4;state='between';roll();market();
 $('forge').click();$('up0').click();
 report.voucher=[P.guns[0].l,legacy[0],gates()[5],$('slot0').innerText];
 finish(true);report.afterExit=gates()[5];
 meta.pilot=2;startRun();invoke();report.armor=[P.inv];dash();report.armor.push(P.inv);
 legacy[2]=0;startRun();invoke();report.base=[P.inv];dash();report.base.push(P.inv);
 meta.pilot=4;startRun();invoke();report.focus=[squadClock.focus];dash();report.focus.push(squadClock.focus);
 rebirth();P.cool=0;report.revive=[P.inv];dash();report.revive.push(P.inv);
 meta.pilot=2;startRun();P.stamps=1;P.guns[0].l=2;P.guns[1].l=1;P.links=[];state='between';roll();market();$('forge').click();$('up1').click();
 report.link=[P.links.slice(),meta.run.P.links.slice()];restoreRun();report.link.push(P.links.slice());
 $('slot1').click();$('sell').click();report.sold=[P.links.slice(),meta.run.P.links.slice()];
 state='qa';return report
 }""")
 assert report['voucher'][:3]==[5,0,False] and not report['afterExit'],report
 assert report['base']==[2,2] and report['armor']==[3,3],report
 assert report['focus']==[6,6] and report['revive']==[2.5,2.5],report
 assert report['link']==[[8,9],[8,9],[8,9]] and report['sold']==[[],[]],report
 check=a.evaluate("""()=>{
 meta.falls=0;meta.gold=0;meta.pilot=0;startRun();mobs=[];state='qa';
 const mob=(id=0)=>{const q=addMob(0,P.x+65,P.y+55);q.i=id;q.hp=1;return q};
 for(let j=0;j<100;j++){const m=mob();hit(m,9999,'#fff');hit(m,9999,'#fff')}
 const dropped=coins.reduce((total,q)=>total+q.value,0);if(P.unbanked)throw Error("early credit");P.x+=65;P.y+=55;
 if(kills!==100||dropped!==8||corpses.length>46||coins.length>56)throw Error("crowd "+dropped);
 advanceSpoils(1.1);
 if(coinSum!==dropped||coins.length||corpses.length)throw Error("pickup");
 finish(true);
 if(meta.gold!==dropped)throw Error("withdraw");
 startRun();wave=5;newWave();mobs=[];boss=mob(55);P.advance=0;hit(boss,1000,'#fff');update(.01);
  P.x=boss.x;P.y=boss.y; if(curtain<=0||state!=='run')throw Error("boss transition");
 for(let i=0;i<90;i++)update(.015);
 if(state!=='story'||meta.gold!==dropped+32||P.unbanked!==0)throw Error("story "+state+meta.gold);
 restoreRun();
 if(meta.gold!==40)throw Error("double");
 meta.gold=140;delete meta.run;home();rig.items[11]=0;rig.wear[2]=11;locker(home,3,2);if($('craft'))throw Error('guarantee');
 if(meta.gold!==140||rig.items[11]!==0)throw Error("craft");
 $('goldamp').click();
 if(meta.gold!==12||rig.amp[2]!==1)throw Error('amp');
 $('goldamp').click();if(meta.gold!==12||rig.amp[2]!==1)throw Error("overspend");
 return [meta.gold,rig.amp[2],dropped]
 }""")
 print("Gold and boss payout",check)
 a.reload()
 a.locator('#locker').wait_for()
 assert a.evaluate('meta.gold===12&&rig.amp[2]===1')
 assert not err,err
 print("Passed",report)
 b.close()
 httpd.shutdown()
