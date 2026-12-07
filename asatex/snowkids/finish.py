import json,sys,os,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(12);S0=TL['S0'];END=TL['END']
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def tone(f,dur,dec,h=()):
    t=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*t)+sum(a*np.sin(2*np.pi*f*k*t) for k,a in h))*np.exp(-t/dec)*np.minimum(1,t/.006)
def slide(a,b,dur):
    n=int(dur*SR);return np.sin(2*np.pi*np.cumsum(np.linspace(a,b,n))/SR)*np.hanning(n)
def nz(dur,dec,lo,hi):
    n=int(dur*SR);b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(n))*np.exp(-np.arange(n)/SR/dec)
# 滑雪聲：跟速度
sv=[(e[0],e[2]) for e in EV if e[1]=='spd'];sp=np.interp(np.arange(N)/SR,[a for a,_ in sv],[b for _,b in sv]);b,a=butter(2,[350/(SR/2),2600/(SR/2)],'band');w=lfilter(b,a,rng.standard_normal(N));w/=np.abs(w).max();m+=w*np.clip(sp/14,0,1)**1.3*.07
bt=60/72;CH=[[174.6,220,261.6,329.6],[130.8,196,261.6,329.6],[146.8,220,293.7,349.2],[116.5,233.1,293.7,349.2]]
t=1.;k=0;add(sum(np.sin(2*np.pi*f*np.arange(int(1.6*SR))/SR) for f in CH[1])*np.hanning(int(1.6*SR)),0,.025)
mel=[0,2,3,2,1,2];bell=((2.76,.35),(5.4,.15))
while t<T-1:
    c=CH[k%4];L=int(5.6*SR);x=np.arange(L)/SR;add(sum(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*1.003*x) for f in c)*np.minimum(1,x/1.2)*np.minimum(1,(5.6-x)/1.2),t,.018);add(tone(c[0]/2,4,1.5),t,.1)
    for j in range(6):
        q=t+j*bt
        if q<T-4:
            add(tone(c[mel[(j+k)%6]]*2,1.1,.3,((2,.3),(3,.1))),q,.05)
            if S0<=q<END:
                for z in(0,.5):add(nz(.09,.022,6000,11000),q+z*bt,.05 if z==0 else .03)
                add(tone(2093,.25,.06,bell),q,.012)
            if j%3==0 and S0+10<=q<END:
                y=np.arange(int(.25*SR))/SR;add(np.sin(2*np.pi*(52*y+6*(1-np.exp(-y*28))))*np.exp(-y/.08),q,.2)
    t+=5;k+=1
for t,kd,v in EV:
    if kd=='in':add(sig_in(4),t,.42)
    if kd=='out':add(sig_out(6),t,.5)
    if kd=='whoosh':add(nz(1.6,.6,300,3000)*np.hanning(int(1.6*SR)),t,.8);add(slide(700,1500,.5),t+.1,.06)
    if kd=='sys':
        for q,f in enumerate((659,988)):add(tone(f,.4,.12),t+q*.09,.06)
    if kd=='bounce':add(slide(300,520,.14),t,.1)
    if kd=='miss':
        for q,f in enumerate((587,494,440)):add(tone(f,.3,.1,((2,.3),)),t+q*.13,.09)
    if kd=='bub':add(tone([784,880,988,1175,1319][v],1.1,.3,((2,.3),(3,.1))),t,.09)
    if kd=='land':
        for q,f in enumerate((784,1046.5)):add(tone(f,.9,.3,((2,.25),)),t+q*.12,.08)
    if kd=='shiver':
        for q in range(22):add(tone(900+(q%2)*120,.05,.012),t+q*.085,.05)
    if kd=='press':add(tone(140,.25,.07),t,.22);add(nz(.2,.05,400,2500),t,.14)
    if kd=='wink':
        for q,f in enumerate((523,659,784,1046.5,1318.5)):add(tone(f,1.5,.5,((2,.25),)),t+q*.11,.09)
