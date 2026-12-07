# 一口氣・章魚跳高（Shorts）時間軸：畫面＋聲音＋字幕共用 → ad/src/levels/onebreath_jump.json
import json, os
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
IN, LAND = 4.0, 2.0                 # 吸氣 4 秒；落地飄回 2 秒
JUMPERS = [("mini", 5), ("squid", 6), ("reef", 7), ("octo", 8)]
t = 5.0; rounds = []
for i, (id_, n) in enumerate(JUMPERS):
    rounds.append({"id": id_, "n": n, "s": t, "ex": t + IN, "end": t + IN + n, "land": t + IN + n + LAND}); t += IN + n + LAND
RES = round(t, 2); TOTAL = round(RES + 8, 2)
NAME = {"octo": "Awaluz7", "squid": "Calmar4", "reef": "Sereno6", "mini": "Aire8"}
cap = []
def C(a, b, zh, en, es, pos=None): cap.append({"a": round(a, 2), "b": round(b, 2), "zh": zh, "en": en, "es": es, **({"pos": pos} if pos else {})})
C(0.3, 5, "吐幾秒，就跳幾公尺", "Seconds out = meters up", "Segundos exhalando = metros de altura")
tips = [("跟牠一起：鼻子吸，閉著嘴哼「嗯——」", "Join in: breathe in through your nose, hum “Mmm—” with your mouth closed", "Acompáñalo: inhala por la nariz y tararea “Mmm—” con la boca cerrada"),
        ("吐 6 秒：跟得上就一起，跟不上就換一隻", "6 seconds out — keep up, or pick another octopus", "6 segundos — síguelo, o elige otro pulpo"),
        ("吐 7 秒：頭暈就停，回到平常呼吸", "7 seconds — feel dizzy? Stop and breathe normally", "7 segundos — ¿mareo? Para y respira normal"),
        ("Awaluz7：8 隻觸手、8 秒、8 公尺", "Awaluz7: 8 tentacles, 8 seconds, 8 meters", "Awaluz7: 8 tentáculos, 8 segundos, 8 metros")]
for r, (zh, en, es) in zip(rounds, tips):
    k = rounds.index(r) + 1
    C(r["s"], r["ex"], f"第 {k} 跳 · {NAME[r['id']]} · 吸氣蹲下", f"Jump {k} · {NAME[r['id']]} · breathe in, crouch", f"Salto {k} · {NAME[r['id']]} · inhala, agáchate")
    C(r["ex"], r["land"], zh, en, es)
C(RES, RES + 4, "不分輸贏：你的高度就是你的分數", "No winners — your height is your score", "Sin ganadores: tu altura es tu puntaje")
C(RES + 4, TOTAL, "留言告訴我們：你跳了幾公尺？", "Comment: how many meters did you jump?", "Comenta: ¿cuántos metros saltaste?")
titles = {"zh": "放鬆呼吸 ｜一口氣 你能跳幾公尺？🐙 章魚跳高比賽 · FeelFul",
          "en": "Relaxing Breath | How High Can You Jump in One Breath? 🐙 Octopus High Jump · FeelFul",
          "es": "Respiración relajante | ¿Cuánto saltas en una respiración? 🐙 Salto de pulpos · FeelFul"}
for k, v in titles.items(): assert len(v) <= 100, (k, len(v))
D = {"fps": 30, "total": TOTAL, "in": IN, "land": LAND, "res": RES, "rounds": rounds, "captions": cap, "titles": titles}
json.dump(D, open(f"{A}/ad/src/levels/onebreath_jump.json", "w"), ensure_ascii=False, indent=1)
print("total", TOTAL, "res", RES, [(r["id"], r["s"]) for r in rounds])
