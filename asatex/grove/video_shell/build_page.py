# index.html（森林植物館，?skin=shell）→ shell_video.html（逐格影片版）。改 index.html 後重跑。
import os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s=open('index.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:70]; s=s.replace(a,b)
rep("<title>Awaluz7 森林植物館散步 試畫</title>","<title>工作壓力大？扇貝殼植物館散步（影片版）</title>")
rep("canvas{display:block}</style>","canvas{display:block}#ov{position:absolute;left:0;top:0}</style>")
rep('<script src="../品牌/角色標準/awaluz7.js"></script>','<script src="../品牌/角色標準/awaluz7.js"></script>\n<script src="../cruise/hud.js"></script>')
rep('<canvas id="c"></canvas>','<canvas id="c"></canvas><canvas id="ov" width="1920" height="1080"></canvas>')
rep("const CP = PATHS[6], NOTREE = view === 'path' ? [CP.getPointAt(0.5), CP.getPointAt(0.585)] : view === 'gate' ? [CP.getPointAt(0.8), CP.getPointAt(0.9)] : [];",
"""const CP = PATHS[6];
const TRK = { path: [0.385, 0.575, 0.47, 0.66], gate: [0.74, 0.885, 0.84, 0.985] }[view];
const NOTREE = [];
if (TRK) for (let u = TRK[0]; u <= Math.min(1, TRK[3] + 0.02); u += 0.01) NOTREE.push(CP.getPointAt(Math.min(1, u)));""")
rep("for (const q of NOTREE) if (Math.hypot(x - q.x, z - q.z) < 9) bad = true;","for (const q of NOTREE) if (Math.hypot(x - q.x, z - q.z) < 6.5) bad = true;")
i0=s.index("// ── Awaluz7（2D 立牌")
s=s[:i0]+open('video_shell/tail.js').read()
open('shell_video.html','w').write(s); print('ok')
