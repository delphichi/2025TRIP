# 〈拾光〉收尾：三語 SRT（從時間表＋配音秒數）＋ YouTube 標題說明 ＋ 影音合併（配音全部通過才出 v1）
# 用法：python3 finish.py 畫面.mp4
import json, os, subprocess, sys
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"; OUT = f"{A}/完成檔/拾光"; os.makedirs(OUT, exist_ok=True)
TL = json.load(open(f"{A}/lightcity/timeline.json"))
rows = {r["id"]: r for r in json.load(open(f"{A}/ad/public/feelful/lightcity/lines.json"))}
bad = [i for i, r in rows.items() if r["status"] != "通過"]
EN = {"l01": "One day, the sun stopped rising.", "l02": "In the city under the sea, every color disappeared.", "l03": "Only two little friends remained, carrying a lantern that was almost out.",
      "l04": "Look — in the crack of the wall, a tiny bit of light.", "l05": "Breathe in with them. Gather the light.", "l06": "Breathe out. The lantern glows a little brighter.",
      "l07": "There's more, on the street corner.", "l08": "One more breath in… and slowly out.", "l09": "Now, one last breath in.",
      "l10": "Open the lantern. A long, long breath out — send the light back to the sky.", "l11": "Wherever the light touches, the city wakes up.",
      "l12": "The light never disappeared. We just forgot how to see it.", "l13": "Give yourself a minute. Breathe well."}
ES = {"l01": "Un día, el sol dejó de salir.", "l02": "En la ciudad bajo el mar, todos los colores desaparecieron.", "l03": "Solo quedaron dos pequeños amigos, con un farol casi apagado.",
      "l04": "Mira: en la grieta del muro, un poquito de luz.", "l05": "Inhala con ellos. Recoge la luz.", "l06": "Exhala. El farol brilla un poco más.",
      "l07": "Hay más, en la esquina.", "l08": "Otra vez inhala… y exhala despacio.", "l09": "Ahora, una última inhalación.",
      "l10": "Abre el farol. Una exhalación larga, larga: devuelve la luz al cielo.", "l11": "Donde la luz toca, la ciudad despierta.",
      "l12": "La luz nunca desapareció. Solo olvidamos cómo verla.", "l13": "Regálate un minuto. Respira bien."}
ts = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
for lang, tr in (("zh-Hant", None), ("en", EN), ("es", ES)):
    out = [f"{n}\n{ts(v['t'])} --> {ts(v['t'] + rows[v['id']]['duration'] + 0.4)}\n{tr[v['id']] if tr else v['say']}\n" for n, v in enumerate(TL["vo"], 1)]
    open(f"{OUT}/拾光-字幕-{lang}.srt", "w").write("\n".join(out))
open(f"{OUT}/YouTube標題說明.md", "w").write("""# YouTube 標題說明 —〈拾光〉

## 中文
**標題**：太陽不再升起的海底城｜跟著吸一口氣，把光收進燈籠 🏮 4-6 呼吸 · FeelFul
**說明**：
有一天，太陽不再升起，海底城的顏色全都不見了。
Awaluz7 和小花枝提著一盞快熄滅的燈籠，在牆縫和街角找到一點點光。
跟著他們：吸氣 4 秒把光收進燈籠，吐氣 6 秒讓燈籠亮起來。
最後一口長長的吐氣，把光送回天上——光照到哪裡，哪裡就醒過來。

光從來沒有消失，只是我們忘了怎麼看見它。
留言告訴我：今天，你在哪裡看見了一點光？✨
給自己一分鐘，好好呼吸。
#呼吸練習 #睡前故事 #深呼吸 #FeelFul

## English
**Title**: The Sun Stopped Rising Under the Sea | Breathe In to Gather the Light 🏮 4-6 Breathing Story · FeelFul
**Description**: One day the sun stopped rising, and every color in the city under the sea disappeared. Awaluz7 and a little squid friend carry a fading lantern and find tiny lights in a cracked wall and on a street corner. Breathe in for 4 to gather the light, breathe out for 6 to make the lantern glow — then one long breath out sends the light back to the sky.
The light never disappeared. We just forgot how to see it. Where did you see a little light today? ✨
Give yourself a minute. Breathe well.
#breathing #bedtimestory #calm #FeelFul
""")
name = f"拾光-3D海底城-中文-{'預覽-配音待審' if bad else 'v1'}.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", sys.argv[1], "-i", f"{A}/lightcity/audio.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                "-af", "loudnorm=I=-16:TP=-1.5", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-shortest", "-movflags", "+faststart", f"{OUT}/{name}"], check=True)
print("→", f"{OUT}/{name}")
