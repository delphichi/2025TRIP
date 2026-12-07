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
            if 9<=q<63 and not 29<=q<33:
                add(nz(.06,.014,5000,10000),q+bt/2,.035)
                if j%2==0:
                    y=np.arange(int(.25*SR))/SR;add(np.sin(2*np.pi*(55*y+6*(1-np.exp(-y*28))))*np.exp(-y/.08),q,.15)
    t+=5;k+=1
for t,kd,v in EV:
    if kd=='in':add(sig_in(4),t,.42)
    if kd=='out':add(sig_out(6),t,.5)
    if kd=='whoosh':add(nz(1.0,.4,400,4000)*np.hanning(int(1.0*SR)),t,.5)
    if kd=='roll':add(nz(.25,.08,150,900),t,.16)
    if kd=='ask':
        for q,f in enumerate((587,784)):add(slide(f,f*1.12,.14),t+q*.15,.08)
    if kd=='paper':add(nz(.6,.25,1500,9000),t,.12)
    if kd=='sys':
        for q,f in enumerate((659,988)):add(tone(f,.4,.12),t+q*.09,.07)
    if kd=='slam':add(tone(70,.4,.1,((2,.5),)),t,.4);add(nz(.2,.05,200,2500),t,.3)
    if kd=='puff':add(nz(1.4,.5,300,3500),t,.3);[add(tone(f,.35,.12,((3,.3),)),t+.2+q*.15,.09) for q,f in enumerate((330,262))]
    if kd=='good':
        for q,f in enumerate((659,784,988)):add(tone(f,.8,.25,((2,.3),)),t+q*.1,.08)
    if kd=='shake':
        for q in range(7):add(nz(.05,.015,400,2500),t+q*.07,.12)
    if kd=='hm':
        for q,f in enumerate((392,370)):add(tone(f,.5,.2,((2,.2),)),t+q*.3,.06)
    if kd=='step':add(tone(330*2**(v/12),.15,.04,((2,.3),)),t,.07);add(tone(110,.09,.022),t,.12)
    if kd=='open':add(nz(.4,.15,800,6000),t-.6,.16);add(slide(300,700,.4),t-.5,.08)
    if kd=='gift':
        for q,f in enumerate((523,659,784,1046.5,1318.5)):add(tone(f,1.5,.5,((2,.25),)),t+q*.12,.09)
    if kd=='sit':add(nz(.2,.06,150,900),t,.14);add(tone(240,.14,.04),t,.08)
    if kd=='fan':
        for q,f in enumerate((523,659,784,1046.5)):add(tone(f,1.4,.45,((2,.25),)),t+q*.11,.085)
m*=np.minimum(1,(T-tv)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
L={'zh-TW':('小孩一直問到了沒？「到了沒？到了沒？」','今天 4 件包裹，最後一件沒有地址。','像抱箱子一樣呼吸。吸 4，雙手往上抱到胸口。吐 6，慢慢放下。不用真的箱子，坐著站著都可以，不憋氣。','吸 4','吐 6',TL['MSG'],TL['ACT'],['ERROR 放太快了！沒關係，把氣吐完。','放好了。','只有一個紅色手印。','','是一張小凳子。'],['第 4 件，自己動了一下。','「你怎麼不問了？」'],'寄件人：小扇貝。「你坐一下，我就不問了。」','今天，也讓自己坐一下。你想寄一張椅子給誰？留言告訴我。'),
'en':('Kids keep asking "Are we there yet?"','Four parcels today. The last one has no address.','Breathe like hugging a box. In 4, lift it to your chest. Out 6, lower it slowly. No real box needed, sit or stand, no breath holding.','In 4','Out 6',['Breath 1: shell bakery','Breath 2: anemone flowers','Breath 3: post office','Breath 4: follow the prints','Breath 5: the red house'],[['lift to your chest','lower it slowly'],['lift to your chest','slowly, not a petal falls'],['lift it, take a look','lower it slowly'],['lift to your chest','walk slowly, mind the prints'],['open it slowly','drop your shoulders, sit']],['ERROR: too fast! It is okay, finish the breath.','Gently done.','Only one red print.','','It is a little stool.'],['The fourth parcel just moved.','"Why did you stop asking?"'],'From: Scallop. "If you sit down, I will stop asking."','Today, let yourself sit down too. Who would you send a chair to? Tell me in the comments.'),
'es':('¿Los niños preguntan "¿ya llegamos?" sin parar?','Cuatro paquetes hoy. El último no tiene dirección.','Respira como si abrazaras una caja. Inhala 4, súbela al pecho. Exhala 6, bájala despacio. Sin caja de verdad, sentado o de pie, sin aguantar el aire.','Inhala 4','Exhala 6',['Respiración 1: panadería','Respiración 2: floristería','Respiración 3: correo','Respiración 4: sigue las huellas','Respiración 5: la casa roja'],[['súbela al pecho','bájala despacio'],['súbela al pecho','despacio, sin perder un pétalo'],['súbela y mira','bájala despacio'],['súbela al pecho','camina despacio'],['ábrela despacio','baja los hombros, siéntate']],['ERROR: ¡muy rápido! No pasa nada, termina de exhalar.','Bien puesto.','Solo una huella roja.','','Es un banquito.'],['El cuarto paquete se movió.','"¿Por qué ya no preguntas?"'],'Remitente: Conchita. "Si te sientas, ya no pregunto."','Hoy, siéntate tú también. ¿A quién le enviarías una silla? Cuéntame.')}
CU=[13.4,27.7,37.8,None,58.2];ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
for lg,(h,br,ho,i,o,sy,ac,rs,mi,en,q) in L.items():
    c=[(.1,2.95,h),(3,5.95,br),(6,8.95,ho)]
    for n,t in enumerate(BS):
        c.append((t,t+3.95,f'{sy[n]}\n{i} · {ac[n][0]}'))
        if CU[n]:c+=[(t+4,CU[n]-.05,f'{o} · {ac[n][1]}'),(CU[n],t+9.95,f'{rs[n]}\n{o}')]
        else:c.append((t+4,t+9.95,f'{o} · {ac[n][1]}'))
        if n==1:c+=[(29,30.95,mi[0]),(31,32.95,mi[1])]
    c+=[(63,66.95,en),(67,T,q)]
    open(f'{d}/video/章魚快遞.{lg}.srt','w').write(''.join(f'{k}\n{ts(a)} --> {ts(b)}\n{z}\n\n' for k,(a,b,z) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write("""# 章魚快遞 EP01 沒有地址的包裹（Shorts 9:16，71.5 秒）
**中** 小孩一直問到了沒？親子呼吸練習 吸4吐6｜章魚快遞 📦 小章魚 · FeelFul
**EN** Kids Keep Asking "Are We There Yet?" 4-6 Family Breathing | Octopus Express 📦 FeelFul
**ES** ¿"Ya llegamos" todo el día? Respiración 4-6 en familia | Pulpo Express 📦 FeelFul

**說明**
像抱箱子一樣呼吸：吸 4 秒雙手往上抱到胸口，吐 6 秒慢慢放下，一共 5 口氣。
不用真的箱子，坐著站著都可以，不憋氣。
今天，也讓自己坐一下。你想寄一張椅子給誰？留言告訴我。
""")
z=d+'/video/章魚快遞-EP01-中文-v1.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=720:-2','-c:v','libx264','-crf','25','-preset','fast','-c:a','aac','-b:a','128k','-movflags','+faststart',z[:-4]+'-手機預覽.mp4'],check=True)
