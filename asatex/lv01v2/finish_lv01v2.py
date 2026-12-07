# 〈CalmQuest LV01 2.0〉收尾（2026-11-27）：無聲影片＋配樂（睡前版 -18 LUFS、Short -16）＋三語 SRT（字幕＝畫面字）＋YouTube 標題說明
# 前置：node ~/.cache/crucible/lvrender.mjs <ver> <lang> 完成檔/lv01v2/影片/_silent-<ver>-<lang>.mp4；python3 music/lv01v2_music.py <ver>
import json, os, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O = os.path.normpath(f"{A}/../完成檔/lv01v2/影片")
ES = {"Mind racing at bedtime?": "¿La mente no para antes de dormir?", "Your head is full of tomorrow": "Tu cabeza está llena de mañana",
      "Look up — the sky is empty Let's paint a constellation": "Mira hacia arriba: el cielo está vacío. Pintemos una constelación",
      "Brush dipped in gold": "El pincel se moja en oro", "Brush tip rests — light gathers": "La punta del pincel se detiene: la luz se reúne",
      "Paint the star One worry floats away": "Pinta la estrella: una preocupación se va flotando", "A cloud drifts over…": "Una nube se acerca…",
      "Octopus — done": "Pulpo: terminada", "Sea Turtle — done": "Tortuga marina: terminada", "Whale — done": "Ballena: terminada",
      "A shooting star… Let's paint one more — slowly": "Una estrella fugaz… Pintemos otra, despacio",
      "The constellation is done Good night": "La constelación está lista. Buenas noches", "Now breathe at your own pace": "Ahora respira a tu propio ritmo",
      "Bedtime breathing 4-7-8 IN 4 · HOLD 7 · OUT 8": "Respiración para dormir 4-7-8: inhala 4 · pausa 7 · exhala 8",
      "The full 8 breaths are in the long video": "Las 8 respiraciones completas están en el video largo"}
NAME = {"short": "Short", "main": "4分鐘版", "long": "10分鐘版"}
def ts(x):
    ms = int(round(x * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
import sys
for ver in (sys.argv[1:] or ["short", "main", "long"]):
    caps = {l: json.load(open(f"{O}/_silent-{ver}-{l}.json"))["caps"] for l in ("zh", "en")}
    rows = {"zh-TW": [c[2] for c in caps["zh"]], "en": [c[2] for c in caps["en"]], "es": [ES[c[2]] for c in caps["en"]]}
    for lang, R in rows.items():
        open(f"{O}/FeelFul-CalmQuest-LV01-2.0-星空4-7-8-{NAME[ver]}-{lang}.srt", "w").write("\n".join(f"{k + 1}\n{ts(c[0])} --> {ts(c[1] - .05)}\n{R[k]}\n" for k, c in enumerate(caps["zh"])))
    for lang, tag in (("zh", "中文"), ("en", "EN")):
        out = f"{O}/FeelFul-CalmQuest-LV01-2.0-星空4-7-8-{NAME[ver]}-{tag}-20261127.mp4"
        I = -16 if ver == "short" else -18
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{O}/_silent-{ver}-{lang}.mp4", "-i", f"{O}/_music-{ver}.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                        "-af", f"loudnorm=I={I}:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", out], check=True)
        print("→", out)
open(f"{O}/YouTube標題說明.md", "w").write("""# CalmQuest LV01 2.0 星空 4-7-8 — YouTube 標題說明（2026-11-27，未上傳）

規則：先講困擾 → 用途呼吸＋呼吸法＋情境；三語各 ≤100 字；不宣稱療效。舊版 LV.1 原樣保留，說明欄互相連結。

## 4 分鐘版（主片）
- 中：睡前腦袋停不下來？睡前呼吸 4-7-8｜每吐一口點亮一顆星 畫出章魚座
- EN: Mind racing at bedtime? 4-7-8 Bedtime Breathing | Paint a Star with Every Breath Out
- ES: ¿La mente no para antes de dormir? Respiración 4-7-8 | Pinta una estrella con cada exhalación
- 說明（中）：深夜的屋頂，夜空是空的，腦袋裡塞滿明天的事。跟著章魚 Awaluz7 用 4-7-8 呼吸：吸 4 秒筆刷蘸滿金色、輕輕停 7 秒、吐 8 秒畫出一顆星。8 口氣畫完一個章魚座，腦袋裡的事也一件件飄走。停的時候不用力憋，停不到 7 就停短一點，照自己舒服的速度。今晚吐了幾口氣？留言你的城市說聲晚安。

## 10 分鐘版
- 中：睡前腦袋停不下來？睡前呼吸 4-7-8 十分鐘｜畫三個星座 章魚・海龜・鯨魚
- EN: 10-Minute 4-7-8 Bedtime Breathing | Paint Three Constellations: Octopus, Sea Turtle, Whale
- ES: Respiración 4-7-8 para dormir, 10 minutos | Pinta tres constelaciones: pulpo, tortuga y ballena
- 說明（中）：24 口 4-7-8，畫完章魚座、海龜座、鯨魚座，中間有流星和休息；最後極光掃過，留 30 秒讓你用自己的速度呼吸。

## Short
- 中：睡前腦袋停不下來？試一口 4-7-8 #shorts
- EN: Mind racing at bedtime? Try one 4-7-8 breath #shorts
- ES: ¿La mente no para antes de dormir? Prueba una respiración 4-7-8 #shorts
- 說明：完整 8 口氣在長片（說明欄放 4 分鐘版連結）。
""")
print("→ YouTube標題說明.md")
