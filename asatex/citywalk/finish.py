import json,sys,os,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(51);BS=TL['BS'];tv=np.arange(N)/SR
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def tone(f,dur,dec,h=()):
    t=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*t)+sum(a*np.sin(2*np.pi*f*k*t) for k,a in h))*np.exp(-t/dec)*np.minimum(1,t/.004)
def slide(a,b,dur):
    n=int(dur*SR);return np.sin(2*np.pi*np.cumsum(np.linspace(a,b,n))/SR)*np.hanning(n)
def nz(dur,dec,lo,hi):
    n=int(dur*SR);b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(n))*np.exp(-np.arange(n)/SR/dec)
bt=60/72;CH=[[130.8,196,261.6,329.6],[146.8,220,293.7,349.2],[110,164.8,220,261.6],[174.6,220,261.6,349.2]];k=0;t=-1.;mel=[0,2,3,2,1,3]
while t<T-1:
    c=CH[k%4];L=int(5.6*SR);x=np.arange(L)/SR;p=sum(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*1.003*x) for f in c)*np.minimum(1,x/1.2)*np.minimum(1,(5.6-x)/1.2);s=max(t,0);add(p[int((s-t)*SR):],s,.016)
    for j in range(6):
        q=t+j*bt
        if 0<=q<T-3:
            add(tone(c[mel[(j+k)%6]]*2,.9,.22,((2,.4),(3,.15),(4,.08))),q,.05)
            if j%2==1:add(tone(c[mel[(j+k+2)%6]]*2,.6,.15,((2,.3),)),q+bt/2,.03)
            if j%3==0:add(tone(c[0],.6,.2,((2,.4),)),q,.1)
            if 9<=q<63 and not 29<=q<33:
                add(nz(.07,.016,5000,10000),q+bt/2,.035)
                if j%2==0:
                    y=np.arange(int(.25*SR))/SR;add(np.sin(2*np.pi*(55*y+6*(1-np.exp(-y*28))))*np.exp(-y/.08),q,.15)
    t+=5;k+=1
for t,kd,v in EV:
    if kd=='in':add(sig_in(4),t,.42)
    if kd=='out':add(sig_out(6),t,.5)
    if kd=='game':
        for q,f in enumerate((988,1319,1568)):add(np.sign(np.sin(2*np.pi*f*np.arange(int(.07*SR))/SR))*np.exp(-np.arange(int(.07*SR))/SR/.03),t+q*.08,.035)
    if kd=='step':add(tone(120 if v else 105,.09,.022),t,.13);add(nz(.08,.016,400,2500),t,.1)
    if kd=='sys':
        for q,f in enumerate((659,988)):add(tone(f,.4,.12),t+q*.09,.07)
    if kd=='stop':
        for q,f in enumerate((349,330)):add(tone(f,.5,.18,((2,.3),)),t+q*.22,.07)
    if kd=='sit':add(nz(.25,.06,150,900),t+.5,.16)
    if kd=='ok':
        for q,f in enumerate((440,523,659)):add(tone(f,.8,.3,((2,.25),)),t+q*.16,.06)
    if kd=='pick':add(slide(420,760,.18),t,.12)
    if kd=='drop':add(nz(.2,.05,300,2000),t+.6,.16);add(tone(200,.15,.04),t+.6,.12)
    if kd=='think':
        for q,f in enumerate((523,494)):add(tone(f,.4,.15,((2,.2),)),t+q*.4,.05)
    if kd=='hop':add(slide(330,640,.35),t-.2,.1)
    if kd in('ok2','fan'):
        for q,f in enumerate((523,659,784,1046.5)):add(tone(f,1.4,.45,((2,.25),)),t+q*.11,.085)
