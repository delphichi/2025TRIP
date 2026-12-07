# 纏繞畫呼吸 Short EP01 愛心：時間軸＋所有筆畫座標 → ad/src/levels/doodle.json
# 規則（用戶 11/14）：吸氣＝紙上淡淡浮出虛線；吐氣＝章魚走在線上，走過變深色實線。
# 畫面 levels/DoodleBreath.tsx、聲音 sound_doodle.py、字幕 finish_doodle.py 都讀這份。
# 節奏：開頭 5 → 6 口（吸 4 吐 6）中間第 5 口後快轉 5 秒 → 揭曉 4 → 片尾 4。
import json, math, os, random
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
CX, CY, K = 540, 960, 22
def heart(n=240):
    out = []
    for i in range(n + 1):
        t = i / n * 2 * math.pi
        out.append((CX + K * 16 * math.sin(t) ** 3, CY - K * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))))
    return out
HP = heart(); TOP, TIP = CY - K * 5, CY + K * 17
def bez(t, a, b, c, d): return (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
DIVC = [(CX, TOP), (CX - 120, TOP + 130), (CX + 120, TOP + 260), (CX - 10, TIP)]
DIV = [(bez(i / 80, *[p[0] for p in DIVC]), bez(i / 80, *[p[1] for p in DIVC])) for i in range(81)]
def divx(y): return min(DIV, key=lambda p: abs(p[1] - y))[0]
def inside(x, y, poly=HP):
    c = False; j = len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i]; xj, yj = poly[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
        j = i
    return c
def ok(x, y, side, m=10):  # side -1 左區、+1 右區；離邊界 m
    if not inside(x, y): return False
    return (x < divx(y) - m) if side < 0 else (x > divx(y) + m)
def spiral(x, y, r, turns=3, n=90):
    return [(x + r * (1 - i / n * 0.92) * math.cos(i / n * turns * 2 * math.pi), y + r * (1 - i / n * 0.92) * math.sin(i / n * turns * 2 * math.pi)) for i in range(n + 1)]
def curl(x, y, s, d):
    return [(x + (px - x) * d, py) for px, py in spiral(x, y, 13 * s, 1.6, 30)]
R = lambda pts: [[round(x, 1), round(y, 1)] for x, y in pts]

S = {}  # 筆畫 id → {pts, w}
S["heartR"] = {"pts": R(HP[:121]), "w": 7}
S["heartL"] = {"pts": R(HP[120:]), "w": 7}
S["div"] = {"pts": R(DIV), "w": 5}
# 左區波浪：只留在心裡、分隔線左邊最長的一段
waves = []
for j, dx in enumerate([-165, -250, -80]):
    pts = [(CX + dx + 22 * math.sin(y / 70 + j * 1.3) + (y - TOP) * 0.12, y) for y in range(TOP - 220, TIP, 6)]
    best, cur = [], []
    for p in pts:
        if ok(p[0], p[1], -1, 8): cur.append(p)
        else:
            if len(cur) > len(best): best = cur
            cur = []
    if len(cur) > len(best): best = cur
    wid = f"wave{j}"; S[wid] = {"pts": R(best), "w": 4.5}; waves.append(wid)
    for i, (x, y) in enumerate(best[6::14]):
        d = 1 if i % 2 else -1; cx = x + 22 * d
        if ok(cx, y, -1, 16): S[f"{wid}_c{i}"] = {"pts": R(curl(cx, y, 1 + (i % 3) * 0.25, d)), "w": 3.5, "parent": wid, "at": round((6 + i * 14) / len(best), 3)}
# 右區：先放一個大螺旋（第 5 口畫），再塞小螺旋
BIG = (720, 1000, 62)
S["bigspiral"] = {"pts": R(spiral(*BIG, 3.2, 140)), "w": 4.5}
random.seed(7); SP = []
for k in range(40000):
    if len(SP) >= 80: break
    r = 22 + random.random() * 26 * (1 - k / 50000); x = CX - 60 + random.random() * 440; y = 620 + random.random() * 720
    if not ok(x, y, 1, r * 0.25): continue
    if math.hypot(x - BIG[0], y - BIG[1]) < BIG[2] + r + 6: continue
    if any(math.hypot(s[0] - x, s[1] - y) < s[2] + r + 4 for s in SP): continue
    SP.append((x, y, r))
SP.sort(key=lambda s: (round(s[1] / 60), s[0]))
for i, (x, y, r) in enumerate(SP): S[f"sp{i}"] = {"pts": R(spiral(x, y, r)), "w": 3.5, "c": [round(x, 1), round(y, 1), round(r, 1)]}

INTRO, IN, OUT, FF, REV, ENDL = 5.0, 4.0, 6.0, 5.0, 4.0, 4.0
plan = [("heartR", "右半顆心", "Right half of the heart", "Mitad derecha del corazón"),
        ("heartL", "左半顆心", "Now the left half", "Ahora la mitad izquierda"),
        ("div", "一條彎彎的線，把心分成兩區", "One curvy line splits the heart", "Una línea curva divide el corazón"),
        ("wave0", "左邊：一條波浪，長出小捲鬚", "Left: a wave grows little curls", "Izquierda: una ola con rizos"),
        ("bigspiral", "右邊：一口氣，一個螺旋", "Right: one breath, one spiral", "Derecha: una respiración, una espiral"),
        ("shade", "最後一口長長吐氣，上陰影", "Last long breath out: add shadow", "Última exhalación: la sombra")]
B, t = [], INTRO
for i, (sid, *_) in enumerate(plan):
    if i == 5: ff = {"a": t, "b": t + FF}; t += FF
    B.append({"i": i, "s": sid, "a": t, "m": t + IN, "b": t + IN + OUT}); t += IN + OUT
REVEAL = t; END = REVEAL + REV; TOTAL = END + ENDL
ffItems = [k for k in S if k.startswith("wave") and k != "wave0" and "_c" not in k]
ffItems = [x for w in ffItems for x in [w] + [k for k in S if S[k].get("parent") == w]] + [k for k in S if k.startswith("sp")]

C = [(0.2, INTRO, "拿一張紙一支筆，跟章魚一起畫", "Grab a pen and paper. Draw along!", "Toma papel y lápiz. ¡Dibuja con nosotros!")]
for b, (sid, zh, en, es) in zip(B, plan):
    if b["i"] == 0:
        C += [(b["a"], b["m"], "吸 4 秒——虛線浮出來", "In for 4 — a dotted line appears", "Inhala 4: aparece una línea punteada"),
              (b["m"], b["b"], "吐 6 秒——走過的地方變成線", "Out for 6 — walk it into ink", "Exhala 6: camina y se vuelve tinta")]
    else:
        C += [(b["a"], b["m"], f"吸——{zh}", f"In — {en}", f"Inhala: {es}"), (b["m"], b["b"], "吐——慢慢畫", "Out — draw it slowly", "Exhala: dibuja despacio")]
    if b["i"] == 4: C.append((ff["a"], ff["b"], "快轉 ▶▶ 一口氣一筆，畫滿它", "Fast forward ▶▶ one breath, one line", "Avance ▶▶ una respiración, una línea"))
C += [(REVEAL, END, "畫好了。留言你畫的 ✍️", "Done. Show us yours in the comments ✍️", "Listo. Muéstranos el tuyo ✍️"),
      (END, TOTAL, "下次換一個圖案，一起畫", "New pattern next time. Draw with us", "Otro dibujo la próxima vez")]
titles = {"zh": "放鬆呼吸｜吸4吐6 吐一口氣畫一筆・跟小章魚畫愛心纏繞畫 🐙 FeelFul",
          "en": "Relaxing Breath | 4-6 Breathing — Draw a Doodle Heart with a Tiny Octopus 🐙 FeelFul",
          "es": "Respiración relajante | 4-6: dibuja un corazón doodle con un pulpito 🐙 FeelFul"}
data = {"ep": 1, "total": TOTAL, "intro": INTRO, "ff": ff, "ffItems": ffItems, "reveal": REVEAL, "end": END, "breaths": B, "strokes": S,
        "heart": R(HP), "div": R(DIV), "big": BIG, "captions": [{"a": a, "b": b, "zh": z, "en": e, "es": s} for a, b, z, e, s in C], "titles": titles}
for k, v in titles.items(): assert len(v) <= 100, (k, len(v))
for c in data["captions"]: assert len(c["en"]) <= 48 and len(c["zh"]) <= 22, (c["en"], c["zh"])
json.dump(data, open(f"{A}/ad/src/levels/doodle.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("ok", TOTAL, "spirals", len(SP), "curls", sum(1 for k in S if "_c" in k), "ff", len(ffItems))
