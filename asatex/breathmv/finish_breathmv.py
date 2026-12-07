# 〈呼吸風光 MV〉收尾（2026-11-27）：無聲影片＋配樂（-16 LUFS）＋三語 SRT（開場字卡＋每口吸停吐提示＋片尾）＋YouTube 標題說明
# 前置：node ~/.cache/crucible/bmvrender.mjs zh|en 完成檔/breathmv/影片/_silent-{zh,en}.mp4；python3 music/breathmv_music.py
import json, os, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O = os.path.normpath(f"{A}/../完成檔/breathmv/影片")
T0, BRS, NB = 4, 12, 10
LINES = {"zh-TW": ("腦袋好吵？跟著畫面呼吸：吸 4・停 2・吐 6", "吸", "停", "吐", "你剛剛吐了幾口氣？留言你的城市；下次不用看片，自己數 4、2、6"),
         "en": ("Mind too loud? Breathe with the cuts — in 4, hold 2, out 6", "In", "Hold", "Out", "How many breaths did you take? Comment your city — next time, just count 4, 2, 6"),
         "es": ("¿Mente ruidosa? Respira con los cortes: inhala 4, pausa 2, exhala 6", "Inhala", "Pausa", "Exhala", "¿Cuántas respiraciones hiciste? Comenta tu ciudad; la próxima vez, solo cuenta 4, 2, 6")}
def ts(x):
    ms = int(round(x * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
for lang, (hook, i_, h_, o_, end) in LINES.items():
    rows = [(0, T0, hook)]
    for b in range(NB):
        s0 = T0 + b * BRS; rows += [(s0, s0 + 4, f"{i_} 1·2·3·4" if lang == "zh-TW" else f"{i_} 1-2-3-4"), (s0 + 4, s0 + 6, f"{h_} 1·2" if lang == "zh-TW" else f"{h_} 1-2"), (s0 + 6, s0 + 12, f"{o_} 1·2·3·4·5·6" if lang == "zh-TW" else f"{o_} 1-2-3-4-5-6")]
    rows.append((T0 + NB * BRS, T0 + NB * BRS + 12, end))
    open(f"{O}/FeelFul-呼吸風光MV-吸4停2吐6-{lang}.srt", "w").write("\n".join(f"{k + 1}\n{ts(a)} --> {ts(b - .05)}\n{t}\n" for k, (a, b, t) in enumerate(rows)))
for lang, tag in (("zh", "中文"), ("en", "EN")):
    out = f"{O}/FeelFul-呼吸風光MV-吸4停2吐6-{tag}-20261127.mp4"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{O}/_silent-{lang}.mp4", "-i", f"{O}/_music.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", out], check=True)
    print("→", out)
open(f"{O}/YouTube標題說明.md", "w").write("""# 呼吸風光 MV — YouTube 標題說明（2026-11-27，未上傳）

規則：先講困擾 → 用途呼吸＋呼吸法＋情境；三語各 ≤100 字；不宣稱療效。

## 中文
- 標題：腦袋好吵？跟著畫面呼吸 吸4停2吐6｜章魚開穿越機飛過小島、海豚、衝浪
- 說明：這支影片的剪接就是呼吸：畫面切得快＝吸氣，慢動作＝停住，畫面變慢＝吐氣。跟著小章魚 Awaluz7 戴上面罩開穿越機，飛過恐龍形的斷崖、穿過海蝕拱門、掃過梯田，跟海豚一起浮上水面噴氣，在浪上滑下來，最後在夕陽沙灘跟章魚家族一起吐氣。你剛剛吐了幾口氣？留言你的城市。

## English
- Title: Mind too loud? Breathe with the cuts — in 4, hold 2, out 6 | A Tiny Octopus Flies an FPV Drone over Cliffs, Dolphins & Waves
- Description: The editing is the breathing: fast cuts = breathe in, slow motion = hold, slow shots = breathe out. Fly with Awaluz7 the octopus past dinosaur-shaped cliffs, through a sea arch, over rice terraces, surface with dolphins, ride a wave, and breathe out with the octopus family on a sunset beach. How many breaths did you take? Comment your city.

## Español
- Título: ¿Mente ruidosa? Respira con los cortes: 4, 2, 6 | Un pulpito vuela un dron FPV sobre acantilados, delfines y olas
- Descripción: La edición es la respiración: cortes rápidos = inhala, cámara lenta = pausa, planos lentos = exhala. Vuela con Awaluz7 sobre acantilados, a través de un arco marino, sobre terrazas de arroz, sube con los delfines, surfea una ola y exhala con la familia en una playa al atardecer. ¿Cuántas respiraciones hiciste? Comenta tu ciudad.
""")
print("→ YouTube標題說明.md")
