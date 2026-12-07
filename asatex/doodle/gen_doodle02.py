# 纏繞畫呼吸 EP02 花瓣（11/14 用戶：每一瓣左右兩邊紋路不同，套上「小星星每小節倒・60 BPM 靜心 lo-fi 拉丁」）
# 時間軸完全對齊音樂（little_star_calm.py bar）：前奏 10.5 秒 → 6 口（吸 4 吐 6）→ 揭曉上陰影 4 → 片尾 3.5，共 78 秒。
#   第 1 口：花的外框（章魚走一圈 5 瓣）；第 2–6 口：一口一瓣，章魚沿葉脈從花心走到瓣尖，走過的地方左右兩種紋路長出來。
# 原創五瓣花，不照抄參考圖。輸出 ad/src/levels/doodle02.json（畫面 DoodleFlower.tsx、聲音 sound_doodle02.py、字幕 finish_doodle.py doodle02）
import json, math, os, random
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
CX, CY, N, R0, LP, WM = 540, 950, 5, 58, 330, 118
random.seed(12)
ANG = [-90 + i * 72 + (-6, 4, -3, 7, -5)[i] for i in range(N)]
LEN = [LP * k for k in (1.0, 0.94, 1.03, 0.97, 0.92)]
def hw(s): return WM * math.sin(math.pi * (0.13 + 0.87 * s)) ** 0.8 * (1 - 0.12 * s)
def P(i, s, v):
    a = math.radians(ANG[i]); d = (math.cos(a), math.sin(a)); nm = (-math.sin(a), math.cos(a))
    bend = 14 * math.sin(math.pi * s); r = R0 + s * LEN[i]; o = bend + v * hw(s)
    return (CX + d[0] * r + nm[0] * o, CY + d[1] * r + nm[1] * o)
R = lambda pts: [[round(x, 1), round(y, 1)] for x, y in pts]
def line(i, f, n=60): return [P(i, *f(k / n)) for k in range(n + 1)]
def half(i, sg):  # 半瓣多邊形：葉脈 → 邊 → 回來
    return line(i, lambda u: (u, 0)) + line(i, lambda u: (1 - u, sg))
