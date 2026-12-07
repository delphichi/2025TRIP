# EP8 收尾：三語 SRT＋YouTube 標題說明＋（渲染完）拼接字幕片段與全片、配音訊、出預覽。
# 用法：python3 finish08.py meta      → SRT＋標題說明
#       python3 finish08.py splice S   → S＝scratchpad（l8-bare.mp4、l8-Lagoon08*-a/b.mp4、l8-full.wav）
import json, os, sys, subprocess
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
D = json.load(open(f"{A}/ad/src/levels/lagoon08.json")); O = f"{A}/完成檔/lagoon08"; os.makedirs(O, exist_ok=True)
DATE = "20261110"; NAME = {"zh": f"FeelFul-睡前呼吸-螢光湖-30分鐘-中文-{DATE}.mp4", "en": f"FeelFul-睡前呼吸-螢光湖-30分鐘-EN-{DATE}.mp4"}
def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
def meta():
    for lg, code in (("zh", "zh-TW"), ("en", "en"), ("es", "es")):
        caps = sorted(D["captions"], key=lambda c: c["a"])
        with open(f"{O}/lagoon08.{code}.srt", "w") as f:
            for i, c in enumerate(caps, 1): f.write(f"{i}\n{ts(c['a'])} --> {ts(c['b'])}\n{c[lg]}\n\n")
    T = D["titles"]; sub = "https://www.youtube.com/@FeelFul?sub_confirmation=1"
    md = f"""# 螢光湖・睡前呼吸 30 分鐘：YouTube 標題說明（EP8，{DATE}）

封面：封面-中文.png／封面-EN.png　字幕：lagoon08.zh-TW.srt／.en.srt／.es.srt（中文版影片已燒字幕，SRT 仍可上傳給 CC）

### 中文
**標題**
```
{T['zh']}
```
**說明**
```
🌙 睡前 30 分鐘，沒有口令，只有光和頌缽。
洞頂的螢火蟲亮起來 → 吸氣（4 秒）
缽聲響起、小船輕輕一晃 → 吐氣（6 秒）
每吐一口氣，湖面就多一盞小燈。數著數著，就睡著了。

0:00 怎麼跟（前 6 口有吸氣／吐氣提示）
1:00 自己跟著光和缽聲
10:00 吐氣慢慢拉長到 8 秒
20:00 提示漸漸變淡，你可以放手了
29:00 還醒著嗎？

🧠 為什麼吐氣要比吸氣長？吸氣時心跳會稍微變快、吐氣時變慢（呼吸性竇性心律不整），所以把吐氣拉長，身體比較容易往「休息」那一邊走。這支影片不是治療；如果頭暈或不舒服，就恢復自然呼吸。

💬 還醒著的話，留一個數字：你數到第幾盞燈？

👉 如果這段安靜對你有幫助，訂閱 FeelFul，或把它傳給一個最近很累的朋友：{sub}

#睡前呼吸 #助眠 #頌缽 #呼吸練習 #放鬆 #失眠 #冥想 #FeelFul
```

### EN
**Title**
```
{T['en']}
```
**Description**
```
🌙 30 minutes before sleep. No talking — just light and a singing bowl.
The glowworms on the cave ceiling brighten → breathe in (4 s)
The bowl rings and the little boat rocks → breathe out (6 s)
Every breath out sets one more lantern on the lake. Count them, and drift off.

0:00 How to follow (cues for the first 6 breaths)
1:00 Follow the light and the bowl on your own
10:00 The out-breath slowly stretches to 8 s
20:00 The cues fade — you can let go
29:00 Still awake?

🧠 Why a longer out-breath? Your heart rate rises a little as you breathe in and slows as you breathe out (respiratory sinus arrhythmia), so lengthening the exhale nudges the body toward rest. This is not therapy; if you feel dizzy, return to normal breathing.

💬 Still awake? Leave a number: how many lanterns did you count?

👉 If this quiet helps, subscribe to FeelFul — or send it to a friend who's been tired lately: {sub}

#sleep #breathing #singingbowl #relaxation #insomnia #meditation #FeelFul
```

### ES
**Título**
```
{T['es']}
```
**Descripción**
```
🌙 30 minutos antes de dormir. Sin voz: solo luz y un cuenco tibetano.
Las luciérnagas del techo de la cueva se encienden → inhala (4 s)
Suena el cuenco y la barquita se mece → exhala (6 s)
Cada exhalación deja una linterna más sobre el lago. Cuéntalas y duérmete.

0:00 Cómo seguirlo (indicaciones en las primeras 6 respiraciones)
1:00 Sigue la luz y el cuenco por tu cuenta
10:00 La exhalación se alarga poco a poco hasta 8 s
20:00 Las indicaciones se desvanecen: puedes soltar
29:00 ¿Sigues despierto?

👉 Si esta calma te ayuda, suscríbete a FeelFul o compártelo con alguien que esté cansado: {sub}

#dormir #respiración #cuencotibetano #relajación #insomnio #meditación #FeelFul
```

## 置頂留言建議
中文：還醒著的話，留一個數字就好：你數到第幾盞燈？🕯️
EN: Still awake? Just leave a number — how many lanterns did you count? 🕯️
"""
    open(f"{O}/YouTube標題說明.md", "w").write(md); print("meta ok")
def sh(c): subprocess.run(c, check=True)
def splice(S):
    for lg, comp in (("zh", "Lagoon08"), ("en", "Lagoon08EN")):
        lst = f"{S}/l8-{lg}-list.txt"
        # 0–72s 字幕片段｜72–1738s 無字幕｜1738–1762s 字幕片段｜1762s–結尾 無字幕
        parts = [(f"{S}/l8-{comp}-a.mp4", 0, 72), (f"{S}/l8-bare.mp4", 72, 1738), (f"{S}/l8-{comp}-b.mp4", 0, 24), (f"{S}/l8-bare.mp4", 1762, None)]
        seg = []
        for j, (f, a, b) in enumerate(parts):
            o = f"{S}/l8-{lg}-p{j}.mp4"
            sh(["ffmpeg", "-v", "error", "-y", "-i", f, "-ss", str(a)] + (["-to", str(b)] if b else []) + ["-an", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-r", "30", o])
            seg.append(o)
        open(lst, "w").write("".join(f"file '{p}'\n" for p in seg))
        out = f"{O}/{NAME[lg]}"
        sh(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-i", f"{S}/l8-full.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out])
        print("→", out)
if __name__ == "__main__":
    meta() if sys.argv[1] == "meta" else splice(sys.argv[2])
