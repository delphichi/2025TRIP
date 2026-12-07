# 〈章魚漫遊・台北 01 龍山寺 Short〉收尾（2026-11-27）：無聲影片＋配樂（loudnorm -16 LUFS）＋三語 SRT（字幕＝畫面字）＋YouTube 標題說明
# 前置：node ~/.cache/crucible/lsrender.mjs zh|en 完成檔/stampbook/longshan-short/_silent-{zh,en}.mp4；python3 music/roam_taipei_longshan_music.py
import json, os, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O = os.path.normpath(f"{A}/../完成檔/stampbook/longshan-short")
ES = ["En el templo Longshan, cada exhalación enciende un farol", "Enciende los 8 antes de la campana de la mañana y el sello es tuyo",
      "El gato del templo también respira… exhalar juntos = doble luz", "Camina conmigo: inhala 4 pasos, exhala 6",
      "Faltan 2 faroles y solo queda una respiración", "Exhalemos juntos—", "Suena la campana de la mañana",
      "Gracias por respirar conmigo", "Próxima parada: Casa Roja de Ximen"]
def ts(x):
    ms = int(round(x * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
caps = {l: json.load(open(f"{O}/_silent-{l}.caps.json"))["caps"] for l in ("zh", "en")}
assert len(caps["zh"]) == len(ES)
for lang, rows in (("zh-TW", [c[2] for c in caps["zh"]]), ("en", [c[2] for c in caps["en"]]), ("es", ES)):
    open(f"{O}/FeelFul-章魚漫遊-台北01-龍山寺-Short-{lang}.srt", "w").write("\n".join(f"{k + 1}\n{ts(c[0])} --> {ts(c[1] - .05)}\n{rows[k]}\n" for k, c in enumerate(caps["zh"])))
for lang, tag in (("zh", "中文"), ("en", "EN")):
    out = f"{O}/FeelFul-章魚漫遊-台北01-龍山寺-Short-{tag}-20261127.mp4"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{O}/_silent-{lang}.mp4", "-i", f"{O}/_music.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", out], check=True)
    print("→", out)
open(f"{O}/YouTube標題說明.md", "w").write("""# 章魚漫遊・台北 01 龍山寺 Short — YouTube 標題說明（2026-11-27，未上傳）

規則：先講困擾 → 用途呼吸＋呼吸法＋情境；三語各 ≤100 字。

## 中文
- 標題：早上醒來腦袋還沒開機？晨間走路呼吸 吸4步吐6步｜龍山寺點燈 #shorts
- 說明：清晨的龍山寺，每吐一口氣就亮一盞燈籠。跟著章魚 Awaluz7 原地走，吸氣 4 步、吐氣 6 步，晨鐘響之前把 8 盞燈點亮。最後一口，記得跟廟貓一起吐。
  章魚漫遊・台北一日集郵：6 站 6 枚郵票，下一站西門紅樓。留言你的城市，說不定下一本郵冊就是你家。

## English
- Title: Foggy brain in the morning? Walking breath, in 4 steps out 6 | Light the lanterns at Longshan Temple #shorts
- Description: At Longshan Temple at dawn, every breath out lights a lantern. Walk in place with Awaluz7 the octopus — in for 4 steps, out for 6 — and light all 8 before the morning bell. On the last breath, breathe out together with the temple cat.
  Octopus Roam · Taipei stamp book: 6 stops, 6 stamps. Next stop: Ximen Red House. Comment your city — the next stamp book might be yours.

## Español
- Título: ¿Mente dormida por la mañana? Respiración caminando, inhala 4 pasos exhala 6 | Faroles en Longshan #shorts
- Descripción: Al amanecer en el templo Longshan, cada exhalación enciende un farol. Camina en tu lugar con Awaluz7 el pulpo — inhala 4 pasos, exhala 6 — y enciende los 8 antes de la campana. En la última respiración, exhala junto al gato del templo.
  Octopus Roam · Álbum de Taipéi: 6 paradas, 6 sellos. Próxima parada: Casa Roja de Ximen. Comenta tu ciudad: el próximo álbum podría ser el tuyo.
""")
print("→ YouTube標題說明.md")
