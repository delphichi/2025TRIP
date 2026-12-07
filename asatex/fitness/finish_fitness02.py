# 運動呼吸 EP02 跑步跳橋：三語 SRT＋YouTube 標題說明＋合音（常數跟 run_video.html／music/fitness02_music.py 一致）
import os, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{A}/完成檔/運動呼吸/EP02-跑步跳橋"
B0, REP, N = 5.0, 12.0, 5; CL = B0 + REP * N; CA = CL + 6; TOTAL = CA + 3.5
SUB = {
 'zh-TW': {'intro': '運動呼吸 EP02 跑步跳橋 · 吸 4 秒原地跑、停 2 秒站穩、吐 6 秒跳 · 不想跳就踮腳舉手，停的時候站穩別用力',
   'ph': ('吸 4 秒 · 原地跑', '停 2 秒 · 站穩', '吐 6 秒 · 跳！'),
   'subs': [['吊橋上衝刺 · 盡頭有缺口', '橋尾站穩 · 對準下一座橋', '觸手張開 · 慢慢滑過去'], ['木板咚咚響 · 跟著節奏跑', '鎖定 · 下一座在左邊', '吐長一點 · 滑得越遠'],
            ['海鷗跟著你跑', '站穩 · 不用憋住', '乘著海風滑過去'], ['看得到燈塔了', '對準 · 還剩兩跳', '慢慢吐 · 慢慢降落'], ['最後一座橋 · 跑起來', '鎖定 · 燈塔島', '最後一跳 · 吐到底']],
   'done': '5 座橋 全部跳過！你跑了 5 口氣、跳了 5 次', 'card': 'FeelFul · 深呼吸，用遊戲學習 · 你跳過幾座橋？留言告訴我'},
 'en': {'intro': "Breath Fitness EP02 Bridge Run · Inhale 4 and run in place, hold 2 and stand still, exhale 6 and jump · Don't want to jump? Rise on your toes, arms up",
   'ph': ('Inhale 4 · run in place', 'Hold 2 · stand still', 'Exhale 6 · jump!'),
   'subs': [['Sprint across the rope bridge · a gap ahead', 'Stand steady at the end · aim for the next bridge', 'Tentacles open · glide across slowly'], ['The planks go thump · run to the beat', 'Lock on · the next one is to the left', 'Breathe out longer · glide farther'],
            ['Seagulls are running with you', 'Stand steady · no need to strain', 'Ride the sea breeze across'], ['You can see the lighthouse', 'Aim · two more jumps', 'Slow breath out · slow landing'], ['Last bridge · run!', 'Lock on · Lighthouse Island', 'Last jump · breathe all the way out']],
   'done': 'All 5 bridges cleared! 5 breaths of running, 5 jumps', 'card': 'FeelFul · Breathe in · Dream out · How many bridges did you clear?'},
 'es': {'intro': 'Respiración en movimiento EP02 Puentes · Inhala 4 y corre en el sitio, sostén 2 quieto, exhala 6 y salta · ¿No quieres saltar? Ponte de puntillas con los brazos arriba',
   'ph': ('Inhala 4 · corre en el sitio', 'Sostén 2 · quieto', 'Exhala 6 · ¡salta!'),
   'subs': [['Corre por el puente colgante · hay un hueco', 'Quieto al final · apunta al siguiente puente', 'Abre los tentáculos · planea despacio'], ['Las tablas suenan · corre al ritmo', 'Fija el objetivo · el siguiente está a la izquierda', 'Exhala más largo · planeas más lejos'],
            ['Las gaviotas corren contigo', 'Quieto · sin forzar', 'Planea con la brisa del mar'], ['Ya se ve el faro', 'Apunta · quedan dos saltos', 'Exhala lento · aterriza lento'], ['Último puente · ¡corre!', 'Fija el objetivo · la isla del faro', 'Último salto · suelta todo el aire']],
   'done': '¡Los 5 puentes! 5 respiraciones corriendo, 5 saltos', 'card': 'FeelFul · Respira, juega y aprende · ¿Cuántos puentes cruzaste?'},
}
def ts(s): h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60; return f"{h:02}:{m:02}:{int(sec):02},{int(round((sec - int(sec)) * 1000)):03}"
for lang, d in SUB.items():
    cues = [(0.3, B0 - 0.1, d['intro'])]
    for k in range(N):
        b = B0 + k * REP
        for (a, e), ph, sb in zip(((0, 4), (4, 6), (6, 12)), d['ph'], d['subs'][k]): cues.append((b + a, b + e, f"{ph} · {sb}"))
    cues += [(CL + 0.6, CA, d['done']), (CA, TOTAL, d['card'])]
    with open(f"{O}/fitness-ep02.{lang}.srt", 'w') as f:
        for i, (a, e, tx) in enumerate(cues, 1): f.write(f"{i}\n{ts(a)} --> {ts(e)}\n{tx}\n\n")
