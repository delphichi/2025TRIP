# 感恩呼吸 EP03・八十億分之一：從 timeline.json（影片頁 window.EXPORT）出三語 SRT＋YouTube 標題說明＋合音
import os, json, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{A}/完成檔/感恩呼吸-EP03-八十億分之一"
D = json.load(open(f"{O}/timeline.json")); DE = json.load(open(f"{O}/timeline_en.json")); TT = D['T']
B0, RS, CA, TOTAL = TT['B0'], TT['RS'], TT['CA'], TT['TOTAL']
ES_LAW = ['① Resonancia', '② Causa y efecto', '③ Yin y yang', '④ Todo es uno', '⑤ Deja que la naturaleza guíe']
ES_CAP = [[['Inhala 4 · escucha el latido del mundo', 'Exhala 6 · gracias por darme la vida'], ['Inhala 4 · escucha el latido del mundo', 'Exhala 6 · gracias por darme la vida']],
          [['Inhala 4 · quien te abrazó primero', 'Exhala 6 · gracias por cuidarme'], ['Inhala 4 · quien te abrazó primero', 'Exhala 6 · gracias por cuidarme']],
          [['Inhala 4 · lo que aprendiste', 'Exhala 6 · gracias a quien me enseñó'], ['Inhala 4 · cuando te caíste', 'Exhala 6 · gracias a cada caída']],
          [['Inhala 4 · la gente que conociste', 'Exhala 6 · gracias a cada persona que conocí'], ['Inhala 4 · la gente que conociste', 'Exhala 6 · gracias a cada persona que conocí']],
          [['Inhala 4 · mano en el corazón', 'Exhala 6 · gracias a ti'], ['Inhala 4 · mano en el corazón', 'Exhala 6 · gracias a este momento, y a cómo todo coincidió']]]
LAW = {'zh-TW': ['① 波動共振 · 出生', '② 因果循環 · 童年', '③ 陰陽平衡 · 學習', '④ 萬物一體 · 相遇', '⑤ 順應自然 · 現在'], 'en': ['① Resonance · Birth', '② Cause & Effect · Childhood', '③ Yin & Yang · Learning', '④ All Is One · Meeting', '⑤ Let Nature Lead · Now'], 'es': ['① Resonancia · Nacer', '② Causa y efecto · Infancia', '③ Yin y yang · Aprender', '④ Todo es uno · Encuentros', '⑤ Deja que la naturaleza guíe · Ahora']}
INTRO = {'zh-TW': '感恩呼吸 EP03 · 八十億分之一 · 人生拉霸：這一次，你是瓦爾帕萊索的章魚 Awaluz7（1 / 約 82 億）· 吸 4 吐 6，全程不憋氣',
         'en': 'Gratitude Breathing EP03 · 1 in 8 billion · Life Slots: this time, you are Awaluz7 the octopus in Valparaíso (1 / ~8.2 billion) · In 4, out 6, no breath holding',
         'es': 'Respiración de gratitud EP03 · 1 entre 8 mil millones · Esta vez eres Awaluz7, el pulpo de Valparaíso · Inhala 4, exhala 6, sin aguantar el aire'}
DONE = {'zh-TW': '10 口氣 · 10 句謝謝 · 這一生，謝謝', 'en': '10 breaths · 10 thank-yous · thank you, this life', 'es': '10 respiraciones · 10 gracias · gracias, esta vida'}
CARD = {'zh-TW': '下一集，你想當誰？A 伊基克的小烏賊／B 邁阿密的軟絲／C 里約的小卷 · 留言告訴我 · 靈感來自 1in8b.life', 'en': 'Who do you want to be next? A Squid · Iquique / B Reef squid · Miami / C Little squid · Rio · Inspired by 1in8b.life', 'es': '¿Quién quieres ser la próxima vez? A Calamar · Iquique / B Sepia · Miami / C Calamarcito · Río · Inspirado en 1in8b.life'}
def ts(s): h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60; return f"{h:02}:{m:02}:{int(sec):02},{int(round((sec - int(sec)) * 1000)):03}"
for lang in ('zh-TW', 'en', 'es'):
    cues = [(0.3, B0 - 0.1, INTRO[lang])]
    for p, pe in zip(D['phases'], DE['phases']):
        cap = p['cap'] if lang == 'zh-TW' else pe['cap'] if lang == 'en' else ES_CAP[p['k']][p['j']][p['io']]
        cues.append((p['t0'], p['t1'], f"{LAW[lang][p['k']]} · {cap}"))
    cues += [(RS + 0.3, CA, DONE[lang]), (CA, TOTAL, CARD[lang])]
    with open(f"{O}/gratitude-ep03.{lang}.srt", 'w') as f:
        for i, (a, e, tx) in enumerate(cues, 1): f.write(f"{i}\n{ts(a)} --> {ts(e)}\n{tx}\n\n")
