# 六款呼吸面板 → 每款 6 格分鏡（開頭卡＝問題／動作／挑戰、4 格呼吸節拍、片尾）。用法：python3 storyboard.py
import os
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
H = os.path.dirname(os.path.abspath(__file__)); OUT = "/Volumes/Crucial X6/claudecode/2025TRIP/完成檔/vortex/分鏡"; os.makedirs(OUT, exist_ok=True)
FB = "/System/Library/Fonts/STHeiti Medium.ttc"; FL = "/System/Library/Fonts/STHeiti Light.ttc"
F = lambda p, s: ImageFont.truetype(p, s)
V = [
 dict(id="01", name="旋風呼吸艙", br="吸4吐6 × 6 口，約 79 秒", src=["in", "in", "out", "in", "out", "out"],
      card=("腦袋停不下來？", "旋風呼吸：吸氣把念頭轉回來、吐氣甩出去", "能甩掉幾個念頭？"),
      beats=["吸 4：漩渦收緊，念頭膠囊轉回核心", "吐 6：漩渦鬆開，「待辦 12」被甩出畫面", "第 3–5 口：每口甩掉一個念頭，左下格子一格一格亮", "第 6 口：「明天的會」也甩出去，只剩章魚"],
      end="你甩掉了什麼念頭？"),
 dict(id="02", name="呼吸漏斗", br="吸4停4吐8 × 5 口，約 99 秒", src=["漏斗-in", "漏斗-in", "漏斗-hold", "漏斗-out", "漏斗-out", "漏斗-out"],
      card=("睡前還在想明天的事？", "漏斗呼吸：吸 4、停 4、吐 8", "能把 5 件事都放下嗎？"),
      beats=["吸 4：一天的事從上方倒進漏斗", "停 4：全部收在腰部這一點", "吐 8：光絲往下散開，清單一條變「已放下」", "第 5 口：最後一件「明天的報告」也放下"],
      end="你今天放下了哪件事？"),
 dict(id="03", name="呼吸光譜環", br="吸5吐5 × 6 口，約 79 秒", src=["光譜環-in", "光譜環-in", "光譜環-out", "光譜環-in", "光譜環-out", "光譜環-out"],
      card=("一整天都很緊繃？", "共振呼吸：吸 5 秒收光、吐 5 秒放光", "能跟完一整分鐘嗎？"),
      beats=["吸 5：光束從左邊聚到章魚身上", "吐 5：光譜長條往右放射，波形一起一落", "第 3–5 口：清單一格格打勾（起床→通勤→午餐後→開會前）", "第 6 口：最後一格「現在」打勾"],
      end="你哪個時段最需要這一分鐘？"),
 dict(id="04", name="感謝星圖", br="吸4吐6 × 6 口，約 79 秒", src=["sb/star-1in", "sb/star-1in", "sb/star-1out", "sb/star-4out", "sb/star-6out", "sb/star-6out"],
      card=("今天過得很糟？", "感恩呼吸：吸氣想一個人、吐氣在心裡說謝謝", "能點亮幾顆星？"),
      beats=["吸 4：想起第一個人，光點沿線飛向那顆星", "吐 6：在心裡說「謝謝媽媽」，星星亮成金色", "第 4 口：老朋友、第一個老師、幫你開門的人…連成星座", "第 6 口：最後一顆是「今天的自己」"],
      end="你今天想謝謝誰？"),
 dict(id="05", name="一口氣，傳給家人", br="吸4吐6 × 4 口，約 59 秒", src=["sb/family-1out", "sb/family-1out", "sb/family-2out", "sb/family-3in", "sb/family-4out", "sb/family-4out"],
      card=("家裡氣氛很僵？", "家人呼吸：吸氣存一口，吐氣傳給家人", "能傳到最小的小扇貝嗎？"),
      beats=["第 1 口 → Calmar：吐氣時光點沿虛線飛過去", "第 2 口 → Sereno", "第 3 口：吸氣，替 Aire 存一口（前兩位已收到 ✓）", "第 4 口 → 小扇貝：最小的也收到了"],
      end="你想把這口氣送給誰？"),
 dict(id="06", name="呼吸技能庫", br="吸4吐6 × 6 口，約 79 秒", src=["sb/skill-1in", "sb/skill-1in", "sb/skill-1out", "sb/skill-4out", "sb/skill-6out", "sb/skill-6out"],
      card=("總說沒時間練呼吸？", "每天存一口：吸 4 吐 6，計數器加一", "今天能存到第幾口？"),
      beats=["吸 4：進度條 loading next breath", "吐 6：計數器 128 → 129，下方第 1 顆點亮", "第 4 口：今天 4 / 6 口", "第 6 口：今天存滿 6 口，徽章亮起"],
      end="你今天存了幾口？"),
]
def wrap(d, s, font, w):
    out, cur = [], ""
    for ch in s:
        if d.textlength(cur + ch, font=font) > w: out.append(cur); cur = ch
        else: cur += ch
    return out + [cur]
