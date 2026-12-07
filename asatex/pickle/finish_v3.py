import json,sys,os,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/v3_events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(21);BS=TL['BS']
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
            if 9.7<=q<53.7 and not 25.7<=q<29.7:
                add(nz(.07,.016,5000,10000),q+bt/2,.04)
                if j%2==0:
                    y=np.arange(int(.25*SR))/SR;add(np.sin(2*np.pi*(55*y+6*(1-np.exp(-y*28))))*np.exp(-y/.08),q,.17)
    t+=5;k+=1
for t,kd,v in EV:
    if kd=='in':add(sig_in(2),t,.42)
    if kd=='out':add(sig_out(2),t,.5)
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
    if kd=='beat':
        for q in range(3):
            for o,a in((0,.3),(.22,.2)):y=np.arange(int(.18*SR))/SR;add(np.sin(2*np.pi*58*y)*np.exp(-y/.05),t+q*.7+o,a)
    if kd=='reveal':add(nz(.5,.15,800,6000),t,.18);add(slide(400,1200,.5),t,.06);[add(tone(f,1.2,.4,((2,.3),)),t+.35+q*.09,.1) for q,f in enumerate((784,988,1175,1568))]
    if kd=='end':
        for q,f in enumerate((494,440)):add(tone(f,.6,.2,((2,.3),)),t+q*.2,.08)
    if kd=='shake':
        for q,f in enumerate((523,659)):add(tone(f,.8,.25,((2,.3),)),t+q*.12,.1)
    if kd=='fan':
        for q,f in enumerate((523,659,784,1046.5,1318.5)):add(tone(f,1.5,.5,((2,.3),)),t+q*.11,.1)
        cheer(t,2.6,.16)
