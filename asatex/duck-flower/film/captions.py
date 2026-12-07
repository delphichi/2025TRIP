"""三語字幕（zh-TW／en／es）：時間取自 lines.py＋配音長度（倒數數字不上字幕）。輸出 captions/<名稱>.<語言>.srt；長片一份、四段各一份。"""
import json, os
from lines import L, SECTIONS, T_END
meta = json.load(open("vo/meta.json")); os.makedirs("captions", exist_ok=True)
rows = [(t, t + max(1.4, meta[i]["dur"] + 0.5), {"zh-TW": zh, "en": en, "es": es}) for (i, spk, t, zh, en, es, tts) in L]
def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"
def write(name, a, b):
    for lang in ("zh-TW", "en", "es"):
        R = [(max(a, s), min(b, e), x[lang]) for (s, e, x) in rows if e > a and s < b]
        with open(f"captions/{name}.{lang}.srt", "w", encoding="utf-8") as f:
            for k, (s, e, x) in enumerate(R, 1): f.write(f"{k}\n{ts(s - a)} --> {ts(e - a)}\n{x}\n\n")
write("full", 0, T_END)
for (nm, a, d) in SECTIONS: write(nm, a, a + d)
print(sorted(os.listdir("captions")))
