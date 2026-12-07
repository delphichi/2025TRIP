# 纏繞畫呼吸 EP02 長版（16:9，24 口氣 吸4吐6，約 4 分 18 秒）：沿用 gen_doodle02.py 的花（同一份亂數），
# 每一瓣左右兩半各一口氣，再畫花心、花瓣之間的背景、外圈、珠串、上下花邊、角落螺旋、星光。
# 配樂：小星星-倒過來-靜心lofi拉丁-每小節倒-長版x4。輸出 ad/src/levels/doodle02L.json（播放器 DoodleSteps.tsx wide）。
import json, math, os, random
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
src = open(f"{H_}/gen_doodle02.py").read(); src = src[:src.index("T0, INTRO, IN, OUT")]
ns = {"__file__": f"{H_}/gen_doodle02.py"}; exec(src, ns)
P, N, CX, CY, R0, LEN, ANG, R, line, circle_px, spiral_px, hw = (ns[k] for k in "P N CX CY R0 LEN ANG R line circle_px spiral_px hw".split())
petals, outline, center, PAIRS, NAMES = ns["petals"], ns["outline"], ns["center"], ns["PAIRS"], ns["NAMES"]
INK, DASH, PAPER = "#26202e", "#7f9a86", "#f7f2e8"
f1 = lambda v: f"{v:.1f}"
pd = lambda pts: "M" + " L".join(f"{f1(x)},{f1(y)}" for x, y in pts)
def el(u, d, w=3, fill=False, z=0, clip=None):
    e = {"u": round(u, 3), "s": f'<path d="{d}" fill="{INK if fill else "none"}" stroke="{INK}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>',
         "d": f'<path d="{d}" fill="none" stroke="{DASH}" stroke-width="{max(2.2, w * 0.7)}" stroke-dasharray="6 8" stroke-linecap="round"/>', "z": z}
    if clip: e["clip"] = clip
    return e
