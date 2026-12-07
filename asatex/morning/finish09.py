# EP9 收尾：三語 SRT＋YouTube 標題說明（python3 finish09.py）
import json, os
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
D = json.load(open(f"{A}/ad/src/levels/morning09.json")); O = f"{A}/完成檔/morning09"; os.makedirs(O, exist_ok=True)
def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
for lg, code in (("zh", "zh-TW"), ("en", "en"), ("es", "es")):
    with open(f"{O}/morning09.{code}.srt", "w") as f:
        for i, c in enumerate(sorted(D["captions"], key=lambda c: c["a"]), 1): f.write(f"{i}\n{ts(c['a'])} --> {ts(c['b'])}\n{c[lg]}\n\n")
T = D["titles"]; sub = "https://www.youtube.com/@FeelFul?sub_confirmation=1"; n = len(D["breaths"])
md = f"""# 公園日出・早晨提神呼吸 30 分鐘：YouTube 標題說明（EP9，20261111）

封面：封面-中文.png／封面-EN.png　字幕：morning09.zh-TW.srt／.en.srt／.es.srt（影片已燒字幕，SRT 仍可上傳給 CC）
建議發片：週日冥想長片（發片日曆），早上發。

### 中文
**標題**
```
{T['zh']}
```
**說明**
```
🌅 起床後的 30 分鐘，沒有口令，只有鳥叫和拇指琴。
金色光點飄過來 → 吸氣（4 秒）
琴聲響起 → 吐氣（6 秒）
每吐一口氣，草地上就開一朵花。從天還沒亮，坐到太陽升起。

0:00 怎麼跟（前 6 口有吸氣／吐氣提示）
1:00 自己跟著光點和琴聲
10:00 太陽探頭：吐氣時輕輕哼「嗯——」（不想哼照常吐氣也可以）
20:00 太陽升起，鳥越來越多
29:30 早安

整支都是吸 4 吐 6：吐得比吸得長，比較不會一起床就急。醒過來的感覺交給天色和鳥叫。
這支影片不是治療；如果頭暈或不舒服，就恢復自然呼吸。

💬 留一個數字：今天早上，你開了幾朵花？（全部跟完是 {n} 朵）

👉 如果這段早晨對你有幫助，訂閱 FeelFul，或傳給一個早上總是很趕的朋友：{sub}

#早晨呼吸 #提神 #鳥叫聲 #拇指琴 #輕音樂 #呼吸練習 #冥想 #晨間冥想 #FeelFul
```

### EN
**Title**
```
{T['en']}
```
**Description**
```
🌅 30 minutes to start the day. No talking — just birdsong and a kalimba.
Golden lights drift in → breathe in (4 s)
The kalimba plays → breathe out (6 s)
Every breath out blooms one flower on the grass. Sit from before dawn until the sun is up.

0:00 How to follow (cues for the first 6 breaths)
1:00 Follow the lights and the kalimba on your own
10:00 Sunrise begins: hum softly "mmm—" as you breathe out (or just breathe out)
20:00 The sun is up, more birds arrive
29:30 Good morning

In 4, out 6 the whole way: a longer out-breath so you don't start the day in a rush. Let the light and the birds do the waking up.
This is not therapy; if you feel dizzy, return to normal breathing.

💬 Leave a number: how many flowers did you bloom this morning? (All the way through is {n})

👉 If this morning helps, subscribe to FeelFul — or send it to a friend whose mornings are always rushed: {sub}

#morningbreathing #birdsong #kalimba #morningmusic #breathwork #meditation #morningmeditation #FeelFul
```

### ES
**Título**
```
{T['es']}
```
**Descripción**
```
🌅 30 minutos para empezar el día. Sin voz: solo pájaros y una kalimba.
Llegan luces doradas → inhala (4 s)
Suena la kalimba → exhala (6 s)
Cada exhalación abre una flor en el césped. Desde antes del amanecer hasta que sale el sol.

0:00 Cómo seguirlo (indicaciones en las primeras 6 respiraciones)
1:00 Sigue las luces y la kalimba por tu cuenta
10:00 Amanece: tararea suave "mmm—" al exhalar (o solo exhala)
20:00 Sale el sol, llegan más pájaros
29:30 Buenos días

No es terapia; si te mareas, vuelve a respirar normal.

💬 Deja un número: ¿cuántas flores abriste esta mañana?

👉 Si esta mañana te ayuda, suscríbete a FeelFul: {sub}

#respiración #mañana #pájaros #kalimba #meditación #FeelFul
```

## 置頂留言建議
中文：留一個數字就好：今天早上你開了幾朵花？🌼
EN: Just leave a number — how many flowers did you bloom this morning? 🌼
"""
open(f"{O}/YouTube標題說明.md", "w").write(md); print("meta ok", O)
