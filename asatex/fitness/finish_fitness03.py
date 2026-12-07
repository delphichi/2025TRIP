# 運動呼吸 EP03 海底躲避（間歇）：三語 SRT＋YouTube 標題說明＋合音（常數跟 dodge_video.html／music/fitness03_music.py 一致）
import os, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{A}/完成檔/運動呼吸/EP03-海底躲避-間歇"
B0, REP, N, REC, HOLD, DASH = 5.0, 32.0, 5, 20.0, 2.0, 10.0; CL = B0 + REP * N; CA = CL + 6; TOTAL = CA + 3.5
SUB = {
 'zh-TW': {'intro': '運動呼吸 EP03 海底躲避 · 間歇呼吸：恢復 20 秒（踏步、吸4吐6）→ 看時機 2 秒（站穩、輕吸）→ 衝刺 10 秒（原地快跑、吐2吸2）· 原地做就好、衝刺也不憋氣、累了就用走的',
   'rec': ('恢復 · 吸 4', '恢復 · 吐 6'), 'hold': '看時機 · 站穩吸 2', 'dash': ('衝刺 · 吐 2', '衝刺 · 吸 2'),
   'subs': [['原地踏步 · 慢慢走到第一隻河豚', '河豚吸飽氣脹大了 · 等它消氣', '河豚消氣了 · 從旁邊衝過去'], ['大蚌一開一合 · 跟著它呼吸', '蚌殼關起來了 · 等一下', '蚌門打開 · 衝！'],
            ['前面是珊瑚拱門 · 慢慢走', '錨盪過來了 · 看準時機', '從兩支錨中間衝過去'], ['一半了 · 走慢一點也可以', '兩隻河豚一起脹大 · 等', '一起消氣了 · 從中間衝！'], ['最後一關 · 好好恢復', '巨蚌關著 · 最後一次等', '巨蚌門打開 · 最後衝刺！']],
   'done': '5 組間歇完成！恢復 5 次 · 衝刺 5 次', 'card': 'FeelFul · 深呼吸，用遊戲學習 · 哪一關最難躲？留言告訴我'},
 'en': {'intro': 'Breath Fitness EP03 Reef Dodge · Interval breathing: recover 20s (march, in 4 out 6) → watch 2s (stand, breathe in) → sprint 10s (run in place, out 2 in 2) · In place · no breath holding · tired? just walk',
   'rec': ('Recover · in 4', 'Recover · out 6'), 'hold': 'Watch · stand and breathe in 2', 'dash': ('Sprint · out 2', 'Sprint · in 2'),
   'subs': [['March in place · walk slowly to the first pufferfish', 'The pufferfish puffed up · wait for it to shrink', 'It shrank · sprint past it!'], ['The clam opens and closes · breathe with it', 'The shells are shut · wait a moment', 'The clam door opens · go!'],
            ['A coral arch ahead · walk slowly', 'The anchors are swinging · time it', 'Sprint between the two anchors'], ['Halfway · walking slower is fine', 'Two pufferfish puff up together · wait', 'They both shrank · through the middle!'], ['Last level · recover well', 'The giant clam is shut · one last wait', 'The giant clam opens · final sprint!']],
   'done': '5 intervals done! Recovered 5 times · sprinted 5 times', 'card': 'FeelFul · Breathe in · Dream out · Which level was hardest?'},
 'es': {'intro': 'Respiración en movimiento EP03 Esquiva en el arrecife · Intervalos: recupera 20 s (marcha, inhala 4 exhala 6) → observa 2 s (quieto, inhala) → sprint 10 s (corre en el sitio, exhala 2 inhala 2) · Sin aguantar el aire · ¿Cansado? camina',
   'rec': ('Recupera · inhala 4', 'Recupera · exhala 6'), 'hold': 'Observa · quieto, inhala 2', 'dash': ('Sprint · exhala 2', 'Sprint · inhala 2'),
   'subs': [['Marcha en el sitio · camina hacia el pez globo', 'El pez globo se infló · espera a que se desinfle', '¡Se desinfló · pasa corriendo!'], ['La almeja se abre y se cierra · respira con ella', 'Las conchas están cerradas · espera', '¡La puerta se abre · corre!'],
            ['Un arco de coral · camina despacio', 'Las anclas se balancean · calcula el momento', 'Corre entre las dos anclas'], ['Vas por la mitad · puedes caminar más lento', 'Dos peces globo se inflan · espera', '¡Se desinflaron · por el medio!'], ['Último nivel · recupérate bien', 'La almeja gigante está cerrada · última espera', '¡Se abre la almeja gigante · último sprint!']],
   'done': '¡5 intervalos completos! 5 recuperaciones · 5 sprints', 'card': 'FeelFul · Respira, juega y aprende · ¿Qué nivel fue el más difícil?'},
}
def ts(s): h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60; return f"{h:02}:{m:02}:{int(sec):02},{int(round((sec - int(sec)) * 1000)):03}"
for lang, d in SUB.items():
    cues = [(0.3, B0 - 0.1, d['intro'])]
    for k in range(N):
        b = B0 + k * REP; ds = b + REC + HOLD
        for c in range(2): cues += [(b + c * 10, b + c * 10 + 4, f"{d['rec'][0]} · {d['subs'][k][0]}"), (b + c * 10 + 4, b + c * 10 + 10, f"{d['rec'][1]} · {d['subs'][k][0]}")]
        cues.append((b + REC, ds, f"{d['hold']} · {d['subs'][k][1]}"))
        for c in range(5): cues.append((ds + c * 2, ds + c * 2 + 2, f"{d['dash'][c % 2]} · {d['subs'][k][2]}"))
    cues += [(CL + 0.6, CA, d['done']), (CA, TOTAL, d['card'])]
    with open(f"{O}/fitness-ep03.{lang}.srt", 'w') as f:
        for i, (a, e, tx) in enumerate(cues, 1): f.write(f"{i}\n{ts(a)} --> {ts(e)}\n{tx}\n\n")
