# 從 20 分鐘長片剪「最後魔王 6-7-8」Short（9:16，71 秒＝關卡卡片 8 秒＋前 3 口）：中間放 16:9 畫面、背景模糊放大、上方鉤子、下方導長片
# 用法：python3 make_boss_short.py zh|en
import os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
L = sys.argv[1]; A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"; O = f"{A}/完成檔/hanami20"; S = "/private/tmp/claude-501/s/865116705079/scratchpad"
T0, T1 = 963.0, 1034.0
SRC = f"{O}/20分鐘呼吸挑戰-櫻花-{L.upper()}-v1.mp4"
SRT = f"{O}/ZH版-字幕-zh-Hant.srt" if L == "zh" else f"{O}/字幕-en.srt"
ZH = "/System/Library/Fonts/STHeiti Medium.ttc"; BK = "/System/Library/Fonts/Supplemental/Arial Black.ttf"; RD = "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf"
C = {"zh": ("撐得住最後魔王嗎？", "吸 6 ／ 輕停 7 ／ 吐 8", "頭暈就跳過停氣，直接吐", "完整 20 分鐘挑戰 → 看長片", ZH, ZH, ZH),
     "en": ("Can You Beat the Final Boss?", "In 6 / Soft hold 7 / Out 8", "Dizzy? Skip the hold, just breathe out", "Full 20-min challenge -> watch the long video", BK, RD, RD)}[L]
# 疊圖（透明 PNG）
im = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
def fit(t, p, size, w):
    while ImageFont.truetype(p, size).getlength(t) > w: size -= 2
    return ImageFont.truetype(p, size)
f1 = fit(C[0], C[4], 96 if L == "zh" else 76, 1000); d.text((540, 330), C[0], font=f1, fill=(232, 62, 140), stroke_width=12, stroke_fill="white", anchor="mm")
f2 = fit(C[1], C[5], 60 if L == "zh" else 52, 900); w = f2.getlength(C[1]) + 80
d.rounded_rectangle([540 - w / 2, 420, 540 + w / 2, 510], 45, fill=(255, 106, 58), outline="white", width=6); d.text((540, 465), C[1], font=f2, fill="white", anchor="mm")
f3 = fit(C[2], C[6], 40 if L == "zh" else 34, 1000); d.text((540, 1445), C[2], font=f3, fill="white", stroke_width=6, stroke_fill=(40, 26, 90), anchor="mm")
f4 = fit(C[3], C[6], 50 if L == "zh" else 40, 980); w = f4.getlength(C[3]) + 80
d.rounded_rectangle([540 - w / 2, 1530, 540 + w / 2, 1630], 50, fill=(106, 63, 216), outline="white", width=6); d.text((540, 1580), C[3], font=f4, fill="white", anchor="mm")
d.text((540, 1730), "FeelFul", font=ImageFont.truetype(RD, 46), fill=(201, 162, 255), stroke_width=6, stroke_fill=(106, 63, 216), anchor="mm")
ov = f"{S}/boss_ov_{L}.png"; im.save(ov)
out = f"{O}/Short-最後魔王-{L.upper()}-v1.mp4"
fc = ("[0:v]split[a][b];[a]scale=-2:1920,crop=1080:1920,boxblur=30:3,eq=brightness=-0.08[bg];[b]crop=1440:1080,scale=1080:-2[fg];"
      "[bg][fg]overlay=0:(H-h)/2+20[v1];[v1][1:v]overlay=0:0[v]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(T0), "-t", str(T1 - T0), "-i", SRC, "-i", ov, "-filter_complex", fc, "-map", "[v]", "-map", "0:a",
                "-af", f"afade=t=out:st={T1 - T0 - 1.5}:d=1.5", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out], check=True)
# 字幕：從長片 SRT 切這一段、時間平移
ts = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
sec = lambda x: int(x[:2]) * 3600 + int(x[3:5]) * 60 + int(x[6:8]) + int(x[9:12]) / 1000
blocks = [b for b in open(SRT).read().strip().split("\n\n") if b.strip()]; rows = []
for b in blocks:
    ln = b.split("\n"); a, z = ln[1].split(" --> "); a, z = sec(a), sec(z)
    if z > T0 and a < T1: rows.append((max(0, a - T0), min(T1, z) - T0, "\n".join(ln[2:])))
open(f"{O}/Short-最後魔王-字幕-{'zh-Hant' if L == 'zh' else 'en'}.srt", "w").write("\n".join(f"{i}\n{ts(a)} --> {ts(z)}\n{t}\n" for i, (a, z, t) in enumerate(rows, 1)))
print("→", out, len(rows), "句字幕")
