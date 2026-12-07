# 〈猜猜我拼什麼〉系列：一集＝episodes/epNN.json（顏色順序、提示、標題）＋epNN_*.txt（手畫主角）＋gen_pattern.py 的背景。
# 用法：python3 gen_bead.py 1 → ad/src/levels/beadguess.json（畫面 BeadGuessVideo.tsx、聲音 sound_bead.py、字幕 finish_bead.py 都讀它）
# 節奏：開頭 4 秒規則 → 6 口氣（吸 4 吐 6，一口一色）→ 揭曉 5 秒 → 片尾卡 4 秒。
import json, os, sys, subprocess
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
ep = int(sys.argv[1]) if len(sys.argv) > 1 else 1
E = json.load(open(f"{H_}/episodes/ep{ep:02d}.json"))
if "pattern" in E:  # EP02 起：只有主角、不鋪背景（'.'＝空格）
    g = [r for r in open(f"{H_}/episodes/{E['pattern']}").read().split("\n") if r]
    P = {"cols": len(g[0]), "rows": len(g), "colors": E["colors"], "grid": g}
else:
    P = json.load(open(f"{A}/ad/src/levels/beadpattern.json"))
INTRO, IN, OUT = 4.0, 4.0, 6.0
B, C = [], []
C.append((0.2, INTRO, "猜猜我拼什麼？吸氣挑一種顏色，吐氣放上去", "In: pick a color. Out: place it. Guess!", "¡Adivina el dibujo! Inhala: elige un color. Exhala: colócalo"))
for i, k in enumerate(E["order"]):
    a = INTRO + i * (IN + OUT); nm = E["names"][k]; h = E["hints"][i]; last = i == len(E["order"]) - 1
    B.append({"i": i, "k": k, "a": a, "m": a + IN, "b": a + IN + OUT})
    C.append((a, a + IN, f"{'最後一口' if last else f'第 {i + 1} 口'}・吸——挑{nm[0]}", f"{'Last breath' if last else f'Breath {i + 1}'} · In — pick {nm[1]}", f"{'Última' if last else f'Respiración {i + 1}'} · Inhala: {nm[2]}"))
    C.append((a + IN, a + IN + OUT, f"吐——放上去。{h[0]}", f"Out — place them. {h[1]}", f"Exhala: colócalas. {h[2]}"))
R0 = B[-1]["b"]; END = R0 + 5; TOTAL = END + 4
C.append((R0, END, f"是{E['answer'][0]}！你第幾口猜到？", f"{E['answer'][1]}! Which breath gave it away?", f"¡{E['answer'][2]}! ¿En qué respiración lo adivinaste?"))
C.append((END, TOTAL, "下一張圖，下次一起猜", "New picture next time — guess with us", "Nuevo dibujo la próxima vez"))
data = {"ep": ep, "total": TOTAL, "intro": INTRO, "reveal": R0, "end": END, "breaths": B, "order": E["order"], "answer": E["answer"],
        "names": E["names"], "pattern": P, "table": E.get("table", "#a8a7a2"), "board": E.get("board", "#cfd6de"), "peg": E.get("peg", "#e3e8ee"), "slug": E["slug"], "captions": [{"a": a, "b": b, "zh": z, "en": e, "es": s} for a, b, z, e, s in C], "titles": E["titles"]}
for k, v in data["titles"].items(): assert len(v) <= 100, (k, len(v))
# 字幕框 960px：英文 34px 粗體約 48 字、中文 40px 約 22 字就會超出（EP01 英文開頭超出過）
for c in data["captions"]: assert len(c["en"]) <= 48 and len(c["zh"]) <= 22, (c["en"], c["zh"])
json.dump(data, open(f"{A}/ad/src/levels/beadguess.json", "w"), ensure_ascii=False, indent=0); print("ok", TOTAL)
