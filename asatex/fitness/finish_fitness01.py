# 運動呼吸 EP01 深蹲噴射：從時間軸出三語 SRT＋YouTube 標題說明＋把配樂合進影片（常數跟 squat_video.html／music/fitness01_music.py 一致）
import os, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{A}/完成檔/運動呼吸/EP01-深蹲噴射"
B0, REP, N = 5.0, 6.0, 10; CL = B0 + REP * N; CA = CL + 6; TOTAL = CA + 3.5
SUB = {
 'zh-TW': {'intro': '運動呼吸 EP01 深蹲噴射 · 蹲下吸 3 秒、站起吐 3 秒 · 不憋氣，膝蓋不舒服就半蹲或扶椅子', 'ph': ('吸 3 秒 · 慢慢蹲下', '吐 3 秒 · 站起來'),
   'subs': [['腳跟踩穩 · 屁股往後坐', '噴射！往上一層'], ['外套膜吸飽水', '跳到對面的岩架'], ['膝蓋跟腳尖同一個方向', '拿到第 3 顆珍珠'], ['上面越來越亮了', '再上一層'], ['水母游過來看你蹲', '從水母旁邊噴過去'],
            ['蹲多低都可以', '一半了！'], ['慢慢吸 · 不用急', '陽光照進來了'], ['小魚來陪你', '再 2 下'], ['倒數第二下 · 蹲穩', '快到了'], ['最後一下 · 吸飽', '吐到底 · 衝向海面的光']],
   'done': '10 下完成！從 −100 m 的海溝噴回海面', 'card': 'FeelFul · 深呼吸，用遊戲學習 · 你跟著做了幾下？留言告訴我'},
 'en': {'intro': "Breath Fitness EP01 Squat Jet · Squat and inhale 3s, stand and exhale 3s · No breath holding. Sore knees? Half squat or hold a chair", 'ph': ('Inhale 3 · squat down', 'Exhale 3 · stand up'),
   'subs': [['Heels down · sit back slowly', 'Jet! Up one level'], ['Fill the mantle with water', 'Hop to the other ledge'], ['Knees follow your toes', 'Pearl number 3'], ['It gets brighter up there', 'One more level'], ['A jellyfish came to watch you squat', 'Jet past the jellyfish'],
            ['Any depth is fine', 'Halfway there!'], ['Breathe in slowly · no rush', 'Sunlight is coming in'], ['Little fish are joining you', '2 more to go'], ['Second to last · stay steady', 'Almost there'], ['Last one · fill up', 'All the way out · jet to the light']],
   'done': '10 reps done! From the −100 m trench back to the surface', 'card': 'FeelFul · Breathe in · Dream out · How many did you do? Tell me below'},
 'es': {'intro': 'Respiración en movimiento EP01 Sentadilla Propulsión · Baja e inhala 3 s, sube y exhala 3 s · Sin aguantar el aire. ¿Te molestan las rodillas? Media sentadilla o apóyate en una silla', 'ph': ('Inhala 3 · baja despacio', 'Exhala 3 · sube'),
   'subs': [['Talones firmes · cadera hacia atrás', '¡Propulsión! Un nivel más'], ['Llena el manto de agua', 'Salta a la otra roca'], ['Rodillas en la dirección de los pies', 'La perla número 3'], ['Arriba hay más luz', 'Un nivel más'], ['Una medusa vino a verte', 'Pasa junto a la medusa'],
            ['Cualquier profundidad está bien', '¡Vas por la mitad!'], ['Inhala despacio · sin prisa', 'Ya entra la luz del sol'], ['Los pececitos te acompañan', 'Faltan 2'], ['Penúltima · con calma', 'Ya casi'], ['La última · llénate bien', 'Suelta todo · hacia la luz']],
   'done': '¡10 sentadillas! Del abismo de −100 m a la superficie', 'card': 'FeelFul · Respira, juega y aprende · ¿Cuántas hiciste? Cuéntame abajo'},
}
def ts(s): h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60; return f"{h:02}:{m:02}:{int(sec):02},{int(round((sec - int(sec)) * 1000)):03}"
for lang, d in SUB.items():
    cues = [(0.3, B0 - 0.1, d['intro'])]
    for k in range(N):
        b = B0 + k * REP
        cues += [(b, b + 3, f"{d['ph'][0]} · {d['subs'][k][0]}"), (b + 3, b + 6, f"{d['ph'][1]} · {d['subs'][k][1]}")]
    cues += [(CL + 0.8, CA, d['done']), (CA, TOTAL, d['card'])]
    with open(f"{O}/fitness-ep01.{lang}.srt", 'w') as f:
        for i, (a, e, tx) in enumerate(cues, 1): f.write(f"{i}\n{ts(a)} --> {ts(e)}\n{tx}\n\n")
