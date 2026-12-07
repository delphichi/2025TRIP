# A/B EP01 配樂＋三語字幕＋標題說明：python3 finish.py（先跑 node render.mjs）
import json,os,sys,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(5)
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def tone(f,dur,dec,h=()):
    t=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*t)+sum(a*np.sin(2*np.pi*f*k*t) for k,a in h))*np.exp(-t/dec)*np.minimum(1,t/.004)
def band(lo,hi,n):b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(n))
def env(t0,t1,fade=1.):
    tt=np.arange(N)/SR;return np.clip(np.minimum((tt-t0)/fade,(t1-tt)/fade),0,1)
tt=np.arange(N)/SR;A0,A1,B0,B1=TL['A0'],TL['A1'],TL['B0'],TL['B1']
w=band(120,900,N);m+=w/np.abs(w).max()*(.55+.45*np.sin(2*np.pi*tt/4))*.03*env(A0-.5,A1+1.2)   # 海浪隨吸4吐4起伏
wd=band(300,2400,N);m+=wd/np.abs(wd).max()*(.5+.5*np.sin(2*np.pi*tt/12+1))*.025*env(B0-.3,B1+.6) # 山風
# ===== 配樂 v2：🅰 夏日烏克麗麗 120 BPM（一小節＝2 秒，吸4＝2 小節、吐4＝2 小節）／🅱 冬日鈴鐺鋼琴 60 BPM（一拍＝1 秒，吸4拍、吐8拍）
def ks(f,dur,damp=.996):  # Karplus-Strong 撥弦
    n=int(dur*SR);p=max(2,int(SR/f));buf=rng.uniform(-1,1,p);out=np.zeros(n)
    for i in range(n):out[i]=buf[i%p];buf[i%p]=damp*.5*(buf[i%p]+buf[(i+1)%p])
    return out*np.minimum(1,np.arange(n)/SR/.002)
_ks={}
def uke(f,dur=1.):
    k=(round(f,1),dur)
    if k not in _ks:_ks[k]=ks(f,dur)
    return _ks[k]
def strum(ch,t,v,up=False):
    for j,f in enumerate(ch[::-1] if up else ch):add(uke(f),t+j*.012,v)
def bell(f,dur=2.5):
    x=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*2.76*x)*np.exp(-x/.4)+.25*np.sin(2*np.pi*f*5.4*x)*np.exp(-x/.15))*np.exp(-x/.9)*np.minimum(1,x/.003)
def shaker(t,v):x=band(5000,11000,int(.06*SR))*np.exp(-np.arange(int(.06*SR))/SR/.015);add(x/np.abs(x).max(),t,v)
UK={'C':[261.6,329.6,392,523.3],'G':[293.7,392,493.9,587.3],'Am':[261.6,329.6,440,523.3],'F':[261.6,349.2,440,523.3]}
BASS={'C':65.4,'G':98,'Am':110,'F':87.3}
# 開場 0–A0：輕鐘琴琶音（兩邊都有）
for j,f in enumerate([523.3,659.3,784,1046.5,784,659.3,880,1046.5,784,659.3,523.3,659.3]):add(bell(f,1.6),.4+j*.5,.09)
for j,ch in enumerate(['C','F','G','C','Am','F','G','C','C','G','F','C','G']):strum(UK[ch],.3+j*.5,.06,j%2==1)
# 🅰 衝浪段（含換場前 1.5 秒收尾）
prog=['C','G','Am','F'];bt=.5
for bar in range(int((A1-A0)/2)+1):
    t0=A0+bar*2;ch=prog[bar%4]
    if t0>=A1+1.2:break
    for q,(o,up,v) in enumerate([(0,0,.10),(1,0,.07),(1.5,1,.05),(2.5,1,.05),(3,0,.07),(3.5,1,.05)]):
        if t0+o*bt<A1+1.3:strum(UK[ch],t0+o*bt,v,up)
    for o in(0,2):add(tone(BASS[ch],.9,.3,((2,.3),)),t0+o*bt,.16)
    for o in range(8):shaker(t0+o*.25,.025 if o%2 else .04)
    mel={'C':[784,659.3,784,880],'G':[740,784,880,987.8],'Am':[880,784,659.3,784],'F':[698.5,784,880,1046.5]}[ch]
    for o,f in enumerate(mel):add(uke(f,.8),t0+o*bt,.045)
