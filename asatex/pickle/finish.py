import json,sys,os,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(21);BS=TL['BS']
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def tone(f,dur,dec,h=()):
    t=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*t)+sum(a*np.sin(2*np.pi*f*k*t) for k,a in h))*np.exp(-t/dec)*np.minimum(1,t/.004)
def slide(a,b,dur):
    n=int(dur*SR);return np.sin(2*np.pi*np.cumsum(np.linspace(a,b,n))/SR)*np.hanning(n)
def nz(dur,dec,lo,hi):
    n=int(dur*SR);b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(n))*np.exp(-np.arange(n)/SR/dec)
def cheer(t,dur,v):
    n=int(dur*SR);b,a=butter(2,[500/(SR/2),2600/(SR/2)],'band');x=lfilter(b,a,rng.standard_normal(n));add(x*np.hanning(n),t,v)
# 遠處海浪
b_,a_=butter(2,[150/(SR/2),900/(SR/2)],'band');w=lfilter(b_,a_,rng.standard_normal(N));tt=np.arange(N)/SR;m+=w/np.abs(w).max()*(.5+.5*np.sin(2*np.pi*tt/8))*.035
bt=60/72;CH=[[130.8,196,261.6,329.6],[174.6,220,261.6,349.2],[110,164.8,220,261.6],[98,196,246.9,293.7]];k=0;t=-1.
mel=[0,2,3,1,2,3]
while t<T-1:
    c=CH[k%4];L=int(5.6*SR);x=np.arange(L)/SR;p=sum(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*1.003*x) for f in c)*np.minimum(1,x/1.2)*np.minimum(1,(5.6-x)/1.2);s=max(t,0);add(p[int((s-t)*SR):],s,.017)
    for j in range(6):
        q=t+j*bt
        if 0<=q<T-3:
            add(tone(c[mel[(j+k)%6]]*2,.7,.18,((2,.35),(4,.12))),q,.055)
            if j%3==0:add(tone(c[0]/2 if c[0]>120 else c[0],.8,.25,((2,.4),)),q,.1)
            if 9<=q<63 and not 29<=q<33:
                add(nz(.07,.016,5000,10000),q+bt/2,.04)
                if j%2==0:
                    y=np.arange(int(.25*SR))/SR;add(np.sin(2*np.pi*(55*y+6*(1-np.exp(-y*28))))*np.exp(-y/.08),q,.17)
    t+=5;k+=1
for t,kd,v in EV:
    if kd=='in':add(sig_in(4),t,.42)
    if kd=='out':add(sig_out(6),t,.5)
    if kd=='hit':add(tone(780 if v else 690,.1,.02,((1.52,.6),(2.7,.3))),t,.24);add(nz(.04,.008,1500,7000),t,.14)
    if kd=='slam':add(tone(620,.14,.03,((1.5,.7),(2.7,.4))),t,.34);add(nz(.12,.02,800,6000),t,.25)
    if kd=='net':add(nz(.4,.1,200,1400),t,.35);add(tone(110,.3,.08),t,.15);[add(tone(f,.35,.12,((3,.3),)),t+.35+q*.15,.1) for q,f in enumerate((330,262))]
    if kd=='bounce':add(tone(420,.09,.02,((2.3,.5),)),t,.16)
    if kd=='tape':add(nz(.2,.05,400,2500),t,.25);add(slide(500,900,.7),t+.1,.05)
    if kd=='point':
        for q,f in enumerate((659,784,988) if v else (440,370)):add(tone(f,.6,.18,((2,.3),)),t+q*.1,.08)
        if v:cheer(t,1.8,.12)
    if kd=='tap':add(tone(760,.1,.02,((1.5,.5),)),t,.16);add(tone(760,.1,.02,((1.5,.5),)),t+.18,.12)
    if kd=='sys':add(nz(.5,.2,600,5000),t-.15,.12)
    if kd=='pick':
        for q,f in enumerate((784,1175)):add(tone(f,.3,.08),t+q*.07,.1)
    if kd=='sad':
        for q,f in enumerate((392,349,294)):add(tone(f,.6,.2,((2,.3),)),t+q*.28,.08)
    if kd=='end':
        for q,f in enumerate((494,440)):add(tone(f,.6,.2,((2,.3),)),t+q*.2,.08)
    if kd=='shake':
        for q,f in enumerate((523,659)):add(tone(f,.8,.25,((2,.3),)),t+q*.12,.1)
    if kd=='fan':
        for q,f in enumerate((523,659,784,1046.5,1318.5)):add(tone(f,1.5,.5,((2,.3),)),t+q*.11,.1)
        cheer(t,2.6,.16)
