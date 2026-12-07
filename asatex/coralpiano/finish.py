# 珊瑚鋼琴猜歌 EP01 配樂＋三語字幕＋標題說明：python3 finish.py（先跑 node render.mjs）
# 曲：Beethoven《Für Elise》開頭兩句（1810，公有領域），逐音合成
import json,os,sys,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(11)
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def band(lo,hi,n):b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(n))
def piano(f,dur=2.2):   # 柔和鋼琴：泛音遞減＋高泛音衰減較快＋輕微走音合唱
    x=np.arange(int(dur*SR))/SR;y=np.zeros_like(x)
    for k,a in enumerate([1,.5,.28,.14,.08,.04],1):y+=a*np.sin(2*np.pi*f*k*1.0006**k*x)*np.exp(-x*(1.2+k*.9))
    return y*np.minimum(1,x/.004)
def marimba(f,dur=1.):x=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*x)+.25*np.sin(2*np.pi*f*4*x)*np.exp(-x*30))*np.exp(-x*5)*np.minimum(1,x/.002)
def bubble(t,v,f0):
    n=int(.09*SR);x=np.arange(n)/SR;add(np.sin(2*np.pi*(f0+f0*6*x)*x)*np.exp(-x/.025),t,v)
for e in EV:
    t,kd=e[0],e[1]
    if kd=='note':
        f,du,r=e[2],e[3],e[4]
        add(piano(f),t,.22);add(marimba(f*2),t,.05)          # 珊瑚琴：鋼琴＋一點木琴的「敲」
        for q in range(3):bubble(t+.08+q*.11,.035,700+q*180)  # 冒泡泡
    if kd=='in':add(sig_in(e[2]),t,.42)
    if kd=='out':add(sig_out(e[2]),t+.1,.55)
    if kd=='guess':
        for q in range(5):add(marimba(1046.5 if q%2 else 880,.4),t+.4+q*.9,.06)   # 等你猜：滴答
    if kd=='reveal':
        for j,f in enumerate([440,523.25,659.26,880,1046.5,1318.5]):add(piano(f,3),t+j*.12,.13)
    if kd=='pop':[add(marimba(f),.3+q*.1,.07) for q,f in enumerate((659.26,880))]
# 第 2 回合順著彈時補左手（照原曲：A 小調琶音／E 大三和弦）
notes=[e for e in EV if e[1]=='note' and e[4]==2]
def la(t,fs,v=.14):
    for j,f in enumerate(fs):add(piano(f,2.5),t+j*.6*.98,v)
# 前半句結尾 A4 下：A2 E3 A3；後半句 B4 下：E2 E3 G#3；C5 下：A2 E3 A3
for e in notes:
    if abs(e[2]-440)<1 and e[3]>1:la(e[0],[110,164.81,220])
    if abs(e[2]-493.88)<1 and e[3]>1:la(e[0],[82.41,164.81,207.65])
    if abs(e[2]-523.25)<1 and e[3]>1:la(e[0],[110,164.81,220])
