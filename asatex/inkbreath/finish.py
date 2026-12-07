import json,sys,os,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(71);BS=TL['BS'];tv=np.arange(N)/SR
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def tone(f,dur,dec,h=()):
    t=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*t)+sum(a*np.sin(2*np.pi*f*k*t) for k,a in h))*np.exp(-t/dec)*np.minimum(1,t/.006)
def nz(dur,dec,lo,hi):
    n=int(dur*SR);b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(n))*np.exp(-np.arange(n)/SR/dec)
bt=60/72;CH=[[146.8,220,261.6,329.6],[116.5,174.6,220,293.7],[174.6,220,261.6,349.2],[130.8,196,246.9,329.6]];k=0;t=-1.;mel=[0,2,3,2,1,3]
while t<T-1:
    c=CH[k%4];L=int(5.8*SR);x=np.arange(L)/SR;p=sum(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*1.003*x) for f in c)*np.minimum(1,x/1.5)*np.minimum(1,(5.8-x)/1.5);s=max(t,0);add(p[int((s-t)*SR):],s,.018)
    for j in range(6):
        q=t+j*bt
        if 0<=q<T-3:
            add(tone(c[mel[(j+k)%6]]*2,1.5,.5,((2,.22),(3,.08))),q,.06 if j%2==0 else .035)
            if j==0:add(tone(c[0]/1,1.8,.6,((2,.3),)),q,.1)
    t+=5;k+=1
for t,kd,v in EV:
    if kd=='in':add(sig_in(4),t,.45)
    if kd=='out':add(sig_out(6),t,.55)
    if kd=='drop':[add(tone(f,.5,.12),t+q*.25,.08) for q,f in enumerate((880,660,494))]
    if kd=='engine':
        n=int(2.6*SR);y=np.arange(n)/SR;add((np.sin(2*np.pi*58*y)+.5*np.sin(2*np.pi*87*y))*(1+.3*np.sin(2*np.pi*9*y))*np.hanning(n),t,.06)
    if kd=='sys':[add(tone(f,.7,.22),t+q*.12,.06) for q,f in enumerate((659,880))]
    if kd=='rain':
        n=int(5*SR);b,a=butter(2,[1800/(SR/2),9000/(SR/2)],'band');add(lfilter(b,a,rng.standard_normal(n))*np.hanning(n),t,.06)
    if kd=='fire':
        n=int(3*SR);b,a=butter(2,[150/(SR/2),900/(SR/2)],'band');add(lfilter(b,a,rng.standard_normal(n))*np.hanning(n),t,.12)
    if kd=='pan':add(nz(.5,.18,3000,10000),t,.14);add(tone(1300,.3,.08,((2.7,.4),)),t,.04)
    if kd=='bowl':add(tone(1050,.6,.18,((2.76,.4),)),t,.08)
    if kd=='yum':[add(tone(f,.8,.25,((2,.25),)),t+q*.13,.07) for q,f in enumerate((587,740,880))]
    if kd=='drip':add(tone(700+60*v,.25,.06),t,.08);add(tone(260,.5,.2),t,.07)
    if kd=='brush':add(nz(1.2,.6,900,5000)*np.hanning(int(1.2*SR)),t,.3)
    if kd=='blot':add(nz(.5,.2,300,2000),t,.1)
    if kd=='wheel':[add(tone(f,.4,.12,((2,.3),)),t+q*.15,.07) for q,f in enumerate((392,494))]
    if kd=='light':add(nz(.06,.015,1500,8000),t+1.2,.15);[add(tone(f,1.2,.4,((2,.2),)),t+1.3+q*.1,.07) for q,f in enumerate((587,880))]
    if kd=='warm':[add(tone(f,2.4,.9,((2,.2),)),t+q*.2,.075) for q,f in enumerate((294,440,523,659))]
m*=np.minimum(1,(T-tv)/1.8);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
L={'zh-TW':('又覺得自己做不到？','今晚，搭一趟車。','吸 4，手貼胸口。吐 6，背慢慢靠上去。沒有椅背就靠牆，不憋氣。','吸 4 · 手貼胸口','吐 6 · 背靠椅背',['你沒見過他，就睡著了。','你沒看他煮，就吃了一口。','歪的，再一次。','手，比剛才穩一點。','這次開車的，是你自己。'],'怎麼輪到自己，就不信了？','也有人，在你車上睡著了。','今天，把背交給椅背一次。誰在你的車上，睡得最安心？留言告訴我，訂閱 FeelFul。'),
'en':('Feeling like you can\'t do it again?','Tonight, take a ride.','In 4, hand on your chest. Out 6, slowly lean back. No seat? Use a wall. No breath holding.','In 4 · hand on chest','Out 6 · lean back',['You never met the driver, yet you fell asleep.','You never saw them cook, yet you took a bite.','Crooked. Once more.','Your hand is a little steadier.','This time, the driver is you.'],'So why not trust yourself?','Someone fell asleep in your car, too.','Today, give your back to the chair once. Who sleeps most soundly in your car? Tell me below, and subscribe to FeelFul.'),
'es':('¿Otra vez sientes que no puedes?','Esta noche, da un paseo.','Inhala 4, mano en el pecho. Exhala 6, apoya la espalda despacio. Sin silla, usa la pared. Sin aguantar el aire.','Inhala 4 · mano en el pecho','Exhala 6 · apoya la espalda',['No conocías al conductor y te dormiste.','No lo viste cocinar y probaste un bocado.','Torcido. Otra vez.','Tu mano está un poco más firme.','Esta vez conduces tú.'],'¿Y por qué no confías en ti?','También alguien se durmió en tu coche.','Hoy, entrega tu espalda a la silla. ¿Quién duerme más tranquilo en tu coche? Cuéntame y suscríbete a FeelFul.')}
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
for lg,(h,br,ho,i,o,ac,mi,en,q) in L.items():
    c=[(.1,2.95,h),(3,5.95,br),(6,8.95,ho)]
    for n,t in enumerate(BS):
        c+=[(t,t+3.95,f'{i}\n{ac[n]}'),(t+4,t+9.95,f'{o}\n{ac[n]}')]
        if n==1:c.append((29,32.95,mi))
    c+=[(63,66.95,en),(67,T,q)]
    open(f'{d}/video/有人在你車上睡著了.{lg}.srt','w').write(''.join(f'{k}\n{ts(a)} --> {ts(b)}\n{z}\n\n' for k,(a,b,z) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write("""# 有人在你車上睡著了（Shorts 9:16，71.5 秒）
**中** 又覺得自己做不到？睡前靜心呼吸練習 吸4吐6｜有人在你車上睡著了 🚗 小章魚 · FeelFul
**EN** Feel Like You Can't Do It? 4-6 Calming Breathing | Someone Fell Asleep in Your Car 🚗 FeelFul
**ES** ¿Sientes que no puedes? Respiración 4-6 para calmarte | Alguien se durmió en tu coche 🚗 FeelFul

**說明**
吸 4 秒手貼胸口，吐 6 秒背慢慢靠上去，一共 5 口氣。
沒有椅背就靠牆，不憋氣。請不要在開車時練習。
今天，把背交給椅背一次。誰在你的車上，睡得最安心？留言告訴我。
""")
z=d+'/video/有人在你車上睡著了-中文-v1.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=720:-2','-c:v','libx264','-crf','25','-preset','fast','-c:a','aac','-b:a','128k','-movflags','+faststart',z[:-4]+'-手機預覽.mp4'],check=True)
