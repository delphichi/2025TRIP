import json, re
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
CN = {"4": "四", "7": "七", "8": "八", "12": "十二", "1": "一", "2": "二"}
TR = [165, 271, 377]                     # 三趟起點；每趟 4 輪 × 19 秒
R = [t + k * 19 for t in TR for k in range(4)]   # 12 輪起點
L = []
def ln(id, who, at, zh, en, es, tag="", sec=""):
    d = {"v": "long", "id": id, "who": who, "at": round(at, 2), "zh": zh, "en": en, "es": es, "tag": tag, "sec": sec}
    say = re.sub(r"\d+", lambda m: CN.get(m.group(), m.group()), zh)
    if say != zh: d["zh_say"] = say
    L.append(d)
S, W, E = "[calm] ", "[soft] ", "[excited] "
# 開場：全景 → 飛到大門 → 回頭
ln("o1", "awa", 14.5, "躺在床上，腦袋還在坐雲霄飛車？", "Lying in bed, but your mind's still on a roller coaster?", "¿En la cama, pero tu mente sigue en la montaña rusa?", W, "開場")
ln("o2", "awa", 19.6, "那我們去坐真的。", "Then let's ride a real one.", "Entonces subamos a una de verdad.", E, "開場")
# 走進園區
ln("w1", "awa", 31.0, "跟緊喔，關門前要玩到。", "Stay close. We have to ride before closing.", "No te separes. Hay que subir antes del cierre.", E, "走進園區")
ln("w2", "sys", 39.0, "任務：關門前，點亮整條夜光軌道。", "Mission: light up the whole glow track before closing.", "Misión: ilumina toda la vía antes del cierre.", S, "走進園區")
ln("w3", "sys", 45.5, "你在這裡。", "You are here.", "Estás aquí.", S, "走進園區")
ln("w4", "awa", 52.0, "噴水池上面那個是我，帥吧？", "That's me on the fountain. Cool, right?", "Esa de la fuente soy yo. ¿Genial, no?", E, "走進園區")
ln("w5", "awa", 64.0, "聽到了嗎？咔、咔、咔……那是爬坡的聲音。", "Hear that? Click, click, click... that's the climb.", "¿Oyes? Clic, clic, clic... es la subida.", W, "走進園區")
ln("w6", "awa", 78.0, "就是它！", "There it is!", "¡Ahí está!", E, "走進園區")
# 第一次亂坐
ln("r1", "awa", 91.0, "不用學啦，坐就對了！", "No need to learn. Just ride!", "¡No hay que aprender, solo sube!", E, "第一次亂坐")
ln("r2", "awa", 99.0, "好高、好高、好高！", "So high, so high, so high!", "¡Qué alto, qué alto, qué alto!", E, "第一次亂坐")
ln("r3", "awa", 106.5, "哇啊啊啊——！", "Waaaaah!", "¡Aaaaah!", "[screaming] ", "第一次亂坐")
ln("r4", "awa", 115.5, "頭好暈……", "So dizzy...", "Qué mareo...", W, "第一次亂坐")
ln("r5", "awa", 120.0, "看得出來，我哪裡做錯了嗎？", "Can you tell what I did wrong?", "¿Ves qué hice mal?", W, "第一次亂坐")
ln("r6", "awa", 127.0, "我一直吸、一直吸……忘了吐。", "I kept breathing in and in... and forgot to breathe out.", "Inhalé y inhalé... y olvidé exhalar.", W, "第一次亂坐")
# 學 4-7-8
ln("l1", "sys", 135.5, "4-7-8 呼吸：爬坡吸氣 4 秒，頂點停 7 秒，衝下來吐氣 8 秒。", "Four-seven-eight breathing. Climb, breathe in for four. At the top, hold for seven. Drop, breathe out for eight.", "Respiración cuatro-siete-ocho. Sube, inhala cuatro. Arriba, aguanta siete. Baja, exhala ocho.", S, "學 4-7-8")
ln("l2", "awa", 148.0, "重點是吐氣，要比吸氣長。", "The secret: breathe out longer than you breathe in.", "El truco: exhala más largo de lo que inhalas.", W, "學 4-7-8")
ln("l3", "sys", 153.5, "停不住，就自然呼吸，不用勉強。", "Can't hold that long? Just breathe naturally. No forcing.", "¿No aguantas? Respira normal. Sin forzar.", S, "學 4-7-8")
ln("l4", "sys", 160.0, "第一趟，出發。", "Ride one. Here we go.", "Primera vuelta. Vamos.", S, "學 4-7-8")
# 呼吸口令：第 1、2 輪完整／簡短，之後只靠畫面＋倒數＋燈
def prompts(n, full):
    s = R[n]
    if full:
        ln(f"b{n+1}i", "sys", s + 0.15, "爬坡，吸氣 4 秒。", "Climb. Breathe in, four.", "Sube. Inhala, cuatro.", S)
        ln(f"b{n+1}h", "sys", s + 4.15, "到頂了，停 7 秒。", "The top. Hold, seven.", "Arriba. Aguanta, siete.", S)
        ln(f"b{n+1}o", "sys", s + 11.15, "衝下去，慢慢吐 8 秒。", "Drop. Breathe out slowly, eight.", "Baja. Exhala despacio, ocho.", S)
    else:
        ln(f"b{n+1}i", "sys", s + 0.15, "吸氣——", "Breathe in.", "Inhala.", S)
        ln(f"b{n+1}h", "sys", s + 4.15, "停住。", "And hold.", "Aguanta.", S)
        ln(f"b{n+1}o", "sys", s + 11.15, "吐氣——", "Breathe out.", "Exhala.", S)
