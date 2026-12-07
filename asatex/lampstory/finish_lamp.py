# 〈燈泡回燈塔〉收尾：三語 SRT＋YouTube 標題說明（讀 lampstory.json）
import json, os
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
D = json.load(open(f"{A}/ad/src/levels/lampstory.json")); O = f"{A}/完成檔/lampstory"; os.makedirs(O, exist_ok=True)
def ts(x): m, s = divmod(x, 60); return f"00:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
for lg, code in (("zh", "zh-TW"), ("en", "en"), ("es", "es")):
    with open(f"{O}/lampstory.{code}.srt", "w") as f:
        for i, c in enumerate(D["captions"], 1): f.write(f"{i}\n{ts(c['a'])} --> {ts(c['b'])}\n{c[lg]}\n\n")
T = D["titles"]; sub = "https://www.youtube.com/@FeelFul?sub_confirmation=1"
md = f"""# 章魚故事・燈泡回燈塔（Shorts，20261113）：YouTube 標題說明
影片：FeelFul-燈泡回燈塔-中文-20261113.mp4／-EN-20261113.mp4（{D['total']:.0f} 秒，字幕已燒入；SRT 三語可另外上傳）
結構：3 秒規則／5 秒目標／20 秒伏筆／60 秒伏筆回收（腳本心法 3-5-20-60）；第一支用招牌吸／吐聲的片。

### 中文
```
{T['zh']}
```
```
🐙 這片海裡，吐一口氣，泡泡就能把東西托起來——吐多久，托多久。
燈塔的燈泡掉進深溝，Awaluz7 一口氣只有 3 秒……最後全家勾起觸手，一起吸 4 秒、吐 8 秒。
片尾跟著章魚一家吸 4、吐 8 一次。頭暈就停，回到平常呼吸。

💬 留言告訴我們：你一口氣吐了幾秒？
👉 訂閱 FeelFul：{sub}
#放鬆呼吸 #長吐氣 #呼吸練習 #睡前 #章魚 #FeelFul #shorts
```

### EN
```
{T['en']}
```
```
🐙 In this sea, one breath out lifts things up — the longer you breathe out, the longer it floats.
The lighthouse lamp fell into a deep trench, and Awaluz7's breath lasts only 3 seconds… until the whole family links tentacles: in for 4, out for 8, together.
At the end, breathe in for 4 and out for 8 with them. If you feel dizzy, stop and breathe normally.

💬 Comment: how many seconds did you breathe out?
👉 Subscribe to FeelFul: {sub}
#breathwork #relaxation #longexhale #bedtime #octopus #FeelFul #shorts
```

### ES
```
{T['es']}
```
```
🐙 En este mar, una exhalación levanta las cosas: cuanto más larga, más tiempo flota.
La bombilla del faro cayó a una fosa y Awaluz7 solo exhala 3 segundos… hasta que toda la familia se toma de los tentáculos: inhalan 4, exhalan 8, juntos.
Al final, respira con ellos: inhala 4, exhala 8. Si te mareas, vuelve a respirar normal.

💬 Comenta: ¿cuántos segundos exhalaste?
👉 Suscríbete a FeelFul: {sub}
#respiración #relajación #pulpo #FeelFul #shorts
```

## 置頂留言建議
中文：你一口氣吐了幾秒？我們家 Awaluz7 只有 3 秒 🐙
EN: How many seconds did you breathe out? Awaluz7 only manages 3 🐙
"""
open(f"{O}/YouTube標題說明.md", "w").write(md); print("meta ok", O)
