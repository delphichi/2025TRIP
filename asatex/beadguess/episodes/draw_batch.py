# 拼豆系列候選題目（11/13 用戶貼聖誕套組、小雞、蘑菇參考圖）：全部原創手畫成 24×24 格 → epNN_*.txt ＋ 預覽 候選總覽.png
# 只學方向不抄格子；蘑菇不畫臉（避開遊戲角色造型）。'.'＝空格
import math, os
H_ = os.path.dirname(os.path.abspath(__file__))
COL = {"K": "#1b1b1b", "H": "#fbf6ee", "Y": "#f7cf3a", "P": "#f37fa4", "O": "#f08a1c", "R": "#d9302c", "G": "#3fa34d", "D": "#1f6e3a", "B": "#7a4a2a", "S": "#efd9b4"}
N = 24
def new(): return [["."] * N for _ in range(N)]
def ell(g, cx, cy, rx, ry, ch, only=None):
    for y in range(N):
        for x in range(N):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 and (only is None or g[y][x] in only): g[y][x] = ch
def poly(g, pts, ch, only=None):
    for y in range(N):
        for x in range(N):
            px, py, inside, j = x, y, False, len(pts) - 1
            for i in range(len(pts)):
                xi, yi = pts[i]; xj, yj = pts[j]
                if (yi > py) != (yj > py) and px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi: inside = not inside
                j = i
            if inside and (only is None or g[y][x] in only): g[y][x] = ch
def px(g, pts, ch):
    for x, y in pts: g[y][x] = ch
D = {}
# 小雞：粉紅雞冠＋腮紅 → 橘嘴＋腳 → 黑眼 → 黃身體
g = new(); ell(g, 11.5, 13, 9.6, 8.6, "Y"); ell(g, 2.4, 14, 2.0, 2.6, "Y"); ell(g, 20.6, 14, 2.0, 2.6, "Y")
for cx, cy in [(9.6, 4.2), (11.5, 3.0), (13.4, 4.2)]: ell(g, cx, cy, 1.5, 1.7, "P")
px(g, [(7, 11), (7, 12), (16, 11), (16, 12)], "K"); px(g, [(5, 14), (6, 14), (17, 14), (18, 14)], "P")
px(g, [(11, 13), (12, 13), (11, 14), (12, 14)], "O")
px(g, [(8, 22), (9, 22), (14, 22), (15, 22), (7, 23), (9, 23), (14, 23), (16, 23)], "O"); D["ep03_chick"] = (g, "P O K Y", "小雞")
# 戴聖誕帽的星星：白毛球＋帽緣 → 黑眼 → 紅帽 → 黃星
g = new(); c, R1, r1 = (11.5, 14.2), 10.4, 4.6
pts = [(c[0] + (R1 if i % 2 == 0 else r1) * math.sin(i * math.pi / 5), c[1] - (R1 if i % 2 == 0 else r1) * math.cos(i * math.pi / 5)) for i in range(10)]
poly(g, pts, "Y"); poly(g, [(7, 8.5), (16.5, 8.5), (17.5, 2.5), (12, 0)], "R"); ell(g, 18.6, 2.6, 1.6, 1.6, "H")
for x in range(6, 18): g[8][x] = "H"
for x in range(7, 17): g[9][x] = "H" if g[9][x] != "." else g[9][x]
px(g, [(9, 13), (9, 14), (14, 13), (14, 14)], "K"); D["ep04_star"] = (g, "H K R Y", "戴聖誕帽的星星")
# 聖誕樹：紅球 → 黃星 → 咖啡樹幹 → 綠樹
g = new()
for top, bot, w0, w1 in [(3, 9, 1, 6), (7, 14, 2, 8), (12, 19, 3, 10.5)]:
    poly(g, [(11.5 - w0, top), (12.5 + w0, top), (12 + w1, bot), (11 - w1, bot)], "G")
