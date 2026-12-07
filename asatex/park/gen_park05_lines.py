"""章魚樂園 EP5 貝殼咖啡杯 交替鼻孔呼吸 — 逐句台詞產生器 → ad/src/levels/park05.json ＋ park/park05-台詞.md
大綱：park/park05-大綱.md。三趟×8 口（一口 10 秒：一邊鼻子吸 4、另一邊吐 6），趟間休息 30 秒；時間骨架同 EP2～EP4。
左右：第 k 口 k 偶數＝左吸右吐、奇數＝右吸左吐（從哪邊出去，就從哪邊回來）；每趟都從左邊開始。
兩隻貝殼精（左粉「吃一點啦！」右藍「不要吃！」，題目＝吃不吃宵夜，11/09 用戶定）不配音：畫面字泡＋啾啾聲。
波紋計：100 → 亂坐 100 → 第一趟後 65 → 炸雞香味 跳回 80 → 第二趟後 35 → 第三趟後 0。"""
import json, os, re
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
CN = {"4": "四", "6": "六", "100": "一百", "65": "六十五", "35": "三十五", "80": "八十", "0": "零"}
TR = [165, 275, 385]
BL = 10
R = [t + k * BL for t in TR for k in range(8)]
TOTAL = 546
L = []
# 配音念錯的字：配音稿換同音字，字幕保持正確（見記憶 feedback_tts_polyphones）
SAY = {"盪": "蕩", "壓力": "鴨力", "輕": "清", "吐": "土", "炸雞": "閘雞"}   # 炸雞 zhá，怕念成爆炸的 zhà
def ln(id, who, at, zh, en, es, tag="", sec=""):
    d = {"v": "long", "id": id, "who": who, "at": round(at, 2), "zh": zh, "en": en, "es": es, "tag": tag, "sec": sec}
    say = re.sub(r"\d+", lambda m: CN.get(m.group(), m.group()), zh)
    for k, v in SAY.items(): say = say.replace(k, v)
    if say != zh: d["zh_say"] = say
    L.append(d)
S, W, E = "[calm] ", "[soft] ", "[excited] "
side = lambda k: ("左", "右") if k % 2 == 0 else ("右", "左")
sideE = lambda k: ("left", "right") if k % 2 == 0 else ("right", "left")
sideS = lambda k: ("izquierda", "derecha") if k % 2 == 0 else ("derecha", "izquierda")

