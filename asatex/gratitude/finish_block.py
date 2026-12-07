# 感恩呼吸・方塊小島 第一天：從 timeline.json（影片頁 window.EXPORT）出三語 SRT＋YouTube 標題說明＋合音
import os, json, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{A}/完成檔/感恩呼吸-方塊小島"
D = json.load(open(f"{O}/timeline.json")); DE = json.load(open(f"{O}/timeline_en.json")); TT = D['T']
B0, RS, CA, TOTAL = TT['B0'], TT['RS'], TT['CA'], TT['TOTAL']
ES_TASK = ['① Recolectar', '② Fabricar', '③ Construir', '④ Cultivar', '⑤ Primera noche']
ES_IN = ['Inhala 4 · golpea el árbol tres veces', 'Inhala 4 · golpea la piedra', 'Inhala 4 · pon los materiales en la cuadrícula', 'Inhala 4 · prueba otro orden', 'Inhala 4 · apila bloque a bloque',
         'Inhala 4 · pon un pilar, devuelve el techo', 'Inhala 4 · labra la tierra, cava un canal', 'Inhala 4 · arregla el canal, siembra', 'Inhala 4 · anochece, pon una lámpara', 'Inhala 4 · siéntate y mira tu isla']
ES_OUT = ['Exhala 6 · gracias, árbol', 'Exhala 6 · gracias, piedra', 'Exhala 6 · gracias, fallo, por enseñarme la receta', 'Exhala 6 · gracias a mí por intentarlo otra vez', 'Exhala 6 · gracias por mostrarme dónde era débil',
          'Exhala 6 · gracias, cada bloque', 'Exhala 6 · gracias, agua, por recordarme ir despacio', 'Exhala 6 · gracias, tierra y agua', 'Exhala 6 · gracias, luz', 'Exhala 6 · gracias a mí, a los aciertos de hoy y también a los fallos']
TASK = {'zh-TW': [p for p in D['task']], 'en': DE['task'], 'es': ES_TASK}
INTRO = {'zh-TW': '感恩呼吸 · 方塊小島 · 第一天 · 今日任務：在小島上過第一晚 · 成功、失敗都說一句謝謝 · 吸 4 吐 6，全程不憋氣',
         'en': 'Gratitude Breathing · Block Island · Day 1 · Quest: make it through your first night · Win or fail, say thank you · In 4, out 6, no breath holding',
         'es': 'Respiración de gratitud · Isla de bloques · Día 1 · Misión: pasar la primera noche · Gane o falle, di gracias · Inhala 4, exhala 6, sin aguantar el aire'}
DONE = {'zh-TW': '10 口氣 · 10 句謝謝 · 3 次失敗 · 第一天，謝謝', 'en': '10 breaths · 10 thank-yous · 3 failures · Day one, thank you', 'es': '10 respiraciones · 10 gracias · 3 fallos · Gracias, día uno'}
CARD = {'zh-TW': '第二天，島上要蓋什麼？A 碼頭／B 花園／C 燈塔 · 留言告訴我', 'en': 'Day 2: what should we build? A Dock / B Garden / C Lighthouse · Tell me in the comments', 'es': 'Día 2: ¿qué construimos? A Muelle / B Jardín / C Faro · Cuéntame en los comentarios'}
def ts(s): h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60; return f"{h:02}:{m:02}:{int(sec):02},{int(round((sec - int(sec)) * 1000)):03}"
for lang in ('zh-TW', 'en', 'es'):
    cues = [(0.3, B0 - 0.1, INTRO[lang])]
    for p, pe in zip(D['phases'], DE['phases']):
        cap = p['cap'] if lang == 'zh-TW' else pe['cap'] if lang == 'en' else (ES_OUT if p['io'] else ES_IN)[p['b']]
        res = '' if not p['io'] else (f" · {'✓' if p['ok'] else '✗'} {p['res'] if lang == 'zh-TW' else pe['res'] if lang == 'en' else ('Éxito' if p['ok'] else 'Fallo')}")
        cues.append((p['t0'], p['t1'], f"{TASK[lang][p['k']]} · {cap}{res}"))
    cues += [(RS + 0.3, CA, DONE[lang]), (CA, TOTAL, CARD[lang])]
    with open(f"{O}/gratitude-block.{lang}.srt", 'w') as f:
        for i, (a, e, tx) in enumerate(cues, 1): f.write(f"{i}\n{ts(a)} --> {ts(e)}\n{tx}\n\n")