# 🅱 滑雪段：每口 12 拍（吸 4＋吐 8），吐氣時旋律慢慢往下走
BCH=[[174.6,261.6,349.2,440],[146.8,220,293.7,349.2],[116.5,233.1,293.7,349.2],[130.8,196,261.6,329.6]]
for k in range(TL['B_N']):
    t0=B0+k*(TL['B_IN']+TL['B_OUT'])
    for j in range(4):add(bell([698.5,784,880,1046.5][j],2.4),t0+j,.07)       # 吸：往上
    for j,f in enumerate([1046.5,987.8,880,784,698.5,659.3,587.3,523.3]):add(bell(f,2.6),t0+4+j,.06)  # 吐 8：慢慢往下
    for q,ch in enumerate([BCH[(2*k)%4],BCH[(2*k+1)%4],BCH[(2*k+2)%4]]):
        L=int(4.2*SR);x=np.arange(L)/SR;p=sum(np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*1.004*x) for f in ch)*np.minimum(1,x/1.2)*np.minimum(1,(4.2-x)/1.2);add(p,t0+q*4,.016)
        add(tone(ch[0]/2,3.5,1.2,((2,.3),)),t0+q*4,.08)
    for j in range(12):add(bell(2093,.8)*.5,t0+j+.5,.012)   # 遠處小鈴
# 換場與結尾
for j,f in enumerate([1046.5,880,784]):add(bell(f,2),A1+.3+j*.35,.06)
fe=TL['FIND']-3.5
for j,ch in enumerate([UK['F'],UK['G'],UK['C']]):strum(ch,fe+j*1.2,.11)
for j,f in enumerate([523.3,659.3,784,1046.5,1318.5]):add(bell(f,2.5),TL['FIND']+.2+j*.25,.1)
for j in range(4):strum(UK['C'] if j%2==0 else UK['F'],TL['FIND']+1.6+j*.7,.09,j%2==1)
for t,kd,v in EV:
    if kd=='in':add(sig_in(v),t,.42)
    if kd=='out':add(sig_out(v),t,.5)
    if kd=='whoosh':x=band(400,3000,int(1.2*SR))*np.hanning(int(1.2*SR));add(x/np.abs(x).max(),t,.1)
    if kd=='glide':n=int(6*SR);x=band(1500,6000,n)*np.hanning(n);add(x/np.abs(x).max(),t,.05)
    if kd=='beat':
        for q in range(3):
            for o,a in((0,.3),(.22,.2)):y=np.arange(int(.18*SR))/SR;add(np.sin(2*np.pi*58*y)*np.exp(-y/.05),t+q*.7+o,a)
    if kd=='pop':[add(tone(f,.5,.15,((2,.3),)),t+q*.08,.08) for q,f in enumerate((523,784))]
    if kd=='swap':[add(tone(f,.6,.2,((2,.3),)),t+q*.12,.09) for q,f in enumerate((587,880))]
    if kd=='fan':[add(tone(f,1.4,.5,((2,.3),)),t+q*.1,.09) for q,f in enumerate((523,659,784,1046.5))]