# 開場：手機一則未回訊息，左右兩個小聲音輪流冒出來 → 回頭
ln("o1", "awa", 14.5, "腦中兩個聲音一直吵，吃、不吃……你是不是也停不下來？", "Two voices in your head, arguing. Eat, don't eat, eat... Can't make them stop either?", "Dos voces en tu cabeza discutiendo. Come, no comas... ¿Tampoco puedes pararlas?", W, "開場")
ln("o2", "awa", 21.5, "走，我們去坐一個會轉的。", "Come on. Let's ride something that spins.", "Vamos. Subamos a algo que gira.", E, "開場")
# 走進園區（前四個設施已蓋章）
ln("w1", "awa", 31.0, "四個章了！今天第五個。", "Four stamps! Fifth one today.", "¡Cuatro sellos! Hoy el quinto.", E, "走進園區")
ln("w2", "sys", 39.0, "任務：讓咖啡平靜下來。", "Mission: calm the coffee.", "Misión: calma el café.", S, "走進園區")
ln("w3", "sys", 45.5, "你在這裡。", "You are here.", "Estás aquí.", S, "走進園區")
ln("w4", "awa", 52.0, "宵夜要不要吃，我已經想了一整晚。", "Midnight snack or not? I've been going back and forth all night.", "¿Un snack de medianoche o no? Llevo toda la noche dudando.", W, "走進園區")
ln("w5", "awa", 60.0, "越想，兩邊越大聲。", "The more I think, the louder both sides get.", "Cuanto más pienso, más gritan los dos lados.", W, "走進園區")
ln("w6", "awa", 74.0, "就是它！貝殼咖啡杯！", "There it is! The seashell teacups!", "¡Ahí están! ¡Las tazas de concha!", E, "走進園區")
ln("w7", "awa", 80.0, "咦？杯子上坐著兩個小貝殼……在吵架？", "Huh? Two little shells on my cup... are they arguing?", "¿Eh? Dos conchitas en mi taza... ¿están discutiendo?", "[surprised] ", "走進園區")
# 第一次亂坐：狂轉轉盤想甩掉聲音 → 越轉越暈 → 回頭問觀眾
ln("r1", "sys", 90.5, "波紋：100。", "Ripples: 100.", "Ondas: 100.", S, "第一次亂坐")
ln("r2", "awa", 94.0, "我轉快一點，把它們甩掉！", "I'll spin faster and shake them off!", "¡Giro más rápido y me los quito de encima!", E, "第一次亂坐")
ln("r3", "awa", 100.5, "轉轉轉轉——", "Spin, spin, spin!", "¡Gira, gira, gira!", "[excited] ", "第一次亂坐")
ln("r4", "sys", 106.5, "杯子太晃：聲音變大了。", "Cup too wobbly: voices getting louder.", "Taza muy inestable: las voces suben.", S, "第一次亂坐")
ln("r5", "awa", 113.5, "好……好暈……", "So... so dizzy...", "Qué... qué mareo...", "[dizzy] ", "第一次亂坐")
ln("r6", "awa", 119.0, "看得出來，我哪裡做錯了嗎？", "Can you tell what I did wrong?", "¿Ves qué hice mal?", W, "第一次亂坐")
ln("r7", "awa", 124.5, "我想用轉的把它們甩掉……可是越轉越暈。", "I tried to spin them away... but spinning just made me dizzier.", "Quise quitármelos girando... pero solo me mareé más.", W, "第一次亂坐")
ln("r8", "sys", 131.0, "放開轉盤。", "Let go of the wheel.", "Suelta el volante.", S, "第一次亂坐")
# 學交替鼻孔
ln("l1", "sys", 135.0, "交替鼻孔呼吸：輕輕按住右邊，左邊吸。換按左邊，右邊慢慢吐。", "Alternate nostril breathing. Gently close the right side and breathe in through the left. Switch, and breathe out slowly through the right.", "Respiración alterna. Tapa suave el lado derecho e inhala por el izquierdo. Cambia y exhala lento por el derecho.", S, "學交替鼻孔")
ln("l2", "awa", 147.0, "一邊吸，另一邊吐。從哪邊出去，就從哪邊回來。", "In one side, out the other. Whichever side it leaves from, that's where it comes back in.", "Entra por un lado, sale por el otro. Por donde sale, por ahí vuelve.", W, "學交替鼻孔")
ln("l3", "sys", 156.5, "鼻塞就用自然呼吸。第一趟，出發。", "Stuffy nose? Just breathe normally. Ride one, here we go.", "¿Nariz tapada? Respira normal. Primera vuelta, vamos.", S, "學交替鼻孔")
# 口令：第一趟前 4 口說左右＋動作；第 5 口起只說左右；之後只靠鼻子圖示＋杯子
def cue(pre, k, mode, sec, first="", firstE="", firstS=""):
    a, b = side(k); ae, be = sideE(k); as_, bs = sideS(k); s = R[k]
    if mode == "full":
        ln(f"{pre}i", "sys", s + 0.15, f"{first}{a}邊吸——", f"{firstE}In through the {ae}.", f"{firstS}Inhala por la {as_}.", S, sec)
        ln(f"{pre}o", "sys", s + 4.1, f"換{b}邊，慢慢吐——", f"Switch. Slowly out the {be}.", f"Cambia. Exhala lento por la {bs}.", S, sec)
    else:
        ln(f"{pre}i", "sys", s + 0.15, f"{first}{a}邊吸——", f"{firstE}In, {ae}.", f"{firstS}Inhala, {as_}.", S, sec)
        ln(f"{pre}o", "sys", s + 4.1, f"{b}邊吐——", f"Out, {be}.", f"Exhala, {bs}.", S, sec)
