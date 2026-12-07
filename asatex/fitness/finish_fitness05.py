# 運動呼吸 EP05 彩色貝殼溜滑梯：從 timeline.json 出三語 SRT＋YouTube 標題說明＋合音
import os, json, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{A}/完成檔/運動呼吸/EP05-彩色貝殼溜滑梯"
D = json.load(open(f"{O}/timeline.json")); DE = json.load(open(f"{O}/timeline_en.json")); TT = D['T']
B0, RS, CA, TOTAL, NN = TT['B0'], TT['RS'], TT['CA'], TT['TOTAL'], D['n']; HT = f"{NN * 0.1:.1f}"
MV = {'zh-TW': {'reach': '雙手往上伸', 'L': '左彎 · 往左側彎', 'R': '右彎 · 往右側彎', 'drop': '陡坡 · 微微蹲低', 'circle': '珊瑚拱門 · 雙手畫大圓', 'slide': '最後大陡坡 · 雙手舉高', 'gather': '吸飽一口', 'push': '慢慢吐 · 貝殼一顆顆疊上去'},
      'en': {'reach': 'Reach up', 'L': 'Left turn · lean left', 'R': 'Right turn · lean right', 'drop': 'Steep drop · half squat', 'circle': 'Coral arch · arm circles', 'slide': 'Big final drop · arms up', 'gather': 'One big breath in', 'push': 'Slowly out · shells stack up'},
      'es': {'reach': 'Brazos arriba', 'L': 'Curva izquierda · inclínate', 'R': 'Curva derecha · inclínate', 'drop': 'Bajada · media sentadilla', 'circle': 'Arco de coral · círculos con los brazos', 'slide': 'Última bajada · brazos arriba', 'gather': 'Inhala profundo', 'push': 'Exhala lento · apila las conchas'}}
IO = {'zh-TW': ('吸', '吐'), 'en': ('In', 'Out'), 'es': ('Inhala', 'Exhala')}
INTRO = {'zh-TW': '運動呼吸 EP05 彩色貝殼溜滑梯 · 直道吸 4 雙手往上伸、彎道吐 6 側彎、拱門吸 4 畫大圓、陡坡吐 6 微蹲、終點吐 8 把貝殼吐出來堆高 · 左右跟著畫面方向做，全程不憋氣',
         'en': 'Breath Fitness EP05 Shell Slide · Straight: in 4, reach up · Turns: out 6, lean · Arches: in 4, arm circles · Drops: out 6, half squat · End: out 8, spit & stack · Follow the screen direction, no breath holding',
         'es': 'Respiración en movimiento EP05 Tobogán de conchas · Recta: inhala 4 · Curvas: exhala 6 · Arcos: inhala 4, círculos · Bajadas: exhala 6 · Final: exhala 8 y apila · Sin aguantar el aire'}
DONE = {'zh-TW': f'{NN} 顆貝殼 · 塔高 {HT} m！吐得越慢越長，疊得越高', 'en': f'{NN} shells · {HT} m tall! The longer you breathe out, the higher it stacks', 'es': f'¡{NN} conchas · torre de {HT} m!'}
CARD = {'zh-TW': 'FeelFul · 深呼吸，用遊戲學習 · 你的貝殼塔有多高？留言告訴我', 'en': 'FeelFul · Breathe in · Dream out · How tall was your tower?', 'es': 'FeelFul · Respira, juega y aprende · ¿Qué tan alta fue tu torre?'}
def ts(s): h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60; return f"{h:02}:{m:02}:{int(sec):02},{int(round((sec - int(sec)) * 1000)):03}"
for lang in ('zh-TW', 'en', 'es'):
    cues = [(0.3, B0 - 0.1, INTRO[lang])]
    for p, pe in zip(D['phases'], DE['phases']):
        du = int(round(p['t1'] - p['t0'])); head = f"{IO[lang][p['io']]} {du}"
        sub = p['sub'] if lang == 'zh-TW' else pe['sub'] if lang == 'en' else MV['es'][p['move']]
        cues.append((p['t0'], p['t1'], f"{head} · {MV[lang][p['move']]} · {sub}" if lang != 'es' else f"{head} · {sub}"))
    cues += [(RS + 0.4, CA, DONE[lang]), (CA, TOTAL, CARD[lang])]
    with open(f"{O}/fitness-ep05.{lang}.srt", 'w') as f:
        for i, (a, e, tx) in enumerate(cues, 1): f.write(f"{i}\n{ts(a)} --> {ts(e)}\n{tx}\n\n")
