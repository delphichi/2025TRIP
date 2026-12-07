# 纏繞畫呼吸 收尾：三語 SRT＋YouTube 標題說明（讀 doodle.json → 完成檔/doodle/epNN）
import json, os, datetime
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
import sys
JN = sys.argv[1] if len(sys.argv) > 1 else "doodle"  # doodle＝EP01、doodle02＝EP02…
D = json.load(open(f"{A}/ad/src/levels/{JN}.json")); ep = D["ep"]; TAG = D.get("tag", ""); O = f"{A}/完成檔/doodle/ep{ep:02d}"; os.makedirs(O, exist_ok=True)
day = datetime.date.today().strftime("%Y%m%d")
def ts(x): m, s = divmod(x, 60); return f"00:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
for lg, code in (("zh", "zh-TW"), ("en", "en"), ("es", "es")):
    with open(f"{O}/doodle-ep{ep:02d}{TAG}.{code}.srt", "w") as f:
        for i, c in enumerate(D["captions"], 1): f.write(f"{i}\n{ts(c['a'])} --> {ts(c['b'])}\n{c[lg]}\n\n")
T = D["titles"]; sub = "https://www.youtube.com/@FeelFul?sub_confirmation=1"
NM = D.get("name", ["愛心", "Heart", "Corazón"]); IO = D.get("inout", [4, 6])
md = f"""# 吐一口氣畫一筆 EP{ep} {NM[0]}（Shorts）：YouTube 標題說明
影片：FeelFul-纏繞畫呼吸-EP{ep:02d}-中文-{day}.mp4／-EN-（{D['total']:.0f} 秒，配樂：{D.get('music','原創')}，字幕已燒入；SRT 三語可另外上傳）

### 中文
```
{T['zh']}
```
```
🐙 吸 {IO[0]} 秒，紙上浮出一條虛線；吐 {IO[1]} 秒，小章魚走過去，線就變成墨水。
拿一張紙、一支筆，跟 Awaluz7 一起畫一張纏繞畫{NM[0]}——一口氣一筆。
不舒服就停，回到平常呼吸。

💬 留言：畫好了嗎？你填了什麼紋路？
👉 訂閱 FeelFul：{sub}
#放鬆呼吸 #呼吸練習 #纏繞畫 #禪繞 #畫畫 #章魚 #FeelFul #shorts
```

### EN
```
{T['en']}
```
```
🐙 Breathe in for {IO[0]}: a dotted line appears. Breathe out for {IO[1]}: a tiny octopus walks it into ink.
Grab a pen and paper and doodle a {NM[1].lower()} with Awaluz7 — one breath, one line.
If anything feels uncomfortable, stop and breathe normally.

💬 Comment: which patterns did you use?
👉 Subscribe to FeelFul: {sub}
#breathing #relax #doodle #drawing #octopus #FeelFul #shorts
```

### ES
```
{T['es']}
```
```
🐙 Inhala {IO[0]}: aparece una línea punteada. Exhala {IO[1]}: un pulpito la recorre y se vuelve tinta.
Toma papel y lápiz y dibuja: {NM[2].lower()}, con Awaluz7: una respiración, una línea.
Si algo te incomoda, para y respira normal.

💬 Comenta: ¿qué patrones usaste?
👉 Suscríbete a FeelFul: {sub}
#respiración #relajación #doodle #dibujo #pulpo #FeelFul #shorts
```

## 置頂留言建議
中文：你一口氣畫得完一個螺旋嗎？🐙
EN: Can you finish one spiral in a single breath out? 🐙

（英文避用 Zentangle 商標，一律寫 doodle）
"""
if D.get("long"):
    md = md.replace("（Shorts）", "（長片 16:9）").replace(" #shorts", "").replace(f"EP{ep:02d}-中文-", f"EP{ep:02d}-長版-中文-").replace(f"EP{ep:02d}-EN-", f"EP{ep:02d}-長版-EN-").replace("-EN-（", "-長版-EN-（")
open(f"{O}/YouTube標題說明{TAG}.md", "w").write(md); print("meta ok", O, day)
