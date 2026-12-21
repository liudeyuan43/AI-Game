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
 def ev(body):
  return a.evaluate('()=>{'+body+'}')
 def snap(name):
  if __import__('os').getenv('SHOTS'):
   a.screenshot(path='../scratch/'+name+'193.png',scale='css')
  dims=ev('const p=document.querySelector(".panel");return !p||p.scrollWidth<=p.clientWidth+1')
  assert dims,name
 ev("""meta.gold=5000;rig.items.fill(0);rig.wear=[0,1,2];rig.items[1]=3;rig.items[2]=2;rig.amp=[2,1,3];locker(home,0,1)""")
 assert ev("""let total=meta.gold; Math.random=()=>.9999;
 for(let j=0;j<7;j++){total-=goldFor(j);$('temper').click();if(levels.a1!==j+1||meta.gold!==total)throw Error('guaranteed')}
 return valueOfGear(1)===15.5""")
 ev("document.querySelector('.locker').scrollTop=340;$('toast').hidden=true")
 snap("temper")
 assert ev("""const orig=meta.gold;
 $('temper').click();
 if(levels.a1!==6||meta.gold!==orig-goldFor(7)||valueOfGear(1)!==15)throw Error("failure");
 for(let j=7;j<=11;j++){
  levels.a1=j;locker(home,0,1);const chance=100-(j-6)*10;
  if(!document.querySelector('.temperData').innerText.includes(chance+'%'))throw Error('rate');
  Math.random=()=>chance/100;$('temper').click();if(levels.a1!==j-1)throw Error('boundary');
  levels.a1=j;locker(home,0,1);Math.random=()=>chance/100-.001;$('temper').click();if(levels.a1!==j+1)throw Error('success')
 }
 if($('temper'))throw Error("cap");
 $('look1').click();if($('temper')||rig.items[1]!==3)throw Error("preview");$('resetLook').click();
 meta.gold=0;$('piece2').click();$('temper').click();if(meta.gold!==0||levelOf('a2'))throw Error('poor');
 meta.gold=2000;legacy[0]=7;ledger.arms=[0,6];$('vault1').click();$('temper').click();
 if(redValue(0,0)!==12.75)throw Error("red");
 $('vault2').click();$('gun6').click();$('temper').click();$('look4').click();
 return weaponBoost(6)===1.01&&levelOf('a1')===12""")
 ev("document.querySelector('.locker').scrollTop=315;$('toast').hidden=true")
 snap("guns")
 a.reload()
 a.wait_for_selector('#start')
 assert ev("return levels.a1===12&&levels.w6===1&&levels.r0===1")
 print('Gold, downgrade boundaries, preview, cap, persistence OK')
 ev('roster(3)')
 snap('skills')
 ev('roster(3,1,3)')
 snap('archive')
 ev("""startRun();state='qa';wave=cleared=10;roll();P.relicOffers=[{id:7,q:0,l:2}];relics=[3,7];P.atk=1.45;P.rate=1.2;prize()""")
 snap('prize')

 snap('up')
 assert ev("""$('prize7').click();$('meet0').click();$('pledge').click();restoreRun();return relicLevel(7)===2&&Math.abs(P.atk-1.56)<1e-6&&state==='between'""")
 print("Upgrade and checkpoint OK")
 ev("""state='qa';wave=1;newWave();state='qa';draw();state='run';pause()""")
 snap('pause')
 ev("document.querySelector('[data-info=\"1\"]').click()")
 snap('info')
 assert ev("$('close').click();return state==='pause'&&!!$('resume')")
 assert ev("""for(let id=0;id<8;id++){relics=[];P.relicRanks={};for(let j=1;j<=7;j++){state='prize';gainRelic({id,l:1,q:0});if(relicLevel(id)!==j)throw Error('level')}}
 return true""")
 print('All relics reached rank 7')
 print('economy',ev("""return [1,5,10,20,40].map((w,i)=>{
 wave=cleared=w;P.echo=10;parts=0;resetSpoils();let cash=0;
 const count=[150,250,420,780,1600][i];
 for(let k=1;k<=count;k++){streak=k;const m={elite:k%55===0};salvageParts(m);cash+=coinDrop(m,false,m.elite)}
 roll();const sum=parts+Math.round(12+1.3*w);
 if(w%10?stock.length:!stock.length||stock.some(o=>!(o.price>0)))throw Error('budget '+sum);
 return {wave,count,sum,price:stock[0]?.price,cash}
 })"""))
 a.set_viewport_size(dict(width=360,height=740))
 ev("locker(home,2,2)");snap("small")
 a.set_viewport_size(dict(width=812,height=375))
 ev("locker(home,0,1)");snap("wide")
 assert not err,err
 b.close()
 httpd.shutdown()
