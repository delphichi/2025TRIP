# 感恩呼吸 EP02 商業篇・章魚開一家小咖啡店：從 timeline.json（影片頁 window.EXPORT）出三語 SRT＋YouTube 標題說明＋合音
import os, json, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{A}/完成檔/感恩呼吸-EP02-咖啡店"
D = json.load(open(f"{O}/timeline.json")); DE = json.load(open(f"{O}/timeline_en.json")); TT = D['T']
B0, RS, CA, TOTAL = TT['B0'], TT['RS'], TT['CA'], TT['TOTAL']
ES_LAW = ['① Resonancia', '② Causa y efecto', '③ Yin y yang', '④ Todo es uno', '⑤ Deja que la naturaleza guíe']
ES_CAP = [[['Inhala 4 · escucha el café', 'Exhala 6 · gracias, cliente'], ['Inhala 4 · escucha el café', 'Exhala 6 · gracias, cliente']],
          [['Inhala 4 · prepara un café con cariño', 'Exhala 6 · gracias, y entrégalo'], ['Inhala 4 · prepara un café con cariño', 'Exhala 6 · gracias, y entrégalo']],
          [['Inhala 4 · mira la hora punta', 'Exhala 6 · gracias, prisa'], ['Inhala 4 · mira la calma', 'Exhala 6 · gracias, calma']],
          [['Inhala 4 · limpia la barra', 'Exhala 6 · gracias a cada compañero'], ['Inhala 4 · prepara lo de mañana', 'Exhala 6 · gracias a cada compañero']],
          [['Inhala 4 · un sorbo de agua', 'Exhala 6 · gracias a ti'], ['Inhala 4 · gira el cartel', 'Exhala 6 · gracias a todo, y a cómo todo coincidió']]]
LAW = {'zh-TW': ['① 波動共振', '② 因果循環', '③ 陰陽平衡', '④ 萬物一體', '⑤ 順應自然'], 'en': ['① Resonance', '② Cause & Effect', '③ Yin & Yang', '④ All Is One', '⑤ Let Nature Lead'], 'es': ES_LAW}
INTRO = {'zh-TW': '感恩呼吸 EP02 商業篇 · 章魚開一家小咖啡店 · 吸 4 吐 6，每吐一口謝一個人 · 全程不憋氣，10 口氣約 1 分半',
         'en': 'Gratitude Breathing EP02 · An Octopus Runs a Little Café · In 4, out 6, thank someone on every breath out · No breath holding',
         'es': 'Respiración de gratitud EP02 · Un pulpo abre un pequeño café · Inhala 4, exhala 6, da las gracias a alguien en cada exhalación · Sin aguantar el aire'}
DONE = {'zh-TW': '10 口氣 · 10 句謝謝 · 感謝牆貼滿了', 'en': '10 breaths · 10 thank-yous · a full thank-you wall', 'es': '10 respiraciones · 10 gracias · un muro de agradecimientos lleno'}
CARD = {'zh-TW': 'FeelFul · 深呼吸，用遊戲學習 · 你今天想謝謝誰？留言告訴我', 'en': 'FeelFul · Breathe in · Dream out · Who do you want to thank today?', 'es': 'FeelFul · Respira, juega y aprende · ¿A quién quieres dar las gracias hoy?'}
def ts(s): h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60; return f"{h:02}:{m:02}:{int(sec):02},{int(round((sec - int(sec)) * 1000)):03}"
for lang in ('zh-TW', 'en', 'es'):
    cues = [(0.3, B0 - 0.1, INTRO[lang])]
    for p, pe in zip(D['phases'], DE['phases']):
        cap = p['cap'] if lang == 'zh-TW' else pe['cap'] if lang == 'en' else ES_CAP[p['k']][p['j']][p['io']]
        cues.append((p['t0'], p['t1'], f"{LAW[lang][p['k']]} · {cap}"))
    cues += [(RS + 0.3, CA, DONE[lang]), (CA, TOTAL, CARD[lang])]
    with open(f"{O}/gratitude-ep02.{lang}.srt", 'w') as f:
        for i, (a, e, tx) in enumerate(cues, 1): f.write(f"{i}\n{ts(a)} --> {ts(e)}\n{tx}\n\n")
