"""配音：小鴨＝阿健、Awaluz7＝雨婷（Fish Audio 免費模型 s2.1-pro-free）；系統＝macOS Daniel。
另外錄倒數用的單字 cd1–cd5（雨婷）。輸出 vo/<id>.wav（48k mono，去頭尾靜音）與 vo/meta.json。
只重錄某幾句：python3 vo.py d05 a03
"""
import json, os, subprocess, sys
from lines import L, DIGIT_ZH
K = [l.split("=", 1)[1].strip() for l in open("/Volumes/Crucial X6/claudecode/2025TRIP/.env") if l.startswith("FISH_AUDIO_API_KEY=")][0]
REF = {"duck": "a71c7dc48a9f4dc3b69df54f63769d63", "awa": "e855dc04a51f48549b484e41c4d4d4cc"}
ONLY = set(sys.argv[1:])
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
os.makedirs("vo", exist_ok=True)
meta = json.load(open("vo/meta.json")) if os.path.exists("vo/meta.json") else {}
jobs = [(i, spk, t, tts or zh, "[excited] ") for (i, spk, t, zh, en, es, tts) in L]
jobs += [(f"cd{n}", "awa", -1, DIGIT_ZH[n] + "！", "") for n in DIGIT_ZH]
for (i, spk, t, text, tag) in jobs:
    out = f"vo/{i}.wav"
    if (ONLY and i not in ONLY) or (not ONLY and os.path.exists(out)):
        pass
    elif spk == "sys":
        subprocess.run(["say", "-v", "Daniel", "-r", "165", "-o", f"vo/{i}.aiff", text], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"vo/{i}.aiff", "-ar", "48000", "-ac", "1", "-af", "highpass=f=120,aecho=0.8:0.4:22:0.25," + TRIM, out], check=True)
    else:
        if i.startswith("c"): tag = "[calm] " if not i.startswith("cd") else ""
        body = json.dumps({"text": tag + text, "reference_id": REF[spk], "format": "wav", "sample_rate": 44100}, ensure_ascii=False)
        r = subprocess.run(["curl", "-s", "--max-time", "240", "-X", "POST", "https://api.fish.audio/v1/tts", "-H", f"Authorization: Bearer {K}",
                            "-H", "Content-Type: application/json", "-H", "model: s2.1-pro-free", "-d", body, "-o", f"vo/{i}_raw.wav", "-w", "%{http_code}"], capture_output=True, text=True)
        if r.stdout != "200": print("❌", i, r.stdout); continue
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"vo/{i}_raw.wav", "-ar", "48000", "-ac", "1", "-af", TRIM, out], check=True)
    if os.path.exists(out):
        d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]))
        meta[i] = {"spk": spk, "t": t, "dur": round(d, 2)}
json.dump(meta, open("vo/meta.json", "w"), ensure_ascii=False, indent=1)
items = sorted([(k, v) for k, v in meta.items() if v["t"] >= 0], key=lambda x: x[1]["t"])
for (a, x), (b, y) in zip(items, items[1:] + [("END", {"t": 251})]):
    end = x["t"] + x["dur"]
    print(f"{a} {x['t']:6.1f}–{end:6.1f} ({x['dur']:.1f}s) → {b} {y['t']:.1f}{'  ⚠ 重疊' if end > y['t'] - 0.15 else ''}")
print({k: v["dur"] for k, v in meta.items() if k.startswith("cd")})
