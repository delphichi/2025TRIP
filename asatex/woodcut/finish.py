import json,sys,os,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(41);BS=TL['BS'];tv=np.arange(N)/SR
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def tone(f,dur,dec,h=()):
    t=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*t)+sum(a*np.sin(2*np.pi*f*k*t) for k,a in h))*np.exp(-t/dec)*np.minimum(1,t/.004)
def pluck(f,dur=1.4,br=.5):
    n=int(dur*SR);p=max(2,int(SR/f));b=rng.uniform(-1,1,p);b=np.convolve(np.r_[b,b],np.ones(3)/3,'same')[:p];y=np.zeros(n);y[:p]=b
    for s in range(p,n,p):
        e=min(p,n-s);prev=y[s-p:s-p+e];y[s:s+e]=.996*(.5*prev+.5*np.r_[y[s-1],prev[:-1]])
    return y*np.minimum(1,(n-np.arange(n))/(.1*SR))
def nz(dur,dec,lo,hi):
    n=int(dur*SR);b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(n))*np.exp(-np.arange(n)/SR/dec)
def slide(a,b,dur):
    n=int(dur*SR);return np.sin(2*np.pi*np.cumsum(np.linspace(a,b,n))/SR)*np.hanning(n)
# 爐火劈啪：只在看得到爐子的第 3 口
w=lfilter(*butter(2,[120/(SR/2),700/(SR/2)],'band'),rng.standard_normal(N));m+=w/np.abs(w).max()*np.clip((tv-33)/1,0,1)*np.clip((43-tv)/.8,0,1)*.07
for q in np.sort(rng.uniform(33.6,42.6,42)):add(nz(.03,.006,1500,8000),q,.12*rng.random())
bt=60/72;CH=[[146.8,220,293.7,349.2],[130.8,196,261.6,329.6],[174.6,220,261.6,349.2],[110,164.8,220,261.6]];k=0;t=-1.;mel=[0,2,3,2,1,2]
while t<T-1:
    c=CH[k%4];L=int(5.6*SR);x=np.arange(L)/SR;p=sum(np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*1.003*x) for f in c)*np.minimum(1,x/1.2)*np.minimum(1,(5.6-x)/1.2);s=max(t,0);add(p[int((s-t)*SR):],s,.013)
    for j in range(6):
        q=t+j*bt
        if 0<=q<T-3:
            add(pluck(c[mel[(j+k)%6]]*(2 if j%2 else 1)),q,.2)
            if j%3==0:add(pluck(c[0]/2 if c[0]>120 else c[0],2.0),q,.24)
            if 9<=q<63 and not 29<=q<33 and j%2==0:add(tone(110,.16,.04,((1.5,.3),)),q,.07);
    t+=5;k+=1
for t,kd,v in EV:
    if kd=='in':add(sig_in(4),t,.42)
    if kd=='out':add(sig_out(6),t,.5)
    if kd=='thud':add(tone(62,.6,.14,((2,.5),)),t,.5);add(nz(.3,.06,200,1800),t,.35)
    if kd=='paper':add(nz(.7,.3,1500,9000)*np.linspace(.4,1,int(.7*SR)),t,.14)
    if kd=='sys':add(pluck(659),t,.2);add(pluck(988),t+.1,.2)
    if kd=='pick':add(tone(784,.2,.05,((2.7,.4),)),t,.1);add(nz(.05,.01,800,5000),t,.1)
    if kd=='no':
        for q,f in enumerate((294,262)):add(tone(f,.4,.12,((3,.3),)),t+q*.16,.1)
    if kd=='pen':add(tone(900,.08,.02,((2.3,.5),)),t+.28,.12);add(tone(760,.08,.02,((2.3,.5),)),t+.4,.08)
    if kd=='cup':add(nz(.4,.15,600,3000),t,.1);add(tone(1250,.4,.1,((1.6,.5),(2.6,.3))),t+.45,.08)
    if kd=='ok':
        for q,f in enumerate((440,523,659)):add(pluck(f),t+q*.14,.2)
    if kd=='fire':add(nz(1.0,.35,200,2500)*np.hanning(int(1.0*SR)),t,.5)
    if kd=='drip':add(slide(500+v*40,1200+v*60,.09),t+.5,.12)
    if kd=='step':add(tone(392*2**(v/12),.16,.04,((2,.3),)),t,.09)
    if kd=='fog':add(nz(3.5,2,500,4000)*np.hanning(int(3.5*SR)),t,.12)
    if kd=='found':
        for q,f in enumerate((523,659,784)):add(pluck(f,2),t+q*.12,.22)
    if kd=='calm':
        for q,f in enumerate((349,440,523)):add(pluck(f,2),t+q*.16,.18)
    if kd=='morph':add(slide(260,700,.5),t-.1,.1);add(nz(.25,.07,200,1200),t+.25,.2)
    if kd=='hop':add(slide(350,620,.3),t-.4,.09);add(nz(.2,.05,150,900),t+.25,.14)
    if kd=='jar':
        for q,f in enumerate((784,988,1175,1568)):add(tone(f,1.2,.4,((2.76,.3),)),t+q*.1,.06)
