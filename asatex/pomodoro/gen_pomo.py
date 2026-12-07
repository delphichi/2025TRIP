# Pomodoro with Awaluz7 時間表（唯一來源）：長片 25 分專注＋5 分呼吸休息、Short 58 秒縮時。
# 用法：python3 gen_pomo.py → ad/src/levels/pomo.json ＋ 兩份配音逐句表（Emily，與 20 分鐘櫻花同聲）
import json, os
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
INTRO, FOCUS, REWARD, BREAK_LEAD, N_BREATH, END = 15, 1500, 20, 8, 29, 17
f0 = INTRO; f1 = f0 + FOCUS; r1 = f1 + REWARD; b0 = r1 + BREAK_LEAD
breaths = [{"t0": b0 + i * 10, "in": 4, "out": 6} for i in range(N_BREATH)]
b1 = b0 + N_BREATH * 10; total = b1 + END
L = {"total": total, "focus0": f0, "focus1": f1, "reward1": r1, "break0": r1, "breath0": b0, "break1": b1,
     "half": f0 + FOCUS / 2, "phone": [f0 + 360, f0 + 1080], "breaths": breaths,
     "vo": [{"id": "p01", "t": 6.0, "text": "Let's focus for twenty-five minutes. I'll stay right here with you."},
            {"id": "p02", "t": f0 + FOCUS / 2 + 1, "text": "Halfway there. Keep going."},
            {"id": "p03", "t": f1 + 2.5, "text": "You did it! Here's a shell for you. Look, a new rug."},
            {"id": "p04", "t": r1 + 0.5, "text": "Close the laptop. Breathe with me. In for four, out for six."},
            {"id": "p05", "t": b1 + 1.0, "text": "Ready for another round? Comment your name, and I'll put it on the wall."}]}
# Short（9:16）：鉤子 3 → 4 輪×10（8 秒縮時＋2 秒獎勵）→ 呼吸 1 口 10 → 完成 5
S = {"total": 58, "hook": 3, "rounds": [{"t0": 3 + i * 10, "race": 8} for i in range(4)], "breath": {"t0": 43, "in": 4, "out": 6}, "end0": 53,
     "vo": [{"id": "q01", "t": 0.2, "text": "Study with me until this room is complete."},
            {"id": "q02", "t": 43.2, "text": "Now breathe with me. In, and out."},
            {"id": "q03", "t": 53.3, "text": "The full twenty-five minute session is on the channel."}]}
json.dump({"long": L, "short": S}, open(f"{A}/ad/src/levels/pomo.json", "w"), ensure_ascii=False, indent=1)
for key, vo in (("long", L["vo"]), ("short", S["vo"])):
    p = f"{A}/ad/public/feelful/pomo/{key}/lines.json"; os.makedirs(os.path.dirname(p), exist_ok=True)
    old = {r["id"]: r for r in json.load(open(p))} if os.path.exists(p) else {}
    rows = []
    for v in vo:
        r = {"id": v["id"], "seg": f"{int(v['t'] // 60)}:{int(v['t'] % 60):02d}", "who": "Emily", "sub": v["text"], "say": v["text"], "tag": "", "watch": [],
             "audio": f"public/feelful/pomo/{key}/{v['id']}.wav", "duration": 0, "status": "待產生"}
        if v["id"] in old and old[v["id"]]["say"] == v["text"]: r.update({k: old[v["id"]][k] for k in ("duration", "status")})
        rows.append(r)
    json.dump(rows, open(p, "w"), ensure_ascii=False, indent=1)
print(f"長片 {total} 秒＝{int(total // 60)}:{int(total % 60):02d}（專注 {f0}–{f1}，休息呼吸 {b0}–{b1}，{N_BREATH} 口）｜Short {S['total']} 秒")