poly(g, [(10, 19), (14, 19), (14, 23), (10, 23)], "B")
for p in [(10, 7), (13, 10), (8, 12), (15, 14), (11, 15), (6, 17), (17, 18), (12, 18)]: g[p[1]][p[0]] = "R"
px(g, [(11, 0), (12, 0), (10, 1), (11, 1), (12, 1), (13, 1), (11, 2), (12, 2)], "Y"); D["ep05_tree"] = (g, "R Y B G", "聖誕樹")
# 雪人：橘鼻 → 紅圍巾 → 黑帽＋眼＋扣子 → 白身體
g = new(); ell(g, 11.5, 16.5, 7.2, 6.8, "H"); ell(g, 11.5, 7.6, 5.0, 4.6, "H")
poly(g, [(7.5, 0), (15.5, 0), (15.5, 3.4), (7.5, 3.4)], "K"); poly(g, [(5.5, 3.2), (17.5, 3.2), (17.5, 4.4), (5.5, 4.4)], "K")
px(g, [(9, 6), (14, 6)], "K"); px(g, [(12, 8), (13, 8), (14, 8)], "O")
for x in range(6, 18): g[11][x] = "R" if g[11][x] != "." or 7 <= x <= 16 else g[11][x]
px(g, [(15, 12), (16, 12), (15, 13), (16, 13), (15, 14)], "R"); px(g, [(11, 15), (11, 18), (11, 21)], "K"); D["ep06_snowman"] = (g, "O R K H", "雪人")
# 聖誕襪：黃星 → 白襪口＋腳跟＋腳尖 → 紅襪身
g = new(); poly(g, [(7, 3), (17, 3), (17, 15), (21, 18), (21, 22), (14, 23), (7, 19), (7, 12)], "R")
poly(g, [(5.5, 0), (18.5, 0), (18.5, 4.5), (5.5, 4.5)], "H"); ell(g, 9, 19.5, 2.6, 2.4, "H", "R"); ell(g, 20, 20.5, 2.2, 2.6, "H", "R")
px(g, [(13, 9), (12, 10), (13, 10), (14, 10), (13, 11)], "Y"); D["ep07_stocking"] = (g, "Y H R", "聖誕襪")
# 雙鈴鐺：紅蝴蝶結 → 綠葉 → 咖啡鈴舌 → 黃鈴鐺（v2：圓頂＋喇叭口，兩顆往外斜）
g = new()
for bx, tilt in ((7.0, -1), (16.5, 1)):
    ell(g, bx - tilt * 0.6, 9.4, 3.4, 3.0, "Y")
    poly(g, [(bx - 3.4 - tilt * 0.6, 9.4), (bx + 3.4 - tilt * 0.6, 9.4), (bx + 5.6 + tilt * 0.4, 17.4), (bx - 5.6 + tilt * 0.4, 17.4)], "Y")
    ell(g, bx + tilt * 0.4, 17.6, 6.0, 1.3, "Y"); ell(g, bx + tilt * 0.4, 19.6, 1.3, 1.2, "B")
ell(g, 4.6, 3.6, 3.6, 1.7, "G"); ell(g, 18.4, 3.6, 3.6, 1.7, "G"); ell(g, 6.6, 1.6, 2.6, 1.3, "G"); ell(g, 16.4, 1.6, 2.6, 1.3, "G")
ell(g, 9.8, 4.0, 1.9, 1.7, "R"); ell(g, 13.2, 4.0, 1.9, 1.7, "R"); ell(g, 11.5, 4.2, 1.1, 1.1, "R")
px(g, [(10, 6), (9, 7), (13, 6), (14, 7)], "R"); D["ep08_bells"] = (g, "R G B Y", "雙鈴鐺")
# 毒蘑菇（不畫臉）：白點 → 米色菇柄 → 紅菇傘
g = new(); ell(g, 11.5, 10.5, 11.2, 8.6, "R"); poly(g, [(0, 10.5), (23, 10.5), (23, 24), (0, 24)], ".")
poly(g, [(1, 9.5), (22, 9.5), (22, 11.5), (1, 11.5)], "R"); poly(g, [(7, 11.5), (16, 11.5), (17, 23), (6, 23)], "S")
for cx, cy, r in [(5.8, 6.2, 2.2), (12, 3.4, 1.9), (17.6, 6.4, 2.3), (11, 8.6, 1.4), (2.6, 9.8, 1.1), (21, 9.8, 1.1)]: ell(g, cx, cy, r, r, "H", "R")
D["ep09_mushroom"] = (g, "H S R", "毒蘑菇")
from PIL import Image, ImageDraw, ImageFont
fn = ImageFont.truetype("/System/Library/Fonts/STHeiti Medium.ttc", 22)
sheet = Image.new("RGB", (4 * 300, 2 * 340), "#3fb6b0"); dd = ImageDraw.Draw(sheet)
for k, (name, (g, order, zh)) in enumerate(D.items()):
    open(f"{H_}/{name}.txt", "w").write("\n".join("".join(r) for r in g) + "\n")
    ox, oy = (k % 4) * 300 + 30, (k // 4) * 340 + 20
    for y in range(N):
        for x in range(N):
            if g[y][x] != ".": dd.ellipse([ox + x * 10, oy + y * 10, ox + x * 10 + 9, oy + y * 10 + 9], fill=COL[g[y][x]])
    dd.text((ox, oy + 250), f"{name[:4].upper()} {zh}", font=fn, fill="#fff"); dd.text((ox, oy + 280), "順序 " + " → ".join(order.split()), font=fn, fill="#fff")
sheet.save(f"{H_}/候選總覽.png"); print("ok", list(D))
