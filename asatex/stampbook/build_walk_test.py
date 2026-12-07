# 組〈章魚漫遊・台北街頭走到龍山寺〉頁：longshan25d.html 的龍山寺場景塞進範本 → 輸出頁（預設 walk_test_runtime.js → walk_test.html）
# 用法：python3 build_walk_test.py [範本 輸出]
import os, sys
H = os.path.dirname(os.path.abspath(__file__))
src_t, out = (sys.argv[1], sys.argv[2]) if len(sys.argv) > 2 else ("walk_test_runtime.js", "walk_test.html")
src = open(f"{H}/longshan25d.html").read().split("\n")
i = next(k for k, l in enumerate(src) if l.startswith("// ── 天空＋光 ──")); j = next(k for k, l in enumerate(src) if l.startswith("// ── 2D 貼片"))
scene = "\n".join(src[i:j]).replace("SHOT === 6 ? 1.35 : 1.15", "1.2")
open(f"{H}/{out}", "w").write(open(f"{H}/{src_t}").read().replace("/*__SCENE__*/", scene)); print("→", out)
