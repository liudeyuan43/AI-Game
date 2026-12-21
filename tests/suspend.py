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
 a=b.new_page(viewport={'width':393,'height':820},device_scale_factor=1,is_mobile=True,has_touch=True)
 err=[]
 a.on('pageerror',lambda e:err.append(e))
 a.add_init_script('(()=>{let n=90; Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})()')
 a.add_init_script("const originalRequest=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?0:originalRequest(f)")
 a.goto(f"http://127.0.0.1:{httpd.server_port}/index.html",timeout=90000)
 a.wait_for_timeout(700)
 def ev(body):
  return a.evaluate('()=>{'+body+'}')
 a.wait_for_function("typeof state!=='undefined' && document.getElementById('boot').hidden",polling=100)
 def shot(n):
  if __import__('os').getenv('SHOTS'):
   a.screenshot(path='../scratch/'+n+'193.png',scale='css')
 def hold(x,y):
  session=a.context.new_cdp_session(a)
  def touch(t,p):session.send('Input.dispatchTouchEvent',dict(type=t,touchPoints=p))
  touch('touchStart',[dict(x=x,y=y)])
  a.wait_for_timeout(610)
  touch('touchEnd',[])
  session.detach()
 ev("""meta.sound=meta.music=false;startRun();wave=10;newWave();t=17;left=34;elapsed=521;parts=27;P.advance=0;
 boss=addMob(60,140,55);boss.hp=941;boss.shield=0;P.hp=68;P.x=-78;P.y=51;
 kills=812;P.unbanked=39;meta.gold=56;fieldGold=25;fieldParts=13;waveKills=143;
 relics=[3,7];P.relicRanks={7:2};squadClock.cool=11.6;P.cool=1.7;
 hazes=[{host:boss,x:10,y:20,life:2,d:2,r:26,n:5,kind:'drain'}];
 beginSwing(P.guns[1],0,112,1,'#eee');swing.struck.add(boss);draw();pause()""")
 shot('park')
 assert ev("$('saveQuit').click();return state==='home'&&meta.run.stage==='battle'&&meta.gold===56&&meta.runs===0")
 shot('saved')
 a.reload()
 a.wait_for_function("document.getElementById('boot').hidden",polling=100)
 assert ev("""$('start').click();
 return state==='ready'&&t===17&&P.x===-78&&P.hp===68&&parts===27&&boss&&mobs.includes(boss)&&boss.hp===941&&swing.struck.has(boss)&&hazes[0].host===boss&&squadClock.cool===11.6&&left===34&&P.cool===1.7&&P.unbanked===39&&meta.gold===56&&relicLevel(7)===2&&fieldGold===25&&fieldParts===13&&waveKills===143"""),err
 shot('ready')
 print('Reload mid boss OK')
 ev("$('resume').click()")
 hold(*ev('return skillPos()'))
 assert ev("return state==='detail'&&squadClock.cool===11.6&&$('understood').innerText==='继续战斗'"),err
 ev("$('understood').click();squadClock.cool=0")
 hold(*ev('return passivePos()'))
 assert ev("return state==='detail'&&$('overlay').innerText.includes('财运')")
 ev("$('close').click()")
 a.touchscreen.tap(*ev('return skillPos()'))
 assert ev('return state==="run"&&squadClock.cool===22'),err
 print('Mobile hold passive, hold active and tap cast OK')
 assert ev("""update(.01);window.dispatchEvent(new Event('blur'));return state==='pause'&&meta.run.battle.t>17""")
 assert ev("""$('exit').click();$('close').click();$('saveQuit').click();$('start').click();$('resume').click();pause();$('exit').click();$('settleNow').click();return state==='end'&&meta.gold===95&&!meta.run""")
 print('Blur, cancel exit and one-time payout OK')
 ev("""startRun();wave=cleared=10;roll();relics=[3,7];P.relicOffers=[{id:7,q:0,l:2}];prize()""")
 box=a.locator('[data-pick]').first.bounding_box()
 hold(box['x']+30,box['y']+30)
 assert ev("return state==='detail'&&relics.length===2&&$('overlay').innerText.includes('+7')")
 assert ev("""$('close').click();return state==='prize'&&$('prize7')!=null""")
 print('Hold relic choice without claiming OK')
 assert ev("""$('prize7').click();$('meet0').click();$('pledge').click();$('toCamp').click();$('saveQuit').click();$('start').click();return state==='between'&&relicLevel(7)===2""")
 assert ev("""$('next').click();eventRun.type=1;eventRun.at=0;launchEvent(eventRun);t=8;nextBackup=6;frame(last+10);
 if(meta.run.battle.t<8)return false;home();restoreRun();return eventRun.points.length===3&&eventRun.points.every(m=>mobs.includes(m))""")
 print('Market resume, periodic backup and hunt targets OK')
 assert ev("""P.final=true;newWave();boss.phaseNo=3;boss.hp=23456;pause();keepRun();restoreRun();return boss.hp===23456&&boss.phaseNo===3&&mobs.includes(boss)""")
 assert ev("""P.final=false;P.endless=true;wave=31;newWave();pause();keepRun();restoreRun();return P.endless&&wave===31&&state==='ready'""")
 print('Final boss and endless restore OK')
 assert not err,err
 b.close()
 httpd.shutdown()