meta = """# 感恩呼吸〈方塊小島 · 第一天〉— YouTube 標題說明（Shorts，9:16，1:53）

## 中文版
**標題**
```
感恩呼吸 吸4吐6｜方塊小島生存第一天 · 成功失敗都說謝謝
```
**說明**
```
🏝️ 今日任務：跟章魚 Awaluz7 在方塊小島上過第一晚
🫁 吸 4 吐 6，一共 10 口氣（約 1 分半）。每完成或失敗一件事，吐氣說一句謝謝
① 採集｜敲樹、敲石頭 ✓｜謝謝這棵樹、謝謝石頭
② 合成｜第一次配方放錯 ✗ → 換個擺法 ✓｜謝謝失敗、謝謝再試一次的自己
③ 蓋屋｜屋頂塌了一角 ✗ → 補一根柱子 ✓｜謝謝它告訴我哪裡不穩、謝謝每一塊磚
④ 種田｜水亂流淹了田 ✗ → 修好水道 ✓｜謝謝水提醒我慢一點、謝謝土和水
⑤ 第一晚｜點亮第一盞燈｜謝謝光、謝謝自己、也謝謝失敗

💎 謝謝背包：成功是金寶石，失敗是藍寶石，失敗也收得進背包。
⚠️ 全程不憋氣，吐氣慢慢來。

第二天，島上要蓋什麼？留言 A 碼頭／B 花園／C 燈塔 👇

#感恩 #呼吸練習 #感恩呼吸 #方塊 #章魚 #FeelFul #shorts
```

## English
**Title**
```
Gratitude Breathing In 4 Out 6 | Survive Day 1 on Block Island · Thank You for Every Win and Fail
```
**Description**
```
🏝️ Today's quest: make it through your first night on a block island with Awaluz7 the octopus
🫁 In 4, out 6, 10 breaths (about 1.5 minutes). Every time something works or fails, breathe out and say thank you
① Gather | knock the tree, tap the stone ✓ | thank you, tree; thank you, stone
② Craft | wrong recipe ✗ → new layout ✓ | thank you, failure; thank you, me, for trying again
③ Build | a roof corner falls ✗ → add a pillar ✓ | thank you for showing me where it was weak
④ Farm | water floods the field ✗ → fix the channel ✓ | thank you, water, for reminding me to slow down
⑤ First night | light the first lamp | thank you, light; thank you, me; and thank you, failures

💎 Thank-you bag: gold gems for wins, blue gems for fails. Fails go in the bag too.
⚠️ No breath holding. Breathe out slowly.

Day 2: what should we build? Comment A Dock / B Garden / C Lighthouse 👇

#gratitude #breathing #breathwork #octopus #FeelFul #shorts
```

## Español
**Título**
```
Respiración de gratitud 4-6 | Día 1 en la isla de bloques · gracias por cada acierto y cada fallo
```
**Descripción**
```
🏝️ Misión: pasar la primera noche en una isla de bloques con Awaluz7, el pulpo
🫁 Inhala 4, exhala 6, 10 respiraciones (1 minuto y medio). Cada vez que algo sale bien o mal, exhala y di "gracias"
💎 Oro = acierto, azul = fallo. Los fallos también van a la mochila.
⚠️ Sin aguantar el aire.

Día 2: ¿qué construimos? A Muelle / B Jardín / C Faro 👇

#gratitud #respiración #pulpo #FeelFul #shorts
```

## 備註
- 只借「方塊建造／生存第一天」的玩法流程（採集→合成→蓋屋→種田→過第一晚），標題、說明、畫面都不提也不模仿任何現有遊戲：剪紙質感方塊＋瓦爾帕萊索配色、Awaluz7 原本的圓身體、原創紙卡介面；沒有怪物、不扣血。
- 鏡頭：每口氣遠景開始 → 吸氣推中景 → 吐氣近景 → 吐氣最後 1.2 秒拉回遠景（用戶 11/24 指定）。
- 不寫療效。失敗被設計成「收得進背包的藍寶石」，不是懲罰。
- 畫面：gratitude/block_video.html（分鏡 block25d.html）；配樂與音效全部自己合成（music/block_music.py），字幕與配樂讀同一份 timeline.json。
"""
open(f"{O}/YouTube標題說明.md", 'w').write(meta)
wav = f"{O}/配樂-方塊小島.wav"
for lang, tag in (('zh', '中文'), ('en', 'EN')):
    v = f"{O}/_v_{lang}.mp4"
    if os.path.exists(v) and os.path.getsize(v) > 100000:
        dst = f"{O}/FeelFul-感恩呼吸-方塊小島-{tag}-20261124.mp4"
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', v, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', dst], check=True); print('mux', dst)
print('ok', O)