for k, mode in ((0, "full"), (1, "full"), (2, "short"), (3, "short")):
    cue(f"b{k+1}", k, mode, "第一趟")
ln("c1", "awa", R[4] + 4.6, "左邊的聲音……變小了。", "The left voice... it's getting quieter.", "La voz de la izquierda... se está calmando.", W, "第一趟")
ln("c2", "awa", R[6] + 4.6, "它們在輪流說話。", "They're taking turns.", "Se están turnando.", W, "第一趟")
ln("c3", "sys", TR[0] + 80.3, "第一趟完成，波紋剩下 65。", "Ride one done. Ripples down to 65.", "Primera vuelta lista. Ondas en 65.", S, "休息")
ln("c4", "awa", TR[0] + 88.0, "休息一下，正常呼吸就好。", "Take a break. Breathe normally.", "Descansa. Respira normal.", W, "休息")
ln("c5", "awa", TR[0] + 96.0, "聽，杯子轉得好慢。", "Listen. The cup's turning so slowly.", "Escucha. La taza gira tan despacio.", W, "休息")
# 第二趟＋反轉：炸雞香味飄過來 → 想馬上決定、兩邊都按住 → 先不用決定，換邊就好
ln("d1", "sys", R[8] + 0.15, "第二趟，左邊吸——", "Ride two. In, left.", "Segunda vuelta. Inhala, izquierda.", S, "第二趟")
ln("d2", "awa", R[8] + 4.6, "晚上的咖啡杯，好安靜。", "The teacups at night. So quiet.", "Las tazas de noche. Qué calma.", W, "第二趟")
ln("d3", "awa", R[9] + 4.6, "這是……炸雞的味道？！", "Wait... is that fried chicken?!", "Espera... ¿eso huele a pollo frito?!", "[startled] ", "第二趟・反轉")
ln("d4", "awa", R[10] + 0.3, "我現在就要決定！吃？不吃？", "I have to decide right now! Eat? Don't eat?", "¡Tengo que decidir ya! ¿Como? ¿No como?", "[panicked] ", "第二趟・反轉")
ln("d5", "sys", R[10] + 4.2, "兩邊都按住了：吸不到氣。", "Both sides closed. No air.", "Los dos lados tapados: no entra aire.", S, "第二趟・反轉")
ln("d6", "sys", R[10] + 6.9, "先不用決定。換邊就好。", "Don't decide yet. Just switch sides.", "No hace falta decidir aún. Solo cambia de lado.", S, "第二趟・反轉")
cue("d7", 11, "full", "第二趟・反轉")
ln("d8", "awa", R[12] + 4.6, "左邊說完了……換右邊說。", "Left side's had its say... now the right.", "La izquierda ya habló... ahora la derecha.", W, "第二趟・反轉")
ln("d9", "awa", R[14] + 4.6, "原來我不用選邊站。", "So I don't have to pick a side.", "Así que no tengo que elegir un lado.", W, "第二趟・反轉")
ln("d10", "sys", TR[1] + 80.3, "第二趟完成，波紋剩下 35。", "Ride two done. Ripples down to 35.", "Segunda vuelta lista. Ondas en 35.", S, "休息")
ln("d11", "awa", TR[1] + 86.0, "月亮出來了……", "The moon's out...", "Salió la luna...", W, "休息")
ln("d12", "awa", TR[1] + 92.0, "可是咖啡在晃，照不到它。", "But the coffee's still rippling. It can't catch the moon.", "Pero el café aún se mueve. No refleja la luna.", W, "休息")
# 第三趟（深夜）
cue("e1", 16, "short", "第三趟", "最後一趟，", "Last ride. ", "Última vuelta. ")
ln("e2", "awa", R[17] + 4.6, "兩邊都好小聲了……", "Both sides are so quiet now...", "Los dos lados ya susurran...", W, "第三趟")
ln("e3", "awa", R[20] + 4.6, "哈啊……好睏。", "Yawn... so sleepy.", "Aaah... qué sueño.", "[yawning] ", "第三趟")
ln("e4", "sys", R[23] + 0.15, "最後一口，慢慢來。", "Last breath. Take it slow.", "Última respiración. Despacio.", S, "第三趟")
ln("e5", "sys", TR[2] + 80.3, "波紋歸零。任務完成。", "Ripples: zero. Mission complete.", "Ondas en cero. Misión cumplida.", S, "第三趟")
ln("e6", "awa", TR[2] + 83.3, "咖啡裡……有月亮！是月光杯章！", "The moon's in my coffee! A moonlight cup stamp!", "¡La luna... está en mi café! ¡Un sello de taza de luna!", "[surprised] ", "第三趟")
ln("e7", "awa", TR[2] + 87.6, "宵夜……明天早餐再吃好了。", "The snack... I'll save it for breakfast.", "El snack... lo dejo para el desayuno.", "[whisper] ", "第三趟")
# 潮池收尾＋片尾三步
ln("t1", "awa", 476.0, "最後，陪我去一個地方。", "One more place. Come with me.", "Un lugar más. Ven conmigo.", W, "潮池")
ln("t2", "awa", 486.5, "小螃蟹左走走、右走走，決定不了要睡哪裡。", "The little crab goes left, goes right. It can't decide where to sleep.", "El cangrejito va a la izquierda, a la derecha. No decide dónde dormir.", W, "潮池")
ln("t3", "sys", 493.5, "餵牠的時候，慢慢吐氣。", "As you feed it, breathe out slowly.", "Al darle de comer, exhala despacio.", S, "潮池")
ln("t4", "awa", 507.0, "停在中間……睡著了。", "It stopped in the middle... asleep.", "Se quedó en medio... dormido.", "[whisper] ", "潮池")
ln("t5", "awa", 512.0, "兩個聲音不用吵出輸贏。讓它們輪流說完，心就靜了。", "The two voices don't need a winner. Let them take turns, and your mind goes quiet.", "Las dos voces no necesitan un ganador. Deja que se turnen y tu mente se calma.", W, "潮池・宏大回報")
ln("t6", "sys", 521.0, "存檔完成。", "Checkpoint saved.", "Progreso guardado.", S, "片尾")
ln("t7", "awa", 524.5, "今晚，你讓兩個聲音輪流說完了。", "Tonight, you let both voices take their turn.", "Esta noche dejaste que las dos voces se turnaran.", W, "片尾")
ln("t8", "awa", 530.0, "可是有些時候，腦袋裡不是兩個聲音，是一整片嗡嗡嗡的雜音。", "But sometimes it's not two voices. It's a whole buzzing cloud of noise.", "Pero a veces no son dos voces. Es todo un zumbido de ruido.", W, "片尾")
ln("t9", "awa", 538.5, "明天，我們去坐激流泛舟。", "Tomorrow, we ride the river rapids.", "Mañana subimos a los rápidos.", W, "片尾")