def spiral_px(c, r, turns=2.6, n=50): return [(c[0] + r * (1 - k / n * 0.9) * math.cos(k / n * turns * 2 * math.pi), c[1] + r * (1 - k / n * 0.9) * math.sin(k / n * turns * 2 * math.pi)) for k in range(n + 1)]
def circle_px(c, r, n=28): return [(c[0] + r * math.cos(k / n * 2 * math.pi), c[1] + r * math.sin(k / n * 2 * math.pi)) for k in range(n + 1)]
# 紋路：回傳元素清單 {pts, w, fill, s0, s1}（s0→s1＝沿葉脈的位置，章魚走過就長出來）
def pat(kind, i, sg):
    E = []
    def add(pts, s0, s1=None, w=3, fill=False): E.append({"pts": R(pts), "w": w, "fill": fill, "s0": round(s0, 3), "s1": round(s1 if s1 is not None else s0 + 0.04, 3)})
    if kind == "lines":
        for c in (0.22, 0.42, 0.62, 0.82): add(line(i, lambda u, c=c: (0.03 + 0.94 * u, sg * c)), 0.03, 0.97)
    elif kind == "waves":
        for c in (0.25, 0.5, 0.75): add(line(i, lambda u, c=c: (0.03 + 0.94 * u, sg * (c + 0.07 * math.sin(u * 26 + c * 5))), 120), 0.03, 0.97)
    elif kind == "ribs":
        for s in [0.08 + k * 0.075 for k in range(12)]: add(line(i, lambda u, s=s: (s + 0.07 * u, sg * u), 12), s, s + 0.07)
    elif kind == "spirals":
        for k, s in enumerate([0.16 + j * 0.13 for j in range(6)]):
            v = 0.38 if k % 2 else 0.68; c = P(i, s, sg * v); add(spiral_px(c, 0.2 * hw(s) + 4), s)
    elif kind == "bubbles":
        for _ in range(60):
            s = 0.08 + random.random() * 0.84; v = 0.12 + random.random() * 0.8; r = (0.06 + random.random() * 0.12) * hw(s) + 3; c = P(i, s, sg * v)
            if any(math.hypot(c[0] - e["c"][0], c[1] - e["c"][1]) < r + e["r"] + 3 for e in E): continue
            E.append({"c": c, "r": r}); 
        out = []
        for j, e in enumerate(E):
            s = 0.08 + 0.84 * j / max(1, len(E)); fill = j % 3 == 0
            out.append({"pts": R(circle_px(e["c"], e["r"])), "w": 3, "fill": fill, "s0": 0, "s1": 0})
        # 依離花心距離排出現順序
        for o in out:
            cx = sum(p[0] for p in o["pts"]) / len(o["pts"]); cy = sum(p[1] for p in o["pts"]) / len(o["pts"])
            s = max(0.0, min(1.0, (math.hypot(cx - CX, cy - CY) - R0) / LEN[i])); o["s0"] = round(s, 3); o["s1"] = round(s + 0.04, 3)
        return out
    elif kind == "checker":
        ss = [0.06 + k * 0.08 for k in range(12)]; vs = [0, 0.25, 0.5, 0.75, 1.0]
        for a in range(len(ss) - 1):
            for b in range(4):
                if (a + b) % 2: continue
                q = line(i, lambda u: (ss[a], sg * (vs[b] + 0.25 * u)), 4) + line(i, lambda u: (ss[a] + 0.08 * u, sg * vs[b + 1]), 4) + line(i, lambda u: (ss[a + 1], sg * (vs[b + 1] - 0.25 * u)), 4) + line(i, lambda u: (ss[a + 1] - 0.08 * u, sg * vs[b]), 4)
                add(q, ss[a], ss[a] + 0.05, 2, True)
    elif kind == "scales":
        for a, s in enumerate([0.1 + k * 0.085 for k in range(10)]):
            for b in range(4):
                v0 = (b + (0.5 if a % 2 else 0)) * 0.25
                if v0 + 0.25 > 1.02: continue
                add(line(i, lambda u: (s + 0.07 * math.sin(math.pi * u), sg * (v0 + 0.25 * u)), 14), s, s + 0.06)
    elif kind == "zigzag":
        for s in [0.1 + k * 0.1 for k in range(9)]: add(line(i, lambda u, s=s: (s + (0.035 if int(u * 8) % 2 else 0) + 0.035 * ((u * 8) % 1) * (-1 if int(u * 8) % 2 else 1), sg * u), 64), s, s + 0.06)
    return E
PAIRS = [("lines", "spirals"), ("bubbles", "ribs"), ("waves", "checker"), ("scales", "zigzag"), ("ribs", "bubbles")]
NAMES = {"lines": ("直線", "lines", "líneas"), "spirals": ("螺旋", "spirals", "espirales"), "bubbles": ("泡泡", "bubbles", "burbujas"), "ribs": ("葉脈", "veins", "nervios"),
         "waves": ("波浪", "waves", "olas"), "checker": ("格子", "checks", "cuadros"), "scales": ("魚鱗", "scales", "escamas"), "zigzag": ("鋸齒", "zigzags", "zigzags")}
petals = []
for i in range(N):
    L_, R_ = PAIRS[i]
    petals.append({"vein": R(line(i, lambda u: (u, 0))), "halfL": R(half(i, -1)), "halfR": R(half(i, 1)),
                   "edge": R(line(i, lambda u: (u, -1)) + line(i, lambda u: (1 - u, 1))), "patL": pat(L_, i, -1), "patR": pat(R_, i, 1), "kinds": [L_, R_]})
