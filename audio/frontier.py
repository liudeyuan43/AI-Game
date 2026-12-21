"""Six original loop arrangements. Run in this directory with libfluidsynth and TimGM6mb."""
from pathlib import Path
import ctypes as C,numpy as np,subprocess
lib=C.CDLL('libfluidsynth.so.3')
P=C.c_void_p
def new(n,*a):
 f=getattr(lib,'new_fluid_'+n);f.restype=P
 return P(f(*a))
# Lead, response, comp, bass, pad; pulse in quarter notes
scores=[
 ('signal',124,4,[56,60,45,42,48],[38,34,41,36,38,43,34,33],[62,69,72,74,69,65,67,64,62,65,69,77,76,72,69,64]),
 ('dunes',114,3,[68,73,24,32,49],[40,41,45,40,38,41,36,35],[64,65,71,72,71,69,68,65,64,59,62,65,69,65,64,59]),
 ('neon',136,4,[81,88,80,38,89],[45,41,36,43,45,38,41,40],[69,72,76,79,81,76,72,74,69,64,67,69,72,74,71,67]),
 ('spire',106,4,[40,52,46,42,48],[43,39,34,41,36,38,39,38],[67,70,74,79,77,74,70,65,60,63,67,72,74,70,69,66]),
 ('siege',148,4,[61,57,29,34,48],[38,38,39,33,38,36,34,33],[50,51,50,57,58,57,51,49,50,57,62,65,63,62,57,49]),
 ('eclipse',128,3,[52,60,48,43,19],[37,38,37,33,42,38,33,32],[61,68,73,74,73,68,65,61,66,69,73,78,76,74,73,68])]
def render(idx,s):
 name,bpm,meter,programs,roots,melody=s
 rate=32000
 settings=new('settings')
 lib.fluid_settings_setnum(settings,b'synth.sample-rate',C.c_double(rate))
 lib.fluid_settings_setint(settings,b'synth.chorus.active',0)
 syn=new('synth',settings)
 assert lib.fluid_synth_sfload(syn,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)>=0
 for i,p in enumerate(programs+[47,56]):
  lib.fluid_synth_program_change(syn,i,p)
  lib.fluid_synth_cc(syn,i,91,46)
  lib.fluid_synth_cc(syn,i,10,[64,90,43,64,69,50,86][i])
 events=[]
 def note(c,n,t,d,v):
  events.extend([(t,1,c,n,v),(t+d-.025,0,c,n,0)])
 bars=32 if meter==3 or idx>=4 else 24
 for b in range(bars):
  start=b*meter;r=roots[b%8];part=b//8
  third=3 if r in [[38,43],[40,45,38],[45,38],[43,36],[38],[37,42]][idx] else 4
  ch=[r,r+7,r+12,r+12+third,r+19,r+24]
  for n in ch[1:4]:note(4,n,start,meter,70 if idx!=5 else 58)
  for j in range(meter*2):
   t=start+j/2
   pat=[[2,1,3,4,2,1,3,4],[2,3,4,5,4,3],[1,4,3,4,2,3,5,4],[0,2,3,4,5,4,3,1],[2,2,1,2,3,1,2,1],[1,2,3,4,3,2]][idx]
   note(2,ch[pat[j]]+(12 if idx in (1,3) else 0),t,.47 if idx in (1,3) else .31,84 if j%2==0 else 69)
   if j in ([0,3,5] if idx>=4 else [0,meter]):
    note(3,r if j==0 else r+7,t,.49 if idx>=4 else 1.35,110)
    note(9,36,t,.22,119)
    if idx>=4 or idx==0:note(5,r+5,t,.48,109)
   if j in ([2,6] if meter==4 else [4]):note(9,[38,39,40,37,38,41][idx],t,.17,94)
   if idx in (2,4) or b%8>=4:note(9,42,t,.16,74 if j%2 else 48)
   if b%8==7 and j>=meter:note(9,45+j%3,t+.25,.19,94)
  if b%8==0:note(9,49,start,1.35,98)
  pair=melody[2*(b%8):2*(b%8)+2]
  split=[1.5,2,.75,2.5,.5,1][idx]
  if part%2:split=meter-split
  for j,(tick,d) in enumerate([(0,split),(split,meter-split)]):
   n=pair[j]
   if b%8==7 and j:n=melody[0]-1
   if part==1 and b%4<2:note(1,n-12,start+tick,d,109)
   else:note(0,n,start+tick,d,110)
   if part>=2:note(1,n+(12 if idx in (0,4) else -12),start+tick,d,84)
   if idx in (0,4,5) and b%8>=4:note(6,n,start+tick,min(d,.46),90)
 frame=lambda beat:round(beat*rate*60/bpm)
 length=frame(bars*meter);pos=0
 arr=np.zeros((length+rate*3,2),dtype=np.float32)
 for t,on,c,k,v in sorted(events)+[(bars*meter+9,0,0,0,0)]:
  end=min(len(arr),frame(t))
  if end>pos:
   addr=P(arr.ctypes.data+8*pos)
   lib.fluid_synth_write_float(syn,end-pos,addr,0,2,addr,1,2);pos=end
  if on:lib.fluid_synth_noteon(syn,c,k,v)
  else:lib.fluid_synth_noteoff(syn,c,k)
 arr[:len(arr)-length]+=arr[length:]
 x=arr[:length]
 x=np.tanh(x*.26/x.std())*.92
 print(name,length/rate,x.std(),flush=True)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-','-c:a','libvorbis','-q:a','2',str(Path(__file__).with_name(name+'.ogg'))],input=x.astype('f').tobytes(),check=True)
 lib.delete_fluid_synth(syn);lib.delete_fluid_settings(settings)
for i,s in enumerate(scores):render(i,s)
