# 章魚水槍 EP01 聲音（程式合成）＋三語字幕＋標題說明：python3 finish.py（先跑 node render.mjs）
import json,os,sys,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(9)
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def bp(x,lo,hi):b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,x)
def chime(f,dur=2.):x=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*2.01*x)*np.exp(-x*3))*np.exp(-x*1.8)*np.minimum(1,x/.003)
def bip(f,dur=.07):x=np.arange(int(dur*SR))/SR;return np.sign(np.sin(2*np.pi*f*x))*.3*np.exp(-x/.03)
def splash(dur=.6):
    n=int(dur*SR);x=np.arange(n)/SR;y=bp(rng.standard_normal(n),900,6000)*np.exp(-x/.15);y/=np.abs(y).max()
    for k in range(25):
        t0=rng.uniform(0,dur*.6);f0=rng.uniform(600,1600);L=int(.025*SR);z=np.arange(L)/SR;i=int(t0*SR);y[i:i+L]+=np.sin(2*np.pi*(f0*z+f0*15*z*z))*np.exp(-z/.008)[:n-i]*.4
    return y
def jet(dur):   # 噴水：高頻嘶聲＋穩定後變細（吐越穩聲音越乾淨）
    n=int(dur*SR);x=np.arange(n)/SR;u=x/dur;h=bp(rng.standard_normal(n),1500,8000);h/=np.abs(h).max()
    rough=bp(rng.standard_normal(n),200,900);rough/=np.abs(rough).max()
    wob=(1-u)**1.5;y=h*(.25+.1*np.sin(2*np.pi*9*x))+rough*.35*wob*(.5+.5*np.sin(2*np.pi*3*x))
    return y*np.minimum(1,x/.05)*np.minimum(1,(dur-x)/.12)
def slurp(dur):  # 吸水：低沉咕嚕
    n=int(dur*SR);x=np.arange(n)/SR;y=bp(rng.standard_normal(n),150,700);y/=np.abs(y).max();y*=.5+.5*np.sin(2*np.pi*4*x)**2
    for k in range(int(dur*10)):
        t0=rng.uniform(0,dur-.06);f0=rng.uniform(180,420);L=int(.05*SR);z=np.arange(L)/SR;i=int(t0*SR);y[i:i+L]+=np.sin(2*np.pi*(f0*z+f0*6*z*z))*np.exp(-z/.015)*.5
    return y*np.minimum(1,x/.2)*np.minimum(1,(dur-x)/.2)
NOTE=[523.25,587.33,659.26,698.46,783.99]
ins=[e for e in EV if e[1]=='in'];sq=[e for e in EV if e[1]=='squirt']
for e in EV:
    t,kd=e[0],e[1]
    if kd=='in':
        add(sig_in(e[2]),t,.38);add(slurp(e[2]),t,.12)
        for q in range(int(e[2]/.5)):add(bip(880 if q%2 else 660),t+q*.5+.1,.05)   # 瞄準中：嗶
    if kd=='squirt':
        add(jet(e[2]),t,.32);add(sig_out(e[2]),t,.15)
        lk=t+.658*e[2];add(bip(1318.5,.09),lk,.08);add(bip(1760,.12),lk+.1,.08)        # LOCK ON
        n=int((e[2]*.34)*SR);x=np.arange(n)/SR;w=bp(rng.standard_normal(n),300,1200);w/=np.abs(w).max();add(w*np.minimum(1,x/.3)*(.5+.5*np.sin(2*np.pi*(8+x*20)*x)),lk,.1)  # 風車轉起來
    if kd=='hit':add(splash(),t,.4);add(chime(NOTE[e[2]],2.2),t+.04,.17)
    if kd=='done':
        for j,f in enumerate([523.25,659.26,783.99,1046.5,1318.5]):add(chime(f,2.5),t+j*.12,.13)
    if kd=='pop':[add(chime(f,1),.3+q*.1,.08) for q,f in enumerate((783.99,1046.5))]
# 遊樂園音樂盒（很輕）：C G Am F
tt=np.arange(N)/SR;prog=[[261.63,329.63,392],[246.94,293.66,392],[220,261.63,329.63],[220,261.63,349.23]]
for b in range(int(T/2)):
    ch=prog[b%4]
    for j,f in enumerate(ch+[ch[1]*2]):add(chime(f*2,1.2),b*2+j*.5,.025)
for j,f in enumerate([523.25,659.26,783.99,1046.5]):add(chime(f,2.5),TL['END']+.3+j*.3,.08)
m*=np.minimum(1,(T-tt)/1.2);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
L={'zh-TW':['章魚其實是一把水槍：吸水進身體，再從小管子噴出去。','吸 3，吸水加瞄準。吐氣，越吐越穩，鎖定！','第 {} 個靶：吸 3，吸水加瞄準','吐 {} 秒，穩穩噴……','5 個全中！','你噴中幾個？留言告訴我。\n給自己一分鐘，好好呼吸。'],
'en':["An octopus is actually a water gun: it pulls water in, then jets it out through a little tube.",'Breathe in 3: fill up and aim. Breathe out: the longer you exhale, the steadier — lock on!','Target {}: breathe in 3, fill up and aim','Breathe out {} seconds, steady…','All 5 hit!','How many did you hit? Tell me in the comments.\nGive yourself one minute to breathe.'],
'es':['El pulpo es en realidad una pistola de agua: toma agua y la lanza por un tubito.','Inhala 3: llénate y apunta. Exhala: cuanto más exhalas, más firme. ¡Fijado!','Objetivo {}: inhala 3, llénate y apunta','Exhala {} segundos, firme…','¡Los 5 acertados!','¿Cuántos acertaste? Cuéntame en los comentarios.\nDate un minuto para respirar.']}
for lg,z in L.items():
    c=[(.1,2.45,z[0]),(2.5,TL['INTRO']-.05,z[1])]
    for a,b in zip(ins,sq):c+=[(a[0],b[0]-.05,z[2].format(a[3]+1)),(b[0],b[0]+b[2],z[3].format(f'{b[2]:g}'))]
    c+=[(TL['DONE'],TL['END']-.05,z[4]),(TL['END'],T,z[5])]
    open(f'{d}/video/章魚水槍01.{lg}.srt','w').write(''.join(f'{i}\n{ts(a)} --> {ts(b)}\n{x}\n\n' for i,(a,b,x) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write(f"""# 章魚水槍 EP01：遊樂園打靶（Shorts 9:16，{T:.1f} 秒）
**中** 章魚其實是一把水槍 🎯 吸水瞄準、吐氣鎖定｜你噴中幾個？ · FeelFul
**EN** An Octopus Is Actually a Water Gun 🎯 Breathe In to Aim, Breathe Out to Lock On · FeelFul
**ES** El pulpo es una pistola de agua 🎯 Inhala para apuntar, exhala para fijar · FeelFul

**說明**
真的章魚會把水吸進身體，再從一根小管子（漏斗）噴出去，牠就是這樣游泳、也這樣呼吸。
跟著小章魚：吸 3 秒吸水瞄準，吐氣噴出去——吐越久越穩，準星變綠就鎖定！
5 個靶一個比一個遠，你噴中幾個？留言告訴我。
給自己一分鐘，好好呼吸。
""")
z=d+'/video/章魚水槍01-中文-v1.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=540:-2','-c:v','libx264','-crf','26','-c:a','aac','-b:a','128k',d+'/video/章魚水槍01-手機預覽.mp4'],check=True)
print('ok',z)
