# 纏繞畫呼吸 EP01 長版（16:9，24 口氣 吸4吐6，約 4 分 18 秒）：沿用 gen_doodle.py 的愛心（同一份亂數），不快轉——一口氣一串螺旋。
# 1 心 → 2 分隔線 → 3–5 三條波浪＋捲鬚 → 6 大螺旋 → 7–18 小螺旋（每口一串）→ 19 右區塗黑 → 20 左區點描 → 21 內圈雙線 → 22 珠串 → 23 小愛心 → 24 光芒。
# 配樂：小星星-倒過來（整首倒）-靜心lofi拉丁-長版x4。輸出 ad/src/levels/doodle01L.json（播放器 DoodleSteps.tsx wide）。
import json, math, os, random
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
src = open(f"{H_}/gen_doodle.py").read(); src = src[:src.index("INTRO, IN, OUT, FF")]
ns = {"__file__": f"{H_}/gen_doodle.py"}; exec(src, ns)
HP, DIV, S, SP, BIG, CX, CY, K, TOP, TIP, spiral, ok, inside, R = (ns[k] for k in "HP DIV S SP BIG CX CY K TOP TIP spiral ok inside R".split())
INK, DASH, PAPER = "#26202e", "#8e83b0", "#f7f2e8"
f1 = lambda v: f"{v:.1f}"
pd = lambda pts: "M" + " L".join(f"{f1(x)},{f1(y)}" for x, y in pts)
def el(u, d, w=3, fill=False, z=0, clip=None, col=None):
    e = {"u": round(u, 3), "s": f'<path d="{d}" fill="{(col or INK) if fill else "none"}" stroke="{col or INK}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>',
         "d": f'<path d="{d}" fill="none" stroke="{DASH}" stroke-width="{max(2.2, w * 0.7)}" stroke-dasharray="6 8" stroke-linecap="round"/>' if not col else "", "z": z}
    if clip: e["clip"] = clip
    return e
