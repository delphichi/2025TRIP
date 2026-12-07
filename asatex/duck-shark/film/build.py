"""組合 anim.html（index.html 的 Awaluz7 程式＋anim.js）並輸出 timeline.json。改完 anim.js 或 lines.py 都要重跑。"""
import json
from lines import L, T_END, SECTIONS
meta = json.load(open("vo/meta.json"))
lines = [{"id": i, "spk": spk, "t": t, "zh": zh, "en": en, "es": es, "dur": meta.get(i, {}).get("dur")} for (i, spk, t, zh, en, es, tts) in L]
json.dump({"T_END": T_END, "sections": SECTIONS, "lines": lines}, open("timeline.json", "w"), ensure_ascii=False, indent=1)
h = open("../index.html", encoding="utf-8").read()
a = h.index('<script type="module">') + len('<script type="module">'); b = h.index("// ── 小鴨機器人落海")
pre = h[a:b]
head = """<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"../../evolution/vendor/three.module.js","three/addons/":"../../evolution/vendor/addons/"}}</script></head><body>
<script type="module">"""
js = pre + "\n" + open("anim.js", encoding="utf-8").read()
open("anim.html", "w", encoding="utf-8").write(head + js + "\n</script></body></html>\n")
open("/tmp/anim_check.mjs", "w", encoding="utf-8").write(js.replace("import * as THREE from 'three';", "const THREE = {};").replace("import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';", "const RoomEnvironment = null;"))
print("ok", len(lines), "lines")
