"""章魚樂園 EP3 海馬旋轉木馬 箱式 4-4-4-4 — 逐句台詞產生器 → ad/src/levels/park03.json ＋ park/park03-台詞.md
大綱：park/park03-大綱.md。三趟×5 口（一口 16 秒：吸 4、停 4、吐 4、停 4），趟間休息 30 秒；時間骨架同 EP2。"""
import json, os, re
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
CN = {"4": "四", "60": "六十", "118": "一百一十八", "110": "一百一十", "1": "一", "2": "二"}
TR = [165, 275, 385]                              # 三趟起點；每趟 5 口 × 16 秒
BL = 16
R = [t + k * BL for t in TR for k in range(5)]    # 15 口起點
TOTAL = 546
L = []
# 配音念錯的字：配音稿換同音字，字幕保持正確
SAY = {}
def ln(id, who, at, zh, en, es, tag="", sec=""):
    d = {"v": "long", "id": id, "who": who, "at": round(at, 2), "zh": zh, "en": en, "es": es, "tag": tag, "sec": sec}
    say = re.sub(r"\d+", lambda m: CN.get(m.group(), m.group()), zh.replace("4-4-4-4", "四四四四"))
    for k, v in SAY.items(): say = say.replace(k, v)
    if say != zh: d["zh_say"] = say
    L.append(d)
S, W, E = "[calm] ", "[soft] ", "[excited] "

# 開場：心跳聲，章魚背影 → 回頭
ln("o1", "awa", 14.5, "心跳好快，整個人慌掉？", "Heart racing? Totally panicking?", "¿El corazón a mil? ¿Entraste en pánico?", W, "開場")
ln("o2", "awa", 19.6, "那我們去坐一個，會帶你回到原點的。", "Then let's ride something that always brings you back.", "Entonces subamos a algo que siempre te trae de vuelta.", E, "開場")
# 走進園區（雲霄飛車、摩天輪已蓋章）
ln("w1", "awa", 31.0, "兩個章了！今天第三個。", "Two stamps! Third one today.", "¡Dos sellos! Hoy el tercero.", E, "走進園區")
ln("w2", "sys", 39.0, "任務：讓心跳回到 60。", "Mission: bring your heart rate back to 60.", "Misión: baja tu pulso a 60.", S, "走進園區")
ln("w3", "sys", 45.5, "你在這裡。", "You are here.", "Estás aquí.", S, "走進園區")
ln("w4", "awa", 52.0, "聽到了嗎？咚咚咚的，是我的心跳。", "Hear that? Thump, thump, thump. That's my heart.", "¿Oyes? Pum, pum, pum. Es mi corazón.", W, "走進園區")
ln("w5", "awa", 60.0, "每次一緊張，它就自己跑起來。", "Every time I get nervous, it just takes off.", "Cada vez que me pongo nerviosa, se dispara solo.", W, "走進園區")
ln("w6", "awa", 74.0, "就是它！海馬旋轉木馬！", "There it is! The seahorse carousel!", "¡Ahí está! ¡El carrusel de caballitos de mar!", E, "走進園區")
# 第一次亂坐：喊冷靜 → 越呼吸越快 → 海馬瘋狂上下
ln("r1", "sys", 90.5, "心跳：118。", "Heart rate: 118.", "Pulso: 118.", S, "第一次亂坐")
ln("r2", "awa", 94.0, "冷靜！冷靜！冷靜！", "Calm down! Calm down! Calm down!", "¡Calma! ¡Calma! ¡Calma!", "[panicked] ", "第一次亂坐")
ln("r3", "awa", 101.0, "呼、呼、呼、呼……", "Huff, huff, huff, huff...", "Uf, uf, uf, uf...", "[panting] ", "第一次亂坐")
ln("r4", "sys", 106.5, "海馬速度：失控。", "Seahorse speed: out of control.", "Velocidad del caballito: fuera de control.", S, "第一次亂坐")
ln("r5", "awa", 113.5, "哇——我好暈……", "Whoa... so dizzy...", "Uy... qué mareo...", W, "第一次亂坐")
ln("r6", "awa", 119.5, "看得出來，我哪裡做錯了嗎？", "Can you tell what I did wrong?", "¿Ves qué hice mal?", W, "第一次亂坐")
ln("r7", "awa", 126.5, "我呼吸太快了，連海馬都被我弄暈了。", "I was breathing so fast, even the seahorse got dizzy.", "Respiraba tan rápido que hasta el caballito se mareó.", W, "第一次亂坐")
# 學 4-4-4-4
ln("l1", "sys", 135.5, "箱式呼吸 4-4-4-4：升上去吸 4 秒，上面停 4 秒，降下來吐 4 秒，下面停 4 秒。", "Box breathing, four-four-four-four. Rise, breathe in for four. Hold at the top for four. Sink, breathe out for four. Hold at the bottom for four.", "Respiración cuadrada, cuatro-cuatro-cuatro-cuatro. Sube, inhala cuatro. Arriba, aguanta cuatro. Baja, exhala cuatro. Abajo, aguanta cuatro.", S, "學 4-4-4-4")
ln("l2", "awa", 149.5, "慌的時候，給呼吸四個角，讓它有地方停。", "When you panic, give your breath four corners. Somewhere to rest.", "Cuando entras en pánico, dale a tu respiración cuatro esquinas. Un lugar donde parar.", W, "學 4-4-4-4")
ln("l3", "sys", 156.0, "停不住就停短一點。第一趟，出發。", "Can't hold? Hold shorter. Ride one, here we go.", "¿No aguantas? Aguanta menos. Primera vuelta, vamos.", S, "學 4-4-4-4")
# 口令：第 1、2 口完整，第 3 口簡短，之後只靠方框＋倒數
for n, full in ((0, True), (1, True), (2, False)):
    s = R[n]
    if full:
        ln(f"b{n+1}i", "sys", s + 0.15, "升上去，吸 4 秒。", "Rise. Breathe in, four.", "Sube. Inhala, cuatro.", S, "第一趟")
        ln(f"b{n+1}h", "sys", s + 4.15, "上面，停 4 秒。", "Top. Hold, four.", "Arriba. Aguanta, cuatro.", S, "第一趟")
        ln(f"b{n+1}o", "sys", s + 8.15, "降下來，吐 4 秒。", "Sink. Breathe out, four.", "Baja. Exhala, cuatro.", S, "第一趟")
        ln(f"b{n+1}b", "sys", s + 12.15, "下面，停 4 秒。", "Bottom. Hold, four.", "Abajo. Aguanta, cuatro.", S, "第一趟")
    else:
        ln(f"b{n+1}i", "sys", s + 0.15, "吸——", "Breathe in.", "Inhala.", S, "第一趟")
        ln(f"b{n+1}h", "sys", s + 4.15, "停。", "Hold.", "Aguanta.", S, "第一趟")
        ln(f"b{n+1}o", "sys", s + 8.15, "吐——", "Breathe out.", "Exhala.", S, "第一趟")
        ln(f"b{n+1}b", "sys", s + 12.15, "停。", "Hold.", "Aguanta.", S, "第一趟")
