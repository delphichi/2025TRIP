import sys,os,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;T=36;N=T*SR;n,zh=sys.argv[1:3];rng=np.random.default_rng(5);m=np.zeros(N)
def add(x,t,v):
    i=int(t*SR);k=min(len(x),N-i)
    if k>0:m[i:i+k]+=x[:k]*v
def tone(f,dur,dec,h=()):
    t=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*t)+sum(a*np.sin(2*np.pi*f*k*t) for k,a in h))*np.exp(-t/dec)*np.minimum(1,t/.008)
CH=[[146.8,220,261.6,329.6],[130.8,196,261.6,329.6],[174.6,220,261.6,349.2],[196,246.9,293.7,392]];bt=60/72
if n=='ink':CH=[[110,164.8,220,261.6],[98,146.8,196,246.9],[87.3,174.6,220,261.6],[98,164.8,196,246.9]]
t=-2.;k=0
while t<T:
    c=CH[k%4];L=int(5.6*SR);tt=np.arange(L)/SR;e=np.minimum(1,tt/1.2)*np.minimum(1,(5.6-tt)/1.2);x=sum(np.sin(2*np.pi*f*tt)+.5*np.sin(2*np.pi*f*1.003*tt) for f in c)*e
    s=max(t,0);add(x[int((s-t)*SR):],s,.028 if n!='card' else .016)
    for j in range(6):
        q=t+j*bt
        if q<.0:continue
        if n=='line':add(tone(c[(j*3+k)%4]*2,1.2,.35,((2,.35),(3,.12))),q,.055)
        if n=='card':add(tone(c[(j*3+k)%4]*2,.5,.13,((2.0,.5),(4.1,.25))),q,.07);add(np.diff(rng.standard_normal(1800))*np.exp(-np.arange(1799)/260),q+bt/2,.022)
        if n=='ink' and j%3==0:add(tone(c[(j+k)%4]*2,3,1.1,((2,.2),)),q,.04)
    t+=5;k+=1
for b in range(3):
    s=3+b*10;add(sig_in(4),s,.42);add(sig_out(6),s+4,.5)
    if n=='line' and b!=1:
        L=int(2.2*SR);x=np.arange(L)/SR;bb,aa=butter(2,[700/(SR/2),5000/(SR/2)],'band');add(lfilter(bb,aa,rng.standard_normal(L))*np.minimum(1,x/.12)*np.exp(-x/.7),s+4.3,.16)
        for q in range(9):add(tone(900+q*97%500,.12,.03),s+5.3+q*.14,.035)
    if n=='card':
        for q in range(14):add(tone(1500,.04,.008),s+.3+q*.7,.03)   # 齒輪
        for q in(0,4):add(tone(190,.12,.03,((2.3,.5),)),s+q,.18)     # 按鈕
        if b==1:
            for q,f in enumerate((330,262)):add(tone(f,.35,.12,((3,.3),)),s+1.5+q*.15,.12)
m*=np.minimum(1,(T-np.arange(N)/SR)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(f'{d}/{n}.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{d}/{n}_raw.mp4','-i',f'{d}/{n}.wav','-c:v','copy','-c:a','aac','-b:a','160k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',f'{d}/{zh}-手機預覽.mp4'],check=True)
