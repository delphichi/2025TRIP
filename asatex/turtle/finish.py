import json,sys,os,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(61);BS=TL['BS'];tv=np.arange(N)/SR
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def tone(f,dur,dec,h=()):
    t=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*t)+sum(a*np.sin(2*np.pi*f*k*t) for k,a in h))*np.exp(-t/dec)*np.minimum(1,t/.004)
def slide(a,b,dur):
    n=int(dur*SR);return np.sin(2*np.pi*np.cumsum(np.linspace(a,b,n))/SR)*np.hanning(n)
def nz(dur,dec,lo,hi):
    n=int(dur*SR);b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(n))*np.exp(-np.arange(n)/SR/dec)
bt=60/72;CH=[[130.8,196,261.6,329.6],[174.6,220,261.6,349.2],[146.8,220,293.7,349.2],[98,196,246.9,293.7]];k=0;t=-1.;mel=[0,2,3,1,2,3]
while t<T-1:
    c=CH[k%4];L=int(5.6*SR);x=np.arange(L)/SR;p=sum(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*1.003*x) for f in c)*np.minimum(1,x/1.2)*np.minimum(1,(5.6-x)/1.2);s=max(t,0);add(p[int((s-t)*SR):],s,.015)
    for j in range(6):
        q=t+j*bt
        if 0<=q<T-3:
            # 手風琴感：帶一點震音的簧片
            n=int(.62*SR);y=np.arange(n)/SR;f=c[mel[(j+k)%6]]*2;re=sum(np.sin(2*np.pi*f*h*y*(1+.0015*np.sin(2*np.pi*5.5*y)))/h for h in(1,2,3,4,5))*np.hanning(n);add(re,q,.028)
            add(tone(f,.5,.12,((2,.3),)),q,.035)
            if j%3==0:add(tone(c[0],.6,.2,((2,.4),)),q,.1)
            if 15<=q<69 and not 35<=q<39:
                add(nz(.06,.014,5000,10000),q+bt/2,.035)
                if j%2==0:
                    y=np.arange(int(.25*SR))/SR;add(np.sin(2*np.pi*(55*y+6*(1-np.exp(-y*28))))*np.exp(-y/.08),q,.15)
    t+=5;k+=1
def noise(dur,lo,hi):
    n=int(dur*SR);b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(n))*np.hanning(n)
for q in range(0,78,6):add(noise(7,200,900),q,.05)
for t,kd,v in EV:
    if kd=='in':add(sig_in(4),t,.42)
    if kd=='out':add(sig_out(6),t,.5)
    if kd=='fly':add(noise(3.4,250,2600),t,.3)
    if kd=='street':[add(tone(f,1.6,.5,((2,.25),)),t+.2+q*.35,.06) for q,f in enumerate((784,1046.5,1318.5))]
    if kd=='drop':add(tone(240,.2,.05),t,.14);add(nz(.2,.06,800,5000),t,.12)
    if kd=='cry':add(slide(620,420,.5),t,.05)
    if kd=='rumble':add(noise(2.4,30,140),t,.5)
    if kd=='sys':[add(tone(f,.5,.15),t+q*.1,.07) for q,f in enumerate((659,988))]
    if kd=='bad':[add(tone(f,.35,.12,((3,.3),)),t+q*.15,.09) for q,f in enumerate((330,262))]
    if kd=='roll':[add(tone(180,.1,.03),t+q*.14,.1) for q in range(7)]
    if kd=='splash':add(nz(.7,.22,600,6000),t,.28)
    if kd=='paddle':add(noise(1.8,250,1800),t,.22)
    if kd=='hm':[add(tone(f,.8,.25,((2,.2),)),t+q*.3,.07) for q,f in enumerate((392,330))]
    if kd=='step':add(tone(130,.09,.022),t,.14)
    if kd=='lit':add(tone(523*2**([0,2,4,7,9][v]/12),1.2,.4,((2,.25),)),t,.09)
    if kd=='good':[add(tone(f,1.4,.45,((2,.25),)),t+q*.12,.09) for q,f in enumerate((523,659,784,1046.5))]
    if kd=='fan':[add(tone(f,1.4,.45,((2,.25),)),t+q*.11,.08) for q,f in enumerate((523,659,784))]