for n in (0, 4, 8): L[-1:] = L[-1:]; prompts(n, n == 0) if n == 0 else None
prompts(1, False)
for n in L: n["sec"] = n["sec"] or "第一趟"
# 第一趟陪伴句（放在吐氣尾巴，不壓口令）
ln("c1", "awa", R[1] + 16.0, "夕陽好漂亮……", "What a sunset...", "Qué atardecer...", W, "第一趟")
ln("c2", "sys", R[3] + 19.3, "第一趟完成，軌道亮了 4 段。", "Ride one done. Four sections lit.", "Primera vuelta lista. Cuatro tramos encendidos.", S, "休息")
ln("c3", "awa", R[3] + 27.0, "休息一下，正常呼吸就好。", "Take a break. Breathe normally.", "Descansa. Respira normal.", W, "休息")
# 第二趟＋反轉（第 2 輪燈閃掉）
ln("d1", "sys", R[4] + 0.15, "第二趟，吸氣——", "Ride two. Breathe in.", "Segunda vuelta. Inhala.", S, "第二趟")
ln("d2", "sys", R[4] + 4.15, "停住。", "And hold.", "Aguanta.", S, "第二趟")
ln("d3", "sys", R[4] + 11.15, "吐氣——", "Breathe out.", "Exhala.", S, "第二趟")
ln("d4", "awa", R[5] + 6.5, "咦？燈怎麼暗了？", "Huh? The lights went out?", "¿Eh? ¿Se apagaron las luces?", "[surprised] ", "第二趟・反轉")
ln("d5", "sys", R[5] + 11.15, "吐氣，再長一點，燈會回來。", "Breathe out. A little longer. The lights will come back.", "Exhala. Un poco más largo. Las luces volverán.", S, "第二趟・反轉")
ln("d6", "awa", R[6] - 1.2, "亮了！比剛剛更亮！", "They're back! Even brighter!", "¡Volvieron! ¡Más brillantes!", E, "第二趟・反轉")
ln("d7", "sys", R[7] + 19.3, "第二趟完成，軌道亮了 8 段。", "Ride two done. Eight sections lit.", "Segunda vuelta lista. Ocho tramos encendidos.", S, "休息")
ln("d8", "awa", R[7] + 27.0, "天黑了……摩天輪也亮了。", "It's dark now... the Ferris wheel's lit up too.", "Ya anocheció... la noria también brilla.", W, "休息")
# 第三趟（夜晚）
ln("e1", "sys", R[8] + 0.15, "最後一趟，吸氣——", "Last ride. Breathe in.", "Última vuelta. Inhala.", S, "第三趟")
ln("e2", "awa", R[9] + 16.0, "好安靜……只剩風的聲音。", "So quiet... just the wind.", "Qué calma... solo el viento.", W, "第三趟")
ln("e3", "awa", R[10] + 16.4, "哈啊……好睏。", "Yawn... so sleepy.", "Aaah... qué sueño.", "[yawning] ", "第三趟")
ln("e4", "sys", R[11] + 0.15, "最後一輪，慢慢來。", "Last breath. Take it slow.", "Última respiración. Despacio.", S, "第三趟")
ln("e5", "sys", R[11] + 19.5, "夜光軌道，全部點亮。", "Glow track: fully lit.", "Vía completamente encendida.", S, "第三趟")
# 潮池收尾＋片尾三步
ln("t1", "awa", 461.0, "陪我去一個地方。", "Come with me. One more place.", "Ven conmigo. Un lugar más.", W, "潮池")
ln("t2", "awa", 472.0, "海豹睏了，我們餵牠。", "The seal's sleepy. Let's feed it.", "La foca tiene sueño. Démosle de comer.", W, "潮池")
ln("t3", "sys", 478.5, "餵的時候，慢慢吐氣。", "As you feed it, breathe out slowly.", "Al darle de comer, exhala despacio.", S, "潮池")
ln("t4", "awa", 491.0, "睡著了。", "Asleep.", "Se durmió.", "[whisper] ", "潮池")
ln("t5", "awa", 496.0, "吐氣比吸氣長，身體就知道，可以休息了。", "When you breathe out longer than in, your body knows it's time to rest.", "Cuando exhalas más largo que inhalas, tu cuerpo sabe que puede descansar.", W, "潮池・宏大回報")
ln("t6", "sys", 504.5, "存檔完成。", "Checkpoint saved.", "Progreso guardado.", S, "片尾")
ln("t7", "awa", 509.0, "今晚，你讓雲霄飛車慢下來了。", "Tonight, you slowed the roller coaster down.", "Esta noche frenaste la montaña rusa.", W, "片尾")
ln("t8", "awa", 514.0, "可是有些晚上，腦袋不是衝太快，是一直轉圈圈。", "But some nights, your mind isn't racing. It's spinning in circles.", "Pero algunas noches tu mente no corre. Da vueltas y vueltas.", W, "片尾")
ln("t9", "awa", 521.0, "明天，我們去坐摩天輪。", "Tomorrow, we ride the Ferris wheel.", "Mañana subimos a la noria.", W, "片尾")
L.sort(key=lambda d: d["at"])
for d in L: d["sec"] = d["sec"] or ("第一趟" if d["at"] < 241 else "")
D = {"id": "park01", "series": {"zh": "章魚樂園", "en": "Octopus Park", "es": "Parque Pulpo"}, "ep": 1,
     "name": {"zh": "雲霄飛車", "en": "Roller Coaster", "es": "Montaña rusa"}, "tech": "478",
     "voices": {"zh": {"sys": "a71c7dc48a9f4dc3b69df54f63769d63", "awa": "e855dc04a51f48549b484e41c4d4d4cc"}, "en": {"sys": "say:Daniel", "awa": "a325095a7cc049cebf39b1de9464fc73"}},
     "versions": {"long": {"w": 1920, "h": 1080, "intro": 165, "end": 77, "steps": [["in", 4], ["hold", 7], ["out", 8]], "rounds": 12, "trips": TR, "rest": 30, "total": 530,
                  "note": "4-7-8；三趟各 4 輪（165/271/377 起），趟間休息 30 秒；台詞 at 絕對秒；2.5D 男友視角，大綱 park/park01-大綱.md"}},
     "banners": [], "labels": {}, "meta": {}, "lines": L, **json.load(open(f"{A}/park/park01_meta.json", encoding="utf-8"))}   # 標題說明放 park01_meta.json
