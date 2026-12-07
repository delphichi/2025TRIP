"""Deterministic original UI/paper-like cues; no sampled recordings."""
from pathlib import Path
import array, hashlib, json, math, random, wave
root=Path(__file__).resolve().parent / 'assets/audio'
root.mkdir(parents=True,exist_ok=True)
sources=[]
for index,kind in enumerate(['tap','click','paper','turn','slide','sweep']):
    rate=48000;duration=.7;randomizer=random.Random(419+index);values=array.array('h');low=0.0
    for i in range(int(rate*duration)):
        t=i/rate;noise=randomizer.uniform(-1,1);low=.90*low+.10*noise
        if kind in ['tap','click']:
            value=(math.sin(2*math.pi*(490 if kind=='tap' else 760)*t)*.28+noise*.10)*math.exp(-t*65)*(1-math.exp(-t*1300))
        else:
            envelope=math.sin(math.pi*min(1,t/.6))**2 if t<.6 else 0
            texture=(noise-low)*(.20+.14*math.sin(2*math.pi*37*t)**2)
            value=texture*envelope*.65
        values.append(int(max(-.95,min(.95,value))*32767))
    p=root/f'cue-{kind}.wav'
    with wave.open(str(p),'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(rate);f.writeframes(values.tobytes())
    sources.append({'file':p.name,'source':'synthesize_sfx.py; fixed seed '+str(419+index),'license':'Original procedural audio; reuse/modification/distribution permitted with this kit','sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
(root/'sources.json').write_text(json.dumps(sources,ensure_ascii=False,indent=2))
print('已生成 6 个程序音效，无第三方采样。')