meta = """# 運動呼吸 EP01 深蹲噴射 — YouTube 標題說明（Shorts，9:16，1:15）

## 中文版
**標題**
```
提神呼吸 蹲吸站吐 3-3｜跟章魚深蹲 10 下 · 從海溝噴回海面
```
**說明**
```
🫁 等一下要做：蹲下吸 3 秒 → 站起吐 3 秒，一共 10 下（約 1 分鐘）

章魚游泳是這樣：外套膜吸飽水，再一口噴出去。
你蹲下吸氣，牠就吸飽水；你站起吐氣，牠就往上噴一層。
10 下之後，從 −100 m 的海溝回到海面。

⚠️ 全程不憋氣。膝蓋不舒服就半蹲，或扶著椅子做。

你跟著做了幾下？留言告訴我 👇

#呼吸練習 #深蹲 #運動呼吸 #章魚 #FeelFul #shorts
```

## English
**Title**
```
Energizing Breath 3-3 | Squat 10 Times with a Tiny Octopus · Jet From the Trench to the Surface
```
**Description**
```
🫁 What you'll do: squat and inhale 3s → stand and exhale 3s, 10 reps (about 1 minute)

This is how an octopus swims: fill the mantle with water, then jet it out.
You squat and inhale, it fills up. You stand and exhale, it jets up one level.
After 10 reps, you're back at the surface from a −100 m trench.

⚠️ Never hold your breath. Sore knees? Do a half squat or hold a chair.

How many did you do? Tell me in the comments 👇

#breathing #squats #breathwork #octopus #FeelFul #shorts
```

## Español
**Título**
```
Respiración para activarte 3-3 | 10 sentadillas con un pulpo diminuto · del abismo a la superficie
```
**Descripción**
```
🫁 Lo que harás: baja e inhala 3 s → sube y exhala 3 s, 10 veces (1 minuto)

Así nada un pulpo: llena el manto de agua y lo expulsa.
Tú bajas e inhalas, él se llena. Tú subes y exhalas, él sube un nivel.

⚠️ Nunca aguantes el aire. ¿Te molestan las rodillas? Media sentadilla o apóyate en una silla.

¿Cuántas hiciste? Cuéntame en los comentarios 👇

#respiración #sentadillas #pulpo #FeelFul #shorts
```

## 備註
- 音樂與音效全部自己合成（music/fitness01_music.py），旋律原創；畫面全部程式繪製（fitness/squat_video.html，2.5D：環境 Three.js＋章魚 2D）。
- 字幕檔：fitness-ep01.zh-TW.srt／.en.srt／.es.srt（從時間軸產生）。
- 只寫做法，不寫燃脂／瘦身／療效。
"""
open(f"{O}/YouTube標題說明.md", 'w').write(meta)
wav = f"{O}/配樂-深蹲噴射.wav"
for lang, tag in (('zh', '中文'), ('en', 'EN')):
    v = f"{O}/_v_{lang}.mp4"
    if os.path.exists(v):
        dst = f"{O}/FeelFul-運動呼吸-EP01-深蹲噴射-{tag}-20261120.mp4"
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', v, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', dst], check=True); print('mux', dst)
print('ok', O)