json.dump(D, open(f"{A}/ad/src/levels/park01.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
# 對照表
mm = lambda t: f"{int(t//60)}:{t%60:04.1f}"
out = ["# 章魚樂園 EP1 雲霄飛車 — 逐句台詞 v1（2026-11-07）", "", "> 唯一來源：`ad/src/levels/park01.json`（這份是給人看的對照表，改台詞改 json 後重產）。", "> 呼吸輪：第一趟 2:45／3:04／3:23／3:42，第二趟 4:31／4:50／5:09／5:28，第三趟 6:17／6:36／6:55／7:14（每輪 吸 4・停 7・吐 8）。", ""]
sec = None
for d in L:
    if d["sec"] != sec:
        sec = d["sec"]; out += ["", f"## {sec}", "", "| 時間 | 誰 | 中文 | English | Español |", "|---|---|---|---|---|"]
    out.append(f"| {mm(d['at'])} | {'章魚' if d['who']=='awa' else '系統'} | {d['zh']} | {d['en']} | {d['es']} |")
open(f"{A}/park/park01-台詞.md", "w", encoding="utf-8").write("\n".join(out) + "\n")
# 重疊檢查：中文約每秒 4.5 字、英文每秒 2.6 字
bad = []
for a, b in zip(L, L[1:]):
    za = len(re.sub(r"[\W\d_]", "", a.get("zh_say", a["zh"]))) / 4.5 + 0.4
    ea = len(a["en"].split()) / 2.6 + 0.4
    if a["at"] + max(za, ea) > b["at"]: bad.append((a["id"], b["id"], round(a["at"] + max(za, ea) - b["at"], 1)))
print(len(L), "句；可能重疊：", bad)
