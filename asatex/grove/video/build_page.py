# sea.html（用戶選定的清澈海底）→ sea_video.html（逐格影片版）。改 sea.html 後重跑這支。
import os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s=open('sea.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:70]; s=s.replace(a,b)
rep("<title>Awaluz7 海底水母館散步 試畫</title>","<title>腦袋停不下來？海底散步（影片版）</title>")
rep("canvas{display:block}</style>","canvas{display:block}#ov{position:absolute;left:0;top:0}</style>")
rep('<script src="../品牌/角色標準/awaluz7.js"></script>','<script src="../品牌/角色標準/awaluz7.js"></script>\n<script src="../cruise/hud.js"></script>')
rep('<canvas id="c"></canvas>','<canvas id="c"></canvas><canvas id="ov" width="1920" height="1080"></canvas>')
rep("const CP = PATHS[6], NOTREE = view === 'path' ? [CP.getPointAt(0.5), CP.getPointAt(0.585)] : view === 'gate' ? [CP.getPointAt(0.8), CP.getPointAt(0.9)] : [];",
"""const CP = PATHS[6];
// 影片版：鏡頭軌跡（NOTREE，半徑 6 不種）＋Awaluz7 走的路（FACE，泡泡／魚群不進來）
const TRK = { path: [0.385, 0.575, 0.47, 0.66], gate: [0.74, 0.885, 0.84, 0.985] }[view];
const NOTREE = [], FACE = [];
if (TRK) { for (let u = TRK[0]; u <= TRK[1] + 1e-6; u += 0.01) NOTREE.push(CP.getPointAt(u)); for (let u = TRK[0]; u <= Math.min(1, TRK[3] + 0.02); u += 0.01) FACE.push(CP.getPointAt(Math.min(1, u))); }""")
rep("for (const q of NOTREE) if (Math.hypot(x - q.x, z - q.z) < 9) bad = true;","for (const q of NOTREE) if (Math.hypot(x - q.x, z - q.z) < 6) bad = true;")
rep("const glows = [];","const glows = [], bells = [];")
rep("bell.castShadow = true;","bell.castShadow = true; bells.push(bell);")
rep("const kelp = new T.InstancedMesh(kGeo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, side: T.DoubleSide }), NT * 3);",
"""const kelp = new T.InstancedMesh(kGeo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, side: T.DoubleSide }), NT * 3);
const kelpU = { value: 0 };   // 海草擺動
kelp.material.onBeforeCompile = (sh) => { sh.uniforms.uT = kelpU; sh.vertexShader = 'uniform float uT;\\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\\n float ph = instanceMatrix[3][0] * 0.13 + instanceMatrix[3][2] * 0.07; transformed.x += sin(uT * 1.1 + ph) * 0.22 * position.y * position.y; transformed.z += cos(uT * 0.9 + ph) * 0.15 * position.y * position.y;'); };""")
i0=s.index("for (let sc = 0; sc < 14; sc++)"); i1=s.index("const bub = new T.MeshStandardMaterial")
s=s[:i0]+"""const schools = [];
const mkSchool = (cx, cy, cz, col, hd, n = 14) => { const P = new T.Group(); P.position.set(cx, cy, cz); S.add(P);
  for (let k = 0; k < n; k++) { const g2 = new T.Group(); g2.position.set(rr(-4, 4), rr(-1.5, 1.5), rr(-4, 4)); g2.rotation.y = hd + rr(-0.2, 0.2); P.add(g2);
    add(fishGeo, M(col, { flatShading: false, roughness: 0.4 }), 0, 0, 0, g2); add(tailGeo, M(col), -0.95, 0, 0, g2); } return P; };
for (let sc = 0; sc < 14; sc++) { const p = PS[R() * PS.length | 0], cx = p.x + rr(-15, 15), cz = p.z + rr(-15, 15); if (FACE.some((q) => Math.hypot(cx - q.x, cz - q.z) < 28) || Math.hypot(cx - PAV[0][0], cz - PAV[0][1]) < 30) continue;
  const cy = hgt(cx, cz) + rr(4, 12), hd = R() * 6.28; schools.push({ P: mkSchool(cx, cy, cz, [0xffa53d, 0xffd54a, 0x5ec8ff, 0xff7aa8][sc % 4], hd), x: cx, y: cy, z: cz, hd, o: R() * 30 }); }
const hero = view === 'path' ? mkSchool(0, -99, 0, 0xffd54a, 0, 18) : null;   // 「吐氣，魚群游過去」那一群
"""+s[i1:]
rep("for (let i = 0; i < 400; i++) { const p = PS[R() * PS.length | 0], x = p.x + rr(-30, 30), z = p.z + rr(-30, 30); if (Math.hypot(x - PAV[0][0], z - PAV[0][1]) < 26 || NOTREE.some((q) => Math.hypot(x - q.x, z - q.z) < 12)) continue; add(new T.SphereGeometry(rr(0.08, 0.35), 8, 6), bub, x, hgt(x, z) + rr(1, 25), z).castShadow = false; }",
"const bubs = [];\nfor (let i = 0; i < 400; i++) { const p = PS[R() * PS.length | 0], x = p.x + rr(-30, 30), z = p.z + rr(-30, 30); if (Math.hypot(x - PAV[0][0], z - PAV[0][1]) < 26 || FACE.some((q) => Math.hypot(x - q.x, z - q.z) < 10)) continue; const m = add(new T.SphereGeometry(rr(0.08, 0.35), 8, 6), bub, x, 0, z); m.castShadow = false; bubs.push({ m, y0: hgt(x, z) + 1, h: rr(0, 25), v: rr(0.6, 1.4) }); }")
i0=s.index("// ── Awaluz7（2D 立牌")
s=s[:i0]+open(os.path.join('video','tail.js')).read()
open('sea_video.html','w').write(s); print('ok')
