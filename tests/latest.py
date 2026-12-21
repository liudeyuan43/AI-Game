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
 assert ev("""meta.music=meta.sound=false;home();$('kits').click();
 if($('take39')||!$('take8')||!$('take0'))throw Error('ownership');
 $('done').click();roster();if($('role4'))return false;
 $('team1').click();$('bio4').click();if($('hire'))return false;
 home();startRun();state='qa';
 const kinds=weapons.map((_,i)=>kindName(i));
 for(const k of ['近战','远程','法杖','术器'])if(kinds.filter(n=>n===k).length!==10)throw Error(k);
 for(let i=0;i<40;i++)if(!bank['arm'+i])throw Error('audio '+i);
 wave=cleared=10;P.ally={id:3,lv:2,x:P.x,y:P.y,guns:[{i:19,l:2,cd:.1}],clock:0};
 roll();parts=888;market();if(document.body.innerText.includes('NaN'))throw Error('price');return !!$('offer5')&&!!$('toCamp')""")
 snap('mall')
 a.locator('#offer0').click()
 ev('meta.sound=true')
 a.locator('#pay').click()
 a.wait_for_timeout(650)
 assert ev("""if(!voiceUntil)throw Error('voice '+!!bank.thanks0);
 if(!stock[0].sold||P.thanks!==1)throw Error('sold');
 $('offer1').click();$('pay').click();$('toCamp').click();stash(32,3,7);stash(29,2,9);
 $('bench').click();return !!$('gear2_0')&&!!$('gear1_0')&&!!$('sel0')""")
 snap('shared')
 assert ev("""$('gear2_0').click();if(!$('grow'))return false;
 $('close').click();$('next').click();meta.sound=false;
 P.x=P.y=cameraX=cameraY=0;coins=[];mobs=[];P.unbanked=0;state='run';
 const m=addMob(0,240,0);m.i=55;m.a=.14;m.z=50;knockDown(m);advanceSpoils(2);
 if(P.unbanked||coins.length!==16||coins.some(q=>q.flight!=null))throw Error('remote');
 P.expected=coins.reduce((n,q)=>n+q.value,0);snapshot();restoreRun();
 if(!coins.length||P.unbanked||coins.some(q=>q.flight!=null))throw Error('resume');
 resume();state='qa';P.x=cameraX=213;advanceSpoils(.01);advanceSpoils(.13);draw();
 return coins.some(q=>q.flight>0)&&P.unbanked===0"""),err
 snap('magnet')
 assert ev("""state='run';snapshot();restoreRun();resume();state='qa';P.x=240;
 for(let k=0;k<60;k++)advanceSpoils(.016);
 if(P.unbanked!==P.expected||coins.length)throw Error('payout '+P.unbanked+' '+P.expected);
 const m=addMob(0,P.x+270,P.y);m.elite=true;knockDown(m);advanceSpoils(1);beginSweep();
 if(!P.sweep||!coins.length)throw Error('sweep');
 const n=meta.gold+P.unbanked;P.sweep=.001;sweepTick(.016);return meta.gold===n&&!coins.length""")
 print('Shop, speech, ownership, party inventory and magnet including in-flight resume OK')
 assert ev("""delete meta.run;startRun();state='qa';P.hp=P.max=1e5;
 const artSet=new Set(),ids=[8,0,17,1];mobs=[];const m=addMob(0,P.x+51,P.y);m.hp=m.max=1e8;
 for(const i of ids)for(const j of ids){
  elapsed+=5;P.guns=[{i,l:1,cd:0},{i:j,l:1,cd:0}];
  const before=P.handReady||0;
  handStrike(0,m);if(before!==(P.handReady||0))throw Error('single hand');
  handStrike(1,m);if(P.handReady!==elapsed+3||P.handMask)throw Error('missing proc');
  artSet.add(handArt(i,j)[0]);draw()
 }
 if(artSet.size!==10||!Number.isFinite(m.hp))throw Error('combos');
 if(new Set(weapons.map((_,i)=>bank['arm'+i])).size!==40)throw Error('duplicate attack sounds');
 return links.length===20&&new Set(links.flatMap(x=>x.slice(0,2))).size===40""")
 print('All 10 hand arts in both orders, 20 weapon links and 40 distinct sounds OK')
 assert not err,err
 b.close();httpd.shutdown()
