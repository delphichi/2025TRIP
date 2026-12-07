import json,sys,os,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(33);BS=TL['BS']
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def tone(f,dur,dec,h=()):
    t=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*t)+sum(a*np.sin(2*np.pi*f*k*t) for k,a in h))*np.exp(-t/dec)*np.minimum(1,t/.004)
def slide(a,b,dur):
    n=int(dur*SR);return np.sin(2*np.pi*np.cumsum(np.linspace(a,b,n))/SR)*np.hanning(n)
def nz(dur,dec,lo,hi):
    n=int(dur*SR);b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(n))*np.exp(-np.arange(n)/SR/dec)
tv=np.arange(N)/SR
# 引擎聲（陸上）／水下低頻
sv=[(e[0],e[2]) for e in EV if e[1]=='spd'];sp=np.interp(tv,[a for a,_ in sv],[b for _,b in sv]);sp=lfilter([.00008],[1,-.99992],sp);land=np.clip((56.4-tv)/.8,0,1);ph=np.cumsum(2*np.pi*(46+sp*3.2)/SR);m+=(np.sin(ph)+.5*np.sin(2*ph)+.25*np.sin(3*ph))*np.clip(sp/6,0,1)*land*.035
b_,a_=butter(2,[60/(SR/2),420/(SR/2)],'band');w=lfilter(b_,a_,rng.standard_normal(N));w/=np.abs(w).max();m+=w*np.clip((tv-56.6)/1,0,1)*np.clip((67.5-tv)/1,0,1)*.1
for q in np.arange(57.2,67,.37):add(slide(300+rng.random()*300,700+rng.random()*500,.12),q,.035)
bt=60/72;CH=[[174.6,220,261.6,349.2],[130.8,196,261.6,329.6],[146.8,220,293.7,349.2],[116.5,174.6,233.1,293.7]];k=0;t=-1.;mel=[0,2,1,3,2,1]
while t<T-1:
    c=CH[k%4];L=int(5.6*SR);x=np.arange(L)/SR;p=sum(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*1.003*x) for f in c)*np.minimum(1,x/1.2)*np.minimum(1,(5.6-x)/1.2);s=max(t,0);add(p[int((s-t)*SR):],s,.017)
    for j in range(6):
        q=t+j*bt
        if 0<=q<T-3:
            uw=57<=q<67;add(tone(c[mel[(j+k)%6]]*2,1.6 if uw else .6,.5 if uw else .16,((2,.3),(4,.1))),q,.05)
            if j%3==0:add(tone(c[0],.6,.2,((2,.4),)),q,.1)
            if 9<=q<57 and not 29<=q<33:
                add(nz(.07,.016,5000,10000),q+bt/2,.035)
                if j%2==0:
                    y=np.arange(int(.25*SR))/SR;add(np.sin(2*np.pi*(55*y+6*(1-np.exp(-y*28))))*np.exp(-y/.08),q,.16)
    t+=5;k+=1
for t,kd,v in EV:
    if kd=='in':add(sig_in(4),t,.42)
    if kd=='out':add(sig_out(6),t,.5)
    if kd=='horn':
        for q in(0,.28):add(tone(392,.22,.5,((1.26,.8),(2,.3))),t+q,.09)
    if kd=='sys':
        for q,f in enumerate((659,988)):add(tone(f,.4,.12),t+q*.09,.07)
    if kd=='door':add(nz(.6,.2,1500,7000),t,.14);add(tone(160,.12,.04),t+.45,.12)
    if kd=='hop':
        for q in range(3):add(slide(320+q*70,560+q*80,.14),t-2.2+q*.72 if t<20 else t+q*.6,.1)
    if kd=='drop':add(tone(210-v*20,.16,.04,((2.3,.5),)),t,.18);add(nz(.1,.02,500,3000),t,.12)
    if kd=='book':add(slide(380+v*60,620+v*80,.18),t-.25,.09);add(tone(523*[1,1.122,1.26,1.498,1.682][v],.5,.14,((2,.3),)),t+.2,.08)
    if kd=='sad':
        for q,f in enumerate((392,349,294)):add(tone(f,.5,.2,((2,.3),)),t+q*.25,.06)
    if kd=='ok':
        for q,f in enumerate((440,523)):add(tone(f,.8,.3,((2,.25),)),t+q*.2,.07)
    if kd=='jump':add(slide(300,760,.5),t-.1,.09);add(tone(90,.25,.07),t+1.1,.2)
    if kd=='uh':
        for q,f in enumerate((349,330)):add(tone(f,.5,.18,((2,.3),)),t+q*.22,.08)
    if kd=='click':
        for q,f in enumerate((784,1175,1568)):add(tone(f,.3,.08),t+q*.08,.08)
    if kd=='splash':add(nz(1.6,.5,400,6000),t,.4);add(nz(.8,.3,150,900),t,.3)
    if kd=='dive':add(slide(420,110,1.2),t,.1);[add(slide(300+q*40,900+q*50,.13),t+q*.09,.07) for q in range(8)]
    if kd=='wow':
        for q,f in enumerate((523,659,784,1046.5)):add(tone(f,1.4,.5,((2,.25),)),t+q*.12,.08)
    if kd=='bell':add(tone(880,1.4,.5,((2.0,.4),(2.76,.5),(5.4,.2))),t,.14)