L.sort(key=lambda d: d["at"])
meta_p = f"{A}/park/park05_meta.json"
meta = json.load(open(meta_p, encoding="utf-8")) if os.path.exists(meta_p) else {"titles": {}, "desc": {}}
# 波紋計 [秒, 值]：畫面與音效共用；每口吐完（+9.4）降一點
WAVE = [[0, 100], [90, 100]]
v = 100.0
for k in range(24):
    if k == 9: WAVE.append([R[9] + 5.0, 80]); v = 80.0          # 炸雞香味：跳回 80
    if k == 10: continue                                           # 兩邊按住那口不降
    tgt = {7: 65, 15: 35, 23: 0}
    if k < 8: v = 100 - (100 - 65) * (k + 1) / 8
    elif k < 16: v = 80 - (80 - 35) * (k - 10) / 5 if k > 10 else v
    else: v = 35 - 35 * (k - 15) / 8
    WAVE.append([R[k] + 9.4, round(v)])
D = {"id": "park05", "series": {"zh": "章魚樂園", "en": "Octopus Park", "es": "Parque Pulpo"}, "ep": 5,
     "name": {"zh": "貝殼咖啡杯", "en": "Seashell Teacups", "es": "Tazas de concha"}, "tech": "nadi",
     "voices": {"zh": {"sys": "a71c7dc48a9f4dc3b69df54f63769d63", "awa": "e855dc04a51f48549b484e41c4d4d4cc"}, "en": {"sys": "say:Daniel", "awa": "a325095a7cc049cebf39b1de9464fc73"}},
     "versions": {"long": {"w": 1920, "h": 1080, "intro": 165, "end": TOTAL - TR[2] - 80, "steps": [["in", 4], ["out", 6]], "rounds": 24, "trips": TR, "rest": 30, "total": TOTAL, "wave": WAVE,
                  "note": "交替鼻孔 4-6（k 偶數左吸右吐、奇數右吸左吐）；三趟各 8 口（165/275/385 起），趟間休息 30 秒；台詞 at 絕對秒；大綱 park/park05-大綱.md；wave＝波紋計曲線"}},
     "banners": [], "labels": {}, "meta": {}, "lines": L, **meta}
