"""Three original loop cues for Ashen Front. Requires libfluidsynth, TimGM6mb, numpy and ffmpeg."""
import ctypes as C, numpy as np, subprocess
from pathlib import Path
lib=C.CDLL('libfluidsynth.so.3')
P=C.c_void_p
def new(n,*a):
 f=getattr(lib,'new_fluid_'+n);f.restype=P
 return P(f(*a))
rate=32000
def render(name,bpm,roots,theme):
 dark=name=='alarm'
 settings=new('settings')
 lib.fluid_settings_setnum(settings,b'synth.sample-rate',C.c_double(rate))
 syn=new('synth',settings)
 assert lib.fluid_synth_sfload(syn,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)>=0
 for i,prog in enumerate([60,48,42,47,52,57,49,46,58,0,56,40]):
  if i!=9:lib.fluid_synth_program_change(syn,i,prog)
  lib.fluid_synth_cc(syn,i,91,58 if i!=9 else 22)
 events=[]
 def note(c,n,t,d,v):
  events.extend([(t,1,c,n,v),(t+d,0,c,n,0)])
 for bar in range(32):
  base=bar*4
  root=roots[bar%8]
  third=3 if root in (38,43,40) else 4
  chord=[root,root+7,root+12,root+12+third,root+19]
  for j,k in enumerate(chord):
   note(6,k,base,3.96,72)
   if bar%16>=6 or dark:note(4,k+12,base,3.95,49 if dark else 63)
  for j in range(8):
   at=base+j*.5
   note(2,root+(7 if j in (3,7) else 0),at,.37,107 if j%2==0 else 78)
   note(1,chord[[2,3,4,3,2,1,2,4][j]]+(12 if bar%16>=12 else 0),at,.31,84 if j%2==0 else 66)
   if not dark and bar%8>=4:note(7,chord[j%5]+12,at,.45,73)
   if j in ([0,3,5,6] if dark else [0,4,7]):
    note(3,root,at,.43,119);note(9,36,at,.2,119)
   if j in (2,6) or bar%4==3 and j>=5:
    note(9,38,at,.18,95)
    if bar%4==3:note(9,38,at+.25,.15,74)
  if bar%4==0:note(9,49,base,.8,102)
  for b in ([0,1.5,3] if dark else [0,2]):
   for c,k in [(8,root-12),(5,root),(5,root+7)]:
    note(c,k,base+b,.72 if dark else 1.67,113 if dark else 86)
  for tick,n,d in theme[bar%8]:
   for c,shift,vel in [(0,0,117),(11,12,74),(10,0,88)]:
    if c==10 and bar%16<8:continue
    note(c,n+shift+(12 if 24<=bar<28 and c==10 else 0),base+tick,d-.04,vel)
 events.sort()
 frame=lambda beat:round(beat*rate*60/bpm)
 length=frame(128)
 arr=np.zeros((length+rate*4,2),dtype=np.float32)
 pos=0
 for t,on,c,k,v in events+[(136,0,0,0,0)]:
  end=min(len(arr),frame(t))
  if end>pos:
   addr=P(arr.ctypes.data+8*pos)
   lib.fluid_synth_write_float(syn,end-pos,addr,0,2,addr,1,2)
   pos=end
  if on:lib.fluid_synth_noteon(syn,c,k,v)
  else:lib.fluid_synth_noteoff(syn,c,k)
 arr[:len(arr)-length]+=arr[length:]
 x=arr[:length]
 x=np.tanh(x*.29/x.std())*.95
 print(name,length/rate,x.std(),flush=True)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-','-c:a','libvorbis','-q:a','3',str(Path(__file__).with_name(name+'.ogg'))],input=x.astype('f').tobytes(),check=True)
 lib.delete_fluid_synth(syn);lib.delete_fluid_settings(settings)
def theme(lines):
 return [[(sum(d for _,d in row[:i]),n,d) for i,(n,d) in enumerate(row)] for row in lines]
render('orbit',108,[38,34,41,36,38,43,34,33],theme([
 [(50,1),(57,2),(60,1)],[(62,3),(65,1)],[(64,1.5),(60,.5),(57,2)],[(55,2),(52,1),(55,1)],
 [(57,1.5),(62,.5),(65,2)],[(67,2),(65,1),(62,1)],[(65,1),(62,1),(60,1),(58,1)],[(57,3),(49,1)]]))
render('cavern',116,[43,34,38,36,43,38,34,33],theme([
 [(55,1.5),(58,.5),(62,2)],[(65,2),(62,2)],[(57,1),(60,1),(62,2)],[(64,3),(60,1)],
 [(58,1),(55,1),(67,2)],[(65,2),(64,1),(62,1)],[(58,1.5),(60,.5),(62,2)],[(61,2),(57,2)]]))
render('alarm',144,[38,39,38,33,38,34,39,33],theme([
 [(50,.5),(51,.5),(50,2),(57,1)],[(58,1.5),(57,.5),(55,2)],[(50,1),(50,.5),(51,.5),(50,2)],[(49,3),(45,1)],
 [(62,1.5),(61,.5),(62,2)],[(65,1),(62,1),(58,2)],[(63,2),(62,1),(58,1)],[(57,1),(55,1),(52,1),(49,1)]]))