m*=np.minimum(1,(T-np.arange(N)/SR)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/v3_audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
B=TL['BS']
L={'zh-TW':dict(h='小孩輸了就哭？',c='賭你撐不完 5 球比賽',br='海邊家族盃：章魚隊打進決賽。',eq='選好頭帶和球拍。',hb='先摸一下心跳，記住它跳多快。',ho='吸 2，手往後拉；吐 2，手慢慢推。一球＝吸吐兩次，不用會打球，不憋氣。',i='吸 2',o='吐 2',ball='第 {}／5 球',sy=TL['MSG'],ac=TL['ACT'],rs=['太用力，掛網了。沒關係，吐完。','過了！9 比 9','小扇貝接到了！','停在網上……DINK！10 比 10','出界一點點……10 比 11'],pk='場邊蓋著布的是什麼？',mi=['失分。眼眶紅了……','沒關係，再一球。'],en=['走過去，握手。','再摸一下心跳，有不一樣嗎？','揭開布：最有風度獎。輸了，也能走過去。再來一局？'],q='大家一起來運動！給自己一分鐘，好好呼吸。\n下次一起做甚麼運動？留言告訴我。'),
'en':dict(h='Kids cry when they lose?',c='Bet you can\'t finish this 5-ball match',br='Beach Family Cup: Team Octopus is in the final.',eq='Pick a headband and a paddle.',hb='First, feel your heartbeat. Remember how fast it is.',ho='Breathe in 2, pull your hand back. Breathe out 2, push slowly. One ball = two breaths. No skills needed, no breath holding.',i='In 2',o='Out 2',ball='Ball {}/5',sy=['Ball 1/5: serve','Ball 2/5: gentle push','Ball 3/5: your turn, Scallop','Ball 4/5: at the net','Ball 5/5: last ball'],ac=[['pull back','push forward'],['pull back','push slowly over the net'],['pull back','back and forth'],['pull back','slower is better'],['pull back','finish this push']],rs=['Too hard, into the net. That is okay, breathe out.','Over! 9 to 9','Scallop got it!','Stuck on the net… DINK! 10 to 10','Just out… 10 to 11'],pk='What is under the cloth?',mi=['Point lost. Teary eyes…','It is okay. One more.'],en=['Walk over, shake hands.','Feel your heartbeat again. Any different?','Under the cloth: Best Sportsmanship award. You can lose and still walk over. One more game?'],q='Everybody, move together! Give yourself one minute to breathe.\nWhat sport should we try next? Tell me in the comments.'),
'es':dict(h='¿Los niños lloran cuando pierden?',c='Apuesto a que no terminas este partido de 5 pelotas',br='Copa Familiar de la Playa: el equipo Pulpo está en la final.',eq='Elige cinta y paleta.',hb='Primero, siente tu corazón. Recuerda qué tan rápido late.',ho='Inhala 2, lleva la mano atrás. Exhala 2, empuja despacio. Una pelota = dos respiraciones. No hace falta saber jugar, sin aguantar el aire.',i='Inhala 2',o='Exhala 2',ball='Pelota {}/5',sy=['Pelota 1/5: saque','Pelota 2/5: empuje suave','Pelota 3/5: te toca, Conchita','Pelota 4/5: en la red','Pelota 5/5: última pelota'],ac=[['mano atrás','empuja adelante'],['mano atrás','empuja despacio'],['mano atrás','ida y vuelta'],['mano atrás','más lento, más preciso'],['mano atrás','termina este empuje']],rs=['Muy fuerte, a la red. No pasa nada, exhala.','¡Pasó! 9 a 9','¡Conchita la alcanzó!','Se quedó en la red… ¡DINK! 10 a 10','Fuera por poco… 10 a 11'],pk='¿Qué hay bajo la tela?',mi=['Punto perdido. Ojos llorosos…','No pasa nada. Una más.'],en=['Se acercan y se dan la mano.','Siente tu corazón otra vez. ¿Notas algo distinto?','Bajo la tela: premio al juego limpio. Se puede perder y aun así acercarse. ¿Otra partida?'],q='¡Movámonos todos juntos! Date un minuto para respirar.\n¿Qué deporte hacemos la próxima vez? Cuéntame.')}
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
MID,END,CARD=TL['MID'],TL['END'],TL['CARD']
for lg,z in L.items():
    c=[(.1,1.15,z['h']),(1.2,2.95,z['h']+'\n'+z['c']),(3,4.15,z['br']),(4.2,5.15,z['eq']),(5.2,6.65,z['hb']),(6.7,9.65,z['ho'])]
    for n,t in enumerate(B):
        tag=z['ball'].format(n+1)
        c+=[(t,t+1.95,z['sy'][n]+'\n'+z['i']+' · '+z['ac'][n][0]),(t+2,t+3.95,(z['pk'] if n==1 else tag)+'\n'+z['o']+' · '+z['ac'][n][1]),(t+4,t+5.95,tag+'\n'+z['i']+' · '+z['ac'][n][0]),(t+6,t+7.95,z['rs'][n]+'\n'+z['o'])]
    c+=[(MID,MID+2.15,z['mi'][0]),(MID+2.2,MID+3.95,z['mi'][1]),(END,END+1.95,z['en'][0]),(END+2,END+3.95,z['en'][1]),(END+4,CARD-.05,z['en'][2]),(CARD,T,z['q'])]
    c.sort()
    open(f'{d}/video/海邊家族盃-v3.{lg}.srt','w').write(''.join(f'{k}\n{ts(a)} --> {ts(b)}\n{x}\n\n' for k,(a,b,x) in enumerate(c,1)))
open(d+'/video/YouTube標題說明-v3.md','w').write("""# 海邊家族盃 v3（親子匹克球，Shorts 9:16，約 65 秒；心理引導五階段）
**中** 小孩輸了就哭？賭你撐不完 5 球｜親子呼吸練習 吸2吐2 匹克球 🏓 小章魚 · FeelFul
**EN** Kids Cry When They Lose? Bet You Can't Finish 5 Balls | 2-2 Breathing for Kids 🏓 Tiny Octopus · FeelFul
**ES** ¿Lloran al perder? Apuesto a que no terminas 5 pelotas | Respiración 2-2 para niños 🏓 FeelFul

**說明**
先摸一下心跳，記住它跳多快。
吸 2 秒手往後拉，吐 2 秒手慢慢推；一球＝吸吐兩次，一共 5 球。
不用會打球，站著坐著都可以，不憋氣。
打完再摸一次心跳，有不一樣嗎？
給自己一分鐘，好好呼吸。下次一起做甚麼運動？留言告訴我。
""")
z=d+'/video/海邊家族盃-匹克球-中文-v3.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/v3_raw.mp4','-i',d+'/video/v3_audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=720:-2','-c:v','libx264','-crf','24','-preset','fast','-c:a','aac','-b:a','128k','-movflags','+faststart',z[:-4]+'-手機預覽.mp4'],check=True)