def dot(u, x, y, r=2.2, z=0, clip=None):
    e = {"u": round(u, 3), "s": f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{r}" fill="{INK}"/>', "d": "", "z": z}
    if clip: e["clip"] = clip
    return e
steps, cap = [], []
# 1 花外框（最後補花心）
steps.append({"paths": [{"id": "flower", "pts": outline, "closed": True, "fill": True, "z": 10}],
              "els": [el(0.92 + 0.015 * j, pd(c) + (" Z" if j else ""), 5 if j == 0 else 3, j > 0, 12) for j, c in enumerate(center)]})
cap.append(("花的外框", "the flower outline", "el contorno"))
# 2–11 每瓣左右各一口
for i, p in enumerate(petals):
    for side, key, hk in ((0, "patL", "halfL"), (1, "patR", "halfR")):
        kind = p["kinds"][side]; cid = f"{'L' if side == 0 else 'R'}{i}"
        els = [el(e["s0"], pd(e["pts"]) + (" Z" if e["fill"] else ""), e["w"], e["fill"], 11, cid) for e in p[key]]
        if side == 0: els += [el(k / 10, pd(p["vein"][k * 6:k * 6 + 7]), 4, False, 12) for k in range(10)]
        steps.append({"paths": [{"id": cid, "walk": p["vein"], "band": p[hk], "z": 11}], "els": els})
        cap.append((f"第 {i + 1} 瓣・{'左' if side == 0 else '右'}半：{NAMES[kind][0]}", f"petal {i + 1}, {'left' if side == 0 else 'right'}: {NAMES[kind][1]}", f"pétalo {i + 1}: {NAMES[kind][2]}"))
# 12 花心：同心圈＋點
cr = [el(k / 4, pd(circle_px((CX, CY), r, 40)), 2.2, False, 12) for k, r in enumerate((14, 24))]
cr += [dot(0.5 + 0.5 * j / 16, CX + 34 * math.cos(j / 16 * 2 * math.pi), CY + 34 * math.sin(j / 16 * 2 * math.pi), 2.6, 12) for j in range(16)]
steps.append({"paths": [{"id": "ctr", "walk": R(circle_px((CX, CY), 40, 40)), "z": 12}], "els": cr}); cap.append(("花心的小點", "dots in the center", "puntos al centro"))
# 13–17 花瓣之間的背景（扇形，z 5，被花的紙色蓋住）
RING = 425
def wedge(a0, a1): return R([(CX, CY)] + [(CX + RING * math.cos(math.radians(a0 + (a1 - a0) * k / 30)), CY + RING * math.sin(math.radians(a0 + (a1 - a0) * k / 30))) for k in range(31)])
BG = [("ripples", "漣漪", "ripples", "ondas"), ("stipple", "點描", "dots", "puntos"), ("rays", "放射線", "rays", "rayos"), ("rings", "小圓圈", "circles", "círculos"), ("sparks", "小星星", "tiny stars", "estrellitas")]
random.seed(31)
for g in range(N):
    a0, a1 = ANG[g], ANG[(g + 1) % N] + (360 if g == N - 1 else 0); am = (a0 + a1) / 2; cid = f"bg{g}"; kind = BG[g][0]; E = []
    angu = lambda a: (a - a0) / (a1 - a0)
    if kind == "ripples":
        for r in range(80, RING - 10, 20):
            pts = [(CX + r * math.cos(math.radians(a0 + (a1 - a0) * k / 40)), CY + r * math.sin(math.radians(a0 + (a1 - a0) * k / 40))) for k in range(41)]
            E.append(el((r - 80) / (RING - 90), pd(pts), 2.2, False, 5, cid))
    if kind == "stipple":
        for _ in range(4000):
            if len(E) >= 400: break
            a = a0 + random.random() * (a1 - a0); r = 70 + random.random() * (RING - 80)
            if random.random() > 0.15 + ((r - 70) / (RING - 70)) ** 2: continue
            E.append(dot(angu(a), CX + r * math.cos(math.radians(a)), CY + r * math.sin(math.radians(a)), 2.1, 5, cid))
    if kind == "rays":
        for k in range(36):
            a = a0 + (a1 - a0) * (k + 0.5) / 36; E.append(el(k / 36, pd([(CX + 120 * math.cos(math.radians(a)), CY + 120 * math.sin(math.radians(a))), (CX + (RING - 12) * math.cos(math.radians(a)), CY + (RING - 12) * math.sin(math.radians(a)))]), 2, False, 5, cid))
    if kind == "rings":
        C_ = []
        for _ in range(3000):
            a = a0 + random.random() * (a1 - a0); r = 90 + random.random() * (RING - 110); rr = 6 + random.random() * 12
            x, y = CX + r * math.cos(math.radians(a)), CY + r * math.sin(math.radians(a))
            if any(math.hypot(x - c[0], y - c[1]) < rr + c[2] + 3 for c in C_): continue
            C_.append((x, y, rr)); E.append(el(angu(a), pd(circle_px((x, y), rr, 20)), 2.2, len(C_) % 4 == 0, 5, cid))
    if kind == "sparks":
        S_ = []
        for _ in range(3000):
            a = a0 + random.random() * (a1 - a0); r = 100 + random.random() * (RING - 120); x, y = CX + r * math.cos(math.radians(a)), CY + r * math.sin(math.radians(a))
            if any(math.hypot(x - q[0], y - q[1]) < 36 for q in S_): continue
            S_.append((x, y)); s = 6 + random.random() * 8
            E.append(el(angu(a), f"M{f1(x - s)},{f1(y)} L{f1(x + s)},{f1(y)} M{f1(x)},{f1(y - s)} L{f1(x)},{f1(y + s)}", 2, False, 5, cid))
    walk = R([(CX + 300 * math.cos(math.radians(a0 + (a1 - a0) * k / 30)), CY + 300 * math.sin(math.radians(a0 + (a1 - a0) * k / 30))) for k in range(31)])
    steps.append({"paths": [{"id": cid, "walk": walk, "band": wedge(a0, a1), "z": 5}], "els": E})
    cap.append((f"花瓣之間：{BG[g][1]}", f"between petals: {BG[g][2]}", f"entre pétalos: {BG[g][3]}"))
# 18 外圈；19 珠串
ring = R(circle_px((CX, CY), RING, 120))
steps.append({"paths": [{"id": "ring", "pts": ring, "closed": True, "z": 6}], "els": []}); cap.append(("外面一個大圓", "a big circle around it", "un gran círculo"))
steps.append({"paths": [{"id": "beadw", "walk": R(circle_px((CX, CY), RING + 16, 120)), "z": 6}],
              "els": [dot(k / 72, CX + (RING + 16) * math.cos(k / 72 * 2 * math.pi - math.pi / 2), CY + (RING + 16) * math.sin(k / 72 * 2 * math.pi - math.pi / 2), 4.5, 6) for k in range(72)]})
cap.append(("一圈珠串", "a ring of beads", "un anillo de cuentas"))
# 20 上方花邊（波浪）21 下方花邊（小草）
top = []
for j in range(3):
    for x0 in range(120, 960, 60):
        pts = [(x, 438 + j * 15 + 6 * math.sin(x / 20 + j)) for x in range(x0, min(960, x0 + 62), 4)]; top.append(el((x0 - 120) / 840, pd(pts), 2.4, False, 20))
steps.append({"paths": [{"id": "topw", "walk": [[120, 445], [960, 445]], "z": 20}], "els": top}); cap.append(("上面的波浪花邊", "a wavy border on top", "borde de olas"))
bot = []
for x in range(120, 962, 14):
    h = 18 + 10 * math.sin(x / 13); lean = 6 * math.sin(x / 7)
    bot.append(el((x - 120) / 840, f"M{x},1478 Q{x + lean * 0.4},{1478 - h * 0.6} {f1(x + lean)},{f1(1478 - h)}", 2.2, False, 20))
steps.append({"paths": [{"id": "botw", "walk": [[120, 1470], [960, 1470]], "z": 20}], "els": bot}); cap.append(("下面的小草", "little grass at the bottom", "pasto abajo"))
# 22 四個角落螺旋
corners = [(150, 540), (930, 540), (150, 1360), (930, 1360)]
steps.append({"paths": [{"id": "corn", "walk": [[150, 540], [930, 540], [930, 1360], [150, 1360]], "z": 20}],
              "els": [el(k / 4 + 0.05, pd(spiral_px(c, 34, 2.6)), 2.6, False, 20) for k, c in enumerate(corners)]}); cap.append(("四個角落的螺旋", "spirals in the corners", "espirales en las esquinas"))
# 23 瓣尖外的光點
tips = []
for i in range(N):
    tx, ty = P(i, 1.0, 0); a = math.atan2(ty - CY, tx - CX)
    for k, (dr, da, r) in enumerate(((22, 0, 5), (36, -0.09, 3.5), (36, 0.09, 3.5), (50, 0, 2.5))):
        tips.append(dot(i / N + k * 0.04, CX + (math.hypot(tx - CX, ty - CY) + dr) * math.cos(a + da), CY + (math.hypot(tx - CX, ty - CY) + dr) * math.sin(a + da), r, 21))
steps.append({"paths": [{"id": "tipw", "walk": R(circle_px((CX, CY), RING - 20, 60)), "z": 21}], "els": tips}); cap.append(("瓣尖外的小光點", "little lights at the tips", "lucecitas en las puntas"))
# 24 紙上星光
sp = []
random.seed(5)
for _ in range(3000):
    if len(sp) >= 16: break
    x, y = 120 + random.random() * 840, 480 + random.random() * 940
    if math.hypot(x - CX, y - CY) < RING + 40 or any(math.hypot(x - q[0], y - q[1]) < 60 for q in sp) or any(math.hypot(x - c[0], y - c[1]) < 60 for c in corners): continue
    sp.append((x, y))
spark = [el((x - 120) / 840, f"M{f1(x - 9)},{f1(y)} L{f1(x + 9)},{f1(y)} M{f1(x)},{f1(y - 9)} L{f1(x)},{f1(y + 9)}", 2, False, 21) for x, y in sp]
steps.append({"paths": [{"id": "spk", "walk": [[130, 600], [950, 1300]], "z": 21}], "els": spark}); cap.append(("撒一點星光", "sprinkle a little starlight", "polvo de estrellas"))
assert len(steps) == 24, len(steps)
T0, INTRO, IN, OUT = 0.5, 10.0, 4.0, 6.0
breaths = [{"i": k, "a": T0 + INTRO + k * 10, "m": T0 + INTRO + k * 10 + IN, "b": T0 + INTRO + (k + 1) * 10} for k in range(24)]
REVEAL = breaths[-1]["b"]; END = REVEAL + 4; TOTAL = REVEAL + 7.5
C = [(0.5, breaths[0]["a"] - 0.3, "拿紙筆，跟章魚畫 4 分鐘", "Grab a pen. Four minutes of doodling", "Toma un lápiz: cuatro minutos")]
for k, b in enumerate(breaths):
    zh, en, es = cap[k]; quiet = 4 <= k < 20
    C += [(b["a"], b["m"], f"吸——{zh}", f"In — {en}", f"Inhala: {es}"),
          (b["m"], b["b"], "吐——慢慢吐完" if quiet else "吐——走過去，變成墨水", "Out — slowly, all the way" if quiet else "Out — walk it into ink", "Exhala despacio" if quiet else "Exhala: se vuelve tinta")]
C += [(REVEAL, END, "上陰影。留言你畫的紋路 ✍️", "Add shadow. Show us your patterns ✍️", "Sombrea. Muéstranos tus patrones ✍️"), (END, TOTAL, "下次換一個圖案，一起畫", "New pattern next time. Draw with us", "Otro dibujo la próxima vez")]
caps = [{"a": a, "b": b, "zh": z, "en": e, "es": s} for a, b, z, e, s in C]
for c in caps: assert len(c["en"]) <= 48 and len(c["zh"]) <= 22, (c["en"], c["zh"])
titles = {"zh": "4 分鐘放鬆呼吸｜吸4吐6 靜心畫畫・跟小章魚畫一朵花纏繞畫 🐙 FeelFul",
          "en": "4-Min Relaxing Breath | 4-6 Breathing — Doodle a Flower with a Tiny Octopus 🐙 FeelFul",
          "es": "Respiración relajante 4 min | 4-6: dibuja una flor doodle con un pulpito 🐙 FeelFul"}
for k, v in titles.items(): assert len(v) <= 100, k
shade = [{"d": pd(p["vein"]), "w": 44, "o": 0.4, "clip": f"L{i}"} for i, p in enumerate(petals)] + [{"d": pd(p["vein"]), "w": 44, "o": 0.4, "clip": f"R{i}"} for i, p in enumerate(petals)] + \
        [{"d": pd(p["edge"]) + " Z", "w": 40, "o": 0.45, "clip": f"{s}{i}"} for i, p in enumerate(petals) for s in "LR"]
out = {"ep": 2, "tag": "-long", "long": True, "name": ["花瓣 長版", "Flower (long)", "Flor (largo)"], "inout": [4, 6], "total": TOTAL, "intro": breaths[0]["a"], "reveal": REVEAL, "end": END,
       "breaths": breaths, "steps": steps, "shade": shade, "captions": caps, "titles": titles, "music": "小星星-倒過來-靜心lofi拉丁-每小節倒-長版x4.wav",
       "theme": {"ink": INK, "dash": DASH, "paper": PAPER, "bg0": "#1f3a2c", "bg1": "#12251b", "inCol": "#4f8a63", "outCol": "#28a8d8", "soft": "#bfe0c8", "sub": "#e3f3e7"},
       "intro_txt": {"zh": ["吐一口氣，畫一筆", "EP2 長版 · 花瓣", "吸 4 秒・吐 6 秒・24 口氣・4 分鐘"], "en": ["Breathe out, draw a line", "EP2 LONG · FLOWER", "In 4 · Out 6 · 24 breaths · 4 minutes"]},
       "final": {"octo": [860, 470], "sign": [240, 1420]}}
p = f"{A}/ad/src/levels/doodle02L.json"; json.dump(out, open(p, "w"), ensure_ascii=False, separators=(",", ":"))
print("ok", TOTAL, [len(s["els"]) for s in steps], os.path.getsize(p) // 1024, "KB")
