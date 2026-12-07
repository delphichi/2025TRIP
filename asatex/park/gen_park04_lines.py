"""章魚樂園 EP4 海盜船 生理嘆息 — 逐句台詞產生器 → ad/src/levels/park04.json ＋ park/park04-台詞.md
大綱：park/park04-大綱.md。三趟×8 口（一口 10 秒：鼻子吸 3、補一口 1、嘴巴吐 6），趟間休息 30 秒；時間骨架同 EP2/EP3。
箱子：開場 20 箱 → 亂坐丟 1 → 第一趟 8（剩 11）→ 第二趟丟 2、海鷗 +3、慌那口 0、再丟 5（剩 7）→ 第三趟前 7 口丟完，第 8 口露出寶箱。"""
import json, os, re
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
CN = {"3": "三", "6": "六", "1": "一", "7": "七", "11": "十一", "20": "二十", "4": "四"}
TR = [165, 275, 385]                              # 三趟起點；每趟 8 口 × 10 秒
BL = 10
R = [t + k * BL for t in TR for k in range(8)]    # 24 口起點
TOTAL = 546
L = []
# 配音念錯的字：配音稿換同音字，字幕保持正確（EP2 學到：盪 → 蕩）
SAY = {"盪": "蕩", "壓力": "鴨力", "輕": "清", "吐": "土"}
def ln(id, who, at, zh, en, es, tag="", sec=""):
    d = {"v": "long", "id": id, "who": who, "at": round(at, 2), "zh": zh, "en": en, "es": es, "tag": tag, "sec": sec}
    say = re.sub(r"\d+", lambda m: CN.get(m.group(), m.group()), zh)
    for k, v in SAY.items(): say = say.replace(k, v)
    if say != zh: d["zh_say"] = say
    L.append(d)
S, W, E = "[calm] ", "[soft] ", "[excited] "

