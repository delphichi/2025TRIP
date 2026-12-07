# 故事 Shorts〈燈泡回燈塔〉時間軸（畫面 LampStoryVideo.tsx、聲音 sound_lamp.py、字幕 finish_lamp.py 都讀這份）
# 結構 3-5-20-60：0 規則／4.5 目標／21.5 伏筆／46.5 想起伏筆／50.5 全家一起吐（吸4吐8）
import json, os
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
scenes = [("rule", 0, 4.5, "home"), ("goal", 4.5, 10, "trench"), ("compare", 10, 21.5, "home"), ("hint", 21.5, 27, "home"),
          ("try", 27, 50.5, "trench"), ("together", 50.5, 68.5, "trench"), ("end", 68.5, 87, "trench")]
B = []
def br(who, a, b, kind, vol=1.0): B.append({"who": who, "a": a, "b": b, "kind": kind, "vol": vol})
br("octo", 0, 1.2, "in"); br("octo", 1.2, 4.2, "out")
br("reef", 10, 11.5, "in", 0.8); br("reef", 11.5, 19.5, "out", 0.8)
br("octo", 15, 16.5, "in"); br("octo", 16.5, 19.5, "out")
for w in ("squid", "mini"): br(w, 22, 23.5, "in", 0.45); br(w, 23.5, 27, "out", 0.45)
TRIES = [28, 34, 40]
for s in TRIES: br("octo", s, s + 2, "in"); br("octo", s + 2, s + 5, "out")
for w in ("octo", "squid", "reef", "mini"): br(w, 54, 58, "in", 1.0 if w == "octo" else 0.5); br(w, 58, 66, "out", 1.0 if w == "octo" else 0.5)
for w in ("octo", "squid", "reef", "mini"): br(w, 73, 77, "in", 1.0 if w == "octo" else 0.5); br(w, 77, 85, "out", 1.0 if w == "octo" else 0.5)
C = [
 (0.2, 4.5, "在這片海裡，吐一口氣，泡泡會把東西托起來", "In this sea, one breath out lifts things up", "En este mar, una exhalación levanta las cosas"),
 (4.8, 10, "燈塔的燈泡掉進深溝了。天亮前要送回去！", "The lamp fell into the trench. Lift it before dawn!", "La bombilla cayó a la fosa. ¡Súbela antes del amanecer!"),
 (10.2, 15.5, "Sereno6 一口氣吐 8 秒，托得起石頭", "Sereno6 breathes out for 8 seconds — lifts a rock", "Sereno6 exhala 8 segundos: levanta una roca"),
 (15.5, 21.5, "我只有 3 秒，全家最短", "Me? 3 seconds. Shortest in the family", "¿Yo? 3 segundos. El más corto de la familia"),
 (21.8, 27, "旁邊，Calmar4 和 Aire8 勾著觸手玩泡泡", "Nearby, Calmar4 and Aire8 play, tentacles linked", "Cerca, Calmar4 y Aire8 juegan con los tentáculos unidos"),
 (27.5, 34, "一口氣 3 秒，托一點點……", "3 seconds lifts it a little…", "3 segundos la suben un poquito…"),
 (34, 40, "又沉回去了。再一次……", "It sinks back. Again…", "Se hunde otra vez. Otra vez…"),
 (40, 46.5, "不夠。我的氣太短了", "Not enough. My breath is too short", "No alcanza. Mi aliento es muy corto"),
 (46.5, 50.5, "……想起 Calmar4 和 Aire8", "…then I remember Calmar4 and Aire8", "…y recuerdo a Calmar4 y Aire8"),
 (50.8, 58, "勾起觸手，全家一起吸——", "Tentacles linked — the whole family breathes in…", "Tentáculos unidos: toda la familia inhala…"),
 (58, 66, "一起吐一口長長的氣", "…and breathes out, long and slow, together", "…y exhala larga y lentamente, juntos"),
 (66, 69, "燈塔亮了", "The lighthouse is lit", "El faro se enciende"),
 (69, 73, "從那晚起，全家睡前都一起吐一口氣", "Now they breathe out together every bedtime", "Desde esa noche, respiran juntos antes de dormir"),
 (73, 77, "跟我們一起吸 4 秒", "Breathe in with us — 4 seconds", "Inhala con nosotros: 4 segundos"),
 (77, 85, "吐 8 秒，慢慢的", "Breathe out — 8 seconds, slowly", "Exhala 8 segundos, despacio"),
 (85, 87, "留言：你吐了幾秒？", "Comment: how many seconds?", "Comenta: ¿cuántos segundos?"),
]
data = {"total": 87, "scenes": [{"id": i, "a": a, "b": b, "set": s} for i, a, b, s in scenes], "breaths": B, "tries": TRIES,
        "light": 67.5, "captions": [{"a": a, "b": b, "zh": z, "en": e, "es": s} for a, b, z, e, s in C],
        "titles": {"zh": "放鬆呼吸｜吸4吐8 長吐氣・全家一起把燈泡送回燈塔 🐙 章魚故事 · FeelFul",
                   "en": "Relaxing Breath | 4-8 Long Exhale — An Octopus Family Lifts the Lighthouse Lamp 🐙 FeelFul",
                   "es": "Respiración relajante | Exhala largo 4-8: una familia de pulpos sube la luz del faro 🐙 FeelFul"}}
for k, v in data["titles"].items(): assert len(v) <= 100, (k, len(v))
json.dump(data, open(f"{A}/ad/src/levels/lampstory.json", "w"), ensure_ascii=False, indent=1); print("ok", data["total"])
