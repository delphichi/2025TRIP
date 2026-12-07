# 組〈章魚漫遊・台北 01 龍山寺 Short〉影片頁：longshan25d.html 的 3D 場景＋廟貓 → longshan_video.html（逐格 window.setFrame(t)）
# 用法：python3 build_longshan_video.py；渲染 node ~/.cache/crucible/lsrender.mjs zh|en out.mp4（伺服器 8765 在 asatex）
import os, re
H = os.path.dirname(os.path.abspath(__file__))
src = open(f"{H}/longshan25d.html").read().split("\n")
def block(a, b):  # 從標記行 a 到標記行 b（不含 b）
    i = next(k for k, l in enumerate(src) if l.startswith(a)); j = next(k for k, l in enumerate(src) if k > i and l.startswith(b))
    return "\n".join(src[i:j])
scene = block("// ── 天空＋光 ──", "// ── 2D 貼片")
scene = scene.replace("SHOT === 6 ? 1.35 : 1.15", "1.2")
lant_old = re.search(r"const LANT = \[\];.*?LANT\.push\(V\(x, 3\.9, 2\.9\)\); \}", scene, re.S).group(0)
scene = scene.replace(lant_old, """const LANT = [], LMAT = []; for (let k = 0; k < 8; k++) { const x = -6.3 + k * 1.8;
  const lm = new THREE.MeshStandardMaterial({ color: 0x7a2a22, emissive: 0xff6a2a, emissiveIntensity: 0, roughness: .6 }); LMAT.push(lm);
  const m = sh(new THREE.Mesh(new THREE.SphereGeometry(.32, 20, 14), lm));
  m.scale.set(1, 1.25, 1); m.position.set(x, 3.9, 2.9); add(m); cyl(.2, .2, .08, GOLD, x, 4.33, 2.9); cyl(.2, .2, .08, GOLD, x, 3.47, 2.9); cyl(.015, .015, .5, 0x222222, x, 4.6, 2.9, 4); LANT.push(V(x, 3.9, 2.9)); }""")
catfn = block("const INK = '#3b2a2a';", "const SHOTS = {")
page = open(f"{H}/longshan_video_runtime.js").read().replace("/*__SCENE__*/", scene).replace("/*__CAT__*/", catfn)
open(f"{H}/longshan_video.html", "w").write(page)
print("→ longshan_video.html", len(page), "bytes")
