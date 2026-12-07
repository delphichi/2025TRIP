"""書情對談 Shorts：照 readingNN/shorts.json 從直式完整版剪出獨立小故事。
每支＝鉤子卡（2.5 秒）→ 情境卡（3 秒）→ 台詞段（可多段，中間可插橋接卡）→ 收尾卡（4 秒，含導流）。
卡片用 Chrome 截 HTML，聲音墊雨聲；台詞段時間取自 timeline json（start／dur）。
用法：python3 make_reading_shorts.py 05 直式完整版.mp4 timeline.json 輸出資料夾 [s1 s3]
"""
import json
import os
import subprocess
import sys

AD = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex/ad"
CH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
nn, src, tl_path, out = sys.argv[1:5]
only = set(sys.argv[5:])
S = json.load(open(f"{AD}/public/feelful/reading{nn}/shorts.json", encoding="utf-8"))["shorts"]
TL = json.load(open(tl_path))
DURS = json.loads(open(f"{AD}/src/reading{nn}Durs.ts").read().split("= ", 1)[1].rstrip().rstrip(";"))
RAIN = f"{AD}/public/feelful/rain/rain.wav"
os.makedirs(out, exist_ok=True)
import tempfile
tmp = tempfile.mkdtemp(prefix="shorts_")  # 暫存放系統暫存區，不弄髒輸出資料夾

CARD = """<!doctype html><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:1920px;overflow:hidden;background:linear-gradient(180deg,#070d1f,#0d1a3a 60%,#0a1430);font-family:'PingFang TC',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#ffe7c4}}
.k{{font-size:34px;letter-spacing:8px;color:#c9b79a;margin-bottom:40px}}
.m{{font-size:{fs}px;font-weight:800;line-height:1.35;padding:0 90px;{hl}}}
.s{{margin-top:44px;font-size:40px;color:#bcd3ff;padding:0 100px;line-height:1.5}}
.f{{position:absolute;bottom:150px;font:900 46px Montserrat,Arial;background:linear-gradient(180deg,#ffd6f0,#c9a2ff);-webkit-background-clip:text;color:transparent}}
.glow{{position:absolute;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,rgba(255,180,106,.18),transparent 65%);top:420px}}
</style><div class="glow"></div><div class="k">{kicker}</div><div class="m">{main}</div><div class="s">{sub}</div><div class="f">FeelFul 書情對談</div>"""


def card(name, kicker, main, sub="", big=True):
    html = CARD.format(kicker=kicker, main=main, sub=sub, fs=88 if big else 64, hl="text-shadow:0 0 40px rgba(255,200,120,.35)" if big else "")
    p = os.path.join(tmp, name + ".html")
    open(p, "w", encoding="utf-8").write(html)
    png = os.path.join(tmp, name + ".png")
    subprocess.run([CH, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1080,1920", f"--screenshot={png}", "file://" + p], capture_output=True)
    return png


def card_clip(png, sec, name):
    mp4 = os.path.join(tmp, name + ".mp4")
    fo = sec - 0.4
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-t", str(sec), "-i", png, "-stream_loop", "-1", "-t", str(sec), "-i", RAIN,
                    "-vf", f"scale=1080:1920,format=yuv420p,fade=t=in:st=0:d=0.4,fade=t=out:st={fo}:d=0.4", "-r", "30",
                    "-af", f"volume=0.12,afade=t=in:st=0:d=0.4,afade=t=out:st={fo}:d=0.4", "-ar", "48000", "-ac", "2",
                    "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", mp4], check=True)
    return mp4


def seg_clip(a_id, b_id, extra, name):
    a = TL["lines"][a_id] - 0.35
    b = TL["lines"][b_id] + DURS[b_id] + 0.6 + extra
    mp4 = os.path.join(tmp, name + ".mp4")
    d = b - a
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", src, "-t", f"{d:.3f}",
                    "-vf", f"fade=t=in:st=0:d=0.3,fade=t=out:st={d - 0.3:.3f}:d=0.3", "-af", f"afade=t=in:st=0:d=0.3,afade=t=out:st={d - 0.3:.3f}:d=0.3",
                    "-r", "30", "-ar", "48000", "-ac", "2", "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", mp4], check=True)
    return mp4, d


for i, s in enumerate(S, 1):
    if only and s["id"] not in only:
        continue
    parts = [card_clip(card(f"{s['id']}_hook", "書情對談", s["hook"]), 2.6, f"{s['id']}_hook")]
    total = 2.6
    if s.get("context"):  # 片段自己交代得清楚就不用情境卡
        parts.append(card_clip(card(f"{s['id']}_ctx", "人生勝利組的遊戲規則 ③", s["context"], big=False), 3.0, f"{s['id']}_ctx"))
        total += 3.0
    for j, (a, b) in enumerate(s["ranges"]):
        if j > 0 and s.get("bridge_card"):
            parts.append(card_clip(card(f"{s['id']}_br", "", s["bridge_card"], big=False), 3.0, f"{s['id']}_br"))
            total += 3.0
        extra = s.get("pause_after", {}).get(b, 0)
        mp4, d = seg_clip(a, b, extra, f"{s['id']}_seg{j}")
        parts.append(mp4)
        total += d
    parts.append(card_clip(card(f"{s['id']}_end", "帶走一句", s["ending_card"], "👉 " + s["cta"]), 4.0, f"{s['id']}_end"))
    total += 4.0
    lst = os.path.join(tmp, f"{s['id']}.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    final = os.path.join(out, f"FeelFul-書情對談-S01EP03-繁榮法則-short{i}-{s['name']}-9x16.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", "-movflags", "+faststart", final], check=True)
    print(f"short{i} {s['name']} {total:.1f}s → {os.path.basename(final)}")
