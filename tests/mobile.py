"""Run with Python and Playwright from the project root after building the APK."""
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
from mimetypes import guess_type
import re
z=ZipFile(__import__('sys').argv[1])
files={name[7:]:z.read(name) for name in z.namelist() if name.startswith('assets/')}
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
class AssetHandler(BaseHTTPRequestHandler):
 def do_GET(self):
  name=urlparse(self.path).path[1:]
  if name not in files:
   self.send_error(404);return
  data=files[name]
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
 a.goto(f"http://127.0.0.1:{httpd.server_port}/index.html",timeout=90000)
 a.locator('#start').wait_for()
 # Use the untouched APK assets. Exercise the touch handlers through the UI.
 def touch(s):
  if s=='pause':
   for _ in range(5):
    if a.locator('#statsPanel').is_visible():return
    if a.locator('#pick0').is_visible():touch('pick0')
    rect=a.locator('#pause').bounding_box()
    a.touchscreen.tap(rect['x']+20,rect['y']+20)
    if a.locator('#statsPanel').is_visible():return
    print(a.locator('#overlay').inner_text()[:80])
   raise AssertionError('Pause action')
  a.locator('#'+s).tap(timeout=20000)
 touch('start')
 a.locator('#arena').wait_for()
 touch('pause')
 touch('statsPanel')
 label=a.locator('#main1 span').inner_text().splitlines()[0].strip()
 touch('main1')
 assert label in a.locator('#main0').inner_text()
 touch('close')
 touch('saveQuit')
 a.reload(timeout=90000)
 touch('start')
 touch('resume')
 touch('pause')
 touch('statsPanel')
 assert label in a.locator('#main0').inner_text()
 assert not err,err
 print('Stock APK assets: touch start, pause, swap main, save and resume OK')
 b.close();httpd.shutdown()