# 開場：通知一直跳，章魚鼓著臉憋氣 → 回頭
ln("o1", "awa", 14.5, "壓力堆到快爆炸，你是不是也一直憋著氣？", "Stress piling up till you're about to burst? Have you been holding your breath too?", "¿El estrés se acumula hasta explotar? ¿Tú también estás aguantando la respiración?", W, "開場")
ln("o2", "awa", 20.8, "走，我們去坐一個，可以把東西甩掉的。", "Come on. Let's ride something that shakes it all off.", "Vamos. Subamos a algo que lo sacude todo.", E, "開場")
# 走進園區（雲霄飛車、摩天輪、旋轉木馬已蓋章）
ln("w1", "awa", 31.0, "三個章了！今天第四個。", "Three stamps! Fourth one today.", "¡Tres sellos! Hoy el cuarto.", E, "走進園區")
ln("w2", "sys", 39.0, "任務：清空甲板。", "Mission: clear the deck.", "Misión: despeja la cubierta.", S, "走進園區")
ln("w3", "sys", 45.5, "你在這裡。", "You are here.", "Estás aquí.", S, "走進園區")
ln("w4", "awa", 52.0, "你發現了嗎？我連走路都在憋氣。", "Notice that? I'm holding my breath even while walking.", "¿Lo notas? Aguanto la respiración hasta caminando.", W, "走進園區")
ln("w5", "awa", 60.0, "事情一多，我就忘了呼吸。", "When things pile up, I forget to breathe.", "Cuando todo se acumula, me olvido de respirar.", W, "走進園區")
ln("w6", "awa", 74.0, "就是它！海盜船！", "There it is! The pirate ship!", "¡Ahí está! ¡El barco pirata!", E, "走進園區")
ln("w7", "awa", 80.0, "咦？船上怎麼堆滿了我的箱子？", "Huh? Why is the deck full of my boxes?", "¿Eh? ¿Por qué la cubierta está llena de mis cajas?", "[surprised] ", "走進園區")
# 第一次亂坐：憋住 → 船盪不動 → 大吐一口，第一箱掉下去
ln("r1", "sys", 90.5, "甲板：20 箱。", "Deck: 20 boxes.", "Cubierta: 20 cajas.", S, "第一次亂坐")
ln("r2", "awa", 94.0, "抓緊！我先憋住！", "Hold on! I'll hold my breath!", "¡Agárrate! ¡Aguanto la respiración!", "[panicked] ", "第一次亂坐")
ln("r3", "awa", 101.0, "嗯……嗯嗯……", "Mmm... mmmm...", "Mmm... mmmm...", "[straining] ", "第一次亂坐")
ln("r4", "sys", 106.5, "船身過重：盪不起來。", "Ship too heavy: can't swing.", "Barco demasiado pesado: no se balancea.", S, "第一次亂坐")
ln("r5", "awa", 113.5, "臉……要爆了……", "My face... is gonna pop...", "Mi cara... va a explotar...", "[straining] ", "第一次亂坐")
ln("r6", "awa", 119.5, "看得出來，我哪裡做錯了嗎？", "Can you tell what I did wrong?", "¿Ves qué hice mal?", W, "第一次亂坐")
ln("r7", "awa", 126.0, "我一直在憋氣。", "I've been holding my breath this whole time.", "He estado aguantando la respiración todo el rato.", W, "第一次亂坐")
ln("r8", "awa", 129.6, "呼————", "Phewwww...", "Fuuuu...", "[long sigh] ", "第一次亂坐")
ln("r9", "sys", 133.0, "丟掉一箱。", "One box overboard.", "Una caja al agua.", S, "第一次亂坐")
# 學生理嘆息
ln("l1", "sys", 135.5, "生理嘆息：鼻子吸一大口，再補一小口，嘴巴慢慢吐，吐長長的。", "Physiological sigh. Breathe in through your nose, then sneak in one more little sip. Then breathe out slowly through your mouth. Long and slow.", "Suspiro fisiológico. Inhala por la nariz, luego un sorbito más. Después exhala lento por la boca. Largo y lento.", S, "學生理嘆息")
ln("l2", "awa", 147.5, "吸兩口，吐一長口。身體本來就會嘆氣，我們只是讓它嘆完整。", "Two breaths in, one long breath out. Your body already knows how to sigh. We just let it finish.", "Dos inhalaciones, una exhalación larga. Tu cuerpo ya sabe suspirar. Solo dejamos que termine.", W, "學生理嘆息")
ln("l3", "sys", 156.5, "頭暈就回到正常呼吸。第一趟，出發。", "Dizzy? Go back to normal breathing. Ride one, here we go.", "¿Mareo? Vuelve a respirar normal. Primera vuelta, vamos.", S, "學生理嘆息")
# 口令：第 1、2 口完整，第 3 口簡短，之後只靠波浪線＋船
def cue(pre, s, full, sec, first=""):
    if full:
        ln(f"{pre}i", "sys", s + 0.15, first + "鼻子吸——", ("" if not first else "") + "In through the nose.", "Inhala por la nariz.", S, sec)
        ln(f"{pre}t", "sys", s + 3.05, "再一口。", "One more.", "Un sorbo más.", S, sec)
        ln(f"{pre}o", "sys", s + 4.1, "嘴巴慢慢吐——", "Slowly out through the mouth.", "Exhala lento por la boca.", S, sec)
    else:
        ln(f"{pre}i", "sys", s + 0.15, first + "吸——", "Breathe in.", "Inhala.", S, sec)
        ln(f"{pre}t", "sys", s + 3.05, "再一口。", "One more.", "Uno más.", S, sec)
        ln(f"{pre}o", "sys", s + 4.1, "慢慢吐——", "Breathe out slowly.", "Exhala despacio.", S, sec)
for n, full in ((0, True), (1, True), (2, False)):
    cue(f"b{n+1}", R[n], full, "第一趟")
