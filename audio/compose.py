"""Offline mix for Ashen Front. All notes and synthesized timbres are original."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from pathlib import Path
import subprocess, math, functools
out=Path(__file__).parent
fs=32000
r=np.random.default_rng(3240)
pi=np.pi
def tm(d):return np.arange(round(fs*d),dtype=float)/fs
def hz(n):return 440*2**((n-69)/12)
def filt(x,f,kind='low',order=2):return sosfilt(butter(order,f,btype=kind,fs=fs,output='sos'),x)
def noise(t,lo=30,hi=14500):
 x=filt(r.standard_normal(len(t)),[lo,hi],'bandpass')
 return x/(1e-7+np.std(x))
def env(t,a=.003,dec=0,rel=.024):
 return (1-np.exp(-t/a))*np.exp(-t*dec)*np.clip((t[-1]-t)/rel,0,1)
def sine(t,f,det=0):return np.sin(2*pi*f*(1+det)*t)
def drop(t,a,b,rate):
 return np.sin(2*pi*(b*t+(a-b)*(1-np.exp(-rate*t))/rate))
def metal(t,f,dec):
 return sum(sine(t,f*k)*np.exp(-t*(dec+i*4))/(1+i*.7) for i,k in enumerate([1,1.498,2.07,2.68,3.19,4.32,6.17]))
def write(name,signal,gain=.95,quality='4'):
 data=filt(signal,34,'high')
 data=np.tanh(data)*gain
 ff=['ffmpeg','-v','error','-y','-f','f32le','-ar',str(fs),'-ac','1','-i','pipe:0','-c:a','libvorbis','-q:a',quality,str(out/(name+'.ogg'))]
 subprocess.run(ff,input=data.astype('<f4').tobytes(),check=True)
 print(name,'%0.2fs'%(len(data)/fs),'rms',round(float(np.sqrt(np.mean(data**2))),3),flush=True)
def attack(t):return env(t,.0008,0,.02)
def sfx():
 t=tm(.28)
 shot=drop(t,235,55,43)*np.exp(-t*23)+.5*noise(t,145,1180)*np.exp(-t*35)+.53*noise(t,2200,11500)*np.exp(-t*155)
 shot+=.36*np.roll(noise(t,1300,6300)*np.exp(-t*95),1450)+.14*metal(t,590,30)
 write('pulse',shot*attack(t)*1.36)
 t=tm(.185)
 write('impact',(noise(t,300,3300)*.52*np.exp(-t*51)+drop(t,372,96,81)*np.exp(-t*26)+noise(t,2800,11600)*np.exp(-t*132)*.57)*attack(t))
 t=tm(.34)
 write('crit',(metal(t,1145,13)*.45+drop(t,340,81,42)*np.exp(-t*17)+noise(t,2000,8900)*np.exp(-t*66)*.77)*attack(t))
 t=tm(.265)
 airy=noise(t,245,4700)*np.exp(-((t-.09)/.061)**2)
 write('cut',(.37*airy+.49*drop(t,1170,94,16)*np.exp(-((t-.102)/.056)**2)+.32*metal(t,1720,15))*attack(t))
 t=tm(.39)
 write('blade',(.58*metal(t,725,11)+1.2*drop(t,242,52,28)*np.exp(-t*17)+.62*noise(t,800,7600)*np.exp(-t*61))*attack(t))
 t=tm(.88)
 write('blast',(drop(t,185,42,28)*np.exp(-t*6)+noise(t,65,570)*1.22*np.exp(-t*6)+.56*noise(t,965,10200)*np.exp(-t*21))*attack(t))
 t=tm(.74)
 shatter=noise(t,1500,12000)*np.exp(-t*13)*.52+drop(t,261,52,20)*np.exp(-t*7)
 for i in range(19):shatter+=np.roll(metal(t,r.uniform(980,3270),22)*.19,int(r.uniform(0,fs*.28)))
 write('break',shatter*attack(t))
 t=tm(.78)
 write('reward',sum(np.roll(metal(t,hz(note),7.5)*.42,round(fs*i*.071)) for i,note in enumerate([69,73,76,81,88]))*attack(t))
 t=tm(.4)
 write('hurt',(.54*noise(t,110,950)*np.exp(-t*19)+1.25*drop(t,194,52,13)*np.exp(-t*9)+.34*drop(t,210,80,11)*np.exp(-t*9))*attack(t))
 t=tm(.27)
 write('arc',(.5*noise(t,1300,8600)*np.sin(67*pi*t)**4+.72*drop(t,1455,98,12)+.5*drop(t,266,63,16))*env(t,.001,12))
 t=tm(.46)
 write('dash',(.3*noise(t,320,3200)*np.exp(-((t-.106)/.082)**2)+.45*drop(t,96,930,2.7)*np.exp(-t*7)+.3*metal(t,710,16))*env(t,.008,0))
def groove(name,bpm,bars,roots,motif,mode):
 beat=60/bpm
 N=round(beat*bars*4*fs)
 rhythm,low,harm,lead,air=np.zeros((5,N))
 def add(dst,at,x,v=1):
  i=round(at*beat*fs)%N
  n=min(len(x),N-i)
  dst[i:i+n]+=x[:n]*v
  if n<len(x):dst[:len(x)-n]+=x[n:]*v
 t=tm(.46)
 kick=np.tanh((drop(t,196,49,39)+.42*drop(t,514,96,65)+.8*noise(t,2800,7900)*np.exp(-t*178))*env(t,.0007,11)*1.87)
 t=tm(.35)
 snare=(.75*drop(t,339,158,57)*np.exp(-t*17)+.69*noise(t,850,10600)*np.exp(-t*14)+.25*metal(t,194,18))*attack(t)
 t=tm(.24)
 hat=noise(t,5900,14100)*env(t,.0006,55)
 openhat=noise(t,5500,12200)*env(t,.001,15)
 t=tm(1.7)
 cymbal=(noise(t,5300,14100)+.22*metal(t,2510,3))*env(t,.005,2.43)
 @functools.lru_cache(None)
 def voice(tone,n,d):
  t=tm(d*beat)
  f=hz(n);p=2*pi*f*t
  if tone=='bass':
   bod=np.sin(p+.63*np.sin(2*p)*np.exp(-t*8))+.36*np.sin(p*2)+.22*np.sin(p*3)+.18*np.sin(p*5)
   return filt(np.tanh(bod*1.66)*env(t,.004,1.6,.03),1170)
  if tone=='pad':
   return sum((sine(t,f,k)+.32*sine(t,2*f,k)+.15*sine(t,3*f,k))*env(t,.21,0,.39) for k in (-.004,.0031,.0002))*.34
  if tone=='key':
   return (np.sin(p+2.7*np.sin(p*2.003)*np.exp(-t*17))+.37*np.sin(2.003*p)+.15*np.sin(3.01*p))*env(t,.004,6.5)
  if tone=='bell':
   return (np.sin(p+.4*np.sin(2.004*p))+.26*sine(t,f*3.99)*np.exp(-t*3)+.1*metal(t,f*2.01,6))*env(t,.003,2.2,.16)
  if tone=='edge':
   wave=sum(np.sin((harmonic*p)*(1+det))*(.76**(harmonic-1)) for det in (-.004,.004) for harmonic in range(1,9))
   return filt(np.tanh(wave*1.37)*env(t,.005,1.26,.036),2900)
  if tone=='line':
   q=p+.09*np.sin(2*pi*5*t)
   return np.tanh((np.sin(q)+.53*np.sin(2.002*q)+.23*np.sin(3*q)+.32*np.sin(.998*q))*1.26)*env(t,.026,.99,.115)
 soft=mode=='story'
 hard=mode=='siege'
 for b in range(bars):
  at=b*4;n,major=roots[b%len(roots)]
  chord=[n+12,n+15+major,n+19,n+26]
  part=(b//4)%8
  full=hard or part in [1,3,4,6,7]
  for j,key in enumerate(chord):
   add(harm,at+j*.045,voice('pad',key+12,4.52),(.095 if soft else .067))
  if soft:
   add(low,at,voice('pad',n+12,4.25),.17)
   for j in range(8):
    add(air,at+j*.5,voice('bell',chord[[0,2,1,2,3,1,2,1][j]]+12,2.2),.085)
  else:
   for j in ([0,.75,1.5,2.5,3.5] if hard and b%2 else [0,1,2,3] if full and mode!='deep' else [0,1.5,2.75] if b%2 else [0,1.75,2.5]):
    add(rhythm,at+j,kick,.78)
   for j in ([1,3] if mode!='deep' or full else [2]):add(rhythm,at+j+.012,snare,.51)
   for j in range(8):
    add(rhythm,at+j*.5+.014,(openhat if j%4==3 and full else hat),.077 if j%2 else .04)
    if (j in (1,6) and full) or hard:add(rhythm,at+j*.5+.25,hat,.031)
   if b%8==0:add(rhythm,at,cymbal,.117)
   if b%4==3:
    for k in range(3 if b%8==7 else 1):add(rhythm,at+3.5+k*.1667,snare,.135+k*.065)
    add(rhythm,at+2.3,cymbal[::-1],.046)
   for j in range(8):
    off=12 if j in [3,7] and full else (7 if j==6 and b%2 else 0)
    add(low,at+j*.5,voice('bass',n+off,.43 if j%2 else .38),.39 if j%2 else .32)
   if (hard or full and b%8<6):
    for j in [0,.75,1.5,2,2.5,3.5] if hard else [0,1.5,2.75]:
     for interval in [0,7]:add(air,at+j,voice('edge',n+12+interval,.31 if hard else .55),.096)
   seq=[0,2,3,1,2,0,1,2] if b%2 else [0,1,2,1,3,2,1,2]
   for j in range(8):
    if hard or part not in (2,5) or j%2==0:add(air,at+j*.5,voice('key',chord[seq[j]]+24,.75),.117 if j%2 else .075)
  if soft or hard or part in [1,2,4,6,7]:
   for at2,key,d in motif[b%len(motif)]:
    if key==-1:continue
    add(lead,at+at2,voice('bell' if soft or part==2 else 'line',key+(12 if soft else 0),d),.216 if soft else .166)
    if full and b%8>5:add(lead,at+at2,voice('line',key-12,d),.077)
 def echo(x,step):
  return x+np.roll(x,round(fs*beat*step))*.27+np.roll(x,round(2*fs*beat*step))*.12
 pulse=1-(.04 if soft else .28)*np.exp(-((np.arange(N)/fs/beat)%1)*6)
 music=filt(harm+echo(lead,.75)+echo(air,.75),9000)
 t=tm(1.65)
 impulse=noise(t,300,5300)*env(t,.035,4)
 impulse*=.176/np.linalg.norm(impulse)
 wet=fftconvolve(music,impulse)
 wet[:len(impulse)-1]+=wet[N:]
 bus=(music+wet[:N]+low)*pulse+rhythm
 write(name,bus*(1.38 if soft else 1.04),.94,'4')
if __name__=='__main__':
 sfx()
 home=[[(0,69,1.35),(1.5,73,.47),(2,76,1.85)],[(0,74,.9),(1,73,1.44),(2.5,69,.47),(3,66,1)],[(0,64,.97),(1,69,.9),(2,73,.72),(2.75,71,1.2)],[(0,68,1.45),(1.5,66,.5),(2,64,1.5)]]
 roots=[(30,0),(26,1),(33,1),(28,1)]
 groove('orbit',128,32,roots,home,'orbit')
 groove('cavern',112,32,[(26,0),(34,1),(29,1),(36,1)],[[(0,69,1.2),(1.5,72,.47),(2,74,1.7)],[(0,70,.9),(1,69,.48),(1.5,65,2.3)],[(0,64,1),(1,65,.5),(1.5,69,1.3),(3,72,.87)],[(0,67,1.38),(1.5,64,.48),(2,62,1.92)]],'deep')
 groove('alarm',152,16,[(30,0),(31,1),(30,0),(28,1),(30,0),(26,1),(33,1),(28,1)],[[(0,66,.4),(.75,73,.6),(1.5,66,.44),(2,76,.91),(3,73,.47)],[(0,71,.89),(1,74,.65),(2,71,.67),(3,67,.89)],[(0,66,.72),(.75,73,.68),(1.5,76,.48),(2,78,1.76)],[(0,76,.9),(1,71,1.5),(2.5,68,.54),(3.25,64,.67)]],'siege')
 groove('hearth',82,8,roots,home,'story')
