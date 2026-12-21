"""Regenerate the 40 original short weapon sounds with Python, NumPy and ffmpeg."""
from pathlib import Path
import numpy as np, subprocess
# base pitch, glide ratio, length, pulsing attacks, tone family
patterns=[
(285,.27,.12,1,0),(1260,.32,.26,4,1),(1380,1.5,.44,2,3),(145,.32,.41,1,5),
(500,1.8,.15,2,4),(1860,.14,.25,1,1),(750,.42,.16,2,0),(90,2.7,.56,3,2),
(450,.37,.21,1,4),(103,.44,.38,1,5),(840,.56,.17,1,4),(328,.28,.31,2,4),
(280,2.3,.38,2,4),(668,.55,.18,3,4),(928,.35,.25,1,6),(870,1,.61,1,3),
(305,2.1,.26,3,5),(1210,.86,.42,3,3),(294,.63,.48,2,2),(212,.65,.29,4,6),
(470,3.4,.21,3,1),(523,1.7,.47,2,2),(182,.43,.17,1,5),(680,.64,.23,3,4),
(330,.55,.35,1,3),(1060,.24,.16,2,6),(659,1.02,.48,3,6),(390,2,.54,5,3),
(760,.5,.22,3,0),(242,.32,.39,2,5),(1024,.4,.18,2,1),(685,1.08,.34,3,6),
(352,2.6,.33,2,1),(932,.88,.39,4,3),(440,1.5,.5,4,2),(230,.33,.38,3,6),
(740,.6,.46,2,3),(164,2.4,.46,3,5),(987,1.3,.45,4,4),(131,1,.62,2,5)]
for i,(base,glide,duration,count,kind) in enumerate(patterns):
 rng=np.random.default_rng(500+i);rate=24000
 t=np.arange(int(rate*duration))/rate;u=t/duration
 n=rng.normal(0,1,len(t));hiss=np.diff(n,prepend=0);rumble=np.convolve(n,np.ones(21)/5,'same')
 pulse=(u*count)%1
 hz=base*(1+(glide-1)*u**.55)
 p=np.cumsum(2*np.pi*hz/rate)
 tone=np.sin(p)
 if kind==0:y=tone+.25*np.sin(2*p)+.23*hiss
 if kind==1:y=np.tanh(np.sin(p+np.sin(p*.39)*3)*2)+.27*n
 if kind==2:y=tone+.5*np.sin(1.51*p)+np.sin(2.005*p)*.34
 if kind==3:y=tone+.4*np.sin(2.73*p)+.29*np.sin(4.21*p)+.15*hiss*np.exp(-u*7)
 if kind==4:y=.18*tone+(.35*hiss+rumble)*np.sin(np.pi*pulse)
 if kind==5:y=.95*rumble+.18*n+1.34*tone
 if kind==6:y=tone+.58*np.sin(p*2.01)+.25*np.sin(p*3.02)+.3*n*np.exp(-pulse*12)
 env=np.minimum(1,t*450)*np.minimum(1,(1-u)*16)*np.exp(-u*1.8)*(.2+.8*np.exp(-pulse*4))
 y=y*env
 y=np.tanh(.29*y/(np.sqrt(np.mean(y**2))+.00001))
 subprocess.run(['ffmpeg','-nostdin','-y','-loglevel','error','-f','f32le','-ar',str(rate),'-ac','1','-i','pipe:0','-c:a','libvorbis','-q:a','4',str(Path(__file__).parent/f'arm{i}.ogg')],input=y.astype('<f4').tobytes(),check=True)
