# 一口氣・章魚跳高 收尾：三語 SRT＋YouTube 標題說明
import json, os
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
D = json.load(open(f"{A}/ad/src/levels/onebreath_jump.json")); O = f"{A}/完成檔/onebreath01"; os.makedirs(O, exist_ok=True)
def ts(x): m, s = divmod(x, 60); return f"00:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
for lg, code in (("zh", "zh-TW"), ("en", "en"), ("es", "es")):
    with open(f"{O}/jump.{code}.srt", "w") as f:
        for i, c in enumerate(D["captions"], 1): f.write(f"{i}\n{ts(c['a'])} --> {ts(c['b'])}\n{c[lg]}\n\n")
T = D["titles"]; sub = "https://www.youtube.com/@FeelFul?sub_confirmation=1"
md = f"""# 一口氣・章魚跳高（Shorts，20261112）：YouTube 標題說明
影片：FeelFul-一口氣跳高-中文.mp4／-EN.mp4（{D['total']:.0f} 秒，字幕已燒入；SRT 可上傳給 CC）

### 中文
```
{T['zh']}
```
```
🐙 一口氣能跳多高？吸氣蹲下，吐氣閉著嘴哼「嗯——」，吐幾秒就跳幾公尺。
四隻章魚 5、6、7、8 秒，選一隻跟你差不多的一起跳。不分輸贏，你的高度就是你的分數。
頭暈就停，回到平常呼吸。

💬 留言告訴我們：你跳了幾公尺？
👉 訂閱 FeelFul，下一支換新遊戲：{sub}
#放鬆呼吸 #呼吸練習 #長吐氣 #哼聲呼吸 #章魚 #FeelFul #shorts
```

### EN
```
{T['en']}
```
```
🐙 How high can one breath take you? Breathe in and crouch, then hum “Mmm—” with your mouth closed. Every second out = one meter up.
Four octopuses: 5, 6, 7 and 8 seconds. Pick the one closest to you. No winners — your height is your score.
Feel dizzy? Stop and breathe normally.

💬 Comment: how many meters did you jump?
👉 Subscribe to FeelFul — a new game next time: {sub}
#breathwork #relaxation #humming #octopus #FeelFul #shorts
```

### ES
```
{T['es']}
```
```
🐙 ¿Cuánto saltas en una respiración? Inhala y agáchate, exhala tarareando “Mmm—”. Cada segundo = un metro.
Sin ganadores: tu altura es tu puntaje. Si te mareas, respira normal.
💬 ¿Cuántos metros saltaste?
#respiración #relajación #FeelFul #shorts
```

置頂留言：你跳了幾公尺？我們家 Aire8 只有 5 公尺，但牠很開心 🐙
"""
open(f"{O}/YouTube標題說明.md", "w").write(md); print("ok", O)
