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
 a.on('pageerror',lambda e:[err.append(e),print(e.stack)])
 a.add_init_script('(()=>{let n=90; Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})()')
 a.goto(f"http://127.0.0.1:{httpd.server_port}/index.html",timeout=90000)
 a.locator('#start').wait_for()
 a.wait_for_function("document.getElementById('boot').hidden")
 def ev(code):return a.evaluate('()=>{'+code+'}')
 def snap(name):
  if __import__('os').getenv('SHOTS'):
   a.screenshot(path='/dev/shm/'+name+'200.png',scale='css',timeout=100000)
 # Controlled loot fixtures. CSS sizes and the placement of real items are checked separately.
 assert ev("""meta.music=meta.sound=false;startRun();state='qa';
 wave=cleared=8;P.ally={id:0,lv:2,x:P.x,y:P.y,clock:0,guns:[{i:17,l:2,cd:0}]};P.guns=[{i:8,l:2,cd:0},{i:25,l:2,cd:0}];
 const m=mobs[0];P.haul=[];P.rack=[];parts=105;t=6;
 rig.wear=[3,4,5];rig.equippedGrade=[2,2,2];
 for(const k of [0,1,2,3,4,5]){rig.collected[k]=1<<(k<3?3:2);rig.items[k]=k<3?3:2}reconcileSet();
 const g=stash(16,0,5);P.findNumber=g.token=1;g.sigil=1;g.l=2;
 noteFind(m,'arm',16,0,'雷引 · 烬羽法杖',{token:1,sigil:1});
 noteFind(m,'armor',2,3,itemTitles[2],{fresh:true,dust:1});
 redBag[P.role]=1;P.redDrop=0;noteFind(m,'red',0,4,vows[0][2]);
 market();restoreRun();$('bounty0').click();
 return $('claim1')&&$('claim2')&&document.querySelector('.findInfo').innerText.includes('冰镜法杖')&&P.haul.length===3"""),err
 a.wait_for_timeout(1050)
 snap('discovery')
 assert ev("""$('claim1').click();
 if(P.guns[1].token!==1||P.rack[0].i!==25||!bond(16)||!bond(17))return false;
 restoreRun();$('bounty0').click();if($('claim1')||locateFind(P.haul[0]).group!==0)return false;
 $('inspectRack').click();if(state!=='bench')return false;$('close').click();$('bounty1').click();
 return !!$('takeSet')&&document.querySelector('.compare').innerText.includes('失去')&&worn.full===1"""),err
 a.wait_for_timeout(1100)
 snap('setdrop')
 assert ev("""$('takeSet').click();if(worn.full!==0||rig.wear.join()!=='0,1,2')return false;
 $('bounty2').click();return document.querySelector('.reveal').innerText.includes('职业神器')&&!legacy[0]""")
 a.wait_for_timeout(1100)
 snap('redfind')
 assert ev("""$('inspectRack').click();if(legacy[0]||state!=='locker')return false;
 $('close').click();$('next').click();pause();if(P.haul.length)return false;
 state='qa';mobs=[];const m=addMob(0,P.x+40,P.y);
 for(let j=0;j<30000&&!P.weaponFound;j++)fieldWeapon(m);
 if(P.haul.length!==1||P.haul[0].kind!=='arm')throw Error(JSON.stringify(P.haul));
 const token=P.haul[0].token;
 for(let j=0;j<120;j++)lootTick(.04);
 if(P.treasuresFX.length||P.haul.length!==1)return false;
 market();restoreRun();$('bounty0').click();$('claim2').click();restoreRun();
 return P.ally.guns.at(-1).token===token&&P.ally.guns.length===2&&!P.rack.some(g=>g.token===token)&&P.haul.length===1""")
 a.set_viewport_size(dict(width=340,height=670))
 assert ev("""$('bounty0').click();const p=document.querySelector('.finds');return p.scrollWidth<=p.clientWidth+1""")
 a.set_viewport_size(dict(width=815,height=385))
 assert ev("""const p=document.querySelector('.finds');return p.scrollWidth<=p.clientWidth+1&&!!$('close')""")
 print('3 drops, distinct instances, direct hand and companion swaps, set change, manual red binding, suspend and new-wave reset OK')
 assert not err,err
 b.close();httpd.shutdown()
