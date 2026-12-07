# 〈猜猜我拼什麼〉收尾：三語 SRT＋YouTube 標題說明（讀 beadguess.json，每集一個資料夾 完成檔/beadguess/epNN）
import json, os
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
D = json.load(open(f"{A}/ad/src/levels/beadguess.json")); ep = D["ep"]; O = f"{A}/完成檔/beadguess/ep{ep:02d}"; os.makedirs(O, exist_ok=True)
def ts(x): m, s = divmod(x, 60); return f"00:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
for lg, code in (("zh", "zh-TW"), ("en", "en"), ("es", "es")):
    with open(f"{O}/beadguess-ep{ep:02d}.{code}.srt", "w") as f:
        for i, c in enumerate(D["captions"], 1): f.write(f"{i}\n{ts(c['a'])} --> {ts(c['b'])}\n{c[lg]}\n\n")
T = D["titles"]; sub = "https://www.youtube.com/@FeelFul?sub_confirmation=1"; ans = D["answer"]
md = f"""# 猜猜我拼什麼 EP{ep}（Shorts）：YouTube 標題說明
影片：FeelFul-猜猜我拼什麼-EP{ep:02d}-中文-20261113.mp4／-EN-（{D['total']:.0f} 秒，字幕已燒入；SRT 三語可另外上傳）
答案：{ans[0]}（說明欄和置頂留言不要寫答案，讓觀眾自己猜）

### 中文
```
{T['zh']}
```
```
🐙 吸 4 秒，挑一種顏色的豆子；吐 6 秒，把它放上拼豆板。
一口氣一種顏色，6 口氣拼完一張圖——你第幾口就猜到了？
跟著 Awaluz7 一起吸、一起吐。不舒服就停，回到平常呼吸。

💬 留言：你第幾口猜到？猜的是什麼？
👉 訂閱 FeelFul：{sub}
#專注呼吸 #呼吸練習 #拼豆 #猜謎 #章魚 #FeelFul #shorts
```

### EN
```
{T['en']}
```
```
🐙 Breathe in for 4: pick a color of beads. Breathe out for 6: place them on the board.
One color per breath, six breaths, one picture — which breath gave it away?
Breathe along with Awaluz7. If anything feels uncomfortable, stop and breathe normally.

💬 Comment: which breath did you guess it on — and what did you guess?
👉 Subscribe to FeelFul: {sub}
#breathing #focus #perlerbeads #puzzle #octopus #FeelFul #shorts
```

### ES
```
{T['es']}
```
```
🐙 Inhala 4: elige un color de cuentas. Exhala 6: colócalas en el tablero.
Un color por respiración, seis respiraciones, un dibujo: ¿en cuál lo adivinaste?
Respira con Awaluz7. Si algo te incomoda, para y respira normal.

💬 Comenta: ¿en qué respiración lo adivinaste?
👉 Suscríbete a FeelFul: {sub}
#respiración #concentración #cuentas #octopus #FeelFul #shorts
```

## 置頂留言建議
中文：只有兩顆黑豆的時候，你猜是什麼？🐙
EN: With just two black beads — what was your first guess? 🐙
"""
open(f"{O}/YouTube標題說明.md", "w").write(md); print("meta ok", O)
