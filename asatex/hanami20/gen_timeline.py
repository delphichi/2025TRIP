# 20 分鐘呼吸挑戰（櫻花）時間表：唯一來源。畫面 HanamiLong.tsx 與聲音 build_audio.py 都讀它。
# 用法：python3 gen_timeline.py → ad/src/levels/hanami20.json ＋ hanami20/lines.json（配音逐句表，保留已有的 status）
import json, os
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
INTRO, GAP, OUTRO = 25, 8, 23
STAGES = [  # key, 名稱, 規則, 吸, 停, 吐, 口數, 光
    ("warm", "WARM-UP", "4 · 6", 4, 0, 6, 29, 0),
    ("mid", "LEVEL 2", "6 · 2 · 8", 6, 2, 8, 40, 1),
    ("boss", "FINAL BOSS", "6 · 7 · 8", 6, 7, 8, 8, 3),
    ("cool", "COOL DOWN", "4 · 6", 4, 0, 6, 3, 3),
]
segs, breaths, stages = [], [], []
t = 0.0
segs.append({"type": "intro", "t0": 0, "t1": INTRO}); t = INTRO
gn = 0
for si, (key, name, rule, i_, h_, o_, n, tod) in enumerate(STAGES):
    if si > 0:
        segs.append({"type": "gap", "stage": si, "t0": t, "t1": t + GAP}); t += GAP
    st0 = t
    for k in range(n):
        breaths.append({"stage": si, "k": k, "g": gn, "t0": t, "in": i_, "hold": h_, "out": o_}); gn += 1
        t += i_ + h_ + o_
    stages.append({"key": key, "name": name, "rule": rule, "in": i_, "hold": h_, "out": o_, "n": n, "tod": tod, "t0": st0, "t1": t})
segs.append({"type": "outro", "t0": t, "t1": t + OUTRO}); t += OUTRO
TOTAL = t
B = lambda si, k: next(b for b in breaths if b["stage"] == si and b["k"] == k)
G = lambda si: next(s for s in segs if s["type"] == "gap" and s["stage"] == si)
out_ = lambda b: b["t0"] + b["in"] + b["hold"]
hold_ = lambda b: b["t0"] + b["in"]
O = segs[-1]["t0"]
# 配音（英文 Emily）：id, 開始秒, 字幕, 唸的字
VO = [
    ("v01", 0.4, "Do you really want to calm down? Most people leave in thirty seconds."),
    ("v02", 7.5, "Put your phone face down. Notice your shoulders. Are they up near your ears?"),
    ("v03", 15.5, "Three levels. Twenty minutes. Just follow the petals."),
    ("v04", B(0, 0)["t0"] + 0.2, "Close your eyes. Breathe in."),
    ("v05", out_(B(0, 0)) + 0.2, "Open your eyes. Blow gently."),
    ("v06", out_(B(0, 4)) + 0.2, "See the biggest bud on that tree? It opens on your very last breath."),
    ("v07", G(1)["t0"] + 0.5, "Level two. In for six. A soft pause for two. Out for eight."),
    ("v08", out_(B(1, 19)) + 0.2, "Halfway. If your mind wandered, that's okay. Come back to the petals."),
    ("v09", out_(B(1, 36)) + 0.2, "About one more minute. Then the final level."),
    ("v10", G(2)["t0"] + 0.5, "Final level. In for six. Hold softly for seven. Out for eight."),
    ("v11", hold_(B(2, 0)) + 0.2, "Feeling dizzy? Skip the hold. Just breathe out."),
    ("v12", G(3)["t0"] + 0.5, "You made it. Now just easy breaths. In four, out six."),
    ("v13", B(3, 2)["t0"] + 0.2, "Last breath. Watch the bud."),
    ("v14", O + 1.0, "Now check your shoulders again. Did anything change?"),
    ("v15", O + 7.5, "You stayed. That was your answer."),
    ("v16", O + 11.5, "Give yourself a minute. Breathe well."),
    ("v17", O + 16.0, "Tell me in the comments. What minute did you reach?"),
]
tl = {"total": TOTAL, "intro": INTRO, "gap": GAP, "outro": OUTRO, "segs": segs, "breaths": breaths, "stages": stages,
      "vo": [{"id": i, "t": round(s, 2), "text": x} for i, s, x in VO]}
os.makedirs(f"{A}/ad/src/levels", exist_ok=True)
json.dump(tl, open(f"{A}/ad/src/levels/hanami20.json", "w"), ensure_ascii=False, indent=1)
# 逐句表（review_vo.py 格式），已存在就保留 status／duration
LJ = f"{A}/ad/public/feelful/hanami20/lines.json"
os.makedirs(os.path.dirname(LJ), exist_ok=True)
old = {r["id"]: r for r in json.load(open(LJ))} if os.path.exists(LJ) else {}
rows = []
for i, s, x in VO:
    r = {"id": i, "seg": f"{int(s // 60)}:{int(s % 60):02d}", "who": "Emily", "sub": x, "say": x, "tag": "", "watch": [],
         "audio": f"public/feelful/hanami20/vo/{i}.wav", "duration": 0, "status": "待產生"}
    if i in old and old[i]["say"] == x:
        r.update({k: old[i][k] for k in ("duration", "status")})
    rows.append(r)
