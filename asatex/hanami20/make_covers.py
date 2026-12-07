# 20 分鐘櫻花長片 三語封面（1280×720）：白天富士山畫面放大一點讓章魚一家變大，鉤子字放天空，不擋臉
# 用法：python3 make_covers.py 背景.jpg → 完成檔/hanami20/封面-ZH.png／封面-EN.png／封面-ES.png
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex/完成檔/hanami20"
bg = Image.open(sys.argv[1]).convert("RGB")
bg = bg.resize((1280, 720), Image.LANCZOS)
# 天空區把原本的字蓋掉：取天空色漸層
sky = Image.new("RGB", (1280, 300)); d = ImageDraw.Draw(sky)
for y in range(300): t = y / 300; d.line([(0, y), (1280, y)], fill=(int(255 - 4 * t), int(214 + 14 * t), int(232 - 6 * t)))
mask = Image.new("L", (1280, 300)); dm = ImageDraw.Draw(mask)
for y in range(300): dm.line([(0, y), (1280, y)], fill=255 if y < 230 else int(255 * (300 - y) / 70))
# （原畫面的字已被裁掉，不需要蓋天空）
ZH = "/System/Library/Fonts/STHeiti Medium.ttc"; RD = "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf"; BK = "/System/Library/Fonts/Supplemental/Arial Black.ttf"
PINK, INK, PURP = (232, 62, 140), (40, 26, 90), (106, 63, 216)
def stroked(d, xy, text, font, fill, sw, sc, anchor="mm"):
    d.text(xy, text, font=font, fill=fill, stroke_width=sw, stroke_fill=sc, anchor=anchor)
def fit(text, path, size, maxw, idx=0):
    while True:
        f = ImageFont.truetype(path, size, index=idx)
        if f.getlength(text) <= maxw or size < 30: return f
        size -= 2
C = {"ZH": ("你真的想靜下來嗎？", "20 分鐘呼吸挑戰", "撐得到最後魔王嗎？", ZH, ZH),
     "EN": ("Really Want to Calm Down?", "20-MIN BREATH CHALLENGE", "Can you reach the Final Boss?", BK, RD),
     "ES": ("¿De verdad quieres calmarte?", "RETO DE RESPIRACIÓN - 20 MIN", "¿Llegas al jefe final?", BK, RD)}
for k, (l1, l2, l3, f1, f2) in C.items():
    im = bg.copy(); d = ImageDraw.Draw(im)
    F1 = fit(l1, f1, 104 if k == "ZH" else 88, 1200)
    stroked(d, (640, 92), l1, F1, PINK, 12, (255, 255, 255))
    # 徽章
    F2 = fit(l2, f2, 54 if k == "ZH" else 44, 760); w = F2.getlength(l2) + 70
    d.rounded_rectangle([640 - w / 2, 160, 640 + w / 2, 238], 39, fill=PURP, outline=(255, 255, 255), width=6)
    d.text((640, 199), l2, font=F2, fill=(255, 255, 255), anchor="mm")
    # 挑戰（右下角，避開臉）
    F3 = fit(l3, f2, 42 if k == "ZH" else 34, 380)
    stroked(d, (1250, 676), l3, F3, (255, 255, 255), 8, (255, 106, 58), anchor="rm")
    stroked(d, (24, 690), "FeelFul", ImageFont.truetype(RD, 34), (201, 162, 255), 6, PURP, anchor="lm")
    im.save(f"{OUT}/封面-{k}.png"); print("→", f"封面-{k}.png")
