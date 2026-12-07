"""章魚樂園 EP2 摩天輪 共振 5-5 — 逐句台詞產生器 → ad/src/levels/park02.json ＋ park/park02-台詞.md
大綱：park/park02-大綱.md。三趟×8 口（一口 10 秒：吸 5、吐 5），趟間休息 30 秒。"""
import json, os, re
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
CN = {"5": "五", "8": "八", "16": "十六", "24": "二十四", "1": "一", "2": "二"}
TR = [165, 275, 385]                              # 三趟起點；每趟 8 口 × 10 秒
R = [t + k * 10 for t in TR for k in range(8)]    # 24 口起點
TOTAL = 546
L = []
# 配音念錯的字：配音稿換同音字，字幕保持正確（見記憶 feedback_tts_polyphones）
SAY = {"盪鞦韆": "蕩邱千"}
def ln(id, who, at, zh, en, es, tag="", sec=""):
    d = {"v": "long", "id": id, "who": who, "at": round(at, 2), "zh": zh, "en": en, "es": es, "tag": tag, "sec": sec}
    say = re.sub(r"\d+", lambda m: CN.get(m.group(), m.group()), zh.replace("5-5", "五五"))
    for k, v in SAY.items(): say = say.replace(k, v)
    if say != zh: d["zh_say"] = say
    L.append(d)
S, W, E = "[calm] ", "[soft] ", "[excited] "

# 開場：黃昏，頭上泡泡一直繞 → 回頭
ln("o1", "awa", 14.5, "腦袋一直轉圈圈，停不下來？", "Your mind keeps spinning in circles and won't stop?", "¿Tu mente da vueltas y vueltas y no para?", W, "開場")
ln("o2", "awa", 19.6, "那我們去坐一個，本來就在轉圈的。", "Then let's ride something that's supposed to spin.", "Entonces subamos a algo que gira de verdad.", E, "開場")
# 走進園區（集章地圖：雲霄飛車已蓋章）
ln("w1", "awa", 31.0, "昨天的雲霄飛車，蓋章了！", "Yesterday's roller coaster: stamped!", "¡La montaña rusa de ayer: sellada!", E, "走進園區")
ln("w2", "sys", 39.0, "任務：把 24 個念頭，送上夜空。", "Mission: send 24 thoughts up into the night sky.", "Misión: envía 24 pensamientos al cielo nocturno.", S, "走進園區")
ln("w3", "sys", 45.5, "你在這裡。", "You are here.", "Estás aquí.", S, "走進園區")
ln("w4", "awa", 52.0, "這些泡泡，跟了我一整天。", "These bubbles have followed me all day.", "Estas burbujas me siguen todo el día.", W, "走進園區")
ln("w5", "awa", 58.5, "明天的報告、那句話是不是說錯了、信還沒回……", "Tomorrow's report. Did I say the wrong thing? That email I never answered...", "El informe de mañana. ¿Dije algo mal? Ese correo sin responder...", W, "走進園區")
ln("w6", "awa", 74.0, "就是它！摩天輪！", "There it is! The Ferris wheel!", "¡Ahí está! ¡La noria!", E, "走進園區")
# 第一次亂坐：叫念頭停 → 越轉越快
ln("r1", "awa", 91.0, "我知道，叫它們停下來就好！", "I know. I'll just tell them to stop!", "¡Ya sé! ¡Les digo que paren y listo!", E, "第一次亂坐")
ln("r2", "awa", 96.5, "停！不要想！", "Stop! Don't think!", "¡Alto! ¡No pienses!", "[shouting] ", "第一次亂坐")
ln("r3", "awa", 101.5, "停——！不准想！", "STOP! No thinking!", "¡ALTO! ¡Prohibido pensar!", "[shouting] ", "第一次亂坐")
ln("r4", "sys", 107.0, "念頭加 3。轉速：變快。", "Thoughts: plus three. Spin speed: rising.", "Pensamientos: más tres. Velocidad: subiendo.", S, "第一次亂坐")
ln("r5", "awa", 113.5, "怎麼越來越多……", "Why are there more and more...", "¿Por qué hay cada vez más...?", W, "第一次亂坐")
ln("r6", "awa", 119.5, "看得出來，我哪裡做錯了嗎？", "Can you tell what I did wrong?", "¿Ves qué hice mal?", W, "第一次亂坐")
ln("r7", "awa", 126.5, "我越叫它停，它轉得越快。", "The more I tell them to stop, the faster they spin.", "Cuanto más les digo que paren, más rápido giran.", W, "第一次亂坐")
# 學 5-5
ln("l1", "sys", 135.5, "共振呼吸 5-5：光往上爬，吸氣 5 秒；光往下走，吐氣 5 秒。", "Resonance breathing, five-five. As the light climbs, breathe in for five. As it comes down, breathe out for five.", "Respiración de resonancia, cinco-cinco. Cuando la luz sube, inhala cinco. Cuando baja, exhala cinco.", S, "學 5-5")
ln("l2", "awa", 147.5, "不用憋氣，吸完就吐，像盪鞦韆。", "No holding. In, then out, like a swing.", "Sin aguantar. Inhala y exhala, como en un columpio.", W, "學 5-5")
ln("l3", "awa", 152.5, "不用叫念頭停，跟著摩天輪的速度就好。", "You don't have to stop the thoughts. Just match the wheel's pace.", "No hay que parar los pensamientos. Solo sigue el ritmo de la noria.", W, "學 5-5")
ln("l4", "sys", 159.0, "頭暈就自然呼吸。第一趟，出發。", "Feeling dizzy? Breathe normally. Ride one, here we go.", "¿Mareo? Respira normal. Primera vuelta, vamos.", S, "學 5-5")
# 呼吸口令：第 1、2 口完整，第 3、4 口簡短，之後只靠光＋倒數圈
for n, full in ((0, True), (1, True), (2, False), (3, False)):
    s = R[n]
    if full:
        ln(f"b{n+1}i", "sys", s + 0.15, "光往上，吸氣 5 秒。", "Light goes up. Breathe in, five.", "La luz sube. Inhala, cinco.", S, "第一趟")
        ln(f"b{n+1}o", "sys", s + 5.15, "光往下，吐氣 5 秒。", "Light comes down. Breathe out, five.", "La luz baja. Exhala, cinco.", S, "第一趟")
    else:
        ln(f"b{n+1}i", "sys", s + 0.15, "吸——", "Breathe in.", "Inhala.", S, "第一趟")
        ln(f"b{n+1}o", "sys", s + 5.15, "吐——", "Breathe out.", "Exhala.", S, "第一趟")