json.dump(rows, open(LJ, "w"), ensure_ascii=False, indent=1)
# 西文逐句表（唸的字：數字拼出來，給 TTS 唸）
ES_SAY = {
 "v01": "¿De verdad quieres calmarte? La mayoría se va en treinta segundos.", "v02": "Pon el teléfono boca abajo. Siente tus hombros. ¿Están cerca de tus orejas?",
 "v03": "Tres niveles. Veinte minutos. Solo sigue los pétalos.", "v04": "Cierra los ojos. Inhala.", "v05": "Abre los ojos. Sopla suave.",
 "v06": "¿Ves el capullo más grande? Se abre en tu última respiración.", "v07": "Nivel dos. Inhala seis. Pausa suave, dos. Exhala ocho.",
 "v08": "Mitad del camino. Si te distrajiste, está bien. Vuelve a los pétalos.", "v09": "Un minuto más, y llega el nivel final.",
 "v10": "Nivel final. Inhala seis. Retén suave, siete. Exhala ocho.", "v11": "¿Te mareas? Salta la pausa. Solo exhala.",
 "v12": "Lo lograste. Ahora respira fácil. Inhala cuatro, exhala seis.", "v13": "Última respiración. Mira el capullo.",
 "v14": "Siente tus hombros otra vez. ¿Cambió algo?", "v15": "Te quedaste. Esa fue tu respuesta.", "v16": "Regálate un minuto. Respira bien.",
 "v17": "Cuéntame en los comentarios: ¿a qué minuto llegaste?"}
LJE = f"{A}/ad/public/feelful/hanami20/es/lines.json"; os.makedirs(os.path.dirname(LJE), exist_ok=True)
olde = {r["id"]: r for r in json.load(open(LJE))} if os.path.exists(LJE) else {}
rows_es = []
for i, s, x in VO:
    r = {"id": i, "seg": f"{int(s // 60)}:{int(s % 60):02d}", "who": "ES", "sub": ES_SAY[i], "say": ES_SAY[i], "tag": "", "watch": [],
         "audio": f"public/feelful/hanami20/es/vo/{i}.wav", "duration": 0, "status": "待產生"}
    if i in olde and olde[i]["say"] == ES_SAY[i]: r.update({k: olde[i][k] for k in ("duration", "status")})
    rows_es.append(r)
json.dump(rows_es, open(LJE, "w"), ensure_ascii=False, indent=1)

# 中文逐句表（say＝給 TTS 唸：數字寫成國字；sub＝字幕）
ZH_SUB = {
 "v01": "你真的想靜下來嗎？大部分人 30 秒就滑走了。", "v02": "把手機螢幕朝下。感覺一下肩膀，是不是快貼到耳朵了？",
 "v03": "三個關卡，二十分鐘。跟著花瓣就好。", "v04": "閉上眼睛，吸氣。", "v05": "張開眼睛，輕輕吹。",
 "v06": "看到那棵樹上最大的花苞了嗎？它會在你最後一口氣時開花。", "v07": "第二關。吸六秒，輕輕停兩秒，吐八秒。",
 "v08": "過一半了。如果剛剛分心了，沒關係，回到花瓣就好。", "v09": "再一分鐘左右，就是最後一關。",
 "v10": "最後一關。吸六秒，輕輕停住七秒，吐八秒。", "v11": "覺得頭暈嗎？跳過停氣，直接吐氣就好。",
 "v12": "你做到了。現在輕鬆呼吸，吸四、吐六。", "v13": "最後一口氣。看那顆花苞。", "v14": "再感覺一次肩膀。有什麼不一樣嗎？",
 "v15": "你留下來了。這就是你的答案。", "v16": "給自己一分鐘，好好呼吸。", "v17": "留言告訴我：你撐到第幾分鐘？"}
ZH_SAY = dict(ZH_SUB, v01="你真的想靜下來嗎？大部分人，三十秒就滑走了。", v08="已經過一半了，如果剛剛分心了，沒關係，回到花瓣就好。")
LJZ = f"{A}/ad/public/feelful/hanami20/zh/lines.json"; os.makedirs(os.path.dirname(LJZ), exist_ok=True)
oldz = {r["id"]: r for r in json.load(open(LJZ))} if os.path.exists(LJZ) else {}
rows_zh = []
for i, s, x in VO:
    r = {"id": i, "seg": f"{int(s // 60)}:{int(s % 60):02d}", "who": "台灣姐", "sub": ZH_SUB[i], "say": ZH_SAY[i], "tag": "", "watch": [],
         "audio": f"public/feelful/hanami20/zh/vo/{i}.wav", "duration": 0, "status": "待產生"}
    if i in oldz and oldz[i]["say"] == ZH_SAY[i]: r.update({k: oldz[i][k] for k in ("duration", "status")})
    rows_zh.append(r)
json.dump(rows_zh, open(LJZ, "w"), ensure_ascii=False, indent=1)
print(f"總長 {TOTAL:.0f} 秒＝{int(TOTAL // 60)}:{int(TOTAL % 60):02d}｜{len(breaths)} 口｜配音 {len(VO)} 句")
for s in stages: print(f"  {s['name']:<11} {s['t0']:7.1f}–{s['t1']:7.1f}  {s['n']} 口")