ln("c1", "awa", R[4] + 4.6, "船……變輕了。", "The ship... it's getting lighter.", "El barco... está más ligero.", W, "第一趟")
ln("c2", "awa", R[6] + 4.6, "咚。又一箱。", "Splash. Another one.", "Plof. Otra más.", W, "第一趟")
ln("c3", "sys", TR[0] + 80.3, "第一趟完成，甲板剩下 11 箱。", "Ride one done. 11 boxes left.", "Primera vuelta lista. Quedan 11 cajas.", S, "休息")
ln("c4", "awa", TR[0] + 88.0, "休息一下，正常呼吸就好。", "Take a break. Breathe normally.", "Descansa. Respira normal.", W, "休息")
ln("c5", "awa", TR[0] + 96.0, "聽，帆在響。", "Listen. The sails.", "Escucha. Las velas.", W, "休息")
# 第二趟＋反轉：海鷗丟 3 箱 → 想一口氣全丟 → 一箱都沒丟 → 一口氣只丟一箱
ln("d1", "sys", R[8] + 0.15, "第二趟，吸——", "Ride two. Breathe in.", "Segunda vuelta. Inhala.", S, "第二趟")
ln("d2", "awa", R[8] + 4.6, "晚上的海，好安靜。", "The sea at night. So quiet.", "El mar de noche. Qué calma.", W, "第二趟")
ln("d3", "awa", R[9] + 4.6, "欸？海鷗……又丟了三箱下來？！", "Hey! That seagull... just dropped three more boxes?!", "¡Eh! ¿Esa gaviota... soltó tres cajas más?!", "[startled] ", "第二趟・反轉")
ln("d4", "awa", R[10] + 0.3, "我一口氣全部丟掉！吸、吸、吸——", "I'll toss them all at once! In, in, in!", "¡Las tiro todas de una! ¡Inhala, inhala, inhala!", "[panicked] ", "第二趟・反轉")
ln("d5", "sys", R[10] + 4.6, "憋住了。一箱都沒丟。", "Breath held. Zero boxes.", "Aire retenido. Cero cajas.", S, "第二趟・反轉")
ln("d6", "sys", R[10] + 7.4, "一口氣，只丟一箱。", "One breath, one box.", "Una respiración, una caja.", S, "第二趟・反轉")
cue("d7", R[11], True, "第二趟・反轉")
ln("d8", "awa", R[12] + 4.6, "咚。一口，一箱。", "Splash. One breath, one box.", "Plof. Una respiración, una caja.", W, "第二趟・反轉")
ln("d9", "awa", R[14] + 4.6, "原來不用一次丟完。", "I don't have to toss them all at once.", "No tengo que tirarlas todas de una vez.", W, "第二趟・反轉")
ln("d10", "sys", TR[1] + 80.3, "第二趟完成，甲板剩下 7 箱。", "Ride two done. 7 boxes left.", "Segunda vuelta lista. Quedan 7 cajas.", S, "休息")
ln("d11", "awa", TR[1] + 86.0, "月亮出來了……", "The moon's out...", "Salió la luna...", W, "休息")
ln("d12", "awa", TR[1] + 92.0, "船上空了一大半，好輕。", "The deck's half empty. So light.", "La cubierta está medio vacía. Qué ligera.", W, "休息")
# 第三趟（深夜）
ln("e1", "sys", R[16] + 0.15, "最後一趟，吸——", "Last ride. Breathe in.", "Última vuelta. Inhala.", S, "第三趟")
ln("e2", "awa", R[17] + 4.6, "船盪得好順……", "The ship swings so smoothly now...", "El barco se mece tan suave...", W, "第三趟")
ln("e3", "awa", R[20] + 4.6, "哈啊……好睏。", "Yawn... so sleepy.", "Aaah... qué sueño.", "[yawning] ", "第三趟")
ln("e4", "sys", R[23] + 0.15, "最後一口，慢慢來。", "Last breath. Take it slow.", "Última respiración. Despacio.", S, "第三趟")
ln("e5", "sys", TR[2] + 80.3, "甲板清空。任務完成。", "Deck cleared. Mission complete.", "Cubierta despejada. Misión cumplida.", S, "第三趟")
ln("e6", "awa", TR[2] + 84.5, "咦？下面有個寶箱……是貝殼章！", "Huh? A treasure chest underneath... it's a shell stamp!", "¿Eh? Un cofre debajo... ¡es un sello de concha!", "[surprised] ", "第三趟")
# 潮池收尾＋片尾三步
ln("t1", "awa", 476.0, "最後，陪我去一個地方。", "One more place. Come with me.", "Un lugar más. Ven conmigo.", W, "潮池")
ln("t2", "awa", 487.0, "寄居蟹背了好多東西，走不動了。", "The hermit crab is carrying so much stuff, it can't move.", "El cangrejo ermitaño carga tantas cosas que no puede moverse.", W, "潮池")
ln("t3", "sys", 493.5, "餵牠的時候，慢慢吐氣。", "As you feed it, breathe out slowly.", "Al darle de comer, exhala despacio.", S, "潮池")
ln("t4", "awa", 507.0, "放下了……睡著了。", "It let go... it's asleep.", "Lo soltó... se durmió.", "[whisper] ", "潮池")
ln("t5", "awa", 512.0, "嘆氣不是洩氣，是身體自己在卸貨。一口氣，只放下一箱。", "A sigh isn't giving up. It's your body unloading. One breath, one box.", "Suspirar no es rendirse. Es tu cuerpo descargando. Una respiración, una caja.", W, "潮池・宏大回報")
ln("t6", "sys", 521.0, "存檔完成。", "Checkpoint saved.", "Progreso guardado.", S, "片尾")
ln("t7", "awa", 524.5, "今晚，你一口一口，把壓力卸下船了。", "Tonight, one breath at a time, you unloaded the stress.", "Esta noche, respiración a respiración, descargaste el estrés.", W, "片尾")
ln("t8", "awa", 530.0, "可是有些時候，不是東西太多，是心裡兩個聲音在拉扯。", "But sometimes it's not too much stuff. It's two voices inside, pulling you both ways.", "Pero a veces no son demasiadas cosas. Son dos voces dentro, tirando de ti.", W, "片尾")
ln("t9", "awa", 538.5, "明天，我們去坐貝殼咖啡杯。", "Tomorrow, we ride the seashell teacups.", "Mañana subimos a las tazas de concha.", W, "片尾")

