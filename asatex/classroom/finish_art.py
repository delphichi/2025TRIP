import json,sys,os,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events_v2.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);mix=np.zeros(N);rng=np.random.default_rng(3)
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0: mix[i:i+n]+=x[:n]*v
def tone(f,dur,dec,h=()):
    t=np.arange(int(dur*SR))/SR;x=np.sin(2*np.pi*f*t)+sum(a*np.sin(2*np.pi*f*k*t) for k,a in h);return x*np.exp(-t/dec)*np.minimum(1,t/.008)
# brush sound follows stroke speed
br=[(e[0],e[2]) for e in EV if e[1]=='brush'];tv=np.arange(N)/SR;v=np.zeros(N)
for a,s in br:
    v[int(a*SR):int((a+.1)*SR)]=s
v=lfilter([.0006],[1,-.9994],v);b,a=butter(2,[900/(SR/2),4200/(SR/2)],'band');w=lfilter(b,a,rng.standard_normal(N));w/=np.abs(w).max();mix+=w*np.clip(v,0,4)*.05
# music 72 BPM: one 10s breath = 12 beats, chord every 6 beats
bt=60/72;ch=[[174.6,220,261.6,329.6],[220,261.6,329.6,392],[146.8,220,261.6,349.2],[196,246.9,293.7,392]]
k=0;t=TL['S0']%5
_c=ch[3];_n=int(3.2*SR);_t=np.arange(_n)/SR;add(sum(np.sin(2*np.pi*f*_t) for f in _c)*np.minimum(1,_t/.5)*np.minimum(1,(3.2-_t)/.9),0,.02)
while t<T-1:
    c=ch[k%4];n=int(5.4*SR);tt=np.arange(n)/SR;env=np.minimum(1,tt/1.2)*np.minimum(1,(5.4-tt)/1.0)
    add(sum(np.sin(2*np.pi*f*tt)+.5*np.sin(2*np.pi*f*1.003*tt) for f in c)*env,t,.02)
    add(tone(c[0]/2,4,1.6),t,.09)
    for j in range(6):
        add(tone(c[(j*3+k)%4]*2,1.4,.45,((2,.3),(3,.1))),t+j*bt,.045)
        if TL['S0']+10<=t+j*bt<T-7:
            tk=np.arange(int(.28*SR))/SR
            if j%2==0: add(np.sin(2*np.pi*(52*tk+6*(1-np.exp(-tk*28))))*np.exp(-tk/.09),t+j*bt,.22)
            add(np.diff(rng.standard_normal(int(.06*SR)+1))*np.exp(-np.arange(int(.06*SR))/SR/.016),t+(j+.5)*bt,.018)
    t+=5;k+=1
pent=[784,880,1046.5,1174.7,1318.5];nb=0
for e in EV:
    t,kd=e[0],e[1]
    if kd=='in': add(sig_in(4),t,.42)
    if kd=='out': add(sig_out(6),t,.5)
    if kd=='dip':
        for q,fq in enumerate((420,560)): add(np.sin(2*np.pi*np.cumsum(np.linspace(fq,fq*1.9,int(.14*SR)))/SR)*np.hanning(int(.14*SR)),t+q*.12,.12)
    if kd=='err':
        for q,fq in enumerate((330,262)): add(tone(fq,.35,.12,((3,.3),)),t-.3+q*.15,.13)
    if kd=='cloud':
        for q,fq in enumerate((784,988,1175,1568)): add(tone(fq,1.2,.35,((2,.3),)),t+q*.11,.08)
    if kd=='sys' and t>=TL['S0']:
        for q,f in enumerate((659,988)): add(tone(f,.4,.12),t+q*.09,.07)
    if kd=='step':
        n=int(.12*SR);x=np.arange(n)/SR;add(np.sin(2*np.pi*(120 if e[2] else 105)*x)*np.exp(-x/.025)+lfilter([.2],[1,-.8],rng.standard_normal(n))*np.exp(-x/.012)*.5,t,.16)
    if kd=='door':
        n=int(1.3*SR);x=np.arange(n)/SR;sw=np.hanning(n);add(lfilter([.05],[1,-.95],rng.standard_normal(n))*sw,t,.22);add(tone(180,.2,.05,((2.7,.4),)),t,.2)
    if kd=='bird':
        for q,f in enumerate((523,784,1046.5)): add(tone(f,1.6,.5,((2,.25),)),t+q*.12,.07)
    if kd=='fin':
        for q,f in enumerate((523,659,784,1046.5)): add(tone(f,2,.6,((2,.3),)),t+q*.15,.12)