meta = f"""# 運動呼吸 EP05 彩色貝殼溜滑梯 — YouTube 標題說明（Shorts，9:16，1:45）

## 中文版
**標題**
```
伸展呼吸 吸4吐6｜跟章魚溜彩色貝殼溜滑梯 · 穿過珊瑚拱門換顏色 · 最後吐出來堆高
```
**說明**
```
🫁 等一下要做：吸 4 吐 6 一路溜下來，最後吐 8 秒（約 1 分半）
・直道 吸 4：雙手往上伸
・彎道 吐 6：往那一側慢慢側彎（跟著畫面方向）
・珊瑚拱門 吸 4：雙手畫大圓
・陡坡 吐 6：微微蹲低
・終點 吐 8：把收到的貝殼一顆一顆吐出來堆高

撞到同色的貝殼 +1、身體越來越大；別的顏色只會被推開，不扣分。穿過金色、水藍、粉紫三座珊瑚拱門，最後變回原來的顏色。

⚠️ 全程不憋氣，側彎慢慢來。

你的貝殼塔有多高？留言告訴我 👇（章魚這次疊到 {HT} m）

#呼吸練習 #伸展 #運動呼吸 #章魚 #FeelFul #shorts
```

## English
**Title**
```
Stretch Breathing In 4 Out 6 | Ride a Shell Water Slide with a Tiny Octopus · Coral Arches & a Shell Tower
```
**Description**
```
🫁 What you'll do: in 4, out 6 all the way down, then out 8 at the end (about 1.5 minutes)
・Straight, in 4: reach up
・Turns, out 6: lean that way (follow the screen)
・Coral arches, in 4: arm circles
・Drops, out 6: half squat
・End, out 8: spit the shells out and stack them

⚠️ No breath holding. Lean gently.

How tall was your tower? Tell me in the comments 👇 (the octopus reached {HT} m)

#breathing #stretching #breathwork #octopus #FeelFul #shorts
```

## Español
**Título**
```
Respiración y estiramiento 4-6 | Tobogán de conchas con un pulpo · arcos de coral y una torre
```
**Descripción**
```
🫁 Inhala 4, exhala 6 todo el tobogán; al final exhala 8 y apila las conchas (1 minuto y medio)

⚠️ Sin aguantar el aire.

¿Qué tan alta fue tu torre? Cuéntame 👇

#respiración #pulpo #FeelFul #shorts
```

## 備註
- 每段動作由滑梯的轉彎／坡度自動判斷（fitness/shell_video.html 的 PHASES），字幕、配樂讀同一份 timeline.json。
- 玩法參考跑酷收集類遊戲（只借「左彎右拐、同色收集變大、換色門、終點吐出」），場景與角色全部原創；音樂與音效全部自己合成（music/fitness05_music.py）。只寫做法，不寫療效。
"""
open(f"{O}/YouTube標題說明.md", 'w').write(meta)
wav = f"{O}/配樂-彩色貝殼溜滑梯.wav"
for lang, tag in (('zh', '中文'), ('en', 'EN')):
    v = f"{O}/_v_{lang}.mp4"
    if os.path.exists(v):
        dst = f"{O}/FeelFul-運動呼吸-EP05-彩色貝殼溜滑梯-{tag}-20261120.mp4"
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', v, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', dst], check=True); print('mux', dst)
print('ok', O)