json.dump(D, open(f"{A}/ad/src/levels/park05.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
mm = lambda t: f"{int(t//60)}:{t%60:04.1f}"
rs = lambda j: "／".join(mm(R[j * 8 + k]) for k in (0, 7))
out = ["# 章魚樂園 EP5 貝殼咖啡杯 — 逐句台詞 v1（2026-11-09）", "",
       "> 唯一來源：`ad/src/levels/park05.json`（這份是對照表；改台詞改 gen_park05_lines.py 後重產）。",
       f"> 呼吸：第一趟 {rs(0)}、第二趟 {rs(1)}、第三趟 {rs(2)}（第一口／第八口起點；每口 一邊吸 4・另一邊吐 6，左右輪流）。全長約 {mm(TOTAL)}。",
       "> 波紋：100 → 第一趟後 65 → 炸雞香味 80 → 第二趟後 35 → 第三趟後 0。兩隻貝殼精不配音（字泡＋啾啾聲）。", ""]
sec = None
for d in L:
    if d["sec"] != sec:
        sec = d["sec"]; out += ["", f"## {sec}", "", "| 時間 | 誰 | 中文 | English | Español |", "|---|---|---|---|---|"]
    out.append(f"| {mm(d['at'])} | {'章魚' if d['who']=='awa' else '系統'} | {d['zh']} | {d['en']} | {d['es']} |")
open(f"{A}/park/park05-台詞.md", "w", encoding="utf-8").write("\n".join(out) + "\n")
bad = []
for a, b in zip(L, L[1:]):
    za = len(re.sub(r"[\W\d_]", "", a.get("zh_say", a["zh"]))) / 4.5 + 0.4
    ea = len(a["en"].split()) / 2.6 + 0.4
    if a["at"] + max(za, ea) > b["at"]: bad.append((a["id"], b["id"], round(a["at"] + max(za, ea) - b["at"], 1)))
print(len(L), "句；可能重疊：", bad)
print("波紋：趟1後", [w for t, w in WAVE if t <= TR[0] + 80][-1], "趟2後", [w for t, w in WAVE if t <= TR[1] + 80][-1], "趟3後", WAVE[-1][1])
