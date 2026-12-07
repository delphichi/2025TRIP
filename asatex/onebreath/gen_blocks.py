# 一口氣・章魚方塊拼圖（Shorts）時間軸 → ad/src/levels/onebreath_blocks.json
# 輪流：Calmar4 吐 3 秒放 3 塊 → Awaluz7 吐 5 秒一次拼完 → Calmar4 再一口氣補完。每吐 1 秒落 1 塊。
import json, os
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
IN = 4.0; ORDER = list("ABCDE")
plan = [("squid", 3, 0, 1.5), ("octo", 5, 0, 2.5), ("squid", 3, 3, 2.5)]  # 誰、吐幾秒、開始時已放幾塊、結束後停幾秒
t = 5.0; rounds = []
for id_, n, p0, rest in plan:
    ex = t + IN; drops = []
    for k in range(1, n + 1):
        if p0 + k > 5: break
        drops.append({"L": ORDER[p0 + k - 1], "at": ex + k})
    done = ex + (5 - p0) if p0 + n >= 5 else None
    rounds.append({"id": id_, "n": n, "p0": p0, "s": t, "ex": ex, "end": ex + n, "next": ex + n + rest, "drops": drops, "done": done})
    t = ex + n + rest
RES = t; TOTAL = RES + 7
NAME = {"octo": "Awaluz7", "squid": "Calmar4"}
cap = []
def C(a, b, zh, en, es): cap.append({"a": round(a, 2), "b": round(b, 2), "zh": zh, "en": en, "es": es})
C(0.3, 5, "吐氣每 1 秒，放 1 塊", "One block for every second you breathe out", "Un bloque por cada segundo exhalando")
r1, r2, r3 = rounds
C(r1["s"], r1["ex"], "Calmar4 · 吸氣，看下一塊", "Calmar4 · breathe in, look at the next block", "Calmar4 · inhala, mira el siguiente bloque")
C(r1["ex"], r1["next"], "吐 3 秒 → 放 3 塊", "3 seconds out → 3 blocks", "3 segundos → 3 bloques")
C(r2["s"], r2["ex"], "換 Awaluz7 · 跟牠一起吸 4 秒", "Awaluz7's turn · breathe in with it for 4", "Turno de Awaluz7 · inhala 4 segundos")
C(r2["ex"], r2["next"], "吐 5 秒 → 一口氣拼完！", "5 seconds out → done in one breath!", "5 segundos → ¡listo en una respiración!")
C(r3["s"], r3["ex"], "Calmar4 再吸一口", "Calmar4 takes one more breath", "Calmar4 respira una vez más")
C(r3["ex"], r3["next"], "吐短的也拼得完，只是多呼吸幾次", "Short breaths finish too — just a few more of them", "Las respiraciones cortas también terminan")
C(RES, TOTAL, "你吐幾秒？留言告訴我們", "How many seconds can you breathe out? Comment below", "¿Cuántos segundos exhalas? Comenta")
titles = {"zh": "放鬆呼吸｜一口氣 你能拼幾塊？🐙 章魚方塊拼圖賽 · FeelFul",
          "en": "Relaxing Breath | How Many Blocks in One Breath? 🐙 Octopus Block Puzzle · FeelFul",
          "es": "Respiración relajante | ¿Cuántos bloques en una respiración? 🐙 Pulpos · FeelFul"}
for k, v in titles.items(): assert len(v) <= 100
json.dump({"fps": 30, "total": TOTAL, "in": IN, "res": RES, "rounds": rounds, "captions": cap, "titles": titles}, open(f"{A}/ad/src/levels/onebreath_blocks.json", "w"), ensure_ascii=False, indent=1)
print("total", TOTAL, [(r["id"], r["s"], r["done"]) for r in rounds])
