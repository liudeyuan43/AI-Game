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
 assert ev("""meta.music=meta.sound=false;startRun();cleared=wave=4;market();
 if(state!=='between'||P.ally||$('pledge'))return false;
 wave=5;newWave();between();$('take').click();$('prize'+P.relicOffers[0].id).click();
 return state==='buddy'&&document.querySelectorAll('.nativeRow').length===5&&meta.run.stage==='market'""")
 snap('natives')
 assert ev("""$('meet0').click();$('rethink').click();restoreRun();
 $('meet2').click();$('pledge').click();chooseAlly(0);
 if(state!=='between'||P.ally.id!==2)return false;
 P.shards=10;parts=125;P.ally.guns[0].l=2;
 P.guns=[{i:17,l:2,cd:0},{i:8,l:3,cd:0}];
 for(const i of [25,27,22,23])stash(i,i%4,5);
 $('bench').click();$('group1').click();$('improve').click();$('raise').click();
 if(combatRank(25)!==6||P.rack[0].l!==2||parts!==92||!bond(17))return false;
 for(let j=0;j<3;j++){$('group1').click();$('swap1').click()}
 $('grow').click();return P.ally.guns.length===4&&P.ally.lv===2&&P.shards===7&&P.rack.length===1&&!!$('smithFlare')"""),err
 a.wait_for_timeout(1150)
 snap('workshop')
 assert ev("""$('close').click();restoreRun();
 if(P.ally.id!==2||P.ally.guns.length!==4||P.rack.length!==1||P.ally.lv!==2)return false;
 $('next').click();mobs=[];spawn=999;t=6;P.x=P.y=cameraX=cameraY=0;P.hp=P.max=1e5;need=1e7;
 for(let j=0;j<17;j++){const m=addMob(wild[0],120*Math.cos(j*2.4),110*Math.sin(j*2.4));m.v=0;m.hp=m.max=1e6;m.cd=90}
 for(let j=0;j<61;j++)update(.016);
 if(!P.ally.guns.every(g=>g.period>0))return false;
 pause();$('statsPanel').click();$('bench').click();$('group2').click();$('sel0').click();$('swap1').click();
 if(P.ally.guns.length!==3||P.rack.length!==2)return false;
 restoreRun();if(P.ally.guns.length!==3||!P.ally||P.rack.length!==2||state!=='ready')return false;
 resume();state='qa';P.ally.guns.push(P.rack.pop());syncSkills(false);
 announceLoot({x:93,y:40},3,'逐日战靴','天使誓约　集齐！穿齐触发 圣剑齐落','armor',2);
 lootTick(.61);draw();return true"""),err
 snap('treasure')
 assert ev("""lootTick(1.3);draw();return P.treasuresFX.at(-1).caught""")
 snap('pickup')
 assert ev("""for(let j=0;j<5;j++){
 const v=P.ally;v.guns=[];v.id=j;v.clock=0;P.hp=P.max-10;P.inv=0;allyStep(.016);
 if(!j&&P.hp<=P.max-10||j===1&&!v.shield||j===2&&!teamBonus().includes("11%")||j===3&&!mobs.some(m=>m.ice>0)||j===4&&!mobs.some(m=>m.moon>t))throw Error('skill '+j)
 if(j===1){hurt(50);if(v.shield||P.hp!==P.max-10)return false}
 }
 for(let i=0;i<40;i++){
 const v=P.ally,m=mobs[0];m.hp=m.max=1e7;v.x=m.x-41;v.y=m.y;
 const g={i,l:5,cd:0};v.guns=[g];fire(g,0,m,v);
 if(!Number.isFinite(g.period))throw Error('bad interval '+i);
 }
 for(const [r,i,yes,no] of [[0,0,16,8],[1,14,25,9],[2,8,50,14],[3,27,25,0],[4,19,35,8]]){
 if(mastery(r,i)!==yes||mastery(r,no))throw Error('mastery '+r)
 }
 P.hp=0;finish();startRun();state='qa';return !P.ally&&!P.rack&&!P.shards""")
 assert ev("""meta.sound=meta.music=false;startRun();state='qa';
 const m=addMob(0,P.x+50,P.y);m.hp=m.max=1e8;
 for(let j=0;j<30000&&!P.weaponFound;j++)fieldWeapon(m);
 if(P.rack.length!==1||P.rack[0].sigil==null||P.rack[0].l!==1)throw Error('missing field weapon');
 const g=P.rack[0];
 const aux={...g};
 for(let k=0;k<5;k++){
  aux.sigil=k;aux.nextSigil=0;aux.cd=.1;sigilCast(aux,m,null);
  if(!(aux.nextSigil>elapsed))return false;
  draw()
 }
 const z={...g,i:16,l:5};P.tempLevel[16]=12;
 state='bench';P.moving=false;
 const a=weaponPower({...z,style:0},m,null);m.hp=1e5;const b=weaponPower({...z,style:2},m,null);
 if(a!==b||!Number.isFinite(a))throw Error('grade bias');
 parts=125;workshop(false,market,1);return document.querySelector('.etched')!=null""")
 snap('etched')
 assert ev("""$('swap0').click();$('close').click();restoreRun();
 if(P.guns.at(-1).sigil==null)return false;
 state='qa';P.redDrop=null;redBag[P.role]=7;rig.focus=0;
 for(let j=0;j<3;j++){rig.items[j]=j===2?-1:3;rig.collected[j]=j===2?0:8}
 if(equipComplete(0,3))return false;
 const original=rollDrop;
 rollDrop=()=>{rig.items[2]=3;rig.collected[2]=8;P.finding=P.latestPiece={rank:3,id:2,upgrade:true,gain:1,info:'已入包'}};
 armorLoot(mobs[0]);rollDrop=original;market();
 if(!$('dressAll'))throw Error('missing set');
 $('dressAll').click();return worn.full===0&&worn.grade===3&&!$('dressAll')""")
 print('Loot-only weapon marks, shared rank, equal grade budget and three-piece activation OK')
 assert not err,err
 print('Partner gate, pledge, growth, four slots, links, storage, forging, resume, loot and 40 partner attacks OK')
 b.close();httpd.shutdown()
