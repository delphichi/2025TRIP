# 〈章魚漫遊・台北 02 西門紅樓 Short〉收尾（2026-11-27）：無聲影片＋配樂（loudnorm -16 LUFS）＋三語 SRT（字幕＝畫面字）＋YouTube 標題說明
# 前置：PAGE=ximen_video.html node ~/.cache/crucible/lsrender.mjs zh|en 完成檔/stampbook/ximen-short/_silent-{zh,en}.mp4；python3 music/roam_taipei_ximen_music.py
import json, os, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O = os.path.normpath(f"{A}/../完成檔/stampbook/ximen-short")
ES = ["En la Casa Roja de Ximen, cada exhalación sopla una burbuja", "Rodea los 8 lados de la torre antes del mediodía y el sello es tuyo",
      "El cartel del puesto de burbujas dice… exhala más lento = burbuja más grande", "Camina conmigo: inhala 4 pasos, exhala 6",
      "Faltan 2 lados y solo queda una respiración", "Lento… largo… exhala…", "Es mediodía",
      "Gracias por respirar despacio conmigo", "Próxima parada: Salón Conmemorativo de Chiang Kai-shek"]
def ts(x):
    ms = int(round(x * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
caps = {l: json.load(open(f"{O}/_silent-{l}.caps.json"))["caps"] for l in ("zh", "en")}
assert len(caps["zh"]) == len(ES)
for lang, rows in (("zh-TW", [c[2] for c in caps["zh"]]), ("en", [c[2] for c in caps["en"]]), ("es", ES)):
    open(f"{O}/FeelFul-章魚漫遊-台北02-西門紅樓-Short-{lang}.srt", "w").write("\n".join(f"{k + 1}\n{ts(c[0])} --> {ts(c[1] - .05)}\n{rows[k]}\n" for k, c in enumerate(caps["zh"])))
for lang, tag in (("zh", "中文"), ("en", "EN")):
    out = f"{O}/FeelFul-章魚漫遊-台北02-西門紅樓-Short-{tag}-20261127.mp4"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{O}/_silent-{lang}.mp4", "-i", f"{O}/_music.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", out], check=True)
    print("→", out)
open(f"{O}/YouTube標題說明.md", "w").write("""# 章魚漫遊・台北 02 西門紅樓 Short — YouTube 標題說明（2026-11-27，未上傳）

規則：先講困擾 → 用途呼吸＋呼吸法＋情境；三語各 ≤100 字。

## 中文
- 標題：心靜不下來？慢慢吐氣的走路呼吸 吸4步吐6步｜西門紅樓吹泡泡 #shorts
- 說明：每吐一口氣，就吹出一顆泡泡，飄上去圍住西門紅樓的八角樓。正午前圍滿 8 面郵戳才會蓋下來。泡泡攤的小黑板說：吐得越慢，泡泡越大。最後一口，用最慢的一口氣，把整棟樓包起來。
  章魚漫遊・台北一日集郵：6 站 6 枚郵票，下一站中正紀念堂。留言你的城市，說不定下一本郵冊就是你家。

## English
- Title: Can't slow down? A slow-exhale walking breath, in 4 steps out 6 | Bubbles at Ximen Red House #shorts
- Description: Every breath out blows a bubble that floats up to ring the octagonal Red House. Ring all 8 sides by noon to earn the stamp. The bubble stand sign says: breathe out slower, the bubble gets bigger. On the last breath, the slowest one wraps the whole building.
  Octopus Roam · Taipei stamp book: 6 stops, 6 stamps. Next stop: CKS Memorial Hall. Comment your city — the next stamp book might be yours.

## Español
- Título: ¿No logras calmarte? Respiración caminando con exhalación lenta, 4 y 6 pasos | Burbujas en la Casa Roja #shorts
- Descripción: Cada exhalación sopla una burbuja que sube y rodea la torre octogonal de la Casa Roja de Ximen. Rodea los 8 lados antes del mediodía para ganar el sello. El cartel dice: exhala más lento, burbuja más grande. En la última respiración, la más lenta envuelve todo el edificio.
  Octopus Roam · Álbum de Taipéi: 6 paradas, 6 sellos. Próxima parada: Salón Conmemorativo de Chiang Kai-shek. Comenta tu ciudad: el próximo álbum podría ser el tuyo.
""")
print("→ YouTube標題說明.md")
