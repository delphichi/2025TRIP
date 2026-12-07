# EP02 狐狸：原創手畫（只學「坐姿大頭萌狐狸、四色、不鋪背景」的方向，不照抄格子）→ ep02_fox.txt
import math, os
C, R = 28, 30; g = [["."] * C for _ in range(R)]
def ell(cx, cy, rx, ry, ch, only=None):
    for y in range(R):
        for x in range(C):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 and (only is None or g[y][x] in only): g[y][x] = ch
def tri(p, ch):
    (x1, y1), (x2, y2), (x3, y3) = p
    for y in range(R):
        for x in range(C):
            d = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3)
            a = ((y2 - y3) * (x - x3) + (x3 - x2) * (y - y3)) / d; b = ((y3 - y1) * (x - x3) + (x1 - x3) * (y - y3)) / d
            if a >= -0.05 and b >= -0.05 and 1 - a - b >= -0.05: g[y][x] = ch
# 尾巴（先畫，身體蓋在上面）
ell(23.4, 24.2, 4.0, 5.2, "O"); ell(24.6, 20.2, 2.6, 2.4, "H")
# 身體
ell(13.5, 24.0, 7.0, 6.0, "O"); ell(13.5, 23.6, 2.6, 5.4, "H")
# 耳朵
tri([(3, 0), (11, 7), (1, 10)], "O"); tri([(24, 0), (16, 7), (26, 10)], "O")
tri([(3.6, 3), (8.4, 7.2), (2.6, 9)], "H"); tri([(23.4, 3), (18.6, 7.2), (24.4, 9)], "H")
for y in range(0, 4):
    for x in range(0, C):
        if g[y][x] == "O" and (x < 9 or x > 18): g[y][x] = "K"
# 頭＋臉頰毛
ell(13.5, 12.6, 10.6, 7.0, "O"); ell(3.6, 15.0, 3.4, 2.4, "O"); ell(23.4, 15.0, 3.4, 2.4, "O")
# 白臉：兩頰白＋下巴白，額頭留橘 V
ell(6.6, 15.2, 4.6, 2.8, "H", "O"); ell(20.4, 15.2, 4.6, 2.8, "H", "O"); ell(13.5, 17.6, 3.0, 1.5, "H", "O")
# 眼睛（2×3，左上一顆白亮點）
for ex in (7, 19):
    for y in (12, 13, 14):
        for x in (ex, ex + 1): g[y][x] = "K"
    g[12][ex] = "H"
# 腮紅
for x in (5, 6): g[15][x] = "P"
for x in (21, 22): g[15][x] = "P"
# 鼻子＋嘴
for x in (13, 14): g[15][x] = "K"
g[16][13] = g[16][14] = "K"; g[17][12] = g[17][15] = "K"
# 腳
ell(10, 28.3, 2.4, 1.3, "K"); ell(17, 28.3, 2.4, 1.3, "K")
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ep02_fox.txt"), "w").write("\n".join("".join(r) for r in g) + "\n")
from collections import Counter; print(Counter("".join("".join(r) for r in g)))