m*=np.minimum(1,(T-tv)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
L={'zh-TW':('小孩一點小事就大哭？','村子，蓋在海龜背上。海龜醒了，全村在晃。','像海龜一樣呼吸。吸 4，雙手慢慢舉高，像龜抬頭。吐 6，慢慢放下，像龜划水。坐著站著都可以，不憋氣。','吸 4','吐 6',TL['MSG'],TL['ACT'],['ERROR 越急越晃！「別哭了別哭了！」沒關係，把氣吐完。','海龜也慢了一點。','','不晃了。','碼頭快到了。'],['牠怎麼一直晃？','牠不是生氣，是被嚇到了。'],'海龜把燈籠頂回來了。大人先慢下來，小孩才跟得上。','今天，大人先慢一口氣。今天，誰在晃？留言告訴我。'),
'en':('Does your child cry over little things?','The village sits on a turtle. It woke up, and everything shakes.','Breathe like a sea turtle. In 4, slowly lift your arms, like raising its head. Out 6, slowly lower them, like paddling. Sit or stand, no breath holding.','In 4','Out 6',['Breath 1: rushing to stop it','Breath 2: slow down first','Breath 3: sit close, say nothing','Breath 4: Scallop follows','Breath 5: the turtle swims on'],[['lift slowly','it is okay, finish the breath'],['lift slowly','lower slowly, like paddling'],['lift together','lower together'],['lift together','lower together'],['lift slowly','paddle together']],['ERROR: the more you rush, the more it shakes! "Stop crying!"','The turtle slows a little.','','No more shaking.','Almost at the pier.'],['Why does it keep shaking?','It is not angry. It is scared.'],'The turtle brings the lantern back. When grown-ups slow down first, kids can follow.','Today, let the grown-up slow down first. Who was shaking today? Tell me in the comments.'),
'es':('¿Tu hijo llora por cualquier cosa?','El pueblo vive sobre una tortuga. Despertó y todo tiembla.','Respira como una tortuga marina. Inhala 4, sube los brazos despacio. Exhala 6, bájalos despacio, como remando. Sentado o de pie, sin aguantar el aire.','Inhala 4','Exhala 6',['Respiración 1: con prisa por pararlo','Respiración 2: primero más lento','Respiración 3: siéntate cerca, sin hablar','Respiración 4: Conchita te sigue','Respiración 5: la tortuga avanza'],[['sube despacio','no pasa nada, termina de exhalar'],['sube despacio','baja despacio, como remando'],['subimos juntos','bajamos juntos'],['subimos juntos','bajamos juntos'],['sube despacio','rememos juntos']],['ERROR: con prisa tiembla más. "¡No llores!"','La tortuga va más lento.','','Ya no tiembla.','Casi en el muelle.'],['¿Por qué tiembla tanto?','No está enojada. Está asustada.'],'La tortuga devuelve el farol. Si el adulto va más lento, el niño puede seguirlo.','Hoy, que el adulto respire primero. ¿Quién temblaba hoy? Cuéntame.')}
CU=[19.3,31.0,None,57.6,66.4];ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
for lg,(h,br,ho,i,o,sy,ac,rs,mi,en,q) in L.items():
    c=[(.1,3.4,h),(6,8.95,{'zh-TW':'小扇貝的燈籠掉了。','en':'Scallop dropped the lantern.','es':'A Conchita se le cayó el farol.'}[lg]),(9,11.95,br),(12,14.95,ho)]
    for n,t in enumerate(BS):
        c.append((t,t+3.95,f'{sy[n]}\n{i} · {ac[n][0]}'))
        if CU[n]:c+=[(t+4,CU[n]-.05,f'{o} · {ac[n][1]}'),(CU[n],t+9.95,f'{rs[n]}\n{o}')]
        else:c.append((t+4,t+9.95,f'{o} · {ac[n][1]}'))
        if n==1:c+=[(35,36.45,mi[0]),(36.5,38.95,mi[1])]
    c+=[(69,73.4,en),(76,78.4,{'zh-TW':'回家了。','en':'Home again.','es':'De vuelta a casa.'}[lg]),(78.5,T,q)]
    open(f'{d}/video/海龜醒了-v3.{lg}.srt','w').write(''.join(f'{k}\n{ts(a)} --> {ts(b)}\n{z}\n\n' for k,(a,b,z) in enumerate(c,1)))
open(d+'/video/YouTube標題說明-v3.md','w').write("""# 海龜醒了，全村在晃（海龜背上的章魚村，Shorts 9:16，83 秒）
**中** 小孩一點小事就大哭？親子呼吸練習 吸4吐6｜海龜背上的章魚村 🐢 小章魚 · FeelFul
**EN** Kids Cry Over Little Things? 4-6 Family Breathing | Octopus Village on a Turtle 🐢 FeelFul
**ES** ¿Tu hijo llora por todo? Respiración 4-6 en familia | Un pueblo sobre una tortuga 🐢 FeelFul

**說明**
像海龜一樣呼吸：吸 4 秒雙手慢慢舉高，吐 6 秒慢慢放下，一共 5 口氣。坐著站著都可以，不憋氣。
大人先慢下來，小孩才跟得上。今天，誰在晃？留言告訴我。
""")
z=d+'/video/海龜醒了-全村在晃-中文-v3.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=720:-2','-c:v','libx264','-crf','25','-preset','fast','-c:a','aac','-b:a','128k','-movflags','+faststart',z[:-4]+'-手機預覽.mp4'],check=True)