m*=np.minimum(1,(T-tt)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
L={'zh-TW':dict(h='衝浪還是滑雪？兩種呼吸做完再選。',hb='先摸一下心跳，記住它跳多快。',ru='🅰 衝浪：吸 4、吐 4。🅱 滑雪：吸 4、吐 8。比比看，哪個讓你更平靜。',ai='衝浪 · 第 {} 口\n吸 4，划上浪頭',ao='吐 4，順著浪滑下',sw='換 🅱 滑雪：吐氣更長，數到 8。',bi='滑雪 · 第 {} 口\n吸 4，站高看坡',bo='吐 8，蹲低慢慢滑',f='再摸一下心跳。哪一個讓你比較平靜？',q='留言告訴我：A 還是 B？\n給自己一分鐘，好好呼吸。'),
'en':dict(h='Surf or ski? Try both breaths, then choose.',hb='First, feel your heartbeat. Remember how fast it is.',ru='A, surf: in 4, out 4. B, ski: in 4, out 8. Which one feels calmer?',ai='Surf · breath {}\nIn 4, paddle up the wave',ao='Out 4, ride down the wave',sw='Switch to B, ski: a longer out-breath, count to 8.',bi='Ski · breath {}\nIn 4, stand tall',bo='Out 8, crouch and glide',f='Feel your heartbeat again. Which one felt calmer?',q='Comment A or B!\nGive yourself one minute to breathe.'),
'es':dict(h='¿Surf o esquí? Prueba las dos respiraciones y elige.',hb='Primero, siente tu corazón. Recuerda qué tan rápido late.',ru='A, surf: inhala 4, exhala 4. B, esquí: inhala 4, exhala 8. ¿Cuál te calma más?',ai='Surf · respiración {}\nInhala 4, rema hacia la ola',ao='Exhala 4, baja con la ola',sw='Cambia a B, esquí: exhala más largo, cuenta hasta 8.',bi='Esquí · respiración {}\nInhala 4, ponte alto',bo='Exhala 8, agáchate y desliza',f='Siente tu corazón otra vez. ¿Cuál te calmó más?',q='¡Comenta A o B!\nDate un minuto para respirar.')}
for lg,z in L.items():
    c=[(.1,2.95,z['h']),(3,4.45,z['hb']),(4.5,6.45,z['ru'])]
    for k in range(TL['A_N']):t=A0+k*(TL['A_IN']+TL['A_OUT']);c+=[(t,t+TL['A_IN']-.05,z['ai'].format(k+1)),(t+TL['A_IN'],t+TL['A_IN']+TL['A_OUT']-.05,z['ao'])]
    c+=[(A1,B0-.05,z['sw'])]
    for k in range(TL['B_N']):t=B0+k*(TL['B_IN']+TL['B_OUT']);c+=[(t,t+TL['B_IN']-.05,z['bi'].format(k+1)),(t+TL['B_IN'],t+TL['B_IN']+TL['B_OUT']-.05,z['bo'])]
    c+=[(B1,TL['FIND']-.05,z['f']),(TL['FIND'],T,z['q'])]
    open(f'{d}/video/AB01-衝浪vs滑雪.{lg}.srt','w').write(''.join(f'{i}\n{ts(a)} --> {ts(b)}\n{x}\n\n' for i,(a,b,x) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write(f"""# A/B 呼吸比較 EP01：衝浪 vs 滑雪（Shorts 9:16，{T:.1f} 秒）
**中** 衝浪還是滑雪？吸4吐4 vs 吸4吐8｜哪種呼吸讓你更平靜 🏄⛷️ 小章魚 · FeelFul
**EN** Would You Rather Breathe? Surf 4-4 vs Ski 4-8 | Which Calms You More? 🏄⛷️ Tiny Octopus · FeelFul
**ES** ¿Surf o esquí? Respira 4-4 vs 4-8 | ¿Cuál te calma más? 🏄⛷️ FeelFul

**說明**
先摸一下心跳。
🅰 衝浪：吸 4 秒划上浪頭，吐 4 秒順著浪滑下（2 口）。
🅱 滑雪：吸 4 秒站高，吐 8 秒蹲低慢慢滑（2 口）。
再摸一次心跳——哪一個讓你比較平靜？留言 A 或 B！
不憋氣，站著坐著都可以。給自己一分鐘，好好呼吸。
""")
z=d+'/video/AB01-衝浪vs滑雪-中文-v4.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
print('ok',z)