ln("c1", "awa", R[2] + 6.3, "你看，念頭變成星星了。", "Look, the thought turned into a star.", "Mira, el pensamiento se volvió estrella.", W, "第一趟")
ln("c2", "awa", R[5] + 7.0, "黃昏的風，好舒服。", "The evening breeze feels so nice.", "Qué rica la brisa de la tarde.", W, "第一趟")
ln("c3", "sys", TR[0] + 80.3, "第一趟完成，8 顆星。", "Ride one done. Eight stars.", "Primera vuelta lista. Ocho estrellas.", S, "休息")
ln("c4", "awa", TR[0] + 88.0, "休息一下，正常呼吸就好。", "Take a break. Breathe normally.", "Descansa. Respira normal.", W, "休息")
# 第二趟＋反轉：卡在最高點
ln("d1", "sys", R[8] + 0.15, "第二趟，吸氣——", "Ride two. Breathe in.", "Segunda vuelta. Inhala.", S, "第二趟")
ln("d2", "sys", R[8] + 5.15, "吐氣——", "Breathe out.", "Exhala.", S, "第二趟")
ln("d3", "awa", R[10] + 0.4, "咦？停了？卡在最上面？", "Huh? It stopped? Stuck at the top?", "¿Eh? ¿Se paró? ¿Atascada arriba?", "[surprised] ", "第二趟・反轉")
ln("d4", "awa", R[10] + 5.5, "萬一……明天搞砸了怎麼辦……", "What if... I mess up tomorrow...", "¿Y si... mañana lo arruino...?", "[anxious] ", "第二趟・反轉")
ln("d5", "sys", R[11] + 0.2, "摩天輪停了，呼吸不用停。", "The wheel stopped. Your breathing doesn't have to.", "La noria se detuvo. Tu respiración, no.", S, "第二趟・反轉")
ln("d6", "sys", R[11] + 5.2, "跟著光，吐氣 5 秒。", "Follow the light. Breathe out, five.", "Sigue la luz. Exhala, cinco.", S, "第二趟・反轉")
ln("d7", "sys", R[12] + 0.2, "吸氣 5 秒。", "Breathe in, five.", "Inhala, cinco.", S, "第二趟・反轉")
ln("d8", "sys", R[12] + 5.2, "吐氣 5 秒。", "Breathe out, five.", "Exhala, cinco.", S, "第二趟・反轉")
ln("d9", "awa", R[13] + 7.0, "它變小了……", "It's getting smaller...", "Se está haciendo pequeña...", W, "第二趟・反轉")
ln("d10", "awa", R[14] + 6.6, "飛上去了！最亮的那顆！", "It flew up! The brightest one!", "¡Subió! ¡La más brillante!", E, "第二趟・反轉")
ln("d11", "awa", R[15] + 4.0, "原來要慢下來的，不是摩天輪，是我。", "So it wasn't the wheel that needed to slow down. It was me.", "No era la noria la que tenía que ir lento. Era yo.", W, "第二趟・反轉")
ln("d12", "sys", TR[1] + 80.3, "第二趟完成，16 顆星。", "Ride two done. Sixteen stars.", "Segunda vuelta lista. Dieciséis estrellas.", S, "休息")
ln("d13", "awa", TR[1] + 88.0, "從最上面看，整個樂園都亮了。", "From up here, the whole park is lit.", "Desde aquí arriba, todo el parque brilla.", W, "休息")
# 第三趟（深夜）
ln("e1", "sys", R[16] + 0.15, "最後一趟，吸氣——", "Last ride. Breathe in.", "Última vuelta. Inhala.", S, "第三趟")
ln("e2", "sys", R[16] + 5.15, "吐氣——", "Breathe out.", "Exhala.", S, "第三趟")
ln("e3", "awa", R[18] + 6.5, "好安靜……念頭都飛走了。", "So quiet... the thoughts have all floated away.", "Qué calma... los pensamientos se fueron volando.", W, "第三趟")
ln("e4", "awa", R[20] + 6.8, "哈啊……好睏。", "Yawn... so sleepy.", "Aaah... qué sueño.", "[yawning] ", "第三趟")
ln("e5", "sys", R[23] + 0.15, "最後一口，慢慢來。", "Last breath. Take it slow.", "Última respiración. Despacio.", S, "第三趟")
ln("e6", "sys", TR[2] + 80.3, "星座完成：章魚座。", "Constellation complete: the Octopus.", "Constelación completa: el Pulpo.", S, "第三趟")
ln("e7", "awa", TR[2] + 84.0, "那是……我耶。", "That's... me.", "Esa... soy yo.", "[giggle] ", "第三趟")
# 潮池收尾＋片尾三步
ln("t1", "awa", 476.0, "最後，陪我去一個地方。", "One more place. Come with me.", "Un lugar más. Ven conmigo.", W, "潮池")
ln("t2", "awa", 487.0, "海龜一直繞圈圈，睡不著。", "The turtle keeps swimming in circles. It can't sleep.", "La tortuga nada en círculos. No puede dormir.", W, "潮池")
ln("t3", "sys", 493.0, "餵牠的時候，慢慢吐氣。", "As you feed it, breathe out slowly.", "Al darle de comer, exhala despacio.", S, "潮池")
ln("t4", "awa", 507.0, "停下來了……睡著了。", "It stopped... it's asleep.", "Se detuvo... se durmió.", "[whisper] ", "潮池")
ln("t5", "awa", 512.0, "念頭不用趕走，呼吸慢下來，它就會自己飄走。", "You don't have to chase thoughts away. Slow your breathing, and they float off on their own.", "No hay que echar los pensamientos. Respira lento y se van solos.", W, "潮池・宏大回報")
ln("t6", "sys", 521.0, "存檔完成。", "Checkpoint saved.", "Progreso guardado.", S, "片尾")
ln("t7", "awa", 524.5, "今晚，你讓轉圈圈的念頭飄走了。", "Tonight, you let the spinning thoughts float away.", "Esta noche dejaste ir los pensamientos que daban vueltas.", W, "片尾")
ln("t8", "awa", 529.5, "可是有些時候，不是想太多，是心跳好快，整個人慌掉。", "But sometimes it's not overthinking. Your heart races, and you panic.", "Pero a veces no es pensar de más. El corazón se acelera y entras en pánico.", W, "片尾")
ln("t9", "awa", 537.5, "明天，我們去坐海馬旋轉木馬。", "Tomorrow, we ride the seahorse carousel.", "Mañana subimos al carrusel de caballitos de mar.", W, "片尾")

