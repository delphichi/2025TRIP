# 運動呼吸 EP04 雲上跑道：從 timeline.json（影片頁 window.EXPORT）出三語 SRT＋YouTube 標題說明＋合音
import os, json, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{A}/完成檔/運動呼吸/EP04-雲上跑道"
D = json.load(open(f"{O}/timeline.json")); DE = json.load(open(f"{O}/timeline_en.json")); TT = D['T']
B0, CL, CA, TOTAL = TT['B0'], TT['CL'], TT['CA'], TT['TOTAL']; NP = D['np']
ES_MV = {'up': 'Subida · rodillas arriba', 'run': 'Trote en el sitio', 'down': 'Bajada · brazos abiertos', 'L': 'Curva a la izquierda · inclínate', 'R': 'Curva a la derecha · inclínate', 'jump': '¡Salta! (o ponte de puntillas)'}
ES_J = ['¡Salta a la isla verde!', 'Salta a la siguiente isla', '¡Salta a la pista morada y baja!']
INTRO = {'zh-TW': '運動呼吸 EP04 雲上跑道 · 上坡吸 4 抬膝、下坡吐 6 張手、彎道吐 6 側彎、缺口吐 6 跳 · 側彎慢慢來，全程不憋氣',
         'en': 'Breath Fitness EP04 Sky Track · Uphill: in 4, high knees · Downhill: out 6, arms wide · Turns: out 6, lean · Gaps: out 6, jump · No breath holding',
         'es': 'Respiración en movimiento EP04 Pista en el cielo · Subida: inhala 4 · Bajada y curvas: exhala 6 · Huecos: exhala 6 y salta · Sin aguantar el aire'}
DONE = {'zh-TW': f'跑道完成！9 段 · 跳過 3 個缺口 · 吃到 {NP} 顆珍珠', 'en': f'Track complete! 9 sections · 3 jumps · {NP} pearls', 'es': f'¡Pista completa! 9 tramos · 3 saltos · {NP} perlas'}
CARD = {'zh-TW': 'FeelFul · 深呼吸，用遊戲學習 · 你拿到幾分？留言告訴我', 'en': 'FeelFul · Breathe in · Dream out · What was your score?', 'es': 'FeelFul · Respira, juega y aprende · ¿Cuántos puntos hiciste?'}
def ts(s): h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60; return f"{h:02}:{m:02}:{int(sec):02},{int(round((sec - int(sec)) * 1000)):03}"
for lang in ('zh-TW', 'en', 'es'):
    cues = [(0.3, B0 - 0.1, INTRO[lang])]
    for p, pe in zip(D['phases'], DE['phases']):
        if lang == 'zh-TW': tx = f"{p['title']} · {p['sub']}"
        elif lang == 'en': tx = f"{pe['title']} · {pe['sub']}"
        else: tx = f"{'Inhala 4' if not p['io'] else 'Exhala 6'} · {ES_J[p['k'] - 3] if p['move'] == 'jump' else ES_MV[p['move']]}"
        cues.append((p['t0'], p['t1'], tx))
    cues += [(CL + 0.6, CA, DONE[lang]), (CA, TOTAL, CARD[lang])]
    with open(f"{O}/fitness-ep04.{lang}.srt", 'w') as f:
        for i, (a, e, tx) in enumerate(cues, 1): f.write(f"{i}\n{ts(a)} --> {ts(e)}\n{tx}\n\n")
meta = f"""# 運動呼吸 EP04 雲上跑道 — YouTube 標題說明（Shorts，9:16，1:45）

## 中文版
**標題**
```
提神呼吸 吸4吐6｜跟章魚衝過雲上跑道 · 上衝下衝、左彎右拐、跳過浮島
```
**說明**
```
🫁 等一下要做：吸 4 吐 6，一共 9 段（約 1 分半）
・上坡 吸 4：原地抬膝踏步
・平路 吸 4：原地小跑
・下坡 吐 6：雙手張開小跑
・彎道 吐 6：身體往那一側慢慢側彎
・缺口 吐 6：跳（不想跳就踮腳舉手）

金色跑道上上下下、左彎右拐，衝上跳台跳過兩座綠色浮島，再跳上紫色跑道一路衝到終點。

⚠️ 側彎慢慢來、不用彎很低，全程不憋氣。

你拿到幾分？留言告訴我 👇（全部吃到是 {NP * 10} 分）

#呼吸練習 #運動呼吸 #原地跑 #章魚 #FeelFul #shorts
```

## English
**Title**
```
Energizing Breath In 4 Out 6 | Run a Sky Track with a Tiny Octopus · Up, Down, Turns & Island Jumps
```
**Description**
```
🫁 What you'll do: in 4, out 6, 9 sections (about 1.5 minutes)
・Uphill, in 4: high knees in place
・Flat, in 4: jog in place
・Downhill, out 6: jog with arms wide
・Turns, out 6: slowly lean to that side
・Gaps, out 6: jump (or rise on your toes, arms up)

⚠️ Lean gently, no need to go low. No breath holding.

What was your score? Tell me in the comments 👇 (all pearls = {NP * 10})

#breathing #breathwork #running #octopus #FeelFul #shorts
```

## Español
**Título**
```
Respiración para activarte 4-6 | Corre por una pista en el cielo con un pulpo · subidas, bajadas, curvas y saltos
```
**Descripción**
```
🫁 Lo que harás: inhala 4, exhala 6, 9 tramos (1 minuto y medio)
・Subida, inhala 4: rodillas arriba · Bajada, exhala 6: brazos abiertos
・Curvas, exhala 6: inclínate despacio · Huecos, exhala 6: salta (o de puntillas)

⚠️ Sin aguantar el aire.

¿Cuántos puntos hiciste? Cuéntame en los comentarios 👇

#respiración #pulpo #FeelFul #shorts
```

## 備註
- 每段要做的動作由那一段跑道的坡度和轉彎自動判斷（fitness/track_video.html 的 PHASES），字幕跟畫面同一份時間軸（timeline.json）。
- 玩法參考懸空跑道類遊戲（只借「沿跑道衝、轉彎、跳缺口、收集」），場景、角色全部原創；音樂與音效全部自己合成（music/fitness04_music.py）。只寫做法，不寫療效。
"""
open(f"{O}/YouTube標題說明.md", 'w').write(meta)
wav = f"{O}/配樂-雲上跑道.wav"
for lang, tag in (('zh', '中文'), ('en', 'EN')):
    v = f"{O}/_v_{lang}.mp4"
    if os.path.exists(v):
        dst = f"{O}/FeelFul-運動呼吸-EP04-雲上跑道-{tag}-20261120.mp4"
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', v, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', dst], check=True); print('mux', dst)
print('ok', O)