# 外框一筆走完：每瓣 左邊→瓣尖→右邊，再沿花心圓走到下一瓣
outline = []
for i in range(N):
    outline += line(i, lambda u: (u, -1)) + line(i, lambda u: (1 - u, 1))
    a0 = math.atan2(outline[-1][1] - CY, outline[-1][0] - CX); nx = P((i + 1) % N, 0, -1); a1 = math.atan2(nx[1] - CY, nx[0] - CX)
    if a1 < a0: a1 += 2 * math.pi
    rr = math.hypot(outline[-1][0] - CX, outline[-1][1] - CY)
    outline += [(CX + rr * math.cos(a0 + (a1 - a0) * k / 6), CY + rr * math.sin(a0 + (a1 - a0) * k / 6)) for k in range(1, 7)]
center = [circle_px((CX, CY), R0 - 14, 40)] + [R(circle_px((CX + 22 * math.cos(math.radians(ANG[i] + 36)), CY + 22 * math.sin(math.radians(ANG[i] + 36))), 9, 16)) for i in range(N)]
T0, INTRO, IN, OUT = 0.5, 10.0, 4.0, 6.0   # 跟音樂一樣：t0＋前奏 10 拍
B = []
for k in range(6):
    a = T0 + INTRO + k * (IN + OUT); B.append({"i": k, "s": "outline" if k == 0 else f"p{k - 1}", "a": a, "m": a + IN, "b": a + IN + OUT})
REVEAL = B[-1]["b"]; END = REVEAL + 4.0; TOTAL = 78.0
C = [(0.3, REVEAL - 60 - 0.2, "拿紙筆，跟章魚畫一朵花", "Grab a pen. Let's doodle a flower", "Toma un lápiz. Dibujemos una flor")]
C += [(B[0]["a"], B[0]["m"], "吸——花的外框浮出來", "In — the flower outline appears", "Inhala: aparece el contorno"),
      (B[0]["m"], B[0]["b"], "吐——走一圈，五片花瓣", "Out — walk around five petals", "Exhala: recorre los cinco pétalos")]
for k in range(1, 6):
    l, r = PAIRS[k - 1]
    C += [(B[k]["a"], B[k]["m"], f"吸——第 {k} 瓣：{NAMES[l][0]}｜{NAMES[r][0]}", f"In — petal {k}: {NAMES[l][1]} | {NAMES[r][1]}", f"Inhala: pétalo {k}, {NAMES[l][2]} | {NAMES[r][2]}"),
          (B[k]["m"], B[k]["b"], "吐——走過葉脈，兩邊長出紋路", "Out — walk the vein, patterns grow", "Exhala: camina y crecen los patrones")]
C += [(REVEAL, END, "上陰影。留言你畫的紋路 ✍️", "Add shadow. Show us your patterns ✍️", "Sombrea. Muéstranos tus patrones ✍️"),
      (END, TOTAL, "下次換一個圖案，一起畫", "New pattern next time. Draw with us", "Otro dibujo la próxima vez")]
titles = {"zh": "放鬆呼吸｜吸4吐6 吐一口氣畫一筆・跟小章魚畫花瓣纏繞畫 🐙 FeelFul",
          "en": "Relaxing Breath | 4-6 Breathing — Doodle a Flower with a Tiny Octopus 🐙 FeelFul",
          "es": "Respiración relajante | 4-6: dibuja una flor doodle con un pulpito 🐙 FeelFul"}
data = {"ep": 2, "name": ["花瓣", "Flower", "Flor"], "total": TOTAL, "intro": B[0]["a"], "reveal": REVEAL, "end": END, "breaths": B, "petals": petals,
        "outline": R(outline), "center": [R(center[0])] + center[1:], "cx": CX, "cy": CY, "music": "小星星-倒過來-靜心lofi拉丁-每小節倒.wav",
        "captions": [{"a": a, "b": b, "zh": z, "en": e, "es": s} for a, b, z, e, s in C], "titles": titles}
for k, v in titles.items(): assert len(v) <= 100, (k, len(v))
for c in data["captions"]: assert len(c["en"]) <= 48 and len(c["zh"]) <= 22, (c["en"], c["zh"])
json.dump(data, open(f"{A}/ad/src/levels/doodle02.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("ok", TOTAL, "breaths", [b["a"] for b in B], "elements", sum(len(p["patL"]) + len(p["patR"]) for p in petals))