L.sort(key=lambda d: d["at"])
meta_p = f"{A}/park/park02_meta.json"
meta = json.load(open(meta_p, encoding="utf-8")) if os.path.exists(meta_p) else {"titles": {}, "desc": {}}
D = {"id": "park02", "series": {"zh": "章魚樂園", "en": "Octopus Park", "es": "Parque Pulpo"}, "ep": 2,
     "name": {"zh": "摩天輪", "en": "Ferris Wheel", "es": "Noria"}, "tech": "55",
     "voices": {"zh": {"sys": "a71c7dc48a9f4dc3b69df54f63769d63", "awa": "e855dc04a51f48549b484e41c4d4d4cc"}, "en": {"sys": "say:Daniel", "awa": "a325095a7cc049cebf39b1de9464fc73"}},
     "versions": {"long": {"w": 1920, "h": 1080, "intro": 165, "end": TOTAL - TR[2] - 80, "steps": [["in", 5], ["out", 5]], "rounds": 24, "trips": TR, "rest": 30, "total": TOTAL,
                  "note": "共振 5-5；三趟各 8 口（165/275/385 起），趟間休息 30 秒；台詞 at 絕對秒；大綱 park/park02-大綱.md；背景音樂 park/park_music.py"}},
     "banners": [], "labels": {}, "meta": {}, "lines": L, **meta}
