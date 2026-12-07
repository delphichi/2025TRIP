# 感恩呼吸・章魚種一塊田：從 timeline.json（影片頁 window.EXPORT）出三語 SRT＋YouTube 標題說明＋合音
import os, json, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{A}/完成檔/感恩呼吸"
D = json.load(open(f"{O}/timeline.json")); DE = json.load(open(f"{O}/timeline_en.json")); TT = D['T']
B0, RS, CA, TOTAL = TT['B0'], TT['RS'], TT['CA'], TT['TOTAL']
ES_LAW = ['① Resonancia', '② Causa y efecto', '③ Yin y yang', '④ Todo es uno', '⑤ Deja que la naturaleza guíe']
ES_CAP = [[['Inhala 4 · escucha el campo', 'Exhala 6 · gracias, tierra'], ['Inhala 4 · escucha el campo', 'Exhala 6 · gracias, tierra']],
          [['Inhala 4 · toma una semilla', 'Exhala 6 · gracias, y a la tierra'], ['Inhala 4 · toma una semilla', 'Exhala 6 · gracias, y a la tierra']],
          [['Inhala 4 · mira la hierba y los bichos', 'Exhala 6 · gracias, hierba'], ['Inhala 4 · mira la hierba y los bichos', 'Exhala 6 · gracias, bichitos']],
          [['Inhala 4 · riega el campo', 'Exhala 6 · gracias · las raíces bajan'], ['Inhala 4 · riega el campo', 'Exhala 6 · gracias · las hojas suben']],
          [['Inhala 4 · un sorbo de agua', 'Exhala 6 · gracias a ti'], ['Inhala 4 · deja la regadera', 'Exhala 6 · gracias, sol; gracias a todo']]]
LAW = {'zh-TW': ['① 波動共振', '② 因果循環', '③ 陰陽平衡', '④ 萬物一體', '⑤ 順應自然'], 'en': ['① Resonance', '② Cause & Effect', '③ Yin & Yang', '④ All Is One', '⑤ Let Nature Lead'], 'es': ES_LAW}
INTRO = {'zh-TW': '感恩呼吸 · 章魚種一塊田 · 吸 4 吐 6，每吐一口說一句謝謝 · 全程不憋氣，10 口氣約 1 分半',
         'en': 'Gratitude Breathing · An Octopus Plants a Field · In 4, out 6, one thank-you on every breath out · No breath holding',
         'es': 'Respiración de gratitud · Un pulpo siembra un campo · Inhala 4, exhala 6, un "gracias" en cada exhalación · Sin aguantar el aire'}
DONE = {'zh-TW': '10 口氣 · 10 句謝謝 · 一整片花田', 'en': '10 breaths · 10 thank-yous · a whole field in bloom', 'es': '10 respiraciones · 10 gracias · un campo en flor'}
CARD = {'zh-TW': 'FeelFul · 深呼吸，用遊戲學習 · 你今天想謝謝什麼？留言告訴我', 'en': 'FeelFul · Breathe in · Dream out · What are you thankful for today?', 'es': 'FeelFul · Respira, juega y aprende · ¿Qué agradeces hoy?'}
def ts(s): h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60; return f"{h:02}:{m:02}:{int(sec):02},{int(round((sec - int(sec)) * 1000)):03}"
for lang in ('zh-TW', 'en', 'es'):
    cues = [(0.3, B0 - 0.1, INTRO[lang])]
    for p, pe in zip(D['phases'], DE['phases']):
        cap = p['cap'] if lang == 'zh-TW' else pe['cap'] if lang == 'en' else ES_CAP[p['k']][p['j']][p['io']]
        cues.append((p['t0'], p['t1'], f"{LAW[lang][p['k']]} · {cap}"))
    cues += [(RS + 0.3, CA, DONE[lang]), (CA, TOTAL, CARD[lang])]
    with open(f"{O}/gratitude.{lang}.srt", 'w') as f:
        for i, (a, e, tx) in enumerate(cues, 1): f.write(f"{i}\n{ts(a)} --> {ts(e)}\n{tx}\n\n")
meta = """# 感恩呼吸・章魚種一塊田 — YouTube 標題說明（Shorts，9:16，1:53）

## 中文版
**標題**
```
感恩呼吸 吸4吐6｜跟章魚種一塊田 · 每吐一口說一句謝謝
```
**說明**
```
🫁 等一下要做：吸 4 吐 6，一共 10 口氣（約 1 分半），每吐一口，在心裡說一句謝謝
① 吸：聽田裡的聲音｜吐：謝謝土地
② 吸：拿起一顆種子｜吐：謝謝種子，放進土裡
③ 吸：看見草和蟲｜吐：謝謝雜草、謝謝小蟲
④ 吸：澆水｜吐：說謝謝，根往下長、葉子往上長
⑤ 吸：喝一口水、放下水壺｜吐：謝謝自己、謝謝陽光、謝謝一切

章魚每說一次謝謝，田裡就多長一點；十口氣之後，下面兩排是一整片花田。

⚠️ 全程不憋氣，吐氣慢慢來。

你今天想謝謝什麼？留言告訴我 👇

#感恩 #呼吸練習 #感恩呼吸 #章魚 #FeelFul #shorts
```

## English
**Title**
```
Gratitude Breathing In 4 Out 6 | Plant a Field with a Tiny Octopus · One Thank-You Every Breath Out
```
**Description**
```
🫁 What you'll do: in 4, out 6, 10 breaths (about 1.5 minutes). On every breath out, say one thank-you in your head.
① In: listen to the field | Out: thank the soil
② In: pick up a seed | Out: thank it and plant it
③ In: see the weeds and bugs | Out: thank them
④ In: water the field | Out: say thank you, roots go down, leaves go up
⑤ In: sip some water, put the can down | Out: thank yourself, the sun, everything

⚠️ No breath holding. Breathe out slowly.

What are you thankful for today? Tell me in the comments 👇

#gratitude #breathing #breathwork #octopus #FeelFul #shorts
```

## Español
**Título**
```
Respiración de gratitud 4-6 | Siembra un campo con un pulpo · un "gracias" en cada exhalación
```
**Descripción**
```
🫁 Inhala 4, exhala 6, 10 respiraciones (1 minuto y medio). En cada exhalación, di "gracias" por dentro.

⚠️ Sin aguantar el aire.

¿Qué agradeces hoy? Cuéntame 👇

#gratitud #respiración #pulpo #FeelFul #shorts
```

## 備註
- 五段的名稱（波動共振、因果循環、陰陽平衡、萬物一體、順應自然）借自用戶給的「感恩農法」整理；感恩農法出自村上貴仁《大地歡喜的感恩奇蹟》。影片只練呼吸和說謝謝，不寫「感恩讓作物長好」、波動、量子這類說法，也不寫療效。地底的菌絲網路（菌根）是真的生物現象。
- 畫風：剪紙風，環境用 animate skill 的剪紙工具（gratitude/vendor/，MIT），章魚用 品牌/角色標準/awaluz7.js。字幕、配樂讀同一份 timeline.json（gratitude/thanks_video.html 的 window.EXPORT）；音樂與音效全部自己合成（music/gratitude_music.py）。
"""
open(f"{O}/YouTube標題說明.md", 'w').write(meta)
wav = f"{O}/配樂-感恩呼吸.wav"
for lang, tag in (('zh', '中文'), ('en', 'EN')):
    v = f"{O}/_v_{lang}.mp4"
    if os.path.exists(v):
        dst = f"{O}/FeelFul-感恩呼吸-章魚種一塊田-{tag}-20261123.mp4"
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', v, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', dst], check=True); print('mux', dst)
print('ok', O)
