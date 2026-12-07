"""組合 anim.html（../kf.html 的畫圖函式＋anim.js）並輸出 timeline.json。改完 anim.js、kf.html 或 lines.py 都要重跑。"""
import json
from lines import L, T_END, ROUNDS, PH, digits
meta = json.load(open("vo/meta.json"))
lines = [{"id": i, "spk": spk, "t": t, "zh": zh, "en": en, "es": es, "dur": meta.get(i, {}).get("dur")} for (i, spk, t, zh, en, es, tts) in L]
json.dump({"T_END": T_END, "rounds": ROUNDS, "ph": PH, "lines": lines, "digits": digits(meta)}, open("timeline.json", "w"), ensure_ascii=False, indent=1)
k = open("../kf.html", encoding="utf-8").read()
a = k.index("<script>") + len("<script>"); b = k.index("/* ── 鏡頭 ── */")
lib = k[a:b]
js = lib + "\n" + open("anim.js", encoding="utf-8").read()
head = '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block}</style></head><body>\n<script type="module">'
open("anim.html", "w", encoding="utf-8").write(head + js + "\n</script></body></html>\n")
open("/tmp/df_check.mjs", "w", encoding="utf-8").write(js)
print("ok", len(lines), "lines")