L.sort(key=lambda d: d["at"])
meta_p = f"{A}/park/park04_meta.json"
meta = json.load(open(meta_p, encoding="utf-8")) if os.path.exists(meta_p) else {"titles": {}, "desc": {}}
# 甲板箱數 [秒, 箱]：畫面與音效（落水聲）共用；每口在吐氣尾端（+9.4）丟一箱
BOX = [[0, 20], [131.5, 19]]
left = 19
for k in range(24):
    if k == 9: left += 3; BOX.append([R[9] + 5.0, left])   # 海鷗丟 3 箱
    if k in (10, 23): continue              # 慌的那口一箱都沒丟；第 24 口露出寶箱
    left -= 1; BOX.append([R[k] + 9.4, left])
D = {"id": "park04", "series": {"zh": "章魚樂園", "en": "Octopus Park", "es": "Parque Pulpo"}, "ep": 4,
     "name": {"zh": "海盜船", "en": "Pirate Ship", "es": "Barco pirata"}, "tech": "sigh",
     "voices": {"zh": {"sys": "a71c7dc48a9f4dc3b69df54f63769d63", "awa": "e855dc04a51f48549b484e41c4d4d4cc"}, "en": {"sys": "say:Daniel", "awa": "a325095a7cc049cebf39b1de9464fc73"}},
     "versions": {"long": {"w": 1920, "h": 1080, "intro": 165, "end": TOTAL - TR[2] - 80, "steps": [["in", 3], ["in2", 1], ["out", 6]], "rounds": 24, "trips": TR, "rest": 30, "total": TOTAL, "box": BOX,
                  "note": "生理嘆息 3-1-6；三趟各 8 口（165/275/385 起），趟間休息 30 秒；台詞 at 絕對秒；大綱 park/park04-大綱.md；box＝甲板箱數曲線"}},
     "banners": [], "labels": {}, "meta": {}, "lines": L, **meta}
json.dump(D, open(f"{A}/ad/src/levels/park04.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
mm = lambda t: f"{int(t//60)}:{t%60:04.1f}"
rs = lambda j: "／".join(mm(R[j * 8 + k]) for k in (0, 7))
out = ["# 章魚樂園 EP4 海盜船 — 逐句台詞 v1（2026-11-08）", "",
       "> 唯一來源：`ad/src/levels/park04.json`（這份是對照表；改台詞改 gen_park04_lines.py 後重產）。",
       f"> 呼吸：第一趟 {rs(0)}、第二趟 {rs(1)}、第三趟 {rs(2)}（第一口／第八口起點；每口 鼻子吸 3・補一口 1・嘴巴吐 6）。全長約 {mm(TOTAL)}。",
       f"> 甲板箱數：{' → '.join(str(b) for _, b in BOX[:1])} → 亂坐後 19 → 第一趟後 11 → 第二趟後 7 → 第三趟後 0。", ""]
sec = None
for d in L:
    if d["sec"] != sec:
        sec = d["sec"]; out += ["", f"## {sec}", "", "| 時間 | 誰 | 中文 | English | Español |", "|---|---|---|---|---|"]
    out.append(f"| {mm(d['at'])} | {'章魚' if d['who']=='awa' else '系統'} | {d['zh']} | {d['en']} | {d['es']} |")
open(f"{A}/park/park04-台詞.md", "w", encoding="utf-8").write("\n".join(out) + "\n")
bad = []
for a, b in zip(L, L[1:]):
    za = len(re.sub(r"[\W\d_]", "", a.get("zh_say", a["zh"]))) / 4.5 + 0.4
    ea = len(a["en"].split()) / 2.6 + 0.4
    if a["at"] + max(za, ea) > b["at"]: bad.append((a["id"], b["id"], round(a["at"] + max(za, ea) - b["at"], 1)))
chk = {round(t): b for t, b in BOX}
print(len(L), "句；可能重疊：", bad)
print("箱數：趟1後", [b for t, b in BOX if t <= TR[0] + 80][-1], "趟2後", [b for t, b in BOX if t <= TR[1] + 80][-1], "趟3後", BOX[-1][1], "（第 24 口丟完後應為 0；22 口有丟）")