ln("c1", "awa", R[3] + 13.0, "心跳……慢下來了一點。", "My heart... it's slowing down a little.", "Mi corazón... va más lento.", W, "第一趟")
ln("c2", "sys", TR[0] + 80.3, "第一趟完成，心跳 92。", "Ride one done. Heart rate: 92.", "Primera vuelta lista. Pulso: 92.", S, "休息")
ln("c3", "awa", TR[0] + 88.0, "休息一下，正常呼吸就好。", "Take a break. Breathe normally.", "Descansa. Respira normal.", W, "休息")
# 第二趟＋反轉：煙火嚇到
ln("d1", "sys", R[5] + 0.15, "第二趟，吸——", "Ride two. Breathe in.", "Segunda vuelta. Inhala.", S, "第二趟")
ln("d2", "awa", R[6] + 13.0, "晚上的木馬，燈好漂亮。", "The carousel lights at night are so pretty.", "Las luces del carrusel de noche son preciosas.", W, "第二趟")
ln("d3", "awa", R[7] + 1.0, "哇啊！什麼聲音？！", "Whoa! What was that?!", "¡Uy! ¿¡Qué fue eso!?", "[startled] ", "第二趟・反轉")
ln("d4", "sys", R[7] + 4.2, "心跳：110。", "Heart rate: 110.", "Pulso: 110.", S, "第二趟・反轉")
ln("d5", "sys", R[7] + 8.2, "抓住四個角。吐 4 秒。", "Hold on to the four corners. Breathe out, four.", "Agárrate a las cuatro esquinas. Exhala, cuatro.", S, "第二趟・反轉")
ln("d6", "sys", R[7] + 12.2, "停。", "Hold.", "Aguanta.", S, "第二趟・反轉")
ln("d7", "sys", R[8] + 0.2, "吸 4 秒。", "Breathe in, four.", "Inhala, cuatro.", S, "第二趟・反轉")
ln("d8", "sys", R[8] + 4.2, "停。", "Hold.", "Aguanta.", S, "第二趟・反轉")
ln("d9", "sys", R[8] + 8.2, "吐 4 秒。", "Breathe out, four.", "Exhala, cuatro.", S, "第二趟・反轉")
ln("d10", "awa", R[9] + 4.5, "咦？這次掉得好快。", "Huh? It's dropping faster this time.", "¿Eh? Esta vez baja más rápido.", "[surprised] ", "第二趟・反轉")
ln("d11", "awa", R[9] + 9.5, "第二次慌，回來得比較快。", "The second panic comes down faster.", "El segundo susto pasa más rápido.", W, "第二趟・反轉")
ln("d12", "sys", TR[1] + 80.3, "第二趟完成，心跳 76。", "Ride two done. Heart rate: 76.", "Segunda vuelta lista. Pulso: 76.", S, "休息")
ln("d13", "awa", TR[1] + 86.0, "原來是煙火啊……", "Oh... it was fireworks...", "Ah... eran fuegos artificiales...", W, "休息")
ln("d14", "awa", TR[1] + 92.0, "同樣的煙火，剛剛好可怕，現在好漂亮。", "Same fireworks. Scary a minute ago, beautiful now.", "Los mismos fuegos. Daban miedo hace un rato, ahora son preciosos.", W, "休息")
# 第三趟（深夜）
ln("e1", "sys", R[10] + 0.15, "最後一趟，吸——", "Last ride. Breathe in.", "Última vuelta. Inhala.", S, "第三趟")
ln("e2", "awa", R[11] + 13.0, "海馬也變慢了……", "The seahorse is slowing down too...", "El caballito también va más lento...", W, "第三趟")
ln("e3", "awa", R[13] + 13.0, "哈啊……好睏。", "Yawn... so sleepy.", "Aaah... qué sueño.", "[yawning] ", "第三趟")
ln("e4", "sys", R[14] + 0.15, "最後一口，慢慢來。", "Last breath. Take it slow.", "Última respiración. Despacio.", S, "第三趟")
ln("e5", "sys", TR[2] + 80.3, "心跳 60。任務完成。", "Heart rate: 60. Mission complete.", "Pulso: 60. Misión cumplida.", S, "第三趟")
ln("e6", "awa", TR[2] + 84.5, "咚……咚……好安靜。", "Thump... thump... so quiet.", "Pum... pum... qué calma.", W, "第三趟")
# 潮池收尾＋片尾三步
ln("t1", "awa", 476.0, "最後，陪我去一個地方。", "One more place. Come with me.", "Un lugar más. Ven conmigo.", W, "潮池")
ln("t2", "awa", 487.0, "河豚被煙火嚇到，鼓成一顆球了。", "The pufferfish got scared by the fireworks. It puffed up into a ball.", "El pez globo se asustó con los fuegos. Se infló como una pelota.", W, "潮池")
ln("t3", "sys", 493.5, "餵牠的時候，慢慢吐氣。", "As you feed it, breathe out slowly.", "Al darle de comer, exhala despacio.", S, "潮池")
ln("t4", "awa", 507.0, "消氣了……睡著了。", "It's deflating... it's asleep.", "Se desinfló... se durmió.", "[whisper] ", "潮池")
ln("t5", "awa", 512.0, "心跳快的時候，不用逼它慢下來。給呼吸四個角，心會自己跟上。", "When your heart races, don't force it to slow down. Give your breath four corners, and your heart will follow.", "Cuando el corazón se acelera, no lo obligues a frenar. Dale cuatro esquinas a tu respiración, y el corazón te seguirá.", W, "潮池・宏大回報")
ln("t6", "sys", 521.0, "存檔完成。", "Checkpoint saved.", "Progreso guardado.", S, "片尾")
ln("t7", "awa", 524.5, "今晚，你讓跳太快的心，慢慢跟上來了。", "Tonight, you helped a racing heart catch up with you.", "Esta noche ayudaste a tu corazón acelerado a calmarse.", W, "片尾")
ln("t8", "awa", 530.0, "可是有些時候，不是慌，是壓力堆太多，整個人快要爆炸。", "But sometimes it's not panic. The stress just piles up until you're about to burst.", "Pero a veces no es pánico. El estrés se acumula hasta que vas a explotar.", W, "片尾")
ln("t9", "awa", 538.5, "明天，我們去坐海盜船。", "Tomorrow, we ride the pirate ship.", "Mañana subimos al barco pirata.", W, "片尾")