meta = """# 感恩呼吸 EP02 商業篇〈章魚開一家小咖啡店〉— YouTube 標題說明（Shorts，9:16，1:53）

## 中文版
**標題**
```
感恩呼吸 吸4吐6｜跟章魚開一家小咖啡店 · 每吐一口謝一個人
```
**說明**
```
🫁 等一下要做：吸 4 吐 6，一共 10 口氣（約 1 分半），每吐一口，在心裡謝一個人或一件事
① 吸：聽店裡的聲音｜吐：謝謝客人
② 吸：用心做一杯咖啡｜吐：說謝謝，遞出去
③ 吸：看見忙碌、看見空檔｜吐：謝謝忙碌、謝謝空檔
④ 吸：擦桌子、準備明天的原料｜吐：謝謝每一位夥伴（咖啡農、烘豆師、送貨員、麵包師…）
⑤ 吸：喝一口水、翻牌休息｜吐：謝謝自己、謝謝一切、謝謝因緣聚合

章魚每說一次謝謝，感謝牆就多一張小卡；十口氣之後，牆貼滿了。

⚠️ 全程不憋氣，吐氣慢慢來。

你今天想謝謝誰？留言告訴我 👇

#感恩 #呼吸練習 #感恩呼吸 #章魚 #FeelFul #shorts
```

## English
**Title**
```
Gratitude Breathing In 4 Out 6 | Run a Little Café with a Tiny Octopus · Thank Someone Every Breath Out
```
**Description**
```
🫁 What you'll do: in 4, out 6, 10 breaths (about 1.5 minutes). On every breath out, thank someone or something in your head.
① In: listen to the café | Out: thank the customer
② In: make a coffee with care | Out: thank it, hand it over
③ In: see the rush, see the quiet | Out: thank them both
④ In: wipe the counter, prep for tomorrow | Out: thank every partner (farmer, roaster, courier, baker…)
⑤ In: sip some water, flip the sign | Out: thank yourself, everything, and how it all came together

⚠️ No breath holding. Breathe out slowly.

Who do you want to thank today? Tell me in the comments 👇

#gratitude #breathing #breathwork #octopus #FeelFul #shorts
```

## Español
**Título**
```
Respiración de gratitud 4-6 | Abre un pequeño café con un pulpo · da las gracias en cada exhalación
```
**Descripción**
```
🫁 Inhala 4, exhala 6, 10 respiraciones (1 minuto y medio). En cada exhalación, da las gracias a alguien por dentro.

⚠️ Sin aguantar el aire.

¿A quién quieres dar las gracias hoy? Cuéntame 👇

#gratitud #respiración #pulpo #FeelFul #shorts
```

## 備註
- 系列第二集，五段名稱沿用 EP01（感恩農法整理的五法則）。商業篇只練呼吸和說謝謝：不寫「感恩會讓生意變好」，也不畫營收。客人＝章魚家族（Sereno6 第一位、Calmar4 是她帶來的朋友、Aire8 尖峰時來）。
- 畫面：剪紙風（gratitude/vendor/，animate skill 工具，MIT）；角色用 品牌/角色標準/awaluz7.js＋family.js。字幕、配樂讀同一份 timeline.json（gratitude/cafe_video.html 的 window.EXPORT）；音樂與音效全部自己合成（music/cafe_music.py）。
"""
open(f"{O}/YouTube標題說明.md", 'w').write(meta)
wav = f"{O}/配樂-章魚咖啡店.wav"
for lang, tag in (('zh', '中文'), ('en', 'EN')):
    v = f"{O}/_v_{lang}.mp4"
    if os.path.exists(v):
        dst = f"{O}/FeelFul-感恩呼吸-EP02-章魚咖啡店-{tag}-20261123.mp4"
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', v, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', dst], check=True); print('mux', dst)
print('ok', O)