meta = """# 運動呼吸 EP03 海底躲避（間歇呼吸）— YouTube 標題說明（9:16，2:55；超過 3 分鐘才算長片，這支可當 Shorts）

## 中文版
**標題**
```
間歇呼吸 恢復吸4吐6・衝刺吐2吸2｜跟章魚原地跑 躲過河豚、大蚌和擺盪的錨
```
**說明**
```
🫁 等一下要做：5 組間歇（約 3 分鐘）
・恢復 20 秒：原地踏步，吸 4 吐 6
・看時機 2 秒：站穩，輕輕吸
・衝刺 10 秒：原地快跑，吐 2 吸 2 跟著腳步

河豚吸飽氣脹大擋住路，等牠消氣再衝；大蚌一開一合，錨盪來盪去，看準時機就衝過去。

⚠️ 原地做就好，衝刺也不憋氣。累了就用走的。

哪一關最難躲？留言告訴我 👇

#間歇訓練 #呼吸練習 #運動呼吸 #章魚 #FeelFul #shorts
```

## English
**Title**
```
Interval Breathing In 4 Out 6 · Sprint Out 2 In 2 | Run in Place with a Tiny Octopus Past Pufferfish & Swinging Anchors
```
**Description**
```
🫁 What you'll do: 5 intervals (about 3 minutes)
・Recover 20s: march in place, in 4 out 6
・Watch 2s: stand still, breathe in gently
・Sprint 10s: run in place, out 2 in 2 with your steps

The pufferfish puffs up and blocks the path, wait for it to shrink, then sprint. Clams open and close, anchors swing: time it and go.

⚠️ Do it in place, no breath holding even when sprinting. Tired? Just walk.

Which level was hardest? Tell me in the comments 👇

#intervaltraining #breathing #breathwork #octopus #FeelFul #shorts
```

## Español
**Título**
```
Respiración en intervalos 4-6 · sprint 2-2 | Corre en el sitio con un pulpo y esquiva peces globo y anclas
```
**Descripción**
```
🫁 Lo que harás: 5 intervalos (unos 3 minutos)
・Recupera 20 s: marcha en el sitio, inhala 4 exhala 6
・Observa 2 s: quieto, inhala suave
・Sprint 10 s: corre en el sitio, exhala 2 inhala 2

⚠️ En el sitio, sin aguantar el aire ni en el sprint. ¿Cansado? Camina.

¿Qué nivel fue el más difícil? Cuéntame en los comentarios 👇

#intervalos #respiración #pulpo #FeelFul #shorts
```

## 備註
- 呼吸跟分鏡不同的一處：「看時機 2 秒」改成站穩輕吸、衝刺從吐開始（吐2吸2）→ 全片沒有任何停住呼吸的地方，衝刺結束在吐、接回恢復的吸 4。
- 音樂與音效全部自己合成（music/fitness03_music.py），旋律原創；畫面全部程式繪製（fitness/dodge_video.html，2.5D）。玩法參考障礙賽類遊戲，場景與角色全部原創。
- 字幕檔：fitness-ep03.zh-TW.srt／.en.srt／.es.srt（從時間軸產生）。只寫做法，不寫燃脂／心肺療效。
"""
open(f"{O}/YouTube標題說明.md", 'w').write(meta)
wav = f"{O}/配樂-海底躲避.wav"
for lang, tag in (('zh', '中文'), ('en', 'EN')):
    v = f"{O}/_v_{lang}.mp4"
    if os.path.exists(v):
        dst = f"{O}/FeelFul-運動呼吸-EP03-海底躲避-{tag}-20261120.mp4"
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', v, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', dst], check=True); print('mux', dst)
print('ok', O)