L.sort(key=lambda d: d["at"])
meta_p = f"{A}/park/park03_meta.json"
meta = json.load(open(meta_p, encoding="utf-8")) if os.path.exists(meta_p) else {"titles": {}, "desc": {}}
# 心跳曲線 [秒, BPM]：畫面（心跳計、木馬轉速）和音效（心跳聲、音樂速度）共用
HR = [[0, 104], [12, 112], [22, 110], [52, 108], [74, 112], [88, 114], [90.5, 118], [94, 121], [101, 126], [106.5, 130], [113.5, 128], [119.5, 122], [135, 118],
      [165, 118], [181, 113], [197, 108], [213, 103], [229, 97], [245, 92], [275, 90], [291, 88], [307, 86], [308.3, 110], [323, 100], [339, 88], [355, 76],
      [385, 76], [401, 72], [417, 68], [433, 65], [449, 62], [465, 60], [999, 60]]
D = {"id": "park03", "series": {"zh": "章魚樂園", "en": "Octopus Park", "es": "Parque Pulpo"}, "ep": 3,
     "name": {"zh": "海馬旋轉木馬", "en": "Seahorse Carousel", "es": "Carrusel de caballitos de mar"}, "tech": "box",
     "voices": {"zh": {"sys": "a71c7dc48a9f4dc3b69df54f63769d63", "awa": "e855dc04a51f48549b484e41c4d4d4cc"}, "en": {"sys": "say:Daniel", "awa": "a325095a7cc049cebf39b1de9464fc73"}},
     "versions": {"long": {"w": 1920, "h": 1080, "intro": 165, "end": TOTAL - TR[2] - 80, "steps": [["in", 4], ["hold", 4], ["out", 4], ["hold2", 4]], "rounds": 15, "trips": TR, "rest": 30, "total": TOTAL, "hr": HR,
                  "note": "箱式 4-4-4-4；三趟各 5 口（165/275/385 起），趟間休息 30 秒；台詞 at 絕對秒；大綱 park/park03-大綱.md；背景音樂 park/park_music.py（速度跟心跳）"}},
     "banners": [], "labels": {}, "meta": {}, "lines": L, **meta}