mix*=np.minimum(1,(T-np.arange(N)/SR)/1.5);mix=np.tanh(mix*1.1);mix*=.89/np.abs(mix).max()
with wave.open(d+'/video/audio_v2.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((mix*32767).astype('<i2').tobytes())
S0=TL['S0'];AC=TL['ACT'];SY=TL['SYS']
L={'zh-TW':('小孩坐不住？伸出一隻手','吸 4 秒，手抬起來。吐 6 秒，在空中畫一道彩虹。坐著就能做，不憋氣，手酸就畫小一點。','吸 4','吐 6',SY,AC,'歪了沒關係，把氣吐完。歪的地方，變成雲。','6 口氣，一道彩虹','你的第一筆是什麼顏色？留言告訴我。'),
'en':("Kids can't sit still? Hold out one hand",'Breathe in 4, lift your hand. Breathe out 6, paint a rainbow in the air. Seated is fine, no breath holding, draw smaller if your arm gets tired.','In 4','Out 6',['Stroke 1: red','Stroke 2: orange','Stroke 3: yellow','Switch hands! Stroke 4: green','Stroke 5: blue','Last stroke: violet'],[['lift your hand, dip red','paint left to right'],['lift your hand, dip orange','slowly, follow the brush'],['lift your hand, dip yellow','paint left to right'],['switch hands, dip green','paint right to left'],['lift your hand, dip blue','the slower, the steadier'],['last one, dip violet','breathe all the way out']],"Crooked is fine, finish the breath. It turns into a cloud.",'6 breaths, one rainbow','What color was your first stroke? Tell me in the comments.'),
'es':('¿Los niños no se quedan quietos? Extiende una mano','Inhala 4, sube la mano. Exhala 6, pinta un arcoíris en el aire. Puedes hacerlo sentado, sin aguantar el aire.','Inhala 4','Exhala 6',['Trazo 1: rojo','Trazo 2: naranja','Trazo 3: amarillo','¡Cambia de mano! Trazo 4: verde','Trazo 5: azul','Último trazo: violeta'],[['sube la mano, moja rojo','pinta de izquierda a derecha'],['sube la mano, moja naranja','despacio, sigue el pincel'],['sube la mano, moja amarillo','pinta de izquierda a derecha'],['cambia de mano, moja verde','pinta de derecha a izquierda'],['sube la mano, moja azul','más lento, más firme'],['el último, moja violeta','exhala hasta el final']],'Si sale torcido no importa. Se convierte en nube.','6 respiraciones, un arcoíris','¿De qué color fue tu primer trazo? Cuéntame.')}
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
MS={'zh-TW':'今天的任務：6 口氣，畫 6 色彩虹','en':'Today: 6 breaths, a 6-color rainbow','es':'Hoy: 6 respiraciones, un arcoíris de 6 colores'}
for lg,(h,ho,i,o,sy,ac,er,fi,en) in L.items():
    ms=MS[lg]
    c=[(.1,3,h),(5.7,8.45,ms),(8.5,12.45,ho)]
    for n in range(6):
        t=S0+n*10;c.append((t,t+3.95,f'{sy[n]}\n{i} · {ac[n][0]}'))
        if n==2: c+=[(t+4,t+5.75,f'{o} · {ac[n][1]}'),(t+5.8,t+9.95,er)]
        else: c.append((t+4,t+9.95,f'{o} · {ac[n][1]}'))
    c+=[(TL['ENDT'],TL['CARD']-.05,fi),(TL['CARD'],T,en)]
    open(f'{d}/video/美術課-v2.{lg}.srt','w').write(''.join(f'{k}\n{ts(x)} --> {ts(y)}\n{z}\n\n' for k,(x,y,z) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write("""# 章魚小學 EP01 美術課（Shorts 9:16）
**中** 小孩坐不住？親子呼吸 吸4吐6｜6 口氣畫一道彩虹 🌈 章魚小學美術課 · FeelFul
**EN** Kids Can't Sit Still? 4-6 Breathing for Kids | Paint a Rainbow in 6 Breaths 🌈 · FeelFul
**ES** ¿Niños inquietos? Respiración 4-6 para niños | Un arcoíris en 6 respiraciones 🌈 · FeelFul

**說明**
吸 4 秒手抬起來，吐 6 秒在空中畫一道彩虹，一共 6 口氣。
坐著就能做，不憋氣，手酸就畫小一點。畫歪了也沒關係，歪的地方會變成雲。
你的第一筆是什麼顏色？留言告訴我。
""")
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw_v2.mp4','-i',d+'/video/audio_v2.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',d+'/video/章魚小學-美術課-中文-v2.mp4'],check=True)