def dot(u, x, y, r=2.2, z=0, clip=None): e = {"u": round(u, 3), "s": f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{r}" fill="{INK}"/>', "d": "", "z": z}; e.update({"clip": clip} if clip else {}); return e
segs = lambda pts, w, z, clip=None, n=12: [el(k / n, pd(pts[k * len(pts) // n: (k + 1) * len(pts) // n + 1]), w, False, z, clip) for k in range(n)]
RREG = R(HP[:121] + DIV[::-1]); LREG = R(DIV + HP[120:])
steps, cap = [], []
steps.append({"paths": [{"id": "heart", "pts": R(HP), "closed": True, "fill": True, "z": 10}], "els": []}); cap.append(("一顆心", "a heart", "un corazón"))
steps.append({"paths": [{"id": "div", "walk": R(DIV), "z": 12}, {"id": "R", "band": RREG, "clipOnly": True, "z": 12}, {"id": "L", "band": LREG, "clipOnly": True, "z": 12}], "els": segs(DIV, 5, 13)}); cap.append(("彎彎的線，分成兩區", "a curvy line splits it in two", "una línea curva"))
for j in range(3):
    w = S[f"wave{j}"]; cur = [c for k, c in S.items() if c.get("parent") == f"wave{j}"]
    steps.append({"paths": [{"id": f"wv{j}", "walk": w["pts"], "z": 11}], "els": segs(w["pts"], 4.5, 11, "L") + [el(c["at"] + 0.03, pd(c["pts"]), 3.5, False, 11, "L") for c in cur]})
    cap.append((["左邊：第一條波浪", "第二條波浪", "第三條波浪"][j], ["left: the first wave", "a second wave", "a third wave"][j], ["primera ola", "segunda ola", "tercera ola"][j]))
bs = S["bigspiral"]["pts"]; steps.append({"paths": [{"id": "big", "walk": bs, "z": 11}], "els": segs(bs, 4.5, 11, "R", 20)}); cap.append(("右邊：一個大螺旋", "right: one big spiral", "una gran espiral"))
# 小螺旋：依位置排好，分 12 串
groups = [SP[g * len(SP) // 12:(g + 1) * len(SP) // 12] for g in range(12)]
for g, grp in enumerate(groups):
    walk = R([(x, y) for x, y, r in grp]) if len(grp) > 1 else R([(grp[0][0], grp[0][1]), (grp[0][0] + 1, grp[0][1])])
    E = [el((k + 0.2) / len(grp), pd(spiral(x, y, r)), 3.5, False, 11, "R") for k, (x, y, r) in enumerate(grp)]
    steps.append({"paths": [{"id": f"sg{g}", "walk": walk, "z": 11}], "els": E}); cap.append((f"一口氣，一串螺旋（{g + 1}/12）", f"one breath, a row of spirals ({g + 1}/12)", f"espirales ({g + 1}/12)"))
# 19 右區塗黑（螺旋留白）：一條一條由上往下塗
ys = [min(p[1] for p in RREG) + k * 30 for k in range(int((TIP - TOP + 260) / 30) + 1)]
blk = [{"u": round(k / len(ys), 3), "s": f'<rect x="{CX - 160}" y="{f1(y)}" width="560" height="31" fill="{INK}"/>', "d": "", "z": 11, "clip": "R"} for k, y in enumerate(ys)]
holes = [{"u": round(min(1, max(0, (y - ys[0]) / (ys[-1] - ys[0]))) + 0.02, 3), "s": f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(r + 2)}" fill="{PAPER}"/>' + f'<path d="{pd(spiral(x, y, r))}" fill="none" stroke="{INK}" stroke-width="3.5"/>', "d": "", "z": 11, "clip": "R"} for x, y, r in SP + [BIG]]
holes[-1]["s"] = f'<circle cx="{BIG[0]}" cy="{BIG[1]}" r="{BIG[2] + 3}" fill="{PAPER}"/><path d="{pd(bs)}" fill="none" stroke="{INK}" stroke-width="4.5"/>'
steps.append({"paths": [{"id": "fillw", "walk": [[CX + 120, TOP - 40], [CX + 160, TIP - 60]], "z": 11}], "els": blk + holes}); cap.append(("右邊塗黑，螺旋留白", "fill the right side black", "rellena de negro"))
# 20 左區點描（波浪之間）
random.seed(9); dots = []
for _ in range(20000):
    if len(dots) >= 360: break
    x = CX - 360 + random.random() * 360; y = TOP - 200 + random.random() * (TIP - TOP + 200)
    if not ok(x, y, -1, 6): continue
    if any(min(math.hypot(x - p[0], y - p[1]) for p in S[f"wave{j}"]["pts"][::2]) < 10 for j in range(3)): continue
    dots.append(dot((y - TOP + 200) / (TIP - TOP + 200), x, y, 2, 11, "L"))
steps.append({"paths": [{"id": "dotw", "walk": [[CX - 200, TOP - 150], [CX - 60, TIP - 80]], "z": 11}], "els": dots}); cap.append(("左邊撒點點", "dots on the left side", "puntos a la izquierda"))
# 21 內圈雙線（心往內縮）
inner = R([(CX + (x - CX) * 0.93, CY + 25 + (y - CY - 25) * 0.93) for x, y in HP])
steps.append({"paths": [{"id": "inn", "walk": inner, "z": 13}], "els": segs(inner, 3, 13, "heart", 24)}); cap.append(("心裡再描一圈", "trace a second line inside", "una segunda línea"))
# 22 心外珠串
outer = [(CX + (x - CX) * 1.08, CY - 20 + (y - CY + 20) * 1.08) for x, y in HP]
steps.append({"paths": [{"id": "bead", "walk": R(outer), "z": 14}], "els": [dot(k / 60, *outer[k * 4], 5, 14) for k in range(60)]}); cap.append(("心外一圈珠串", "a ring of beads outside", "cuentas alrededor"))
# 23 紙上小愛心
def mini(x, y, s): return pd([(x + s * 16 * math.sin(t) ** 3 / 16, y - s * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in [i / 30 * 2 * math.pi for i in range(31)]]) + " Z"
random.seed(4); mh = []
for _ in range(4000):
    if len(mh) >= 14: break
    x, y = 130 + random.random() * 820, 450 + random.random() * 1010
    if inside(x, y, [(CX + (a - CX) * 1.2, CY - 20 + (b - CY + 20) * 1.2) for a, b in HP[::4]]) or any(math.hypot(x - q[0], y - q[1]) < 80 for q in mh): continue
    mh.append((x, y))
steps.append({"paths": [{"id": "mh", "walk": [[140, 470], [940, 1450]], "z": 20}], "els": [el((x - 130) / 820, mini(x, y, 14 + (k % 3) * 5), 2.6, k % 3 == 0, 20) for k, (x, y) in enumerate(mh)]}); cap.append(("紙上撒小愛心", "little hearts around it", "corazoncitos"))
# 24 光芒（心外放射短線）
rays = []
for k in range(48):
    p = outer[k * 5]; a = math.atan2(p[1] - (CY + 20), p[0] - CX)
    rays.append(el(k / 48, pd([(p[0] + 18 * math.cos(a), p[1] + 18 * math.sin(a)), (p[0] + (34 + 10 * (k % 2)) * math.cos(a), p[1] + (34 + 10 * (k % 2)) * math.sin(a))]), 2.4, False, 14))
steps.append({"paths": [{"id": "ray", "walk": R(outer), "z": 14}], "els": rays}); cap.append(("最後：心在發光", "last: the heart glows", "el corazón brilla"))
assert len(steps) == 24, len(steps)
T0, INTRO = 0.5, 10.0
breaths = [{"i": k, "a": T0 + INTRO + k * 10, "m": T0 + INTRO + k * 10 + 4, "b": T0 + INTRO + (k + 1) * 10} for k in range(24)]
REVEAL = breaths[-1]["b"]; END = REVEAL + 4; TOTAL = REVEAL + 7.5
C = [(0.5, breaths[0]["a"] - 0.3, "拿紙筆，跟章魚畫 4 分鐘", "Grab a pen. Four minutes of doodling", "Toma un lápiz: cuatro minutos")]
for k, b in enumerate(breaths):
    zh, en, es = cap[k]; quiet = 4 <= k < 20
    C += [(b["a"], b["m"], f"吸——{zh}", f"In — {en}", f"Inhala: {es}"),
          (b["m"], b["b"], "吐——慢慢吐完" if quiet else "吐——走過去，變成墨水", "Out — slowly, all the way" if quiet else "Out — walk it into ink", "Exhala despacio" if quiet else "Exhala: se vuelve tinta")]
C += [(REVEAL, END, "上陰影。留言你畫的 ✍️", "Add shadow. Show us yours ✍️", "Sombrea. Muéstranos el tuyo ✍️"), (END, TOTAL, "下次換一個圖案，一起畫", "New pattern next time. Draw with us", "Otro dibujo la próxima vez")]
caps = [{"a": a, "b": b, "zh": z, "en": e, "es": s} for a, b, z, e, s in C]
for c in caps: assert len(c["en"]) <= 48 and len(c["zh"]) <= 22, (c["en"], c["zh"])
titles = {"zh": "4 分鐘放鬆呼吸｜吸4吐6 靜心畫畫・跟小章魚畫一顆愛心纏繞畫 🐙 FeelFul",
          "en": "4-Min Relaxing Breath | 4-6 Breathing — Doodle a Heart with a Tiny Octopus 🐙 FeelFul",
          "es": "Respiración relajante 4 min | 4-6: dibuja un corazón doodle con un pulpito 🐙 FeelFul"}
for k, v in titles.items(): assert len(v) <= 100, k
shade = [{"d": pd(HP) + " Z", "w": 70, "o": 0.5, "clip": "heart"}]
out = {"ep": 1, "tag": "-long", "long": True, "name": ["愛心 長版", "Heart (long)", "Corazón (largo)"], "inout": [4, 6], "total": TOTAL, "intro": breaths[0]["a"], "reveal": REVEAL, "end": END,
       "breaths": breaths, "steps": steps, "shade": shade, "captions": caps, "titles": titles, "music": "小星星-倒過來-靜心lofi拉丁-長版x4.wav",
       "theme": {"ink": INK, "dash": DASH, "paper": PAPER, "bg0": "#2d2346", "bg1": "#1a1430", "inCol": "#6a3fd8", "outCol": "#28a8d8", "soft": "#d6c9f5", "sub": "#ece6fb"},
       "intro_txt": {"zh": ["吐一口氣，畫一筆", "EP1 長版 · 愛心", "吸 4 秒・吐 6 秒・24 口氣・4 分鐘"], "en": ["Breathe out, draw a line", "EP1 LONG · HEART", "In 4 · Out 6 · 24 breaths · 4 minutes"]},
       "final": {"octo": [860, 1330], "sign": [200, 1440]}}
p = f"{A}/ad/src/levels/doodle01L.json"; json.dump(out, open(p, "w"), ensure_ascii=False, separators=(",", ":"))
print("ok", TOTAL, [len(s["els"]) for s in steps], os.path.getsize(p) // 1024, "KB")