m*=np.minimum(1,(T-tv)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
L={'zh-TW':('小孩說不出哪裡不開心？','打開心情地圖。你在哪裡？','雙手捧杯。吸 4 聞茶香，吐 6 慢慢吹涼。不用真的茶，不憋氣。','吸 4','吐 6',TL['MSG'],TL['ACT'],['不是生氣。','也不是害怕。','','啊，是這裡。好累。','天平平了，石頭變小。'],['一直猜，一直錯……','不猜了。先一起喝口茶。'],'石頭變成小枕頭。茶舖多了一罐「好累茶」。','今晚，陪他喝一口。今天你是哪一杯？留言告訴我。'),
'en':("When kids can't say what's wrong",'Open the feelings map. Where are you?','Hold a cup with both hands. Breathe in 4, smell the tea. Breathe out 6, cool it slowly. No real tea needed, no breath holding.','In 4','Out 6',['Breath 1: angry?','Breath 2: scared?','Breath 3: brew some tea','Breath 4: the fog clears','Breath 5: just tired'],[['hold the cup, smell the tea','cool it slowly'],['smell it again','cool it slowly'],['smell it, the fire glows','breathe out, tea drips'],['smell it, look at the map','blow gently, fog clears'],['hold it, smell the tea','cool it, the stone shrinks']],['Not angry.','Not scared either.','','Ah, here. So tired.','The scale is level. The stone is small.'],['Guessing, and guessing wrong…','No more guessing. Tea first, together.'],'The stone becomes a little pillow. One new jar: Tired Tea.','Tonight, share one sip. Which cup are you today? Tell me in the comments.'),
'es':('¿Tu peque no sabe decir qué le pasa?','Abre el mapa de emociones. ¿Dónde estás?','Sostén la taza con las dos manos. Inhala 4, huele el té. Exhala 6, enfríalo despacio. Sin té de verdad, sin aguantar el aire.','Inhala 4','Exhala 6',['Respiración 1: ¿enojo?','Respiración 2: ¿miedo?','Respiración 3: preparar el té','Respiración 4: se va la niebla','Respiración 5: solo cansancio'],[['sostén la taza, huele','enfría despacio'],['huele otra vez','enfría despacio'],['huele, el fuego brilla','exhala, gotea el té'],['huele, mira el mapa','sopla suave, se va la niebla'],['sostén, huele el té','enfría, la piedra se achica']],['No es enojo.','Tampoco es miedo.','','Ah, aquí. Mucho cansancio.','La balanza está en equilibrio.'],['Adivinar y equivocarse…','Ya no adivinamos. Primero, un té juntos.'],'La piedra se vuelve almohadita. Un frasco nuevo: té del cansancio.','Esta noche, un sorbo juntos. ¿Qué taza eres hoy? Cuéntame.')}
CU=[15.8,25.8,None,51.4,57.6];ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
for lg,(h,br,ho,i,o,sy,ac,rs,mi,en,q) in L.items():
    c=[(.1,2.95,h),(3,5.95,br),(6,8.95,ho)]
    for n,t in enumerate(BS):
        c.append((t,t+3.95,f'{sy[n]}\n{i} · {ac[n][0]}'))
        if CU[n]:c+=[(t+4,CU[n]-.05,f'{o} · {ac[n][1]}'),(CU[n],t+9.95,f'{rs[n]}\n{o} · {ac[n][1]}')]
        else:c.append((t+4,t+9.95,f'{o} · {ac[n][1]}'))
        if n==1:c+=[(29,30.15,mi[0]),(30.2,32.95,mi[1])]
    c+=[(63,66.95,en),(67,T,q)]
    open(f'{d}/video/深呼吸茶舖.{lg}.srt','w').write(''.join(f'{k}\n{ts(a)} --> {ts(b)}\n{z}\n\n' for k,(a,b,z) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write("""# 深呼吸茶舖 EP01 說不出口的客人（Shorts 9:16，71.5 秒）
**中** 小孩說不出哪裡不開心？親子呼吸練習 吸4吐6｜深呼吸茶舖 🍵 小章魚 · FeelFul
**EN** Kids Can't Say What's Wrong? 4-6 Family Breathing | The Breathing Tea Shop 🍵 FeelFul
**ES** ¿No sabe decir qué le pasa? Respiración 4-6 en familia | La tienda de té 🍵 FeelFul

**說明**
雙手捧杯，吸 4 秒聞茶香，吐 6 秒慢慢吹涼，一共 5 口氣。不用真的茶，不憋氣。
不用猜對，先陪一口氣。
今天你是哪一杯？留言告訴我。
""")
z=d+'/video/深呼吸茶舖-EP01-中文-v1.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=720:-2','-c:v','libx264','-crf','24','-preset','fast','-c:a','aac','-b:a','128k','-movflags','+faststart',z[:-4]+'-手機預覽.mp4'],check=True)
