# 〈章魚漫遊・台北〉片頭／片尾收尾（2026-11-27）：無聲影片＋配樂合成（loudnorm -16 LUFS）＋三語 SRT（字幕＝畫面字，時間來自 map_video.html 的 window.CAPS）
# 前置：node ~/.cache/crucible/bkrender.mjs {intro,outro} {zh,en} 完成檔/stampbook/影片/_silent-*.mp4；python3 music/roam_taipei_bookends_music.py
import json, os, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O = os.path.normpath(f"{A}/../完成檔/stampbook/影片")
NAME = {"intro": "片頭", "outro": "片尾"}
ES = {
    "intro": ["Octopus Roam · Taipei: 6 paradas en un día, 6 sellos para coleccionar",
              "Ruta de hoy: 1. Templo Longshan · Mañana", "Ruta de hoy: 2. Casa Roja de Ximen · Media mañana", "Ruta de hoy: 3. Salón Conmemorativo de Chiang Kai-shek · Mediodía",
              "Ruta de hoy: 4. Teleférico de Maokong · Tarde", "Ruta de hoy: 5. Puente de los Enamorados de Tamsui · Atardecer", "Ruta de hoy: 6. Taipei 101 · Noche",
              "Practica una respiración: inhala durante 4 pasos", "Exhala durante 6 pasos", "¡Vamos!"],
    "outro": ["El paseo de hoy",
              "+1 sello · Templo Longshan · Mañana", "+1 sello · Casa Roja de Ximen · Media mañana", "+1 sello · Salón Conmemorativo de Chiang Kai-shek · Mediodía",
              "+1 sello · Teleférico de Maokong · Tarde", "+1 sello · Puente de los Enamorados de Tamsui · Atardecer", "+1 sello · Taipei 101 · Noche",
              "¡Los 6 sellos completos!", "Una última respiración juntos: inhala durante 4 pasos", "Exhala durante 6 pasos",
              "¿A dónde vamos ahora? Comenta tu ciudad: el próximo álbum de sellos podría ser el tuyo"],
}
def ts(x):
    ms = int(round(x * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
for part in ("intro", "outro"):
    caps = json.load(open(f"{O}/_silent-{part}-zh.caps.json"))["caps"]
    assert len(caps) == len(ES[part]), (part, len(caps))
    for li, (lang, col) in enumerate((("zh-TW", 2), ("en", 3), ("es", None))):
        rows = [f"{k + 1}\n{ts(c[0])} --> {ts(c[1] - 0.05)}\n{c[col] if col else ES[part][k]}\n" for k, c in enumerate(caps)]
        open(f"{O}/FeelFul-章魚漫遊-台北-{NAME[part]}-{lang}.srt", "w").write("\n".join(rows))
    for lang, tag in (("zh", "中文"), ("en", "EN")):
        out = f"{O}/FeelFul-章魚漫遊-台北-{NAME[part]}-{tag}-20261127.mp4"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{O}/_silent-{part}-{lang}.mp4", "-i", f"{O}/_music-{part}.wav",
                        "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", out], check=True)
        print("→", out)
