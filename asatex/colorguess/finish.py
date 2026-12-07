# 顏色猜一猜 EP01 聲音（程式合成）＋三語字幕＋標題說明：python3 finish.py（先跑 node render.mjs）
import json,os,sys,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d+'/../sound');from signature import sig_in,sig_out
SR=44100;D=json.load(open(d+'/video/events.json'));TL,EV=D['TL'],D['EV'];T=TL['TOTAL'];N=int(T*SR);m=np.zeros(N);rng=np.random.default_rng(4)
def add(x,t,v):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:m[i:i+n]+=x[:n]*v
def bp(x,lo,hi):b,a=butter(2,[lo/(SR/2),hi/(SR/2)],'band');return lfilter(b,a,x)
def chime(f,dur=2.):x=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*f*2.01*x)*np.exp(-x*3))*np.exp(-x*1.8)*np.minimum(1,x/.003)
def kalimba(f,dur=1.2):x=np.arange(int(dur*SR))/SR;return (np.sin(2*np.pi*f*x)+.3*np.sin(2*np.pi*f*5.1*x)*np.exp(-x*25))*np.exp(-x*3.5)*np.minimum(1,x/.002)
def pour(dur):  # 細細倒進試管：水柱嘶聲＋試管共鳴往上爬＋泡泡
    n=int(dur*SR);x=np.arange(n)/SR;u=x/dur;out=np.zeros(n)
    h=bp(rng.standard_normal(n),2500,8000);h/=np.abs(h).max();out+=h*.15
    w=rng.standard_normal(n);blk=2048;res=np.zeros(n)
    for i in range(0,n,blk):j=min(n,i+blk);f0=700+u[i]*900;res[i:j]=bp(w[max(0,i-400):j],f0*.88,f0*1.12)[-(j-i):]
    res/=np.abs(res).max();out+=res*.3
    for k in range(int(dur*30)):
        t0=rng.uniform(0,dur-.05);f0=rng.uniform(900,1800)*(1+t0/dur*.6);L=int(rng.uniform(.01,.025)*SR);y=np.arange(L)/SR;i=int(t0*SR)
        out[i:i+L]+=np.sin(2*np.pi*(f0*y+f0*18*y*y))*np.exp(-y/(L/SR/3))[:n-i]*rng.uniform(.15,.35)
    return out*np.minimum(1,x/.08)*np.minimum(1,(dur-x)/.15)
def clink(f=2800):x=np.arange(int(.25*SR))/SR;return (np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*1.47*x))*np.exp(-x*18)
def swirl(dur):n=int(dur*SR);x=np.arange(n)/SR;y=bp(rng.standard_normal(n),300,1500);y/=np.abs(y).max();return y*(.5+.5*np.sin(2*np.pi*4*x))*np.minimum(1,x/.1)*np.minimum(1,(dur-x)/.4)
RV=[[523.25,659.26,783.99],[392,493.88,587.33],[440,523.25,659.26]]   # 揭曉和弦：C、G、Am
for e in EV:
    t,kd,a=e[0],e[1],e[2]
    if kd=='in':add(sig_in(a),t,.38)
    if kd=='out':add(sig_out(a),t,.42)
    if kd=='pour':add(pour(a),t,.5)
    if kd=='guess':
        for q in range(4):add(kalimba(880 if q%2 else 1046.5,.5),t+.3+q*.8,.07)   # 等你猜：滴答
    if kd=='shake':
        add(swirl(a),t,.25)
        for q in range(8):add(clink(2600+rng.uniform(-200,300)),t+q*a/8,.05)    # 搖晃時試管碰架子
    if kd=='reveal':
        for j,f in enumerate(RV[a]):add(chime(f,2.4),t+j*.09,.14)
        add(chime(RV[a][0]*2,2),t+.3,.1)
    if kd=='done':
        for j,f in enumerate([523.25,659.26,783.99,1046.5,1318.5]):add(chime(f,2.5),t+j*.13,.12);add(sig_out(4),t+.7,.4)
    if kd=='pop':[add(chime(f,1),.3+q*.1,.08) for q,f in enumerate((783.99,1046.5))]
# 很輕的卡林巴背景（C F G C）
tt=np.arange(N)/SR;pg=[[261.63,329.63,392],[261.63,349.23,440],[246.94,293.66,392],[261.63,329.63,392]]
for b in range(int(T/2.4)):
    ch=pg[b%4]
    for j,f in enumerate([ch[0],ch[2],ch[1],ch[2]]):add(kalimba(f,1.4),b*2.4+j*.6,.035)
