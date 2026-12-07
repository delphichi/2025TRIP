# 〈你正在吸收什麼，就正在走向什麼〉收尾：三語 SRT＋YouTube 標題說明（讀 flowerpath.json）
import json, os
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
D = json.load(open(f"{A}/ad/src/levels/flowerpath.json")); O = f"{A}/完成檔/flowerpath"; os.makedirs(O, exist_ok=True)
def ts(x): m, s = divmod(x, 60); return f"00:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
for lg, code in (("zh", "zh-TW"), ("en", "en"), ("es", "es")):
    with open(f"{O}/flowerpath.{code}.srt", "w") as f:
        for i, c in enumerate(D["captions"], 1): f.write(f"{i}\n{ts(c['a'])} --> {ts(c['b'])}\n{c[lg]}\n\n")
T = D["titles"]; sub = "https://www.youtube.com/@FeelFul?sub_confirmation=1"
md = f"""# 走上人生的花路（Shorts，20261113）：YouTube 標題說明
影片：FeelFul-走上人生的花路-中文-20261113.mp4／-EN-20261113.mp4（{D['total']:.0f} 秒，字幕已燒入；SRT 三語可另外上傳）
概念：人生不只要管理時間，更要管理進入大腦的刺激（INPUT → AWARENESS → CHOICE → ACTION）。呼吸 CHARGE 吸 4／FOCUS 停 2／RELEASE 吐 6。

### 中文
```
{T['zh']}
```
```
🐙 同一個 Awaluz7，同一個房間。
手機叮、新聞一直跑，停住的兩秒，觸手已經伸向「買進」……
直到它停下來問自己：我現在聽見的是什麼？這些聲音與畫面，正在把我帶向哪裡？

跟著吸 4 秒、停 2 秒、吐 6 秒。停的那兩秒，就是察覺和選擇的時間。
停氣只停 2 秒，不舒服就停，回到平常呼吸。

💬 如果你的人生是一座花園，你今天正在讓什麼進入這座花園？留言告訴我們。
👉 訂閱 FeelFul：{sub}
FeelFul · 給自己一分鐘，好好呼吸
#靜心呼吸 #呼吸練習 #察覺 #習慣 #章魚 #FeelFul #shorts
```

### EN
```
{T['en']}
```
```
🐙 Same Awaluz7, same room.
Ding, ding, the news keeps running — and in the 2-second pause, a tentacle is already on BUY…
Until it stops and asks: What am I hearing? Where are these sounds and sights taking me?

Breathe with us: in for 4, hold for 2, out for 6. The 2-second hold is your moment to notice and choose.
Keep the hold short and easy; if you feel uncomfortable, stop and breathe normally.

💬 If your life were a garden, what are you letting in today? Tell us in the comments.
👉 Subscribe to FeelFul: {sub}
FeelFul · Give yourself one minute to breathe
#calmbreathing #breathwork #mindfulness #habits #octopus #FeelFul #shorts
```

### ES
```
{T['es']}
```
```
🐙 El mismo Awaluz7, la misma habitación.
Din, din, las noticias no paran… hasta que se detiene y se pregunta: ¿adónde me llevan estos sonidos e imágenes?

Respira con nosotros: inhala 4, pausa 2, exhala 6. La pausa es tu momento para observar y elegir.
Si te sientes incómodo, vuelve a respirar normal.

💬 Si tu vida fuera un jardín, ¿qué dejas entrar hoy?
👉 Suscríbete a FeelFul: {sub}
#respiración #calma #hábitos #pulpo #FeelFul #shorts
```

## 置頂留言建議
中文：如果你的人生是一座花園，你今天讓什麼進來了？我先：早上的咖啡機聲 ☕🐙
EN: If your life were a garden, what did you let in today? Mine: the coffee machine at sunrise ☕🐙
"""
open(f"{O}/YouTube標題說明.md", "w").write(md); print("meta ok", O)