def ctext(d, s, y, font, fill, W=1080, stroke=6):
    for i, ln in enumerate(wrap(d, s, font, W - 120)):
        w = d.textlength(ln, font=font); d.text(((W - w) / 2, y + i * font.size * 1.25), ln, font=font, fill=fill, stroke_width=stroke, stroke_fill=(8, 10, 28))
    return y + len(wrap(d, s, font, W - 120)) * font.size * 1.25
def dim(im, k=0.22):
    return ImageEnhance.Brightness(im).enhance(k)
for v in V:
    imgs = [Image.open(f"{H}/{s}.jpg" if "/" in s else f"{H}/試畫-{s}.jpg").convert("RGB").resize((1080, 1920)) for s in v["src"]]
    a = dim(imgs[0]); d = ImageDraw.Draw(a)
    y = 640; y = ctext(d, v["card"][0], y, F(FB, 92), (255, 224, 122)) + 50; y = ctext(d, v["card"][1], y, F(FB, 56), (255, 255, 255)) + 50; ctext(d, v["card"][2], y, F(FB, 76), (255, 179, 217))
    e = dim(imgs[5]); d = ImageDraw.Draw(e)
    y = ctext(d, "給自己一分鐘，好好呼吸。", 720, F(FB, 72), (255, 224, 122)) + 60; ctext(d, "留言：" + v["end"], y, F(FB, 54), (255, 255, 255))
    ctext(d, "FeelFul", 1180, F(FB, 64), (255, 255, 255)); ctext(d, "深呼吸，用遊戲學習", 1270, F(FL, 36), (217, 232, 255), stroke=3)
    frames = [a] + imgs[1:5] + [e]
    for i, fr in enumerate(frames): fr.save(f"{OUT}/{v['id']}-{v['name']}-{i + 1:02d}.jpg", quality=86)
    PW, PH = 360, 640; sheet = Image.new("RGB", (PW * 6 + 70, PH + 300), (8, 10, 28)); d = ImageDraw.Draw(sheet)
    d.text((20, 18), f"{v['id']}  {v['name']}", font=F(FB, 44), fill=(255, 255, 255)); d.text((20 + d.textlength(f"{v['id']}  {v['name']}", font=F(FB, 44)) + 30, 30), v["br"], font=F(FL, 30), fill=(185, 164, 255))
    caps = ["開頭卡：問題／動作／挑戰"] + v["beats"] + ["片尾：品牌句＋留言「" + v["end"] + "」"]
    for i, fr in enumerate(frames):
        x = 10 + i * (PW + 10); sheet.paste(fr.resize((PW, PH)), (x, 90))
        d.text((x, 90 + PH + 12), f"{i + 1:02d}", font=F(FB, 30), fill=(255, 224, 122))
        for k, ln in enumerate(wrap(d, caps[i], F(FL, 24), PW - 4)[:5]): d.text((x, 90 + PH + 52 + k * 31), ln, font=F(FL, 24), fill=(230, 230, 245))
    sheet.save(f"{OUT}/{v['id']}-{v['name']}-分鏡總覽.jpg", quality=88)
print("ok")