meta = """# 運動呼吸 EP02 跑步跳橋 — YouTube 標題說明（Shorts，9:16，1:15）

## 中文版
**標題**
```
提神呼吸 吸4停2吐6｜跟章魚原地跑過 5 座吊橋 · 跳到燈塔島
```
**說明**
```
🫁 等一下要做：吸 4 秒原地跑 → 停 2 秒站穩 → 吐 6 秒跳，一共 5 座橋（約 1 分鐘）

吸氣時在吊橋上跑，到了橋尾停 2 秒、對準下一座，
吐氣就跳出去，章魚把觸手張開像降落傘，慢慢滑過缺口。

⚠️ 停的時候站穩就好、不用憋住。不想跳就踮腳舉手。

你跳過幾座橋？留言告訴我 👇

#呼吸練習 #原地跑 #運動呼吸 #章魚 #FeelFul #shorts
```

## English
**Title**
```
Energizing Breath 4-2-6 | Run in Place with a Tiny Octopus · 5 Rope Bridges to Lighthouse Island
```
**Description**
```
🫁 What you'll do: inhale 4s running in place → hold 2s standing still → exhale 6s and jump, 5 bridges (about 1 minute)

Run across the rope bridge as you breathe in. Stop at the end for 2 seconds and aim.
Breathe out and jump: the octopus opens its tentacles like a parachute and glides across the gap.

⚠️ When holding, just stand still, don't strain. Don't want to jump? Rise on your toes with arms up.

How many bridges did you clear? Tell me in the comments 👇

#breathing #running #breathwork #octopus #FeelFul #shorts
```

## Español
**Título**
```
Respiración para activarte 4-2-6 | Corre en el sitio con un pulpo diminuto · 5 puentes hasta el faro
```
**Descripción**
```
🫁 Lo que harás: inhala 4 s corriendo en el sitio → sostén 2 s quieto → exhala 6 s y salta, 5 puentes (1 minuto)

⚠️ Al sostener, solo quédate quieto, sin forzar. ¿No quieres saltar? Ponte de puntillas con los brazos arriba.

¿Cuántos puentes cruzaste? Cuéntame en los comentarios 👇

#respiración #correr #pulpo #FeelFul #shorts
```

## 備註
- 音樂與音效全部自己合成（music/fitness02_music.py），旋律原創；畫面全部程式繪製（fitness/run_video.html，2.5D）。玩法參考跑橋跳缺口類遊戲，場景與角色全部原創。
- 字幕檔：fitness-ep02.zh-TW.srt／.en.srt／.es.srt（從時間軸產生）。只寫做法，不寫療效。
"""
open(f"{O}/YouTube標題說明.md", 'w').write(meta)
wav = f"{O}/配樂-跑步跳橋.wav"
for lang, tag in (('zh', '中文'), ('en', 'EN')):
    v = f"{O}/_v_{lang}.mp4"
    if os.path.exists(v):
        dst = f"{O}/FeelFul-運動呼吸-EP02-跑步跳橋-{tag}-20261120.mp4"
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', v, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', dst], check=True); print('mux', dst)
print('ok', O)