m*=np.minimum(1,(T-tv)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
L={'zh-TW':('早上催不動小孩？','今天的任務：接 3 個同學。終點是……？','吸 4，肩膀往上提。吐 6，肩膀慢慢放下。坐著、等車都能做，不憋氣。','吸 4','吐 6',TL['MSG'],TL['ACT'],['','書包打翻了……收好了，上車。','輕輕一跳。','停好了，再想辦法。','校車會潛水！學校在海底。'],['「我不想去……」','先不催，陪牠吐一口氣。「……好，我去。」'],'鐘剛好響。沒有人被催，大家都到了。','明天出門前，先一起吐一口氣。你家早上最常催什麼？留言告訴我。'),
'en':("Can't get the kids out the door?",'Mission: pick up 3 classmates. Last stop: ???','Breathe in 4, lift your shoulders. Breathe out 6, let them drop. Sitting or waiting for the bus is fine. No breath holding.','In 4','Out 6',['Breath 1: Calmar4 gets on',"Breath 2: Aire8's bag",'Breath 3: all three aboard','Breath 4: the road ends','Breath 5: a dive button?'],[['shoulders up, door opens','shoulders down, off we go'],['shoulders up','shoulders down, no rushing'],['shoulders up, all aboard','shoulders down, downhill'],['shoulders up','shoulders down, stop first'],['shoulders up, press it','shoulders down, sink slowly']],['','Books everywhere… packed up, all aboard.','A little hop.','Stopped safely. Now think.','The bus can dive! The school is under the sea.'],["\"I don't want to go…\"",'No rushing. Breathe out together. "...OK, I will go."'],'The bell rings right on time. Nobody was rushed. Everyone made it.','Before you leave tomorrow, breathe out together. What do you rush most in the morning? Tell me in the comments.'),
'es':('¿Los niños no salen de casa por la mañana?','Misión: recoger a 3 compañeros. Destino: ???','Inhala 4, sube los hombros. Exhala 6, bájalos despacio. Sentado o esperando el bus, sin aguantar el aire.','Inhala 4','Exhala 6',['Respiración 1: sube Calmar4','Respiración 2: la mochila de Aire8','Respiración 3: los tres a bordo','Respiración 4: se acabó la calle','Respiración 5: ¿un botón para bucear?'],[['hombros arriba, se abre la puerta','hombros abajo, salimos'],['hombros arriba','hombros abajo, sin prisa'],['hombros arriba, a bordo','hombros abajo, cuesta abajo'],['hombros arriba','hombros abajo, primero frenar'],['hombros arriba, presiona','hombros abajo, baja despacio']],['','Libros por todas partes… listos, a bordo.','Un saltito.','Parados. Ahora a pensar.','¡El bus bucea! La escuela está bajo el mar.'],['"No quiero ir…"','Sin prisa. Exhalemos juntos. "...Bueno, voy."'],'La campana suena justo a tiempo. Nadie apurado, todos llegaron.','Mañana antes de salir, exhalen juntos. ¿Qué es lo que más apuras? Cuéntame.')}
CU=[None,23.6,37.6,45.9+0,57.2];CU=[None,20.2,39,50,57.1]
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
for lg,(h,br,ho,i,o,sy,ac,rs,mi,en,q) in L.items():
    c=[(.1,2.95,h),(3,5.95,br),(6,8.95,ho)]
    for n,t in enumerate(BS):
        c.append((t,t+3.95,f'{sy[n]}\n{i} · {ac[n][0]}'))
        if not rs[n] or n==1:c.append((t+4,t+9.95,f'{o} · {ac[n][1]}'+(f'\n{rs[n]}' if rs[n] else '')))
        else:
            x=max(CU[n],t+5.2);c+=[(t+4,x-.05,f'{o} · {ac[n][1]}'),(x,t+9.95,f'{rs[n]}\n{o}')]
        if n==1:c+=[(29,30.45,mi[0]),(30.5,32.95,mi[1])]
    c+=[(63,66.95,en),(67,T,q)]
    open(f'{d}/video/潛水艇校車.{lg}.srt','w').write(''.join(f'{k}\n{ts(a)} --> {ts(b)}\n{z}\n\n' for k,(a,b,z) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write("""# 潛水艇校車（Shorts 9:16，71.5 秒）
**中** 早上催不動小孩？親子呼吸練習 吸4吐6｜潛水艇校車接同學 🚌 小章魚 · FeelFul
**EN** Rushing Kids Every Morning? 4-6 Family Breathing | The Diving School Bus 🚌 FeelFul
**ES** ¿Prisas con los niños? Respiración 4-6 en familia | El bus que bucea 🚌 FeelFul

**說明**
吸 4 秒肩膀往上提，吐 6 秒肩膀慢慢放下，一共 5 口氣。
坐著、等車都能做，不憋氣。
明天出門前，先一起吐一口氣。你家早上最常催什麼？留言告訴我。
""")
z=d+'/video/潛水艇校車-中文-v1.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=720:-2','-c:v','libx264','-crf','24','-preset','fast','-c:a','aac','-b:a','128k','-movflags','+faststart',z[:-4]+'-手機預覽.mp4'],check=True)
