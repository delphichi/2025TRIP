# 章魚微型探險・海藻森林（A 版）：從時間軸出三語 SRT＋YouTube 標題說明（常數跟 kelp_video_runtime.js／microdive_kelp_music.py 一致）
import os
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{A}/完成檔/microdive/A-海藻森林"
I2, OR, B0, BR, NBR = 1.2, 3.4, 5.0, 12, 5; CL = B0 + BR * NBR; EN = CL + 2.5; CA = EN + 4.0; TOTAL = CA + 2.5
SUB = {
 'zh-TW': {'in1': '按一下面罩側邊 · 縮小成微型模式', 'on': '微型模式 啟動 · 任務：收集 5 塊陽光碎片 · 游到海面', 'ph': ('吸 4 秒', '停 2 秒', '吐 6 秒'),
   'subs': [['外套膜吸飽水 · 在海藻之間慢慢滑', '準星鎖定 · 海藻葉縫裡的陽光碎片', '噴射往上衝！'], ['再吸一口 · 抬頭看看', '鎖定 · 下一塊碎片', '噴射！沿著海藻小路往上'],
            ['吸氣時轉向 · 前面海藻太密', '鎖定 · 轉角後面', '噴射繞過去！'], ['光越來越亮了 · 吸飽一點', '鎖定 · 上面的碎片', '噴射！快到了'], ['海藻天幕就在頭上', '鎖定 · 縫裡的碎片', '慢慢吐 · 從縫裡穿過去']],
   'clear': '衝出海面！5 口氣 · 5 塊陽光碎片', 'end': '微型模式 關閉 · 變回原本大小 · 在海面曬太陽', 'card': 'FeelFul · 深呼吸，用遊戲學習'},
 'en': {'in1': 'Tap the side of the visor · Shrink to Micro Mode', 'on': 'Micro Mode ON · Mission: 5 sun shards · swim to the surface', 'ph': ('Inhale 4', 'Hold 2', 'Exhale 6'),
   'subs': [['Fill the mantle · glide between the kelp', 'Lock on · the sun shard in the leaves', 'Jet upward!'], ['Breathe in again · look up', 'Lock on · the next shard', 'Jet! Up the kelp alley'],
            ['Turn while you inhale · the kelp is too thick', 'Lock on · around the corner', 'Jet around it!'], ['The light is getting brighter · fill up', 'Lock on · the shard above', 'Jet! Almost there'], ['The kelp canopy is right above', 'Lock on · the shard in the gap', 'Slowly out · through the gap']],
   'clear': 'You reached the surface! 5 breaths · 5 sun shards', 'end': 'Micro Mode OFF · Back to full size · sunbathing on the sea', 'card': 'FeelFul · Breathe in · Dream out'},
 'es': {'in1': 'Toca el costado del visor · Encógete al Modo Micro', 'on': 'Modo Micro activado · Misión: 5 fragmentos de sol · sube a la superficie', 'ph': ('Inhala 4', 'Sostén 2', 'Exhala 6'),
   'subs': [['Llena el manto · deslízate entre las algas', 'Fija el objetivo · el fragmento entre las hojas', '¡Propulsión hacia arriba!'], ['Inhala otra vez · mira hacia arriba', 'Fija el objetivo · el siguiente fragmento', '¡Propulsión por el camino de algas!'],
            ['Gira mientras inhalas · las algas están muy juntas', 'Fija el objetivo · detrás de la curva', '¡Rodéalas!'], ['La luz es cada vez más fuerte · llénate bien', 'Fija el objetivo · el fragmento de arriba', '¡Propulsión! Ya casi'], ['El techo de algas está justo arriba', 'Fija el objetivo · el fragmento en la abertura', 'Exhala despacio · pasa por la abertura']],
   'clear': '¡Llegaste a la superficie! 5 respiraciones · 5 fragmentos', 'end': 'Modo Micro desactivado · Tamaño normal · tomando el sol', 'card': 'FeelFul · Respira, juega y aprende'},
}
def ts(s): h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60; return f"{h:02}:{m:02}:{int(sec):02},{int(round((sec - int(sec)) * 1000)):03}"
for lang, d in SUB.items():
    cues = [(0, I2, d['in1']), (OR, B0, d['on'])]
    for k in range(NBR):
        b = B0 + k * BR
        for (a, e), ph, sb in zip(((0, 4), (4, 6), (6, 12)), d['ph'], d['subs'][k]): cues.append((b + a, b + e, f"{ph} · {sb}"))
    cues += [(CL, EN, d['clear']), (EN + 0.6, CA, d['end']), (CA, TOTAL, d['card'])]
    with open(f"{O}/microdive-kelp.{lang}.srt", 'w') as f:
        for i, (a, e, tx) in enumerate(cues, 1): f.write(f"{i}\n{ts(a)} --> {ts(e)}\n{tx}\n\n")
meta = """# 章魚微型探險・海藻森林（A 版）— YouTube 標題說明（Shorts，9:16，1:14）

## 中文版
**標題**
```
專注呼吸 吸4停2吐6｜微型章魚穿越海藻森林 · 5 口氣從海底游到海面
```
**說明**
```
🫁 等一下要做：吸 4 秒 → 停 2 秒 → 吐 6 秒，共 5 口氣（約 1 分鐘）

Awaluz7 按下面罩，縮小成微型模式，從 18 公尺深的海床往上穿過巨藻森林。
章魚游泳真的是這樣：吸水 → 對準 → 噴出去。
吸氣時慢慢滑、停 2 秒鎖定陽光碎片、吐氣就往上噴射。

你是第幾口氣看到海面的光？留言告訴我 👇

#呼吸練習 #專注 #章魚 #海藻森林 #FeelFul #shorts
```

## English
**Title**
```
Focus Breathing 4-2-6 | A Tiny Octopus Climbs a Kelp Forest · 5 Breaths to the Surface
```
**Description**
```
🫁 What you'll do: inhale 4s → hold 2s → exhale 6s, 5 breaths (about 1 minute)

Awaluz7 taps the visor, shrinks to Micro Mode, and jets up through a giant kelp forest from 18 m deep.
This is how real octopuses swim: draw water in, aim, jet it out.
Glide as you inhale, lock on to a sun shard for 2 seconds, then exhale to jet upward.

On which breath did you see the surface light? Tell me in the comments 👇

#breathing #focus #octopus #kelpforest #FeelFul #shorts
```

## Español
**Título**
```
Respiración para concentrarte 4-2-6 | Un pulpo diminuto sube por el bosque de algas
```
**Descripción**
```
🫁 Lo que harás: inhala 4 s → sostén 2 s → exhala 6 s, 5 respiraciones (1 minuto)

Awaluz7 toca su visor, se encoge al Modo Micro y sube desde 18 m de profundidad por un bosque de algas gigantes.
Así nadan los pulpos de verdad: toman agua, apuntan y la expulsan.

¿En qué respiración viste la luz de la superficie? Cuéntame en los comentarios 👇

#respiración #concentración #pulpo #FeelFul #shorts
```

## 備註
- 音樂與音效全部自己合成（music/microdive_kelp_music.py），旋律原創；畫面全部程式繪製（microdive/kelp_video.html，由 build_kelp_video.py 組裝）。
- 字幕檔：microdive-kelp.zh-TW.srt／.en.srt／.es.srt（從時間軸產生）。
"""
open(f"{O}/YouTube標題說明.md", 'w').write(meta)
print('ok', O)
