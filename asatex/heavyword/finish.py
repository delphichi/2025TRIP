import json,sys,os,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(8)
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def tone(f,dur,dec,h=()):
    t=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*t)+sum(a*np.sin(2*np.pi*f*k*t) for k,a in h))*np.exp(-t/dec)*np.minimum(1,t/.006)
def slide(a,b,dur):
    n=int(dur*SR);return np.sin(2*np.pi*np.cumsum(np.linspace(a,b,n))/SR)*np.hanning(n)
def nz(dur,dec,lo,hi):
    n=int(dur*SR);b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,rng.standard_normal(n))*np.exp(-np.arange(n)/SR/dec)
bt=60/72;CH=[[130.8,196,261.6,329.6],[110,164.8,220,261.6],[87.3,174.6,220,261.6],[98,146.8,196,246.9]];t=2.;k=0
add(sum(np.sin(2*np.pi*f*np.arange(int(2.6*SR))/SR) for f in CH[3])*np.hanning(int(2.6*SR)),0,.03)
while t<T-1:
    c=CH[k%4];L=int(5.6*SR);x=np.arange(L)/SR;add(sum(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*1.003*x) for f in c)*np.minimum(1,x/1.2)*np.minimum(1,(5.6-x)/1.2),t,.02)
    for j in range(6):
        q=t+j*bt
        if q<T-5:
            add(tone(c[(j*2+k)%4]*2,.6,.16,((2,.4),(3,.15))),q,.05)            # 撥弦
            if j%3==0:add(tone(c[0],.5,.14,((2,.5),)),q,.1)                      # 低音
            if 17<=q<57:add(nz(.06,.014,4000,9000),q+bt/2,.05)
    t+=5;k+=1
for t,kd,v in EV:
    if kd=='in':add(sig_in(4),t,.42)
    if kd=='out':add(sig_out(6),t,.5)
    if kd=='pop':add(slide(260+v*45,620+v*70,.16),t,.2)
    if kd=='step':add(tone(95,.2,.05),t+.5,.3);add(nz(.1,.02,300,1800),t+.5,.1)
    if kd=='clack':
        for q,g in((.42,1),(.62,.4)):add(tone(330-v*15,.12,.025,((2.7,.6),(5.1,.3))),t+q,.2*g)
    if kd=='bite':add(nz(.12,.02,1500,6000),t,.35);add(tone(700,.12,.03,((2.3,.5),)),t,.2)
    if kd=='blub':add(slide(300,900,.14),t,.22)
    if kd=='crunch':
        for q in range(5):add(nz(.16,.04,600,5000),t+q*.045,.28);add(tone(160,.3,.07),t,.12)
    if kd=='ouch':add(slide(520+v*55,820+v*70,.13),t,.2);add(slide(820+v*70,430+v*40,.2),t+.12,.16)
    if kd=='click':add(tone([523,587,659,784,880,1046.5][v%6]*(1 if v<6 else 1.122),.5,.12,((2,.3),)),t,.1)
    if kd=='hug':
        for q,f in enumerate((523,659,784,1046.5)):add(tone(f,1.4,.45,((2,.25),)),t+q*.1,.09)
