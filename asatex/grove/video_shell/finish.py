# 收尾：逐格→mp4、三語 SRT（從 tl.json）、YouTube 標題說明（標題規則：困擾問句＋用途呼吸＋呼吸法｜情境 emoji 挑戰）
import json, os, subprocess
A = "/Volumes/Crucial X6/claudecode/2025TRIP"; H = f"{A}/asatex/grove/video_shell"; OUT = f"{A}/完成檔/扇貝殼植物館散步"; os.makedirs(OUT, exist_ok=True)
TL = json.load(open(f"{H}/tl.json"))
ts = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
for lang, k in (("zh-Hant", "zh"), ("en", "en"), ("es", "es")):
    open(f"{OUT}/字幕-{lang}.srt", "w").write("\n".join(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c[k]}\n" for i, c in enumerate(TL["caps"], 1)))
T = {"zh": "工作壓力大？減壓呼吸 吸4吐6｜跟小章魚走進秋天的扇貝殼植物館 🍂 能跟到最後一秒嗎？· FeelFul",
     "en": "Stressed at Work? 4-6 Breathing for Stress Relief | Autumn Walk with a Tiny Octopus 🍂 · FeelFul",
     "es": "¿Estrés en el trabajo? Respiración 4-6 antiestrés | Paseo de otoño con un pulpito 🍂 · FeelFul"}
for k, v in T.items(): assert len(v) <= 100, (k, len(v))
open(f"{OUT}/YouTube標題說明.md", "w").write(f"""# YouTube 標題說明 — 工作壓力大？扇貝殼植物館散步

## 中文標題
{T['zh']}

## 說明（中文）
呼吸運動：吸氣走 4 步、吐氣走 6 步。跟小章魚 Awaluz7 走過秋天的森林，
走進一座珍珠白的扇貝殼植物館，在二樓天窗下坐下來。一共 6 口氣，你能跟到最後一秒嗎？

午休走去買飯的路上，也可以照樣數：吸 4 步、吐 6 步。
你最想住哪一座扇貝殼？留言告訴我 🍂
給自己一分鐘，好好呼吸。

#減壓呼吸 #呼吸練習 #走路冥想 #FeelFul

## 英文標題
{T['en']}

## 英文說明
A breathing walk: in for 4 steps, out for 6. Walk through an autumn forest into a pearl-white shell house with a tiny octopus — 6 breaths. Can you follow to the very last second?
Which shell house would you live in? Tell me below 🍂

## 西文標題
{T['es']}
""")
name = f"{OUT}/扇貝殼植物館散步-中文-v1.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{H}/frames/f%05d.jpg", "-i", f"{H}/_music.wav", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
  "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", name], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", name, "-vf", "scale=1280:-2", "-c:v", "libx264", "-crf", "27", "-preset", "fast", "-c:a", "aac", "-b:a", "128k", f"{OUT}/扇貝殼植物館散步-手機預覽.m4v".replace('.m4v', '.mp4')], check=True)
print("→", name)
