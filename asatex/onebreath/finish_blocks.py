# 一口氣・方塊拼圖 收尾：三語 SRT＋YouTube 標題說明
import json, os
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
D = json.load(open(f"{A}/ad/src/levels/onebreath_blocks.json")); O = f"{A}/完成檔/onebreath02"; os.makedirs(O, exist_ok=True)
def ts(x): m, s = divmod(x, 60); return f"00:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
for lg, code in (("zh", "zh-TW"), ("en", "en"), ("es", "es")):
    with open(f"{O}/blocks.{code}.srt", "w") as f:
        for i, c in enumerate(D["captions"], 1): f.write(f"{i}\n{ts(c['a'])} --> {ts(c['b'])}\n{c[lg]}\n\n")
T = D["titles"]; sub = "https://www.youtube.com/@FeelFul?sub_confirmation=1"
md = f"""# 一口氣・章魚方塊拼圖（Shorts，20261112）：YouTube 標題說明
影片：FeelFul-一口氣方塊拼圖-中文.mp4／-EN.mp4（{D['total']:.0f} 秒，字幕已燒入）

### 中文
```
{T['zh']}
```
```
🐙 吸氣看「下一塊」，吐氣每 1 秒放一塊。Calmar4 吐 3 秒、Awaluz7 吐 5 秒，輪流拼。
吐短的也拼得完，只是多呼吸幾次。頭暈就停，回到平常呼吸。

💬 留言告訴我們：你一口氣吐幾秒？
👉 訂閱 FeelFul：{sub}
#放鬆呼吸 #呼吸練習 #長吐氣 #章魚 #FeelFul #shorts
```

### EN
```
{T['en']}
```
```
🐙 Breathe in and look at the next block. Breathe out: one block for every second. Calmar4 breathes out for 3, Awaluz7 for 5 — they take turns.
Short breaths finish too, just with a few more of them. Feel dizzy? Stop and breathe normally.

💬 Comment: how many seconds can you breathe out?
👉 Subscribe to FeelFul: {sub}
#breathwork #relaxation #octopus #FeelFul #shorts
```

### ES
```
{T['es']}
```
```
🐙 Inhala y mira el siguiente bloque. Exhala: un bloque por segundo. Si te mareas, respira normal.
#respiración #relajación #FeelFul #shorts
```

置頂留言：你一口氣吐幾秒？Calmar4 說 3 秒也很好 🐙
"""
open(f"{O}/YouTube標題說明.md", "w").write(md); print("ok", O)
