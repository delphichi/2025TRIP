"""Generate narration.json segments; call with python3 synthesize.py [indices...]."""
import asyncio,json,sys
from importlib.metadata import version
from audio_cache import digest,signature,matches,save
from pathlib import Path
try:
    import edge_tts
except ImportError:
    raise SystemExit('缺少 edge-tts：先在虚拟环境执行 python3 -m pip install -r requirements-audio.txt')
ROOT=Path(__file__).resolve().parent
async def main():
    plan=json.loads((ROOT/'narration.json').read_text())
    args=[x for x in sys.argv[1:] if x!='--force'];force='--force' in sys.argv[1:]
    chosen=set(map(int,args)) if args else set(range(1,len(plan)+1))
    out=ROOT/'assets/audio';out.mkdir(parents=True,exist_ok=True)
    for i,s in enumerate(plan,1):
        if i not in chosen:continue
        if 'captions' in s and ''.join(s['captions'])!=s['text']:raise ValueError('text 与 captions 不一致：'+s['id'])
        key=signature({'text':s['text'],'voice':s.get('voice','zh-CN-XiaoxiaoNeural'),'rate':s.get('rate','+15%'),'boundary':'WordBoundary','engine':version('edge-tts'),'script':digest(__file__)})
        audio=out/f'voice-{i:02}.mp3';boundary=out/f'voice-{i:02}.json';cache=out/f'voice-{i:02}.cache.json'
        if not force and matches(cache,key,[audio,boundary]):
            print(f'{i} 已复用已核对的配音与词边界：{s["id"]}');continue
        obj=edge_tts.Communicate(s['text'],s.get('voice','zh-CN-XiaoxiaoNeural'),rate=s.get('rate','+15%'),boundary='WordBoundary');words=[]
        # Write to a temporary path; only replace a clip after a complete response.
        temp=out/f'voice-{i:02}.part'
        with temp.open('wb') as f:
            async for e in obj.stream():
                if e['type']=='audio':f.write(e['data'])
                elif e['type']=='WordBoundary':words.append(e)
        if not words or temp.stat().st_size==0:raise RuntimeError('配音为空，保留原片段')
        temp.replace(audio)
        boundary_temp=boundary.with_suffix('.part');boundary_temp.write_text(json.dumps(words,ensure_ascii=False,indent=2));boundary_temp.replace(boundary)
        save(cache,key,[audio,boundary])
        print(f'{i} 已生成：{s["id"]}')
if __name__=='__main__':asyncio.run(main())
