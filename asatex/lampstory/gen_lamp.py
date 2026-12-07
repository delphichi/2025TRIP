# 故事 Shorts〈燈泡回燈塔〉時間軸（畫面 LampStoryVideo.tsx、聲音 sound_lamp.py、字幕 finish_lamp.py 都讀這份）
# 結構 3-5-20-60：0 規則／6 目標／23 伏筆／48 想起伏筆／52 全家一起吸4吐8
# v2（11/13 用戶：少了吸氣直接接吐氣看不懂）：每一口都先吸 2 秒、畫面標「吸／吐」、字幕先講吸；開頭多 1.5 秒（D）。
# 下面 4.5 秒以後的時間照 v1 寫，sh() 統一往後推 D；畫面程式用舊時間＋D 對回來。v1 備份 gen_lamp_v1.py。
import json, os
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
D = 1.5
def sh(x): return x if x < 4.5 else round(x + D, 3)
scenes = [("rule", 0, 4.5, "home"), ("goal", 4.5, 10, "trench"), ("compare", 10, 21.5, "home"), ("hint", 21.5, 27, "home"),
          ("try", 27, 50.5, "trench"), ("together", 50.5, 68.5, "trench"), ("end", 68.5, 87, "trench")]
scenes = [(i, 0 if i == "rule" else sh(a), sh(b) if i != "rule" else 4.5 + D, st) for i, a, b, st in scenes]
B = []
def br(who, a, b, kind, vol=1.0): B.append({"who": who, "a": sh(a), "b": sh(b), "kind": kind, "vol": vol})
B.append({"who": "octo", "a": 0.4, "b": 2.4, "kind": "in", "vol": 1.0}); B.append({"who": "octo", "a": 2.4, "b": 5.4, "kind": "out", "vol": 1.0})
br("reef", 10, 12, "in", 0.8); br("reef", 12, 20, "out", 0.8)
br("octo", 15, 17, "in"); br("octo", 17, 20, "out")
for w in ("squid", "mini"): br(w, 22, 23.5, "in", 0.45); br(w, 23.5, 27, "out", 0.45)
TRIES = [28, 34, 40]
for s in TRIES: br("octo", s, s + 2, "in"); br("octo", s + 2, s + 5, "out")
for w in ("octo", "squid", "reef", "mini"): br(w, 54, 58, "in", 1.0 if w == "octo" else 0.5); br(w, 58, 66, "out", 1.0 if w == "octo" else 0.5)
for w in ("octo", "squid", "reef", "mini"): br(w, 73, 77, "in", 1.0 if w == "octo" else 0.5); br(w, 77, 85, "out", 1.0 if w == "octo" else 0.5)
C = [
 (0.3, 2.4, "在這片海裡，先吸一口氣——", "In this sea, first breathe in…", "En este mar, primero inhala…"),
 (2.4, 6.0, "吐出來，泡泡就把東西托起來", "…breathe out, and bubbles lift things up", "…exhala, y las burbujas levantan las cosas"),
 (4.8, 10, "燈塔的燈泡掉進深溝了。天亮前要送回去！", "The lamp fell into the trench. Lift it before dawn!", "La bombilla cayó a la fosa. ¡Súbela antes del amanecer!"),
 (10.2, 15.0, "Sereno6 吸一口，吐 8 秒，托得起石頭", "Sereno6 breathes in, then out for 8 seconds — lifts a rock", "Sereno6 inhala y exhala 8 segundos: levanta una roca"),
 (15.0, 21.5, "我吸一口……只吐得出 3 秒，全家最短", "Me? In… and only 3 seconds out. Shortest of us all", "¿Yo? Inhalo… y solo exhalo 3 segundos. El más corto"),
 (21.8, 27, "旁邊，Calmar4 和 Aire8 勾著觸手玩泡泡", "Nearby, Calmar4 and Aire8 play, tentacles linked", "Cerca, Calmar4 y Aire8 juegan con los tentáculos unidos"),
 (27.5, 34, "吸……吐 3 秒，托起一點點……", "In… out for 3 seconds — it lifts a little…", "Inhala… exhala 3 segundos: sube un poquito…"),
 (34, 40, "又沉回去了。再吸一次……", "It sinks back. Breathe in again…", "Se hunde otra vez. Inhala otra vez…"),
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
C = [(a, b, z, e, x) if a < 2.5 else (sh(a), sh(b), z, e, x) for a, b, z, e, x in C]
data = {"total": 87 + D, "scenes": [{"id": i, "a": a, "b": b, "set": s} for i, a, b, s in scenes], "breaths": B, "tries": [sh(x) for x in TRIES], "D": D,
        "pops": [2.45, sh(12.05), sh(17.05), sh(24.6), sh(58.1)] + [sh(x + 2.05) for x in TRIES],
        "light": sh(67.5), "captions": [{"a": a, "b": b, "zh": z, "en": e, "es": s} for a, b, z, e, s in C],
        "titles": {"zh": "放鬆呼吸｜吸4吐8 長吐氣・全家一起把燈泡送回燈塔 🐙 章魚故事 · FeelFul",
                   "en": "Relaxing Breath | 4-8 Long Exhale — An Octopus Family Lifts the Lighthouse Lamp 🐙 FeelFul",
                   "es": "Respiración relajante | Exhala largo 4-8: una familia de pulpos sube la luz del faro 🐙 FeelFul"}}
for k, v in data["titles"].items(): assert len(v) <= 100, (k, len(v))
json.dump(data, open(f"{A}/ad/src/levels/lampstory.json", "w"), ensure_ascii=False, indent=1); print("ok", data["total"])