json.dump(D, open(f"{A}/ad/src/levels/park03.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
mm = lambda t: f"{int(t//60)}:{t%60:04.1f}"
rs = lambda j: "／".join(mm(R[j * 5 + k]) for k in (0, 4))
out = ["# 章魚樂園 EP3 海馬旋轉木馬 — 逐句台詞 v1（2026-11-07）", "",
       "> 唯一來源：`ad/src/levels/park03.json`（這份是對照表；改台詞改 gen_park03_lines.py 後重產）。",
       f"> 呼吸：第一趟 {rs(0)}、第二趟 {rs(1)}、第三趟 {rs(2)}（第一口／第五口起點；每口 吸 4・停 4・吐 4・停 4）。全長約 {mm(TOTAL)}。", ""]
sec = None
for d in L:
    if d["sec"] != sec:
        sec = d["sec"]; out += ["", f"## {sec}", "", "| 時間 | 誰 | 中文 | English | Español |", "|---|---|---|---|---|"]
    out.append(f"| {mm(d['at'])} | {'章魚' if d['who']=='awa' else '系統'} | {d['zh']} | {d['en']} | {d['es']} |")
open(f"{A}/park/park03-台詞.md", "w", encoding="utf-8").write("\n".join(out) + "\n")
bad = []
for a, b in zip(L, L[1:]):
    za = len(re.sub(r"[\W\d_]", "", a.get("zh_say", a["zh"]))) / 4.5 + 0.4
    ea = len(a["en"].split()) / 2.6 + 0.4
    if a["at"] + max(za, ea) > b["at"]: bad.append((a["id"], b["id"], round(a["at"] + max(za, ea) - b["at"], 1)))
print(len(L), "句；可能重疊：", bad)