meta = """# 感恩呼吸 EP03〈八十億分之一〉— YouTube 標題說明（Shorts，9:16，1:55）

## 中文版
**標題**
```
感恩呼吸 吸4吐6｜八十億分之一的你 · 人生拉霸抽到章魚，每吐一口謝一段人生
```
**說明**
```
🎰 人生拉霸開轉：這一次，你是瓦爾帕萊索的章魚 Awaluz7（1 / 約 82 億）
🫁 吸 4 吐 6，一共 10 口氣（約 1 分半），每吐一口，謝一段人生
① 出生｜吸：聽世界的心跳（每秒約 4 個寶寶出生）｜吐：謝謝生下我的人
② 童年｜吸：想起第一個抱過你的人｜吐：謝謝照顧我的人
③ 學習｜吸：想起學會的、跌倒的｜吐：謝謝教我的人、謝謝那些跌倒
④ 相遇｜吸：想起遇見的人｜吐：謝謝遇見的每一個人
⑤ 現在｜吸：摸摸自己的心口｜吐：謝謝自己、謝謝這一刻、謝謝因緣聚合

⚠️ 全程不憋氣，吐氣慢慢來。

下一集你想當誰？留言 A／B／C 👇
A 伊基克的小烏賊　B 邁阿密的軟絲　C 里約的小卷

💡 靈感來自「80億分之1」人生模擬：https://1in8b.life/zh/
📊 數字：世界人口約 82 億（聯合國《世界人口展望 2024》）；每年約 1.3 億個寶寶出生，約每秒 4 個。

#感恩 #呼吸練習 #感恩呼吸 #章魚 #FeelFul #shorts
```

## English
**Title**
```
Gratitude Breathing In 4 Out 6 | 1 in 8 Billion · Spin the Life Slots, Thank Each Chapter of Your Life
```
**Description**
```
🎰 The life slots spin: this time, you are Awaluz7 the octopus in Valparaíso (1 / ~8.2 billion)
🫁 In 4, out 6, 10 breaths (about 1.5 minutes). On every breath out, thank one chapter of your life.
① Birth | In: hear the world's heartbeat (about 4 babies born every second) | Out: thank you for giving me life
② Childhood | In: the first one who held you | Out: thank you for caring for me
③ Learning | In: what you learned, where you fell | Out: thank my teachers, thank every fall
④ Meeting | In: the people you met | Out: thank everyone I met
⑤ Now | In: hand on your heart | Out: thank you, me, this moment, and how it all came together

⚠️ No breath holding. Breathe out slowly.

Who do you want to be next? Comment A / B / C 👇
A Squid · Iquique　B Reef squid · Miami　C Little squid · Rio

💡 Inspired by "1 in 8 billion", a life simulator: https://1in8b.life/
📊 World population ≈ 8.2 billion (UN World Population Prospects 2024); ≈ 130 million births a year, about 4 per second.

#gratitude #breathing #breathwork #octopus #FeelFul #shorts
```

## Español
**Título**
```
Respiración de gratitud 4-6 | 1 entre 8 mil millones · gira la tragamonedas de la vida
```
**Descripción**
```
🎰 Esta vez eres Awaluz7, el pulpo de Valparaíso (1 / ~8,2 mil millones)
🫁 Inhala 4, exhala 6, 10 respiraciones. En cada exhalación, agradece una etapa de tu vida.

⚠️ Sin aguantar el aire.

¿Quién quieres ser la próxima vez? Comenta A / B / C 👇

💡 Inspirado en "1 in 8 billion": https://1in8b.life/
📊 Población mundial ≈ 8,2 mil millones (ONU, WPP 2024).

#gratitud #respiración #pulpo #FeelFul #shorts
```

## 備註
- 靈感：1in8b.life（Jin's Earth 做的 80 億分之 1 人生模擬，依聯合國統計隨機投胎）＋「選一個角色或城市過一段時光」類遊戲的機制；只借機制，畫面與角色全部原創，不碰暴力。片尾小字致謝，網址放說明欄（Shorts 畫面網址點不了）。
- 不抽國家（避免好壞比較）、不談死亡、不寫療效。片尾 A/B/C 留言決定 EP04 主角＝系列化。
- 畫面：剪紙風（gratitude/vendor/，animate skill，MIT）；角色 品牌/角色標準/awaluz7.js＋family.js。字幕、配樂讀同一份 timeline.json（gratitude/life_video.html 的 window.EXPORT）；音樂與音效全部自己合成（music/life_music.py）。
"""
open(f"{O}/YouTube標題說明.md", 'w').write(meta)
wav = f"{O}/配樂-八十億分之一.wav"
for lang, tag in (('zh', '中文'), ('en', 'EN')):
    v = f"{O}/_v_{lang}.mp4"
    if os.path.exists(v):
        dst = f"{O}/FeelFul-感恩呼吸-EP03-八十億分之一-{tag}-20261123.mp4"
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', v, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', dst], check=True); print('mux', dst)
print('ok', O)
