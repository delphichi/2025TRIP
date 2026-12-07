# EP10 收尾：三語 SRT＋YouTube 標題說明（python3 finish10.py）
import json, os
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
D = json.load(open(f"{A}/ad/src/levels/nerve10.json")); O = f"{A}/完成檔/nerve10"; os.makedirs(O, exist_ok=True)
def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
for lg, code in (("zh", "zh-TW"), ("en", "en"), ("es", "es")):
    with open(f"{O}/nerve10.{code}.srt", "w") as f:
        for i, c in enumerate(sorted(D["captions"], key=lambda c: c["a"]), 1): f.write(f"{i}\n{ts(c['a'])} --> {ts(c['b'])}\n{c[lg]}\n\n")
T = D["titles"]; sub = "https://www.youtube.com/@FeelFul?sub_confirmation=1"
SRC = "Balban, Spiegel, Huberman et al. (2023), Cell Reports Medicine — \"Brief structured respiration practices enhance mood and reduce physiological arousal\""
md = f"""# 章魚一家・自律神經呼吸 15 分鐘：YouTube 標題說明（EP10，20261112）

封面：封面-中文.png／封面-EN.png　字幕：nerve10.zh-TW.srt／.en.srt／.es.srt（影片已燒字幕，SRT 仍可上傳給 CC）
建議發片：週日冥想長片（發片日曆 11/16「冥想 1」），晚上發。

### 中文
**標題**
```
{T['zh']}
```
**說明**
```
🐙 身體一直繃著、肩膀放不下的時候，跟章魚一家一起慢下來。15 分鐘，沒有口令。

0:00 循環嘆息（生理嘆息）：鼻子吸 → 再補吸一小口 → 嘴巴長長吐
5:40 吸 4 秒、吐 6 秒：家人一個個游過來，跟上你的節奏
10:40 吸 4 秒、吐 8 秒：全家同一口氣，一起漂起來
14:20 自由呼吸

右上角「同步 N/4」：家人每對上一次拍子就亮一顆。
聽得到的同步：每位家人吐氣時有自己的音（C、E、G），全家對上拍時，四個音會一起響成一個和弦。

📖 循環嘆息的研究：{SRC}
這支影片不是治療；如果頭暈或不舒服，就恢復平常的呼吸。有自律神經失調的症狀，請看醫師。

💬 留言告訴我們：今天你身體哪裡最緊？

👉 如果這段對你有幫助，訂閱 FeelFul，或傳給一個最近很緊繃的家人：{sub}

#自律神經 #生理嘆息 #呼吸練習 #放鬆 #冥想 #睡前放鬆 #章魚 #FeelFul
```

### EN
**Title**
```
{T['en']}
```
**Description**
```
🐙 When your body has been tense all day, slow down with an octopus family. 15 minutes, no talking.

0:00 Cyclic sigh (physiological sigh): in through the nose → sip a little more → long breath out
5:40 In for 4, out for 6: the family swims over one by one and falls into your rhythm
10:40 In for 4, out for 8: the whole family breathes as one and floats up
14:20 Free breathing

Top right "IN SYNC N/4": one light for each family member breathing with you.
You can hear it too: each family member has their own note (C, E, G) on the out-breath — when everyone is in sync, the notes ring together as one chord.

📖 Research on cyclic sighing: {SRC}
This is not therapy; if you feel dizzy, return to normal breathing. If you have symptoms of a nervous system condition, please see a doctor.

💬 Tell us: where in your body felt tightest today?

👉 If this helps, subscribe to FeelFul — or send it to someone in your family who's been tense lately: {sub}

#nervoussystem #physiologicalsigh #breathwork #calm #meditation #relaxation #octopus #FeelFul
```

### ES
**Título**
```
{T['es']}
```
**Descripción**
```
🐙 Cuando tu cuerpo lleva todo el día tenso, baja el ritmo con una familia de pulpos. 15 minutos, sin voz.

0:00 Suspiro cíclico: inhala por la nariz → un poquito más → exhala largo
5:40 Inhala 4, exhala 6: la familia llega y sigue tu ritmo
10:40 Inhala 4, exhala 8: toda la familia respira junta
14:20 Respiración libre

📖 Estudio: {SRC}
No es terapia; si te mareas, vuelve a respirar normal.

💬 Cuéntanos: ¿qué parte de tu cuerpo estaba más tensa hoy?

👉 Si te ayuda, suscríbete a FeelFul: {sub}

#sistemanervioso #respiración #relajación #meditación #FeelFul
```

## 置頂留言建議
中文：今天你身體哪裡最緊？肩膀、下巴、還是肚子？🐙
EN: Where did you feel it most today — shoulders, jaw, or stomach? 🐙
"""
open(f"{O}/YouTube標題說明.md", "w").write(md); print("meta ok", O)
