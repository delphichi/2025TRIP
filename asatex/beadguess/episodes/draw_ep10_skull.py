# EP10 亡靈節糖骷髏（11/14 用戶貼素材網參考圖）：只學方向，原創手畫 24×24，左右對稱
# 順序：青綠點 → 粉紅花 → 橘眼圈 → 深紫眼窩/鼻/嘴線 → 最後白色頭骨揭曉
import os
H_ = os.path.dirname(os.path.abspath(__file__))
COL = {"T": "#2bb3a8", "P": "#f0609a", "O": "#f39a1e", "K": "#3a2140", "H": "#fbf6ee"}
N = 24
g = [["."] * N for _ in range(N)]
def ell(cx, cy, rx, ry, ch, only=None):
    for y in range(N):
        for x in range(N):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 and (only is None or g[y][x] in only): g[y][x] = ch
def sym(pts, ch):  # 左右對稱放點（x 是左半）
    for x, y in pts: g[y][x] = ch; g[y][23 - x] = ch
ell(11.5, 9.0, 10.3, 8.8, "H")            # 頭蓋
ell(11.5, 15.0, 8.6, 4.2, "H")            # 顴骨
ell(11.5, 19.2, 5.6, 3.6, "H")            # 下巴
for cx in (6.9, 16.1):
    ell(cx, 11.0, 3.5, 3.3, "O"); ell(cx, 11.0, 2.2, 2.1, "K")   # 橘眼圈＋深色眼窩
sym([(10, 14), (10, 15), (11, 15), (11, 16)], "K")              # 倒愛心鼻
for x in range(8, 16): g[18][x] = "K"; g[20][x] = "K"             # 牙齒上下線
sym([(8, 19), (10, 19)], "K"); sym([(9, 19), (11, 19)], "H")     # 牙縫
sym([(10, 3), (11, 4), (10, 4), (11, 5)], "P")                   # 額頭粉紅愛心
sym([(4, 6), (3, 7), (5, 7), (4, 8)], "P"); sym([(4, 7)], "O")   # 太陽穴小花（橘花心）
sym([(5, 15), (4, 16), (6, 16), (5, 17)], "P"); sym([(5, 16)], "O")  # 臉頰小花
sym([(7, 3), (8, 2), (5, 4), (11, 7), (2, 10), (3, 13)], "T")    # 青綠點點
sym([(11, 21), (10, 22)], "T"); g[22][11] = g[22][12] = "T"; g[21][11] = g[21][12] = "P"  # 下巴青綠小花＋粉紅花心
open(f"{H_}/ep10_skull.txt", "w").write("\n".join("".join(r) for r in g) + "\n")
from PIL import Image, ImageDraw
im = Image.new("RGB", (24 * 20 + 40, 24 * 20 + 40), "#c9b8e8"); d = ImageDraw.Draw(im)
for y in range(N):
    for x in range(N):
        if g[y][x] != ".": d.ellipse([20 + x * 20, 20 + y * 20, 38 + x * 20, 38 + y * 20], fill=COL[g[y][x]])
im.save(f"{H_}/ep10_skull.png"); print("\n".join("".join(r) for r in g))
