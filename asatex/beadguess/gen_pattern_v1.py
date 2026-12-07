# 〈猜猜我拼什麼〉拼豆圖案產生器：用形狀算出格子（原創錦鯉＋荷葉，不照抄任何現成圖紙）
# 輸出 ../ad/src/levels/beadpattern.json ＋ 預覽 pattern.png
import json, os, math
from PIL import Image, ImageDraw
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
C, R = 26, 40
COL = {"W": "#8fdcd0", "G": "#9cc22c", "D": "#1f8a4c", "O": "#f2581c", "H": "#fbf6ee", "K": "#1b1b1b"}
g = [["W"] * C for _ in range(R)]
def pad(cx, cy, r, notch):  # 荷葉：圓＋缺口＋深綠邊
    for y in range(R):
        for x in range(C):
            d = math.hypot(x - cx, y - cy); a = math.degrees(math.atan2(y - cy, x - cx)) % 360
            if d <= r and not (abs((a - notch + 180) % 360 - 180) < 22 and d > 0.8):
                g[y][x] = "D" if d > r - 1.0 else "G"
            if d <= r - 1.0 and abs((a - notch + 180) % 360 - 180) < 3 and d < r - 2: g[y][x] = "D"
pad(3.5, 4.5, 4.6, 20); pad(23, 33, 5.2, 200); pad(2, 26, 3.6, 330); pad(24.5, 12, 2.6, 160)
# 錦鯉：沿 S 曲線的圓，頭在上
def spine(u):  # u 0 頭 → 1 尾
    return 13 + 2.6 * math.sin(u * math.pi * 1.2 + 0.4), 6 + u * 21
def body_r(u): return 3.6 * (1 - u) ** 0.7 * min(1, (u + 0.12) * 4) + 0.9
koi = set()
for i in range(400):
    u = i / 399; sx, sy = spine(u); r = body_r(u)
    for y in range(R):
        for x in range(C):
            if math.hypot(x - sx, (y - sy) * 0.9) <= r: koi.add((x, y))
# 尾鰭：扇形
tx, ty = spine(1.0)
for y in range(R):
    for x in range(C):
        dx, dy = x - tx, y - ty
        if -0.5 <= dy <= 5.5 and abs(dx) <= 0.8 + dy * 0.9 and not (dy > 3.6 and abs(dx) < 1.2 + (dy - 3.6)): koi.add((x, y))
# 胸鰭
for side in (-1, 1):
    fx, fy = spine(0.2)
    for y in range(R):
        for x in range(C):
            dx, dy = (x - fx) * side, y - fy
            if 2.4 <= dx <= 5.6 and (dx - 2.4) * 0.6 - 0.5 <= dy <= 1.5 + (dx - 2.4) * 0.9: koi.add((x, y))
for (x, y) in koi:
    if 0 <= x < C and 0 <= y < R: g[y][x] = "O"
# 白斑：幾個橢圓
for cx, cy, rx, ry in [(12.5, 6.2, 1.6, 1.2), (14.5, 11, 1.8, 2.2), (11.5, 15.5, 1.4, 1.6), (13.5, 21, 1.2, 1.8), (16.6, 9.6, 3, 0.8), (9.6, 9.6, 3, 0.8)]:
    for y in range(R):
        for x in range(C):
            if (x, y) in koi and ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1: g[y][x] = "H"
# 眼睛
ex, ey = spine(0.03)
for dx in (-2, 2): g[round(ey + 1)][round(ex + dx)] = "K"
json.dump({"cols": C, "rows": R, "colors": COL, "grid": ["".join(r) for r in g]}, open(f"{A}/ad/src/levels/beadpattern.json", "w"), indent=0)
from collections import Counter; print(Counter("".join("".join(r) for r in g)))
im = Image.new("RGB", (C * 16, R * 16), "#ddd"); d = ImageDraw.Draw(im)
for y in range(R):
    for x in range(C): d.ellipse([x * 16 + 1, y * 16 + 1, x * 16 + 15, y * 16 + 15], fill=COL[g[y][x]])
im.save(f"{H_}/pattern.png"); print("ok")