m*=np.minimum(1,(T-np.arange(N)/SR)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
L={'zh-TW':('小孩輸了就哭？','海邊家族盃：章魚隊打進決賽。','吸 4，手往後拉，像拉拍子。吐 6，手慢慢推，球輕輕過網。站著坐著都可以，不憋氣。','吸 4','吐 6',TL['MSG'],TL['ACT'],['太用力，掛網了。沒關係，把氣吐完。','過了！9 比 9','小扇貝接到了！','停在網上……DINK！10 比 10','出界一點點……10 比 11'],['失分。眼眶紅了……','沒關係，再一球。'],['走過去，握手。','最有風度獎。輸了，也能走過去。再來一局？'],'大家一起來運動！你今天想找誰一起動？留言告訴我。'),
'en':('Kids cry when they lose?','Beach Family Cup: Team Octopus is in the final.','Breathe in 4, pull your hand back like a paddle. Breathe out 6, push slowly, let the ball float over the net. Stand or sit, no breath holding.','In 4','Out 6',['Breath 1: serve','Breath 2: gentle push','Breath 3: your turn, Scallop','Breath 4: at the net','Breath 5: last ball'],[['pull your hand back','push forward'],['pull back','push slowly, over the net'],['pull back','push slowly, back and forth'],['pull back','the slower, the better'],['pull back','finish this breath']],['Too hard, into the net. That is okay, finish the breath.','Over! 9 to 9','Scallop got it!','Stuck on the net… DINK! 10 to 10','Just out… 10 to 11'],['Point lost. Teary eyes…','It is okay. One more.'],['Walk over, shake hands.','Best Sportsmanship award. You can lose and still walk over. One more game?'],'Everybody, move together! Who will you move with today? Tell me in the comments.'),
'es':('¿Los niños lloran cuando pierden?','Copa Familiar de la Playa: el equipo Pulpo está en la final.','Inhala 4, lleva la mano atrás como una paleta. Exhala 6, empuja despacio, la pelota pasa suave. De pie o sentado, sin aguantar el aire.','Inhala 4','Exhala 6',['Respiración 1: saque','Respiración 2: empuje suave','Respiración 3: te toca, Conchita','Respiración 4: en la red','Respiración 5: última pelota'],[['lleva la mano atrás','empuja adelante'],['mano atrás','empuja despacio, sobre la red'],['mano atrás','empuja despacio, ida y vuelta'],['mano atrás','más lento, más preciso'],['mano atrás','termina esta exhalación']],['Muy fuerte, a la red. No pasa nada, termina de exhalar.','¡Pasó! 9 a 9','¡Conchita la alcanzó!','Se quedó en la red… ¡DINK! 10 a 10','Fuera por poco… 10 a 11'],['Punto perdido. Ojos llorosos…','No pasa nada. Una más.'],['Se acercan y se dan la mano.','Premio al juego limpio. ¿Otra partida?'],'¡Movámonos todos juntos! ¿Con quién te mueves hoy? Cuéntame.')}
CU=[14.5,27.4,37.3,49.4,61.2]
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
for lg,(h,br,ho,i,o,sy,ac,rs,mi,en,q) in L.items():
    c=[(.1,2.95,h),(3,5.95,br),(6,8.95,ho)]
    for n,t in enumerate(BS):
        c+=[(t,t+3.95,f'{sy[n]}\n{i} · {ac[n][0]}'),(t+4,CU[n]-.05,f'{o} · {ac[n][1]}'),(CU[n],t+9.95,f'{rs[n]}\n{o}')]
        if n==1:c+=[(29,31.35,mi[0]),(31.4,32.95,mi[1])]
    c+=[(63,64.95,en[0]),(65,66.95,en[1]),(67,T,q)]
    open(f'{d}/video/海邊家族盃.{lg}.srt','w').write(''.join(f'{k}\n{ts(a)} --> {ts(b)}\n{z}\n\n' for k,(a,b,z) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write("""# 海邊家族盃（親子匹克球，Shorts 9:16，71.5 秒）
**中** 小孩輸了就哭？親子呼吸練習 吸4吐6｜匹克球 DINK 5 口氣 🏓 小章魚 · FeelFul
**EN** Kids Cry When They Lose? 4-6 Breathing for Kids | Pickleball Dink 🏓 Tiny Octopus · FeelFul
**ES** ¿Lloran al perder? Respiración 4-6 para niños | Pickleball suave 🏓 FeelFul

**說明**
吸 4 秒手往後拉，像拉拍子；吐 6 秒手慢慢往前推，球輕輕過網。一共 5 口氣。
站著坐著都可以，不憋氣。
球賽簡化成每球得分、先到 11 分。
大家一起來運動！你今天想找誰一起動？留言告訴我。
""")
z=d+'/video/海邊家族盃-匹克球-中文-v2.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=720:-2','-c:v','libx264','-crf','24','-preset','fast','-c:a','aac','-b:a','128k','-movflags','+faststart',z[:-4]+'-手機預覽.mp4'],check=True)
