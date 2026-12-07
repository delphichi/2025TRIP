"""組合 bt.html（子彈時間片段）：index.html 的 Awaluz7 程式＋anim.js 的模型與場景（到「鏡頭」之前）＋bt.js。"""
h = open("../index.html", encoding="utf-8").read()
a = h.index('<script type="module">') + len('<script type="module">'); b = h.index("// ── 小鴨機器人落海")
anim = open("anim.js", encoding="utf-8").read()
models = anim[:anim.index("/* ── 鏡頭（平滑跟隨）── */")]
head = """<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"../../evolution/vendor/three.module.js","three/addons/":"../../evolution/vendor/addons/"}}</script></head><body>
<script type="module">"""
js = h[a:b] + "\n" + models + "\n" + open("bt.js", encoding="utf-8").read()
open("bt.html", "w", encoding="utf-8").write(head + js + "\n</script></body></html>\n")
open("/tmp/bt_check.mjs", "w", encoding="utf-8").write(js.replace("import * as THREE from 'three';", "const THREE = {};").replace("import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';", "const RoomEnvironment = null;"))
print("ok")
