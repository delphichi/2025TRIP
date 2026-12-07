# 一口氣・翻牌／記憶力 收尾：python3 finish_turns.py cards|memory → 三語 SRT＋YouTube 標題說明
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H); G = sys.argv[1]
D = json.load(open(f"{A}/ad/src/levels/onebreath_{G}.json")); O = f"{A}/完成檔/" + {"cards": "onebreath03", "memory": "onebreath04"}[G]; os.makedirs(O, exist_ok=True)
def ts(x): m, s = divmod(x, 60); return f"00:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
for lg, code in (("zh", "zh-TW"), ("en", "en"), ("es", "es")):
    with open(f"{O}/{G}.{code}.srt", "w") as f:
        for i, c in enumerate(D["captions"], 1): f.write(f"{i}\n{ts(c['a'])} --> {ts(c['b'])}\n{c[lg]}\n\n")
T = D["titles"]; sub = "https://www.youtube.com/@FeelFul?sub_confirmation=1"
if G == "cards":
    name = "翻牌比賽"; zh = "🐙 吸氣 4 秒記住牌，吐氣時牌蓋回去，每 1 秒配一對。Calmar4 吐 3 秒、Awaluz7 吐 5 秒，輪流玩。"
    en = "🐙 Breathe in for 4 and remember the cards. Breathe out: they flip back, and you match one pair per second. Calmar4 breathes out for 3, Awaluz7 for 5 — they take turns."
    ask_zh, ask_en, pin = "你一口氣配幾對？", "How many pairs did you get in one breath?", "你一口氣配幾對？Calmar4 說記得住、也要吐得慢 🐙"
    src = ""
else:
    name = "記憶力比賽"; zh = "🐙 黑猩猩 Ayumu 看一眼就記得住數字位置，章魚一家呢？吸氣 4 秒記住 1→5 在哪，吐氣時數字蓋起來，每 1 秒按一個。"
    en = "🐙 Ayumu the chimpanzee can remember where numbers were after one glance. Can the octopus family? Breathe in for 4 and remember where 1→5 are. Breathe out: tap one per second."
    ask_zh, ask_en, pin = "你一口氣記住幾個？", "How many did you remember in one breath?", "你一口氣記住幾個？Calmar4 記到 3，再一口氣就全對 🐙"
    src = "\n📖 Inoue, S. & Matsuzawa, T. (2007). Working memory of numerals in chimpanzees. Current Biology 17(23)."
md = f"""# 一口氣・章魚{name}（Shorts，20261112）：YouTube 標題說明
影片：FeelFul-一口氣{name}-中文.mp4／-EN.mp4（{D['total']:.0f} 秒，字幕已燒入）

### 中文
```
{T['zh']}
```
```
{zh}
吐短的也做得完，只是多呼吸幾次。頭暈就停，回到平常呼吸。{src}

💬 留言告訴我們：{ask_zh}
👉 訂閱 FeelFul：{sub}
#放鬆呼吸 #呼吸練習 #長吐氣 #章魚 #FeelFul #shorts
```

### EN
```
{T['en']}
```
```
{en}
Short breaths finish too, just with a few more of them. Feel dizzy? Stop and breathe normally.{src}

💬 Comment: {ask_en}
👉 Subscribe to FeelFul: {sub}
#breathwork #relaxation #octopus #FeelFul #shorts
```

### ES
```
{T['es']}
```
```
🐙 Inhala 4 segundos para recordar, exhala: uno por segundo. Si te mareas, respira normal.{src}
#respiración #relajación #FeelFul #shorts
```

置頂留言：{pin}
"""
open(f"{O}/YouTube標題說明.md", "w").write(md); print("ok", O)
