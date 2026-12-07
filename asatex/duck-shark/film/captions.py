"""三語字幕（zh-TW／en／es）：時間直接取自 lines.py＋配音長度。輸出 captions/<名稱>.<語言>.srt；長片一份、四支 Short 各一份（時間從 0 起算）。"""
import json, os
from lines import L, SECTIONS, T_END
meta = json.load(open("vo/meta.json")); os.makedirs("captions", exist_ok=True)
FIX = {"t01": 3.5, "t02": 7.5, "t03": 2.3, "t04": 2.4}
def rows():
    out = []
    for (i, spk, t, zh, en, es, tts) in L:
        d = FIX.get(i) or max(1.4, meta[i]["dur"] + 0.5)
        out.append((t, t + d, {"zh-TW": zh, "en": en, "es": es}))
    return out
def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
def write(name, a, b):
    for lang in ("zh-TW", "en", "es"):
        R = [(max(a, s), min(b, e), x[lang]) for (s, e, x) in rows() if e > a and s < b]
        with open(f"captions/{name}.{lang}.srt", "w", encoding="utf-8") as f:
            for k, (s, e, x) in enumerate(R, 1): f.write(f"{k}\n{ts(s - a)} --> {ts(e - a)}\n{x}\n\n")
write("full", 0, T_END)
for (nm, a, b) in SECTIONS: write(nm, a, b)
print(sorted(os.listdir("captions")))