m*=np.minimum(1,(T-tv)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
L={'zh-TW':('小孩只想打電動？「再一關就好…」','先陪他走一段路：家、長椅、水果攤。','一邊走，一邊呼吸。吸 4 步，走進光裡。吐 6 步，走進影子。在家原地踏步也可以，不憋氣。','吸 4','吐 6',TL['MSG'],TL['ACT'],'他不走了。「腳好酸…」沒關係，先停。','陪他坐一下。不催，也不講道理。「遊戲機先收著。」','回到家。他看了看，先選了橘子。「橘子先吃，等等再玩。」','今天，陪他走一段路。你們家附近，會走到哪裡？留言告訴我。'),
'en':('Kids only want video games? "Just one more level…"','Walk with them first: home, bench, fruit stand.','Breathe as you walk. In for 4 steps, into the light. Out for 6 steps, into the shade. Marching in place is fine. No breath holding.','In 4','Out 6',['Breath 1: out the door','Breath 2: walking','Breath 3: pick an orange','Breath 4: walk home','Breath 5: the sun goes home too'],[['step into the light','step into the shade'],['four more steps','it is okay, let us stop'],['smell the orange','put it in the bag slowly'],['step into the light','into the shade, slowly'],['step into the light','relax your shoulders, almost home']],'They stop. "My feet hurt…" It is okay. We stop.','Sit together. No rushing, no lecture. "Put the game away for now."','Home again. A look at the game… and the orange first. "Orange first, play later."','Walk a little with them today. Where would you go near home? Tell me in the comments.'),
'es':('¿Solo quiere videojuegos? "Un nivel más…"','Primero, caminen juntos: casa, banco, frutería.','Respira al caminar. Inhala 4 pasos, hacia la luz. Exhala 6 pasos, hacia la sombra. Puedes marchar en el sitio. Sin aguantar el aire.','Inhala 4','Exhala 6',['Respiración 1: salimos','Respiración 2: caminamos','Respiración 3: elige una naranja','Respiración 4: de vuelta','Respiración 5: el sol también vuelve a casa'],[['hacia la luz','hacia la sombra'],['cuatro pasos más','no pasa nada, paramos'],['huele la naranja','a la bolsa, despacio'],['hacia la luz','hacia la sombra, despacio'],['hacia la luz','relaja los hombros, ya llegamos']],'No quiere seguir. "Me duelen los pies…" No pasa nada.','Se sientan juntos. Sin prisa ni sermón. "Guardamos el juego un rato."','En casa. Mira el juego… y elige la naranja. "Primero la naranja, luego juego."','Hoy, camina un rato con tu peque. ¿Adónde irían? Cuéntame.')}
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
for lg,(h,br,ho,i,o,sy,ac,stp,mi,en,q) in L.items():
    c=[(.1,2.95,h),(3,5.95,br),(6,8.95,ho)]
    for n,t in enumerate(BS):
        c.append((t,t+3.95,f'{sy[n]}\n{i} · {ac[n][0]}'));c.append((t+4,t+9.95,(stp+'\n' if n==1 else '')+f'{o} · {ac[n][1]}'))
        if n==1:c.append((29,32.95,mi))
    c+=[(63,66.95,en),(67,T,q)]
    open(f'{d}/video/城市散步.{lg}.srt','w').write(''.join(f'{k}\n{ts(a)} --> {ts(b)}\n{z}\n\n' for k,(a,b,z) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write("""# 小孩只想打電動？（城市散步親子版，Shorts 9:16，71.5 秒）
**中** 小孩只想打電動？親子呼吸練習 吸4吐6｜先陪他走一段路 🍊 小章魚 · FeelFul
**EN** Kids Only Want Games? 4-6 Walking Breath | Take a Slow Walk Together 🍊 FeelFul
**ES** ¿Solo quiere videojuegos? Respiración 4-6 al caminar | Un paseo juntos 🍊 FeelFul

**說明**
吸 4 步走進光裡，吐 6 步走進影子，一共 5 口氣。在家原地踏步也可以，不憋氣。
不催，也不講道理，先陪他走一段路。
你們家附近，會走到哪裡？留言告訴我。
""")
z=d+'/video/小孩只想打電動-城市散步-中文-v2.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw_v2.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=720:-2','-c:v','libx264','-crf','25','-preset','fast','-c:a','aac','-b:a','128k','-movflags','+faststart',z[:-4]+'-手機預覽.mp4'],check=True)
