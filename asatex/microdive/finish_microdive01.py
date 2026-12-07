# 章魚微型探險 EP01：從時間軸出三語 SRT＋YouTube 標題說明（常數跟 reef_video.html／microdive01_music.py 一致）
import os
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{A}/完成檔/microdive/ep01-珊瑚礁"
B0, BR, NBR = 5.0, 12, 5; CL = B0 + BR * NBR; EN = CL + 2.5; CA = EN + 4.0; TOTAL = CA + 2.5
SUB = {
 'zh-TW': {'in1': '按一下面罩側邊 · 切換到微型模式', 'on': '微型模式 啟動 · 任務：在珊瑚礁裡找到 5 顆珍珠', 'ph': ('吸 4 秒', '停 2 秒', '吐 6 秒'),
   'subs': [['外套膜吸飽水 · 速度變慢 · 看清四周', '準星鎖定 · 拱門後面的珍珠', '噴射前進！穿過拱門'], ['再吸一口 · 看看四周', '鎖定 · 前面的珍珠', '噴射！沿著珊瑚走廊'],
            ['吸氣時轉向 · 繞過大腦珊瑚', '鎖定 · 大腦珊瑚後面', '噴射轉彎！'], ['前面是海葵隧道 · 吸飽一點', '鎖定 · 隧道裡的珍珠', '慢慢吐 · 別碰到海葵觸手'], ['巨蚌就在前面', '鎖定 · 蚌裡最大的珍珠', '最後一口 · 慢慢吐到底']],
   'clear': 'LEVEL 1 完成 · 5 口氣 · 5 顆珍珠', 'end': '任務完成 · 微型機器人回家 · 下一關：沉船', 'card': 'FeelFul · 深呼吸，用遊戲學習'},
 'en': {'in1': 'Tap the side of the visor · Switch to Micro Mode', 'on': 'Micro Mode ON · Mission: find 5 pearls in the reef', 'ph': ('Inhale 4', 'Hold 2', 'Exhale 6'),
   'subs': [['Fill the mantle · slow down · look around', 'Lock on · the pearl behind the arch', 'Jet forward! Through the arch'], ['Breathe in again · look around', 'Lock on · the pearl ahead', 'Jet! Down the coral hallway'],
            ['Turn while you inhale · around the brain coral', 'Lock on · behind the brain coral', 'Jet around the turn!'], ['Anemone tunnel ahead · fill up', 'Lock on · the pearl in the tunnel', "Slowly out · don't touch the tentacles"], ['The giant clam is right ahead', 'Lock on · the biggest pearl', 'Last breath · all the way out']],
   'clear': 'Level 1 complete · 5 breaths · 5 pearls', 'end': 'Mission complete · The micro bot heads home · Next: Shipwreck', 'card': 'FeelFul · Breathe in · Dream out'},
 'es': {'in1': 'Toca el costado del visor · Modo Micro', 'on': 'Modo Micro activado · Misión: encuentra 5 perlas en el arrecife', 'ph': ('Inhala 4', 'Sostén 2', 'Exhala 6'),
   'subs': [['Llena el manto · más lento · mira alrededor', 'Fija el objetivo · la perla tras el arco', '¡Propulsión! Cruza el arco'], ['Inhala otra vez · mira alrededor', 'Fija el objetivo · la perla de enfrente', '¡Propulsión por el pasillo de coral!'],
            ['Gira mientras inhalas · rodea el coral cerebro', 'Fija el objetivo · detrás del coral cerebro', '¡Propulsión en la curva!'], ['Viene el túnel de anémonas · llénate bien', 'Fija el objetivo · la perla del túnel', 'Exhala despacio · no toques los tentáculos'], ['La almeja gigante está enfrente', 'Fija el objetivo · la perla más grande', 'Última respiración · suelta todo el aire']],
   'clear': 'Nivel 1 completo · 5 respiraciones · 5 perlas', 'end': 'Misión cumplida · El micro robot vuelve a casa · Próximo: el naufragio', 'card': 'FeelFul · Respira, juega y aprende'},
}
def ts(s): h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60; return f"{h:02}:{m:02}:{int(sec):02},{int(round((sec - int(sec)) * 1000)):03}"
for lang, d in SUB.items():
    cues = [(0, 1.2, d['in1']), (3.0, B0, d['on'])]
    for k in range(NBR):
        b = B0 + k * BR
        for (a, e), ph, sb in zip(((0, 4), (4, 6), (6, 12)), d['ph'], d['subs'][k]): cues.append((b + a, b + e, f"{ph} · {sb}"))
    cues += [(CL, EN, d['clear']), (EN + 0.6, CA, d['end']), (CA, TOTAL, d['card'])]
    with open(f"{O}/microdive-ep01.{lang}.srt", 'w') as f:
        for i, (a, e, tx) in enumerate(cues, 1): f.write(f"{i}\n{ts(a)} --> {ts(e)}\n{tx}\n\n")
meta = """# 章魚微型探險 EP01 珊瑚礁 — YouTube 標題說明（Shorts，9:16，1:14）

## 中文版
**標題**
```
專注呼吸 吸4停2吐6｜遙控微型章魚探險珊瑚礁 · 5 口氣找 5 顆珍珠
```
**說明**
```
🫁 等一下要做：吸 4 秒 → 停 2 秒 → 吐 6 秒，共 5 口氣（約 1 分鐘）

你戴上 Awaluz7 的面罩，遙控一隻微型章魚潛進珊瑚礁。
章魚游泳真的是這樣：吸水 → 對準 → 噴出去。
吸氣時慢下來看四周，停 2 秒鎖定珍珠，吐氣就噴射前進。

你找到幾顆珍珠？留言告訴我 👇

#呼吸練習 #專注 #章魚 #珊瑚礁 #FeelFul #shorts
```

## English
**Title**
```
Focus Breathing 4-2-6 | Pilot a Micro Octopus Through a Coral Reef · 5 Breaths, 5 Pearls
```
**Description**
```
🫁 What you'll do: inhale 4s → hold 2s → exhale 6s, 5 breaths (about 1 minute)

Put on Awaluz7's visor and pilot a tiny octopus through the reef.
This is how real octopuses swim: draw water in, aim, jet it out.
Slow down and look around as you inhale, lock on for 2 seconds, then exhale to jet forward.

How many pearls did you find? Tell me in the comments 👇

#breathing #focus #octopus #coralreef #FeelFul #shorts
```

## Español
**Título**
```
Respiración para concentrarte 4-2-6 | Pilotea un pulpo diminuto por el arrecife · 5 perlas
```
**Descripción**
```
🫁 Lo que harás: inhala 4 s → sostén 2 s → exhala 6 s, 5 respiraciones (1 minuto)

Ponte el visor de Awaluz7 y pilotea un pulpo diminuto por el arrecife de coral.
Así nadan los pulpos de verdad: toman agua, apuntan y la expulsan.

¿Cuántas perlas encontraste? Cuéntame en los comentarios 👇

#respiración #concentración #pulpo #FeelFul #shorts
```

## 備註
- 音樂與音效全部自己合成（music/microdive01_music.py），旋律原創；畫面全部程式繪製（microdive/reef_video.html）。
- 字幕檔：microdive-ep01.zh-TW.srt／.en.srt／.es.srt（從時間軸產生）。
"""
open(f"{O}/YouTube標題說明.md", 'w').write(meta)
print('ok', O)
