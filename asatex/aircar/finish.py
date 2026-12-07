# 收尾：逐格→mp4、三語 SRT（從 tl.json）、YouTube 標題說明。用法：python3 finish.py 逐格資料夾
import json, os, subprocess, sys
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"; H = f"{A}/aircar"; OUT = f"{A}/完成檔/空中車"; os.makedirs(OUT, exist_ok=True)
TL = json.load(open(f"{H}/tl.json")); FR = sys.argv[1]
ts = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
for lang, k in (("zh-Hant", "zh"), ("en", "en"), ("es", "es")):
    open(f"{OUT}/字幕-{lang}.srt", "w").write("\n".join(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c[k]}\n" for i, c in enumerate(TL["caps"], 1)))
open(f"{OUT}/YouTube標題說明.md", "w").write("""# YouTube 標題說明 — 章魚空中車大賽

## 中文標題（≤100 字）
小孩坐不住？吸4吐6呼吸賽車｜跟小章魚開泡泡飛行艙，5 口氣飛完一圈 · FeelFul

## 說明（中文）
吸氣 4 秒——旋翼加速，往上升；吐氣 6 秒——往前衝，穿過光圈。
一口氣一個光圈，5 口氣飛完一整圈。燈塔彎道吐長一點，就能超車！
親子一起玩：爸媽數吸氣、小孩數吐氣，看誰吐得最長。

你吐氣最長能吐幾秒？留言告訴我 🚁
給自己一分鐘，好好呼吸。

#呼吸練習 #親子 #專注力 #FeelFul

## 英文標題
Kids Can't Sit Still? 4-6 Breathing Race | Fly a Bubble Pod with a Tiny Octopus · FeelFul

## 西文標題
¿Tu hijo no se queda quieto? Carrera de respiración 4-6 | Vuela con un pulpito · FeelFul
""")
name = f"{OUT}/章魚空中車大賽-中文-v1.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{FR}/f%05d.jpg", "-i", f"{H}/_music.wav", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
  "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", name], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", name, "-vf", "scale=1280:-2", "-c:v", "libx264", "-crf", "27", "-preset", "fast", "-c:a", "aac", "-b:a", "128k", f"{OUT}/章魚空中車大賽-手機預覽.mp4"], check=True)
print("→", name)
