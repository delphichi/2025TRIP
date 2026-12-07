# 收尾：逐格→mp4、三語 SRT（從 tl.json）、YouTube 標題說明。用法：python3 finish.py 逐格資料夾
import json, os, subprocess, sys
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"; H = f"{A}/cruise"; OUT = f"{A}/完成檔/cruise"; os.makedirs(OUT, exist_ok=True)
TL = json.load(open(f"{H}/tl.json")); FR = sys.argv[1]
ts = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
for lang, k in (("zh-Hant", "zh"), ("en", "en"), ("es", "es")):
    open(f"{OUT}/字幕-{lang}.srt", "w").write("\n".join(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c[k]}\n" for i, c in enumerate(TL["caps"], 1)))
open(f"{OUT}/YouTube標題說明.md", "w").write("""# YouTube 標題說明 — Awaluz7 搭郵輪・北極航線

## 中文標題（≤100 字）
睡前靜不下來？吸4吐6郵輪呼吸｜跟小章魚一層一層逛北極郵輪（甲板／賭場／餐廳／泳池）· FeelFul

## 說明（中文）
一層樓，一口氣。吸氣 4 秒、吐氣 6 秒，跟著小章魚從船頭甲板一路逛到頂層泳池，
窗外是尖尖的雪山和藍色冰山。

你最想在哪一層待最久？留言告訴我 🚢🧊
給自己一分鐘，好好呼吸。

#呼吸練習 #放鬆 #冥想 #FeelFul

## 英文標題
Can't Unwind? 4-6 Breathing Cruise | Deck by Deck Through an Arctic Ship with a Tiny Octopus · FeelFul

## 西文標題
¿No puedes relajarte? Respiración 4-6 en un crucero ártico con un pulpito · FeelFul
""")

name = f"{OUT}/Awaluz7搭郵輪-中文-v1.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{FR}/f%05d.jpg", "-i", f"{H}/_music.wav", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
  "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", name], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", name, "-vf", "scale=1280:-2", "-c:v", "libx264", "-crf", "27", "-preset", "fast", "-c:a", "aac", "-b:a", "128k", f"{OUT}/Awaluz7搭郵輪-手機預覽.mp4"], check=True)
print("→", name)
