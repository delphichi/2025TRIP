# 章魚音樂階梯 EP01 配樂＋三語字幕＋標題說明：python3 finish.py（先跑 node render.mjs）
# 曲：Jingle Bells（Pierpont 1857，公有領域），旋律照用戶簡譜 1=F，事件檔逐音合成
import json,os,sys,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(7)
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def band(lo,hi,n):b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(n))
def bell(f,dur=1.6):
    x=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*x)+.45*np.sin(2*np.pi*f*2.76*x)*np.exp(-x/.35)+.2*np.sin(2*np.pi*f*5.4*x)*np.exp(-x/.12))*np.exp(-x/.7)*np.minimum(1,x/.003)
def hum(f,dur):  # 柔和「嗯～」哼唱聲：基音＋少量泛音＋顫音
    x=np.arange(int(dur*SR))/SR;vib=1+.004*np.sin(2*np.pi*5.2*x);ph=2*np.cumsum(np.pi*f*vib)/SR
    return (np.sin(ph)+.35*np.sin(2*ph)+.12*np.sin(3*ph))*np.minimum(1,x/.05)*np.minimum(1,(dur-x)/.08).clip(0)
def tone(f,dur,dec):x=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*x)+.3*np.sin(4*np.pi*f*x))*np.exp(-x/dec)*np.minimum(1,x/.005)
def jingle(t,v):
    n=int(.12*SR);x=band(4000,12000,n)*np.exp(-np.arange(n)/SR/.03);add(x/np.abs(x).max(),t,v)
BT=TL['BT'];S0=TL['SONG0']
# 和弦（照簡譜上方和弦記號，每小節一個）
CH='F F F Bb Gm C C F F F F Bb Gm F C F F F F F Bb F G C F F F F Bb F C F C F'.split()
CF={'F':[174.6,220,261.6],'Bb':[116.5*2,146.8*2,174.6],'Gm':[196,233.1,293.7],'C':[196,261.6,329.6],'G':[196,246.9,293.7]}
BS={'F':87.3,'Bb':58.3,'Gm':98,'C':65.4,'G':98}
for k,ch in enumerate(CH):
    t0=S0+k*4*BT;L=int(4*BT*SR+.3*SR);x=np.arange(L)/SR
    pad=sum(np.sin(2*np.pi*f*x)+.3*np.sin(2*np.pi*f*1.003*x) for f in CF[ch])*np.minimum(1,x/.25)*np.minimum(1,(L/SR-x)/.3);add(pad,t0,.018)
    for b in(0,2):add(tone(BS[ch],1.2,.35),t0+b*BT,.14)
    for e in range(8):jingle(t0+e*BT/2,.05 if e%2==0 else .025)   # 雪橇鈴
for t,kd,f,dur in [e if len(e)==4 else e+[0] for e in EV]:
    if kd=='note':
        add(bell(f*2),t,.15)          # 階梯音：鐘琴（高八度更亮）
        add(hum(f,max(.15,dur*.92)),t,.05)  # 輕輕的哼唱聲＝示範「每一階哼一個音」
        n=int(.08*SR);y=np.arange(n)/SR;add(np.sin(2*np.pi*90*y)*np.exp(-y/.03),t,.06)  # 落腳聲
    if kd=='pop':[add(bell(f,1.2),f*0+.3+q*.12,.06) for q,f in enumerate((523.3,659.3,784))]
# 開場：小扇貝生氣（低沉悶哼）→ 溫柔鐘琴邀請
for q in range(3):n=int(.35*SR);y=np.arange(n)/SR;add(np.sin(2*np.pi*(120-40*y)*y)*np.exp(-y/.12),.6+q*.8,.08)
for j,f in enumerate([523.3,659.3,784,880,784,659.3]):add(bell(f,1.4),3.1+j*.33,.07)
# 唱完：一口長氣（招牌吐氣聲）＋和弦收尾
add(sig_out(4),TL['CALM']+.2,.55)
for j,f in enumerate([349.2,440,523.3,698.5,880]):add(bell(f,3),TL['CALM']+.1+j*.2,.07)
for j,f in enumerate([523.3,659.3,784,1046.5]):add(bell(f,2.5),TL['OUT']+.3+j*.3,.08)
tt=np.arange(N)/SR;wd=band(300,2000,N);m+=wd/np.abs(wd).max()*.012   # 雪夜微風
m*=np.minimum(1,(T-tt)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
LY=['Dashing through the snow, in a one-horse open sleigh',"O'er the fields we go, laughing all the way",'Bells on bobtail ring, making spirits bright','What fun it is to ride and sing a sleighing song tonight!','Jingle bells, jingle bells, jingle all the way','Oh what fun it is to ride in a one-horse open sleigh, hey!','Jingle bells, jingle bells, jingle all the way','Oh what fun it is to ride in a one-horse open sleigh','One-horse open sleigh!']
L={'zh-TW':['孩子愛生氣？先別講道理，陪他彈一首歌。能猜到最後一個音嗎？','陪他彈完一首歌，每一階，哼一個音。','唱完了，一起吐一口長氣～','孩子生氣時，你都怎麼做？留言分享你的方法。\n給自己一分鐘，好好呼吸。'],
'en':["Is your kid angry a lot? Skip the lecture, play a song together. Can you guess the last note?",'Play one song together. One step, one hum.','Song done. Now one long breath out together.','What do you do when your kid gets angry? Share in the comments.\nGive yourself one minute to breathe.'],
'es':['¿Tu hijo se enoja seguido? Sin sermón: toquen una canción. ¿Adivinas la última nota?','Toquen juntos una canción. Un escalón, un tarareo.','Terminó la canción. Ahora soltemos el aire largo, juntos.','¿Qué haces cuando tu hijo se enoja? Compártelo en los comentarios.\nDate un minuto para respirar.']}
for lg,z in L.items():
    c=[(.1,2.95,z[0]),(3,S0-.05,z[1])]
    for k,ly in enumerate(LY):a=S0+k*16*BT;c.append((a,min(TL['SONG1'],a+16*BT)-.05,'♪ '+ly))
    c+=[(TL['CALM'],TL['OUT']-.05,z[2]),(TL['OUT'],T,z[3])]
    open(f'{d}/video/音樂階梯01.{lg}.srt','w').write(''.join(f'{i}\n{ts(a)} --> {ts(b)}\n{x}\n\n' for i,(a,b,x) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write(f"""# 章魚音樂階梯 EP01：Jingle Bells（Shorts 9:16，{T:.1f} 秒）
**中** 孩子愛生氣？先別講道理，陪他彈一首歌 🔔 能猜到最後一個音嗎？｜親子呼吸 · FeelFul
**EN** Kid Gets Angry? Skip the Lecture, Play One Song Together 🔔 Can You Guess the Last Note? · FeelFul
**ES** ¿Tu hijo se enoja? Sin sermón, toquen una canción 🔔 ¿Adivinas la última nota? · FeelFul

**說明**
孩子生氣時，先別講道理，陪他一起哼完一首歌。
小章魚跳到哪一階，就一起哼那一個音——哼，就是在吐氣。
唱完，再一起吐一口長長的氣。
孩子生氣時，你都怎麼做？留言分享你的方法。
給自己一分鐘，好好呼吸。

曲：Jingle Bells（James Lord Pierpont, 1857，公有領域），FeelFul 自行編曲合成。
""")
z=d+'/video/音樂階梯01-JingleBells-中文-v2.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=540:-2','-c:v','libx264','-crf','26','-c:a','aac','-b:a','128k',d+'/video/音樂階梯01-手機預覽-v2.mp4'],check=True)
print('ok',z)
