# 一口氣・輪流比賽（翻牌 cards／記憶力 memory；記憶力 11/12 起兩隻各有不同的數字位置）時間軸 → ad/src/levels/onebreath_{game}.json
# 跟方塊拼圖同一個節奏：Calmar4 吐 3 秒做 3 個 → Awaluz7 吐 5 秒一次做完 → Calmar4 再一口氣補完。每吐 1 秒做 1 個。
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
game = sys.argv[1]; IN = 4.0
ORDER = [0, 3, 1, 4, 2] if game == "cards" else [1, 2, 3, 4, 5]   # 翻牌：第幾種圖案；記憶力：數字
plan = [("squid", 3, 0, 1.5), ("octo", 5, 0, 2.5), ("squid", 3, 3, 2.5)]
t = 5.0; rounds = []
for id_, n, p0, rest in plan:
    ex = t + IN; acts = [{"v": ORDER[p0 + k - 1], "at": ex + k} for k in range(1, n + 1) if p0 + k <= 5]
    rounds.append({"id": id_, "n": n, "p0": p0, "s": t, "ex": ex, "end": ex + n, "next": ex + n + rest, "acts": acts, "done": ex + (5 - p0) if p0 + n >= 5 else None})
    t = ex + n + rest
RES = t; TOTAL = RES + 7
cap = []
def C(a, b, zh, en, es): cap.append({"a": round(a, 2), "b": round(b, 2), "zh": zh, "en": en, "es": es})
r1, r2, r3 = rounds
if game == "cards":
    C(0.3, 5, "吸氣看牌，吐氣每 1 秒配一對", "Breathe in to look, breathe out: one pair a second", "Inhala para mirar, exhala: un par por segundo")
    C(r1["s"], r1["ex"], "Calmar4 · 吸氣 4 秒，記住牌", "Calmar4 · breathe in for 4, remember the cards", "Calmar4 · inhala 4, recuerda las cartas")
    C(r1["ex"], r1["next"], "吐 3 秒 → 配 3 對", "3 seconds out → 3 pairs", "3 segundos → 3 pares")
    C(r2["s"], r2["ex"], "換 Awaluz7 · 一起吸氣記牌", "Awaluz7's turn · breathe in and remember", "Turno de Awaluz7 · inhala y recuerda")
    C(r2["ex"], r2["next"], "吐 5 秒 → 5 對全配完！", "5 seconds out → all 5 pairs!", "5 segundos → ¡los 5 pares!")
    C(r3["s"], r3["ex"], "Calmar4 再吸一口，看剩下的牌", "Calmar4 breathes in again — look at what's left", "Calmar4 inhala otra vez")
    C(r3["ex"], r3["next"], "記得住，也要吐得慢", "Remember them — and breathe out slow", "Recuerda — y exhala despacio")
    C(RES, TOTAL, "你一口氣配幾對？留言告訴我們", "How many pairs in one breath? Comment below", "¿Cuántos pares en una respiración? Comenta")
    titles = {"zh": "放鬆呼吸｜一口氣 你能配幾對？🐙 章魚翻牌比賽 · FeelFul",
              "en": "Relaxing Breath | How Many Pairs in One Breath? 🐙 Octopus Card Match · FeelFul",
              "es": "Respiración relajante | ¿Cuántos pares en una respiración? 🐙 Pulpos · FeelFul"}
else:
    C(0.3, 5, "黑猩猩做得到，章魚一家呢？", "A chimp can do it. Can the octopus family?", "Un chimpancé puede. ¿Y los pulpos?")
    C(r1["s"], r1["ex"], "Calmar4 · 吸氣 4 秒，記住 1→5 在哪", "Calmar4 · breathe in for 4, remember where 1→5 are", "Calmar4 · inhala 4, recuerda dónde están 1→5")
    C(r1["ex"], r1["next"], "數字蓋起來了 · 吐氣每 1 秒按一個", "Numbers hidden · tap one per second out", "Números ocultos · uno por segundo")
    C(r2["s"], r2["ex"], "換 Awaluz7 · 數字換位置了，一起記", "Awaluz7's turn · new spots — remember them", "Turno de Awaluz7 · nuevas posiciones")
    C(r2["ex"], r2["next"], "吐 5 秒 → 1 到 5 全對！", "5 seconds out → 1 to 5, all correct!", "5 segundos → ¡del 1 al 5!")
    C(r3["s"], r3["ex"], "Calmar4 再吸一口，記住 4 和 5", "Calmar4 breathes in again — remember 4 and 5", "Calmar4 inhala otra vez — 4 y 5")
    C(r3["ex"], r3["next"], "吐短的也記得完，只是多呼吸幾次", "Short breaths get there too — just a few more", "Las respiraciones cortas también llegan")
    C(RES, TOTAL, "你一口氣記住幾個？留言告訴我們", "How many did you remember? Comment below", "¿Cuántos recordaste? Comenta")
    titles = {"zh": "放鬆呼吸｜一口氣 你記得住幾個數字？🐙 章魚記憶力比賽 · FeelFul",
              "en": "Relaxing Breath | How Many Numbers Can You Remember in One Breath? 🐙 Octopus · FeelFul",
              "es": "Respiración relajante | ¿Cuántos números recuerdas en una respiración? 🐙 FeelFul"}
for k, v in titles.items(): assert len(v) <= 100, (k, len(v))
json.dump({"game": game, "fps": 30, "total": TOTAL, "in": IN, "res": RES, "rounds": rounds, "captions": cap, "titles": titles}, open(f"{A}/ad/src/levels/onebreath_{game}.json", "w"), ensure_ascii=False, indent=1)
print(game, "total", TOTAL)