m*=np.minimum(1,(T-np.arange(N)/SR)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
L={'zh-TW':('小孩一直喊快點快點？','帽子飛走了！任務：5 口氣，追到帽子。','面對面，牽著手。吸 4 一起站高，吐 6 一起蹲低。不憋氣，膝蓋不舒服就坐著，只動手。','吸 4','吐 6',TL['MSG'],TL['ACT'],'差一點！','原來在你頭上。','它在發抖…','送給你，比較暖。','你會送給它，還是拿回來？留言告訴我。'),
'en':('Kids always shouting "hurry up"?','The hat flew away! Mission: catch it in 5 breaths.','Face each other, hold hands. Breathe in 4, rise together. Breathe out 6, squat together. No breath holding. Sore knees? Sit and move your arms.','In 4','Out 6',['Breath 1: off we go','Breath 2: almost there','Breath 3: ride the wind','Breath 4: same rhythm','Breath 5: who is that?'],[['rise slowly together','squat slowly together'],['rise together','squat together'],['open your arms, rise','squat, go with the wind'],['rise together','squat together, smoother now'],['last one, rise','squat, slow to a stop']],'So close!','So it was on your head.','It is shivering…','Keep it. It is warmer.','Would you give it away or take it back? Tell me in the comments.'),
'es':('¿Los niños gritan "¡rápido, rápido!"?','¡El gorro voló! Misión: alcanzarlo en 5 respiraciones.','Frente a frente, de la mano. Inhala 4, suban juntos. Exhala 6, bajen juntos. Sin aguantar el aire. Si duelen las rodillas, sentados.','Inhala 4','Exhala 6',['Respiración 1: salimos','Respiración 2: casi','Respiración 3: con el viento','Respiración 4: el mismo ritmo','Respiración 5: ¿quién es?'],[['suban despacio juntos','bajen despacio juntos'],['suban juntos','bajen juntos'],['abran los brazos, suban','bajen con el viento'],['suban juntos','bajen juntos, más suave'],['la última, suban','bajen y frenen despacio']],'¡Casi!','Estaba en tu cabeza.','Está temblando…','Quédatelo, abriga más.','¿Se lo regalarías o lo recuperarías? Cuéntame.')}
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
for lg,(h,mi,ho,i,o,sy,ac,ms,e1,e2,e3,en) in L.items():
    c=[(.1,2.95,h),(3,4.2,mi),(4.25,5.95,ho)]
    for n in range(5):
        t=S0+n*10;c.append((t,t+3.95,f'{sy[n]}\n{i} · {ac[n][0]}'))
        if n==1:c+=[(t+4,t+6.4,f'{o} · {ac[n][1]}'),(t+6.45,t+9.95,f'{ms}\n{o} · {ac[n][1]}')]
        else:c.append((t+4,t+9.95,f'{o} · {ac[n][1]}'))
    c+=[(END,END+1.95,e1),(END+2,END+3.4,e2),(END+3.7,TL['CARD']-.05,e3),(TL['CARD'],T,en)]
    open(f'{d}/video/追帽子.{lg}.srt','w').write(''.join(f'{k}\n{ts(a)} --> {ts(b)}\n{z}\n\n' for k,(a,b,z) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write("""# 小扇貝的帽子飛走了（滑雪親子版，Shorts 9:16，66.6 秒）
**中** 小孩一直喊快點？親子呼吸練習 吸4吐6｜5 口氣追帽子滑雪 ⛷️ 小章魚 · FeelFul
**EN** Kids Always Rushing? 4-6 Family Breathing | Chase the Flying Hat ⛷️ Tiny Octopus · FeelFul
**ES** ¿Niños con prisa? Respiración 4-6 en familia | Persigue el gorro ⛷️ FeelFul

**說明**
面對面牽著手，吸 4 秒一起站高，吐 6 秒一起蹲低，一共 5 口氣。
不憋氣。膝蓋不舒服就坐著，只動手。
帽子最後在誰頭上？你會送給它，還是拿回來？留言告訴我。
""")
z=d+'/video/追帽子滑雪-親子版-中文-v1.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=720:-2','-c:v','libx264','-crf','24','-preset','fast','-c:a','aac','-b:a','128k','-movflags','+faststart',z[:-4]+'-手機預覽.mp4'],check=True)