for j,f in enumerate([523.25,659.26,783.99,1046.5]):add(chime(f,2.5),TL['END']+.3+j*.3,.08)
m*=np.minimum(1,(T-tt)/1.2);m=np.tanh(m*1.1);m*=.89/np.abs(m).max()
with wave.open(d+'/video/audio.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((m*32767).astype('<i2').tobytes())
ts=lambda s:f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(round(s%1*1000)):03}'
QZ=[('紅','黃','橙'),('黃','藍','綠'),('紅','藍','紫')];QE=[('red','yellow','orange'),('yellow','blue','green'),('red','blue','purple')];QS_=[('rojo','amarillo','naranja'),('amarillo','azul','verde'),('rojo','azul','morado')]
L={'zh-TW':dict(h='小孩不寫作業？先陪他猜一題顏色。能對幾題？',r='吸氣，倒一個顏色。吐氣，休息一下。',a='第 {n} 題：吸 3，倒{a}色',b='吐 3，休息～',c='吸 3，倒{b}色',g='{a}加{b}，會變什麼顏色？A 橙、B 綠、C 紫。按暫停，一起猜！',s='搖一搖！',v='答案：{c}色！',d='橙、綠、紫，三題都猜對了嗎？一起吐一口長氣～',e='你家孩子猜對幾題？留言告訴我。\n給自己一分鐘，好好呼吸。',Q=QZ),
'en':dict(h="Kid won't do homework? Guess one color together first. How many can you get?",r='Breathe in: pour a color. Breathe out: rest.',a='Question {n}: breathe in 3, pour {a}',b='Breathe out 3, rest…',c='Breathe in 3, pour {b}',g='{a} plus {b} makes what color? A orange, B green, C purple. Pause and guess!',s='Shake it!',v='Answer: {c}!',d='Orange, green, purple. Did you get all three? One long breath out together.',e='How many did your kid get right? Tell me in the comments.\nGive yourself one minute to breathe.',Q=QE),
'es':dict(h='¿Tu hijo no quiere hacer la tarea? Primero adivinen un color. ¿Cuántas aciertan?',r='Inhala: sirve un color. Exhala: descansa.',a='Pregunta {n}: inhala 3, sirve {a}',b='Exhala 3, descansa…',c='Inhala 3, sirve {b}',g='¿{a} más {b} da qué color? A naranja, B verde, C morado. ¡Pausa y adivina!',s='¡Agítalo!',v='Respuesta: ¡{c}!',d='Naranja, verde, morado. ¿Acertaron las tres? Soltemos el aire largo, juntos.',e='¿Cuántas acertó tu hijo? Cuéntame en los comentarios.\nDate un minuto para respirar.',Q=QS_)}
ins=[e[0] for e in EV if e[1]=='in']
for lg,z in L.items():
    c=[(.1,2.95,z['h']),(3,TL['INTRO']-.05,z['r'])]
    for k in range(3):
        A=TL['INTRO']+k*15.3;a,b,cc=z['Q'][k];f=dict(n=k+1,a=a,b=b,c=cc)
        c+=[(A,A+3-.05,z['a'].format(**f)),(A+3,A+6-.05,z['b']),(A+6,A+9-.05,z['c'].format(**f)),(A+9,A+12.5-.05,z['g'].format(**f)),(A+12.5,A+14.9-.05,z['s']),(A+14.9,A+15.3,z['v'].format(**f))]
    c+=[(TL['DONE'],TL['END']-.05,z['d']),(TL['END'],T,z['e'])]
    open(f'{d}/video/顏色猜一猜01.{lg}.srt','w').write(''.join(f'{i}\n{ts(a)} --> {ts(b)}\n{x}\n\n' for i,(a,b,x) in enumerate(c,1)))
open(d+'/video/YouTube標題說明.md','w').write(f"""# 顏色猜一猜 EP01：紅加黃會變什麼？（Shorts 9:16，{T:.1f} 秒）
**中** 小孩不寫作業？先陪他猜一題顏色 🎨 能對幾題？｜親子呼吸 · FeelFul
**EN** Kid Won't Do Homework? Guess One Color Together First 🎨 How Many Can You Get? · FeelFul
**ES** ¿No quiere hacer la tarea? Adivinen un color juntos 🎨 ¿Cuántas aciertan? · FeelFul

**說明**
小孩不寫作業，先別催，陪他玩一題。
吸一口氣，倒一個顏色；吐一口氣，休息一下。
紅加黃、黃加藍、紅加藍，會變成什麼顏色？按暫停，一起猜！
你家孩子猜對幾題？留言告訴我。
給自己一分鐘，好好呼吸。
""")
z=d+'/video/顏色猜一猜01-中文-v2.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/video/raw.mp4','-i',d+'/video/audio.wav','-c:v','copy','-c:a','aac','-b:a','192k','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-movflags','+faststart',z],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',z,'-vf','scale=540:-2','-c:v','libx264','-crf','26','-c:a','aac','-b:a','128k',d+'/video/顏色猜一猜01-手機預覽-v2.mp4'],check=True)
print('ok',z)