m*=np.minimum(1,(T-np.arange(N)/SR)/1.5);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
L={'zh-TW':('話衝到嘴邊，快要吵起來？','吸 4 秒腳踩穩，吐 6 秒退一步。不憋氣，先看後面有沒有空間，坐著就踩腳掌。','吸 4','吐 6',TL['MSG'],TL['ACT'],'（好痛！好痛！）「等我一下」','大家都不想痛，可以抱一下嗎？','重話踩到會痛，聽到也會。','你哪句話，最該停在牙口？留言告訴我。'),
'en':('Harsh words on the tip of your tongue?','Breathe in 4, feet steady. Breathe out 6, one step back. No breath holding. Check the space behind you, or sit and press your feet.','In 4','Out 6',[['"You always do this!" is rushing out','step back first, so we can talk'],['that harsh line is still there','one more step back'],['it is about to fall out','one more step, stop it at the teeth'],['feet on the ground again','crush the hurtful words'],['rub those feet','say it another way']],[['feet steady','step back'],['feet steady','step back again'],['feet steady','step back again'],['feet on the ground','press your soles down slowly'],['lift your shoulders a little','drop your shoulders']],'(Ouch! Ouch!) "Wait for me."','Nobody wants to hurt. Can we hug?','Harsh words hurt to step on. They hurt to hear, too.','Which words should stop at your teeth? Tell me in the comments.'),
'es':('¿Palabras duras en la punta de la lengua?','Inhala 4, pies firmes. Exhala 6, un paso atrás. Sin aguantar el aire. Mira que haya espacio, o hazlo sentado.','Inhala 4','Exhala 6',[['"¡Siempre haces lo mismo!" quiere salir','un paso atrás, para hablar bien'],['esa frase dura sigue ahí','otro paso atrás'],['está por caerse','otro paso, que se quede en los dientes'],['otra vez, pies en el suelo','aplasta las palabras que hieren'],['frota los pies','dilo de otra manera']],[['pies firmes','un paso atrás'],['pies firmes','otro paso atrás'],['pies firmes','otro paso atrás'],['pies en el suelo','apoya las plantas despacio'],['sube un poco los hombros','baja los hombros']],'(¡Ay! ¡Ay!) "Espérame."','Nadie quiere que duela. ¿Nos abrazamos?','Las palabras duras duelen al pisarlas. Y al oírlas también.','¿Qué frase debe quedarse en tus dientes? Cuéntame.')}
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
for lg,(h,ho,i,o,ms,ac,er,gd,fi,en) in L.items():
    c=[(.1,2.95,h),(3,6.9,ho)]
    for n in range(5):
        t=7+n*10;c.append((t,t+3.95,f'{ms[n][0]}\n{i} · {ac[n][0]}'))
        if n==3:c+=[(t+4,t+5.45,f'{ms[n][1]}\n{o} · {ac[n][1]}'),(t+5.5,t+9.95,f'{er}\n{o} · {ac[n][1]}')]
        elif n==4:c+=[(t+4,t+6.4,f'{ms[n][1]}\n{o} · {ac[n][1]}'),(t+6.45,t+9.95,f'{gd}\n{o} · {ac[n][1]}')]
        else:c.append((t+4,t+9.95,f'{ms[n][1]}\n{o} · {ac[n][1]}'))
    c+=[(57,61.45,fi),(61.5,66,en)]
    open(f'{d}/video/重話積木.{lg}.srt','w').write(''.join(f'{k}\n{ts(a)} --> {ts(b)}\n{z}\n\n' for k,(a,b,z) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write("""# 重話積木（Shorts 9:16，66 秒）
**中** 快要吵起來？降火呼吸練習 吸4吐6｜5 口氣，讓重話停在牙口 🦷 小章魚 · FeelFul
**EN** About to Say Something Harsh? 4-6 Calm Breathing | Stop It at Your Teeth 🦷 Tiny Octopus · FeelFul
**ES** ¿A punto de decir algo hiriente? Respiración 4-6 | Que se quede en los dientes 🦷 FeelFul

**說明**
話衝到嘴邊時，吸 4 秒腳踩穩，吐 6 秒往後退一步，一共 5 口氣。
不憋氣。退之前先看後面有沒有空間；坐著就把腳掌踩穩。
重話踩到會痛，聽到也會。你哪句話，最該停在牙口？留言告訴我。
""")
z=d+'/video/重話積木-中文-v1.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=720:-2','-c:v','libx264','-crf','23','-preset','fast','-c:a','aac','-b:a','128k','-movflags','+faststart',z[:-4]+'-手機預覽.mp4'],check=True)
