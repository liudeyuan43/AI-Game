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
 assert a.evaluate("""()=>{
   meta.music=meta.sound=false;meta.falls=5;meta.hired[4]=true;meta.pilot=4;
   meta.money=777;meta.gold=296;redBag[4]=5;legacy[4]=1;
   buildFor(4).found=[7];buildFor(4).keep=[7];
   chooseCarry(4,-1);buildFor(4).carry={id:7,q:1,l:3};startRun();meta.falls=2;takeCard(3);takeCard(12);wave=11;newWave();kills=43;t=8;P.hp=29;pause();keepRun();
   return meta.run.P.role===4&&meta.run.stage==='battle'&&meta.run.relics.includes(7)
 }""")
 z=ZipFile('AshenFront-1.10.0-Full.apk')
 files={name[7:]:z.read(name) for name in z.namelist() if name.startswith('assets/')}
 a.reload(timeout=90000)
 a.wait_for_function("document.getElementById('boot').hidden")
 assert a.evaluate("""()=>{
   if(gates()[4]||selected()!==0||meta.money!==777||meta.gold!==296||redBag[4]!==5||legacy[4]!==1)return false;
   restoreRun();
   if(state!=='ready'||P.role!==4||P.deck.join()!=="3,12"||!has(7)||P.hp!==29||wave!==11||kills!==43)return false;
   resume();update(.016);pause();finish(true);startRun();state='qa';return P.role===0&&buildFor(4).found.includes(7)
 }""")
 print('1.9.9 -> 1.10.0: suspended battle, locked pilot, inventory, collection and wallets OK')
 assert not err,err
 b.close();httpd.shutdown()
