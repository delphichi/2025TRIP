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
pad(9, -1.5, 5.2, 270); pad(1, 25, 6.2, 10); pad(23.5, 35, 6.2, 200); pad(26.5, 11, 3.6, 170)
# 錦鯉 v2（11/13 用戶：看不出來）：手畫 koi.txt。俯視、頭朝左上、眼睛在頭兩側、頭後一片扇形胸鰭、身體右彎往下、細尾＋分岔尾鰭、大片白斑。
K_ = open(f"{H_}/episodes/ep01_koi.txt").read().split("\n")
for y, row in enumerate(K_[:R]):
    for x, ch in enumerate(row[:C]):
        if ch in "OHK": g[y][x] = ch
json.dump({"cols": C, "rows": R, "colors": COL, "grid": ["".join(r) for r in g]}, open(f"{A}/ad/src/levels/beadpattern.json", "w"), indent=0)
from collections import Counter; print(Counter("".join("".join(r) for r in g)))
im = Image.new("RGB", (C * 16, R * 16), "#ddd"); d = ImageDraw.Draw(im)
for y in range(R):
    for x in range(C): d.ellipse([x * 16 + 1, y * 16 + 1, x * 16 + 15, y * 16 + 15], fill=COL[g[y][x]])
im.save(f"{H_}/pattern.png"); print("ok")