json.dump(D, open(f"{A}/ad/src/levels/park02.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
# 給人看的對照表
mm = lambda t: f"{int(t//60)}:{t%60:04.1f}"
rs = lambda j: "／".join(mm(R[j * 8 + k]) for k in (0, 7))
out = ["# 章魚樂園 EP2 摩天輪 — 逐句台詞 v1（2026-11-07）", "",
       "> 唯一來源：`ad/src/levels/park02.json`（這份是對照表；改台詞改 gen_park02_lines.py 後重產）。",
       f"> 呼吸：第一趟 {rs(0)}、第二趟 {rs(1)}、第三趟 {rs(2)}（第一口／第八口起點；每口 吸 5・吐 5，不停氣）。全長約 {mm(TOTAL)}。", ""]
sec = None
for d in L:
    if d["sec"] != sec:
        sec = d["sec"]; out += ["", f"## {sec}", "", "| 時間 | 誰 | 中文 | English | Español |", "|---|---|---|---|---|"]
    out.append(f"| {mm(d['at'])} | {'章魚' if d['who']=='awa' else '系統'} | {d['zh']} | {d['en']} | {d['es']} |")
open(f"{A}/park/park02-台詞.md", "w", encoding="utf-8").write("\n".join(out) + "\n")
# 重疊檢查：中文約每秒 4.5 字、英文每秒 2.6 字
bad = []
for a, b in zip(L, L[1:]):
    za = len(re.sub(r"[\W\d_]", "", a.get("zh_say", a["zh"]))) / 4.5 + 0.4
    ea = len(a["en"].split()) / 2.6 + 0.4
    if a["at"] + max(za, ea) > b["at"]: bad.append((a["id"], b["id"], round(a["at"] + max(za, ea) - b["at"], 1)))
print(len(L), "句；可能重疊：", bad)
