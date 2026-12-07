# 〈拾光的 Awaluz7〉3D 海底城影片 — 單一時間表（畫面 film.js 與聲音 audio.py 都讀它）
#   16:9、約 80 秒；呼吸：收光 吸4吐6 ×2、打開燈籠 吸4＋長吐6、顏色擴散 吸4吐8
import json, os
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
SHOTS = [  # 名稱, 開始, 結束
    ("lantern", 0, 5), ("pullback", 5, 17), ("crack", 17, 21), ("gather1", 21, 31.5), ("tocorner", 31.5, 35.5),
    ("gather2", 35.5, 45.5), ("release", 45.5, 56), ("bloom", 56, 69), ("ending", 69, 82)]
BREATHS = [  # 開始, 吸, 吐, 用途
    (21.5, 4, 6, "收光一"), (35.5, 4, 6, "收光二"), (45.5, 4, 6, "放光"), (57, 4, 8, "顏色擴散")]
# 旁白（台灣姐）：[情緒指示] 只給模型，字幕用 say
VO = [
    ("l01", 0.6, "[輕聲，像在說睡前故事]", "有一天，太陽不再升起了。"),
    ("l02", 5.6, "[溫柔，慢慢地]", "海底城裡，所有的顏色，都不見了。"),
    ("l03", 11.2, "[溫柔，帶一點期待]", "只有兩個小夥伴，提著一盞快要熄滅的燈籠。"),
    ("l04", 17.3, "[驚喜，小聲地]", "你看，牆縫裡，有一點點光。"),
    ("l05", 21.6, "[平靜，引導呼吸]", "跟它們一起，吸氣，把光收進來。"),
    ("l06", 25.7, "[平靜，放鬆]", "吐氣，燈籠亮了一點。"),
    ("l07", 31.8, "[輕快，發現了什麼]", "街角，還有一點。"),
    ("l08", 35.7, "[平靜，引導呼吸]", "再吸一口氣……慢慢吐。"),
    ("l09", 45.7, "[溫柔而堅定]", "最後，吸一口氣。"),
    ("l10", 49.7, "[溫柔而堅定，慢慢地]", "打開燈籠，長長地吐氣，把光送回天上。"),
    ("l11", 57.3, "[充滿驚喜，溫暖]", "光照到哪裡，哪裡就醒過來。"),
    ("l12", 70.0, "[溫柔，若有所思]", "光從來沒有消失，只是我們忘了怎麼看見它。"),
    ("l13", 77.0, "[溫暖，輕聲]", "給自己一分鐘，好好呼吸。"),
]
TOTAL = 82
tl = {"total": TOTAL, "shots": [{"name": n, "t0": a, "t1": b} for n, a, b in SHOTS],
      "breaths": [{"t0": t, "in": i, "out": o, "use": u} for t, i, o, u in BREATHS],
      "vo": [{"id": i, "t": t, "say": s} for i, t, _, s in VO]}
json.dump(tl, open(f"{A}/lightcity/timeline.json", "w"), ensure_ascii=False, indent=1)
os.makedirs(f"{A}/ad/public/feelful/lightcity", exist_ok=True)
LJ = f"{A}/ad/public/feelful/lightcity/lines.json"
old = {r["id"]: r for r in json.load(open(LJ))} if os.path.exists(LJ) else {}
rows = []
for i, t, tag, say in VO:
    r = old.get(i, {})
    same = r.get("say") == say and r.get("tag") == tag
    rows.append({"id": i, "t": t, "tag": tag, "say": say, "audio": f"public/feelful/lightcity/{i}.wav",
                 "status": r.get("status", "待產生") if same else "待產生", "duration": r.get("duration") if same else None, "heard": r.get("heard", "") if same else ""})
json.dump(rows, open(LJ, "w"), ensure_ascii=False, indent=1)
print("→ timeline.json＋lines.json", TOTAL, "秒，", len(VO), "句")
