# 最高倒水挑戰 EP01 聲音（程式合成倒水聲）＋三語字幕＋標題說明：python3 finish.py（先跑 node render.mjs）
import json,os,sys,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(3)
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def bp(x,lo,hi):b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,x)
def chime(f,dur=2.):x=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*2.01*x)*np.exp(-x*3)+.15*np.sin(2*np.pi*f*3.98*x)*np.exp(-x*6))*np.exp(-x*1.6)*np.minimum(1,x/.003)
def pour(dur,lv0,lv1):
    """倒水：水柱嘶聲＋落水泡泡聲；杯子越滿，共鳴越高（真實物理：倒進容器時音高會往上爬）"""
    n=int(dur*SR);x=np.arange(n)/SR;u=x/dur;out=np.zeros(n)
    hiss=bp(rng.standard_normal(n),1800,7000);hiss/=np.abs(hiss).max();out+=hiss*.18*(.85+.15*np.sin(2*np.pi*7*x))
    # 杯子共鳴：窄帶噪音，中心頻率隨水位上升
    lv=lv0+(lv1-lv0)*u;fc=380+lv*900;res=np.zeros(n);w=rng.standard_normal(n);blk=2048
    for i in range(0,n,blk):j=min(n,i+blk);f0=fc[i];res[i:j]=bp(w[max(0,i-400):j],f0*.85,f0*1.15)[-(j-i):]
    res/=np.abs(res).max();out+=res*.35
    # 泡泡：短促上滑的正弦，密集隨機
    for k in range(int(dur*38)):
        t0=rng.uniform(0,dur-.05);f0=rng.uniform(500,1300)*(1+lv0+(lv1-lv0)*t0/dur*.8);L=int(rng.uniform(.012,.035)*SR);y=np.arange(L)/SR
        b=np.sin(2*np.pi*(f0*y+f0*18*y*y))*np.exp(-y/(L/SR/3));i=int(t0*SR);out[i:i+L]+=b[:n-i]*rng.uniform(.15,.4)
    env=np.minimum(1,x/.08)*np.minimum(1,(dur-x)/.15);return out*env
tot=0
for e in EV:
    t,kd=e[0],e[1]
    if kd=='in':
        add(sig_in(e[2]),t,.38)
        y=np.arange(int(.15*SR))/SR;add(np.sin(2*np.pi*(220-80*y)*y*2)*np.exp(-y/.04),t+e[2]*.85,.25)   # 積木放上去：咚
    if kd=='pour':k=e[3];add(pour(e[2],k/5,(k+1)/5),t,.55);add(sig_out(e[2]),t,.18)
    if kd=='ding':add(chime([523.25,587.33,659.26,698.46,783.99][e[2]],2.2),t+.05,.16)
    if kd=='done':
        for j,f in enumerate([523.25,659.26,783.99,1046.5,1318.5]):add(chime(f,2.5),t+j*.13,.12)
    if kd=='pop':[add(chime(f,1),.3+q*.1,.08) for q,f in enumerate((783.99,1046.5))]
# 極輕的底墊和弦（不搶水聲）
tt=np.arange(N)/SR;pad=sum(np.sin(2*np.pi*f*tt)+.3*np.sin(2*np.pi*f*1.003*tt) for f in(130.81,196,261.63,329.63));m+=pad*.006*(.7+.3*np.sin(2*np.pi*tt/8))
for j,f in enumerate([523.25,659.26,783.99,1046.5]):add(chime(f,2.5),TL['END']+.3+j*.3,.08)
m*=np.minimum(1,(T-tt)/1.2);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
ins=[e for e in EV if e[1]=='in'];pours=[e for e in EV if e[1]=='pour']
L={'zh-TW':['我賭你撐不到第 5 杯。吐越慢，越不會灑。','吸 2，站高一層。吐，慢慢倒。','第 {} 杯：吸 2，站高一層','吐 {} 秒，慢慢倒……','5 杯都沒灑！彩虹飲料完成。','你撐到第幾杯？留言告訴我。\n給自己一分鐘，好好呼吸。'],
'en':["I bet you can't make it to cup 5. The slower you breathe out, the less you spill.",'Breathe in 2, step up. Breathe out, pour slowly.','Cup {}: breathe in 2, step up','Breathe out {} seconds, pour slowly…','Five cups, no spills! Rainbow drink done.','Which cup did you reach? Tell me in the comments.\nGive yourself one minute to breathe.'],
'es':['Apuesto a que no llegas al vaso 5. Cuanto más lento exhalas, menos derramas.','Inhala 2, sube un nivel. Exhala, sirve despacio.','Vaso {}: inhala 2, sube un nivel','Exhala {} segundos, sirve despacio…','¡Cinco vasos sin derramar! Bebida arcoíris lista.','¿Hasta qué vaso llegaste? Cuéntame en los comentarios.\nDate un minuto para respirar.']}
for lg,z in L.items():
    c=[(.1,2.45,z[0]),(2.5,TL['INTRO']-.05,z[1])]
    for a,b in zip(ins,pours):c+=[(a[0],b[0]-.05,z[2].format(a[3]+1)),(b[0],b[0]+b[2],z[3].format(f'{b[2]:g}'))]
    c+=[(TL['DONE'],TL['END']-.05,z[4]),(TL['END'],T,z[5])]
    open(f'{d}/video/最高倒水挑戰01.{lg}.srt','w').write(''.join(f'{i}\n{ts(a)} --> {ts(b)}\n{x}\n\n' for i,(a,b,x) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write(f"""# 最高倒水挑戰 EP01：彩虹飲料（Shorts 9:16，{T:.1f} 秒）
**中** 慢慢倒 💧 吐氣越慢越不會灑｜我賭你撐不到第 5 杯 · FeelFul
**EN** Pour Slowly 💧 The Slower You Exhale, the Less You Spill | Can You Reach Cup 5? · FeelFul
**ES** Sirve despacio 💧 Exhala lento y no derramas | ¿Llegas al vaso 5? · FeelFul

**說明**
吸 2 秒，小章魚站高一層；吐氣，慢慢倒。
吐越慢，水柱越穩，越不會灑出來。
一杯比一杯高，吐氣也一次比一次長。
你撐到第幾杯？留言告訴我。
給自己一分鐘，好好呼吸。
#breathe #asmr #satisfying
""")
z=d+'/video/最高倒水挑戰01-中文-v1.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=540:-2','-c:v','libx264','-crf','26','-c:a','aac','-b:a','128k',d+'/video/最高倒水挑戰01-手機預覽.mp4'],check=True)
print('ok',z)
