"""Mix fixed-slot narration; reject overlaps and retain complete source clips."""
from pathlib import Path
import json,re,subprocess,sys
from audio_cache import digest,signature,matches,save
ROOT=Path(__file__).resolve().parent
ff=subprocess.check_output(['node','-e',"process.stdout.write(require('@ffmpeg-installer/ffmpeg').path)"],cwd=ROOT,text=True).strip()
probe=subprocess.check_output(['node','-e',"process.stdout.write(require('@ffprobe-installer/ffprobe').path)"],cwd=ROOT,text=True).strip()
plan=json.loads((ROOT/'narration.json').read_text());inputs=[];filters=[];captions=[]
duration=json.loads((ROOT/'project.json').read_text())['duration']
assert plan, '旁白列表不能为空'
clean=lambda x:re.sub(r'[^\w]','',x)
for i,s in enumerate(plan):
    p=ROOT/f'assets/audio/voice-{i+1:02}.mp3'
    length=float(subprocess.check_output([probe,'-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(p)],text=True))
    slot_end=plan[i+1]['start'] if i+1<len(plan) else duration
    assert 0<=s['start']<slot_end and s['start']+length<=slot_end, f'片段{i+1}配音超出槽位或与下一段重叠，不允许裁词'
    inputs+=['-i',str(p)];filters.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={round(s["start"]*1000)}:all=1[v{i}]')
    words=json.loads(p.with_suffix('.json').read_text())
    assert ''.join(s['captions'])==s['text'], f'片段{i+1}字幕与文案不一致'
    assert ''.join(clean(w['text']) for w in words)==clean(s['text']), f'片段{i+1}音频词边界与文案不一致，请先重新配音'
    ends=[];total=0
    for word in words:total+=len(clean(word['text']));ends.append(total)
    cursor=0
    for text in s['captions']:
        first=next(j for j,n in enumerate(ends) if n>cursor);cursor+=len(clean(text));last=next(j for j,n in enumerate(ends) if n>=cursor)
        captions.append({'start':s['start']+words[first]['offset']/1e7,'end':min(slot_end,s['start']+(words[last]['offset']+words[last]['duration'])/1e7+.12),'text':text})
for left,right in zip(captions,captions[1:]):left['end']=min(left['end'],right['start'])
filters.append(''.join(f'[v{i}]' for i in range(len(plan)))+f'amix=inputs={len(plan)}:normalize=0,apad=whole_dur={duration},atrim=duration={duration},alimiter=limit=0.80:level=0[out]')
cache=ROOT/'assets/audio/mix.cache.json'
outputs=[ROOT/'assets/audio/final-mix.wav',ROOT/'captions.source.json']
key=signature({'plan':plan,'duration':duration,'script':digest(__file__),'ffmpeg':digest(ff),'sources':[(digest(ROOT/f'assets/audio/voice-{i+1:02}.mp3'),digest(ROOT/f'assets/audio/voice-{i+1:02}.json')) for i in range(len(plan))]})
if '--force' not in sys.argv and matches(cache,key,outputs):
    print('配音、槽位、混音算法与母带均未变化，复用已生成母带；仍检查字幕和时序。')
else:
    temp=outputs[0].with_name('final-mix.part.wav')
    subprocess.run([ff,'-v','error',*inputs,'-filter_complex',';'.join(filters),'-map','[out]','-ar','48000','-ac','2','-y',str(temp)],check=True)
    temp.replace(outputs[0])
    outputs[1].write_text(json.dumps(captions,ensure_ascii=False,indent=2));save(cache,key,outputs);print(f'已生成{duration}秒旁白母带；未裁词、无片段重叠。')

subprocess.run(["node", "prepare-text.cjs"],cwd=ROOT,check=True)
