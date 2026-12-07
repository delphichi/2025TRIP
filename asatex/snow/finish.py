import json,sys,os,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);mix=np.zeros(N);rng=np.random.default_rng(3)
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0: mix[i:i+n]+=x[:n]*v
def tone(f,dur,dec,h=()):
    t=np.arange(int(dur*SR))/SR;x=np.sin(2*np.pi*f*t)+sum(a*np.sin(2*np.pi*f*k*t) for k,a in h);return x*np.exp(-t/dec)*np.minimum(1,t/.008)
# wind follows speed
sp=[(e[0],e[2]) for e in EV if e[1]=='spd'];v=np.interp(np.arange(N)/SR,[a for a,_ in sp],[b for _,b in sp])
b,a=butter(2,[250/(SR/2),1100/(SR/2)],'band');w=lfilter(b,a,rng.standard_normal(N));w/=np.abs(w).max();mix+=w*np.clip(v/90,0,1)*.2
# music 72 BPM: one 10s breath = 12 beats, chord every 6 beats
bt=60/72;ch=[[174.6,220,261.6,329.6],[220,261.6,329.6,392],[146.8,220,261.6,349.2],[196,246.9,293.7,392]]
k=0;t=0.
while t<T-1:
    c=ch[k%4];n=int(5.4*SR);tt=np.arange(n)/SR;env=np.minimum(1,tt/1.2)*np.minimum(1,(5.4-tt)/1.0)
    add(sum(np.sin(2*np.pi*f*tt)+.5*np.sin(2*np.pi*f*1.003*tt) for f in c)*env,t,.02)
    add(tone(c[0]/2,4,1.6),t,.09)
    for j in range(6):
        add(tone(c[(j*3+k)%4]*2,1.4,.45,((2,.3),(3,.1))),t+j*bt,.045)
        if 17<=t+j*bt<T-7:
            tk=np.arange(int(.28*SR))/SR
            if j%2==0: add(np.sin(2*np.pi*(52*tk+6*(1-np.exp(-tk*28))))*np.exp(-tk/.09),t+j*bt,.22)
            add(np.diff(rng.standard_normal(int(.06*SR)+1))*np.exp(-np.arange(int(.06*SR))/SR/.016),t+(j+.5)*bt,.018)
    t+=5;k+=1
pent=[784,880,1046.5,1174.7,1318.5];nb=0
for e in EV:
    t,kd=e[0],e[1]
    if kd=='in': add(sig_in(4),t,.42)
    if kd=='out': add(sig_out(6),t,.5)
    if kd=='bub': add(tone(pent[nb%5],1.1,.3,((2,.4),(3,.15))),t,.11);nb+=1
    if kd=='jump':
        n=int(.7*SR);x=lfilter(*butter(1,[400/(SR/2),3000/(SR/2)],'band'),rng.standard_normal(n))*np.sin(np.pi*np.arange(n)/n)**2;add(x/np.abs(x).max(),t,.16)
    if kd in('land','fall'):
        n=int(.5*SR);x=lfilter(*butter(1,500/(SR/2)),rng.standard_normal(n))*np.exp(-np.arange(n)/SR/.1);add(x/np.abs(x).max(),t,.3 if kd=='fall' else .18)
    if kd=='fall':
        for q,f in enumerate((330,262)): add(tone(f,.35,.12,((3,.3),)),t+q*.15,.14)
    if kd=='sys' and t>=7:
        for q,f in enumerate((659,988)): add(tone(f,.4,.12),t+q*.09,.07)
    if kd=='fin':
        for q,f in enumerate((523,659,784,1046.5)): add(tone(f,2,.6,((2,.3),)),t+q*.15,.12)
mix*=np.minimum(1,(T-np.arange(N)/SR)/1.5);mix=np.tanh(mix*1.1);mix*=.89/np.abs(mix).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((mix*32767).astype('<i2').tobytes())
# captions
S0=TL['S0'];L={'zh-TW':('下班了，腦袋還在加班？','站起來，膝蓋微彎。吸 4 秒站高，吐 6 秒蹲低。不憋氣，膝蓋不舒服就坐著做。','吸 4','吐 6',[[b[0],b[1],b[2]] for b in TL['B']],'6 口氣，滑完三座山。你最喜歡哪一座？留言告訴我。'),
'en':('Off work, but your mind is still working?','Stand up, knees soft. Breathe in 4 and rise, breathe out 6 and sink. No breath holding; sit if your knees hurt.','In 4','Out 6',[['Mission start: ride the lift','rise, fill up slowly','sink, let it all out'],['Level 1 Dawn Meadow','rise, charge up','sink, glide down'],['Level 2 Sunset Canyon','rise, spot the next light bubble','sink, take off'],['More bubbles ahead','rise, charge again','sink, slowly, no rush'],['Level 3 Aurora Ridge','rise slowly','sink, hug the snow'],['Last breath: back to the cabin','rise all the way up','sink, breathe out all the way home']],'6 breaths, three mountains. Which one was your favorite?'),
'es':('¿Saliste del trabajo y tu mente sigue trabajando?','Ponte de pie, rodillas suaves. Inhala 4 y sube, exhala 6 y baja. Sin aguantar el aire; siéntate si te duelen las rodillas.','Inhala 4','Exhala 6',[['Misión: sube en teleférico','sube, llénate despacio','baja, suelta todo'],['Nivel 1 Pradera al amanecer','sube, carga','baja, deslízate'],['Nivel 2 Cañón del atardecer','sube, busca la burbuja','baja, despega'],['Más burbujas','sube, carga otra vez','baja, despacio'],['Nivel 3 Cresta de la aurora','sube despacio','baja, pegado a la nieve'],['Última respiración: a la cabaña','sube hasta arriba','baja, exhala hasta casa']],'6 respiraciones, tres montañas. ¿Cuál te gustó más?')}
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
for lg,(h,ho,i,o,B,en) in L.items():
    c=[(.1,3,h),(3,6.9,ho)]
    for n,bb in enumerate(B):
        t=S0+n*10;c+=[(t,t+3.95,f'{bb[0]}\n{i} · {bb[1]}'),(t+4,t+9.95,f'{o} · {bb[2]}')]
    c.append((TL['ENDT'],T,en));open(f'{d}/video/呼吸滑雪.{lg}.srt','w').write(''.join(f'{k}\n{ts(x)} --> {ts(y)}\n{z}\n\n' for k,(x,y,z) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write('''# 呼吸滑雪 EP01（Shorts 9:16，約 73 秒）
**中** 下班腦袋停不下來？減壓呼吸 吸4吐6｜6 口氣滑完三座山 🏂 跟小章魚滑雪 · FeelFul
**EN** Mind Still at Work? 4-6 Breathing for Stress | 3 Mountains in 6 Breaths 🏂 Tiny Octopus · FeelFul
**ES** ¿Tu mente sigue en el trabajo? Respiración 4-6 | 3 montañas, 6 respiraciones 🏂 · FeelFul

**說明**
吸 4 秒站高、吐 6 秒蹲低，跟著滑 6 口氣。不憋氣，膝蓋不舒服就坐著做。
晨光草原坡 → 晚霞峽谷 → 極光火山脊，你最喜歡哪一座？留言告訴我。
''')
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',d+'/video/呼吸滑雪-中文-v2.mp4'],check=True)
