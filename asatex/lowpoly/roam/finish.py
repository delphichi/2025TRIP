# 收尾：逐格 → mp4、三語 SRT（從 roam_tl.json，不靠 Whisper）、YouTube 標題說明。用法：python3 finish.py 逐格資料夾
import json, os, subprocess, sys
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"; H = f"{A}/lowpoly"; OUT = f"{A}/完成檔/地圖漫遊"; os.makedirs(OUT, exist_ok=True)
TL = json.load(open(f"{H}/roam_tl.json")); FR = sys.argv[1]
ts = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
for lang, k in (("zh-Hant", "zh"), ("en", "en"), ("es", "es")):
    open(f"{OUT}/字幕-{lang}.srt", "w").write("\n".join(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c[k]}\n" for i, c in enumerate(TL["caps"], 1)))
open(f"{OUT}/YouTube標題說明.md", "w").write("""# YouTube 標題說明 — 地圖漫遊・伊基克

## 中文標題（≤100 字）
早上腦袋還沒醒？吸4吐6走路呼吸｜跟小章魚從一張地圖走進智利伊基克的商店街 · FeelFul

## 說明（中文）
一張泛黃的地圖，吸一口氣，城市就長出來一圈；吐一口氣，往前走一條街。
走進伊基克的商店街，跟水果攤、花店、服飾店、咖啡店的章魚家族一起呼吸。
吸氣 4 拍、吐氣 6 拍，一步一拍，不用停下來。

你最想在哪家店停下來？留言告訴我 🍊🌷👕☕
給自己一分鐘，好好呼吸。

#呼吸練習 #走路冥想 #放鬆 #FeelFul

## 英文標題
Morning Brain Fog? 4-6 Walking Breath | A Tiny Octopus Walks Out of a Paper Map into Iquique, Chile · FeelFul

## 西文標題
¿Mente dormida en la mañana? Respiración 4-6 caminando | Un pulpito sale de un mapa a Iquique · FeelFul

## 備註
地圖資料 © OpenStreetMap contributors（ODbL）——說明欄要保留這行。
""")
name = f"{OUT}/地圖漫遊-伊基克-中文-v1.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{FR}/f%05d.jpg", "-i", f"{H}/roam/_music.wav", "-map", "0:v", "-map", "1:a",
  "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
  "-shortest", "-movflags", "+faststart", name], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", name, "-vf", "scale=1280:-2", "-c:v", "libx264", "-crf", "27", "-preset", "fast", "-c:a", "aac", "-b:a", "128k", f"{OUT}/地圖漫遊-手機預覽.mp4"], check=True)
print("→", name)