# 開場與片尾：輕琶音
for j,f in enumerate([440,523.25,659.26,880]):add(piano(f,2.5),3.1+j*.35,.08)
for j,f in enumerate([220,329.63,440,523.25,659.26]):add(piano(f,3),TL['OUT']+.3+j*.3,.09)
# 海底環境：低頻水流＋偶爾泡泡
tt=np.arange(N)/SR;w=band(60,400,N);m+=w/np.abs(w).max()*(.6+.4*np.sin(2*np.pi*tt/7))*.05
for k in range(int(T/1.7)):bubble(k*1.7+rng.uniform(0,1.2),.02,500+rng.uniform(0,600))
m*=np.minimum(1,(T-tt)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
L={'zh-TW':['孩子考不好？先別罵。','陪他猜一首歌。倒著彈，你猜得出來嗎？','第 1 回合：倒著彈。吸 4，觸手抬起。','仔細聽……','猜得出來嗎？A 給愛麗絲，B 少女的祈禱。按暫停，一起猜！','第 2 回合：順著彈。吸 4。','吐氣，跟著音慢慢吐。','答案：A，給愛麗絲。貝多芬，1810 年。','猜完了，一起吐一口長氣～','孩子考不好時，你都怎麼陪他？留言：你猜對了嗎？\n給自己一分鐘，好好呼吸。'],
'en':["Bad test score? Don't scold yet.",'Guess a song together. Played backwards — can you get it?','Round 1: backwards. Breathe in 4, tentacles up.','Listen closely…','Can you guess? A: Für Elise. B: The Maiden\'s Prayer. Pause and guess!','Round 2: forwards. Breathe in 4.','Breathe out slowly with the notes.','Answer: A, Für Elise. Beethoven, 1810.','Done! One long breath out together.','How do you support your kid after a bad grade? Did you guess right?\nGive yourself one minute to breathe.'],
'es':['¿Una mala nota? No lo regañes todavía.','Adivinen una canción juntos. Al revés, ¿la adivinas?','Ronda 1: al revés. Inhala 4, tentáculos arriba.','Escucha bien…','¿La adivinas? A: Para Elisa. B: La oración de una virgen. ¡Pausa y adivina!','Ronda 2: al derecho. Inhala 4.','Exhala despacio con las notas.','Respuesta: A, Para Elisa. Beethoven, 1810.','¡Listo! Soltemos el aire largo, juntos.','¿Cómo acompañas a tu hijo tras una mala nota? ¿Adivinaste?\nDate un minuto para respirar.']}
for lg,z in L.items():
    c=[(.1,2.95,z[0]),(3,TL['R1_IN']-.05,z[1]),(TL['R1_IN'],TL['R1_P']-.05,z[2]),(TL['R1_P'],TL['GUESS']-.05,z[3]),(TL['GUESS'],TL['R2A_IN']-.05,z[4]),
       (TL['R2A_IN'],TL['R2A_P']-.05,z[5]),(TL['R2A_P'],TL['R2B_IN']-.05,z[6]),(TL['R2B_IN'],TL['R2B_P']-.05,z[5]),(TL['R2B_P'],TL['REVEAL']-.05,z[6]),
       (TL['REVEAL'],TL['CALM']-.05,z[7]),(TL['CALM'],TL['OUT']-.05,z[8]),(TL['OUT'],T,z[9])]
    open(f'{d}/video/珊瑚鋼琴猜歌01.{lg}.srt','w').write(''.join(f'{i}\n{ts(a)} --> {ts(b)}\n{x}\n\n' for i,(a,b,x) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write(f"""# 珊瑚鋼琴猜歌 EP01：給愛麗絲（Shorts 9:16，{T:.1f} 秒）
**中** 孩子考不好，先別罵｜陪他猜一首歌 🎵你猜得出來嗎？
**EN** Bad Test Score? Don't Scold Yet | Guess the Song Together 🎵 Even Backwards?
**ES** ¿Una mala nota? No lo regañes | Adivinen una canción juntos 🎵 ¿Al revés?

**說明**
孩子考不好，先別罵，陪他玩一題。
小章魚在海底彈彩色珊瑚鋼琴：第 1 回合倒著彈，你猜得出來嗎？
第 2 回合順著彈，吸 4 秒，吐氣時跟著音慢慢吐。
留言告訴我：你猜對了嗎？
給自己一分鐘，好好呼吸。

曲：Für Elise（Ludwig van Beethoven, 1810，公有領域），FeelFul 自行合成。
""")
z=d+'/video/珊瑚鋼琴猜歌01-給愛麗絲-中文-v1.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=540:-2','-c:v','libx264','-crf','26','-c:a','aac','-b:a','128k',d+'/video/珊瑚鋼琴猜歌01-手機預覽.mp4'],check=True)
print('ok',z)
