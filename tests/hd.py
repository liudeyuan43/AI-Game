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
 a=b.new_page(viewport={"width":360,"height":800},device_scale_factor=2,is_mobile=True,has_touch=True)
 err=[]
 a.on('pageerror',lambda e:[err.append(e),print(e)])
 a.add_init_script('(()=>{let n=90; Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})()')
 a.goto(f"http://127.0.0.1:{httpd.server_port}/index.html",timeout=90000)
 a.locator('#start').wait_for()
 a.wait_for_function("document.getElementById('boot').hidden")
 def ev(code):return a.evaluate('()=>{'+code+'}')
 def snap(name):
  if __import__('os').getenv('SHOTS'):
   a.screenshot(path='/dev/shm/'+name+'200.png',scale="device",timeout=100000)
 assert ev("""meta.music=meta.sound=false;startRun();wave=7;newWave();state='qa';
 t=15;left=22;P.hp=121;P.max=135;parts=126;kills=2332;P.unbanked=71;
 P.guns=[8,13].map(i=>({i,l:4,cd:0}));P.ally={id:3,lv:4,clock:2,x:P.x-60,y:P.y+40,guns:[17,16,25,27].map(i=>({i,l:2,cd:0}))};
 mobs=[];spawn=100;need=1e7;P.advance=0;P.surgeAt=110;
 for(let i=0;i<22;i++){
 const a=i*2.4,r=94+(i%9)*21,m=addMob(wild[i%wild.length],P.x+Math.cos(a)*r,P.y+Math.sin(a)*r*1.25);
 m.hp=m.max=700;m.cd=20}
 syncSkills(false);for(let i=0;i<21;i++){update(1/60);draw()}
 return P.ally.guns.every(g=>g.period>0)&&canvas.width===720&&canvas.height===1600"""),err
 snap('hd')
 assert ev("""const a=canvas.width,b=canvas.height;
 for(let i=0;i<900;i++){adaptFrame(i<80?32:16);if(canvas.width!==a||canvas.height!==b)return false}
 const original=strikeShot,indices=[];
 for(let i=0;i<100;i++){let m=addMob(wild[0],rand(740)-370,rand(1100)-550);m.z=rand(120)+10}
 indexShotRows();
 try{
  strikeShot=(s,m)=>{indices.push(mobs.indexOf(m));return false};
  for(let i=0;i<5000;i++){
   let s={x:rand(800)-400,y:rand(1250)-625};const row=shotRows.get(Math.floor(s.y/72))||[];
   indices.length=0;testHits(s,row,0);
   const ref=mobs.map((m,k)=>m.hp>0&&(s.x-m.x)**2+(s.y-m.y)**2<(m.z*.4+7)**2?k:-1).filter(i=>i>=0);
   if(ref.join()!==indices.join())throw Error('hit mismatch');
  }
 }finally{strikeShot=original}
 mobs.length=22;snapshot();restoreRun();resume();state='qa';draw();return P.ally.guns.length===4""")
 for w,h in [(800,360),(320,568),(412,839),(768,1024),(360,800)]:
  a.set_viewport_size(dict(width=w,height=h))
  a.wait_for_function("([w,h])=>innerWidth===w&&innerHeight===h&&W===w&&H===h",arg=[w,h])
  print(ev("""draw();const a=canvas.width,b=canvas.height,r=terrain.getBoundingClientRect();
  if(Math.min(a,b)<720||Math.max(a,b)<1280||r.left>0||r.right<W||r.top>0||r.bottom<H)throw Error([a,b,r.x,r.y,r.width,r.height]);
  return [W,H,a,b]"""))
  if w==800:snap("hdwide")
 assert not err,err
 print('5 viewport sizes, resolution under load, partner resume and 5000 collision comparisons passed')
 b.close();httpd.shutdown()
