"""章魚樂園 EP6 激流泛舟 蜂鳴呼吸 — 逐句台詞產生器 → ad/src/levels/park06.json ＋ park/park06-台詞.md
企劃：park/park06-大綱.md（11/09 用戶授權自由發揮：不套 EP1–5 格式）。
一口 12 秒：鼻子吸 4 → 嘴巴閉著哼 8。示範 1 口＋嗡嗡洞 5 口＋回音洞 5 口＋瀑布 4 口。
雜音計 noise：100 → 示範後 92 → 嗡嗡洞後 52 → 回音反彈 78 → 回音洞後 33 → 大急流 瀑布轟聲 40 → 瀑布 0。"""
import json, os, re
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
CN = {"4": "四", "8": "八", "15": "十五", "2002": "二零零二"}
BL = 12
DEMO = 40
CAVE1 = [62 + k * BL for k in range(5)]
CAVE2 = [165 + k * BL for k in range(5)]
EDGE = [252 + k * BL for k in range(4)]          # 最後一口 288：吸 288–292、哼 292–300＝衝下瀑布
BREATHS = CAVE1 + CAVE2 + EDGE
TOTAL = 352
ZONES = {"open": [0, 58], "cave1": [58, 123], "rapids1": [123, 150], "cave2": [150, 226], "rapids2": [226, 248], "edge": [248, 292], "drop": [292, 300], "lagoon": [300, TOTAL]}
L = []
SAY = {"哼": "亨", "嗆": "槍"}   # 怕「哼」念成 hng；字幕保持正確字（feedback_tts_polyphones）
def ln(id, who, at, zh, en, es, tag="", sec=""):
    d = {"v": "long", "id": id, "who": who, "at": round(at, 2), "zh": zh, "en": en, "es": es, "tag": tag, "sec": sec}
    say = re.sub(r"\d+", lambda m: CN.get(m.group(), m.group()), zh)
    for k, v in SAY.items(): say = say.replace(k, v)
    if say != zh: d["zh_say"] = say
    L.append(d)
S, W, E = "[calm] ", "[soft] ", "[excited] "

# 冷開場：急流＋雜音飛蟲
ln("o1", "awa", 0.6, "腦袋嗡嗡嗡，一直停不下來！", "My brain won't stop buzzing!", "¡Mi cabeza no para de zumbar!", "[panicked] ", "冷開場")
ln("o2", "awa", 4.4, "好……那我就哼一個比它好聽的。", "Okay... then I'll hum something nicer.", "Vale... entonces tarareo algo más bonito.", W, "冷開場")
# 冷知識
ln("f1", "sys", 14.5, "冷知識：2002 年一項研究發現，哼的時候，鼻子裡的一氧化氮，是平常吐氣的 15 倍。", "Fun fact: a 2002 study found that humming raised nitric oxide in the nose about 15 times compared with a normal exhale.", "Dato curioso: un estudio de 2002 halló que al tararear el óxido nítrico en la nariz sube unas 15 veces frente a una exhalación normal.", S, "冷知識")
ln("f2", "awa", 23.8, "而且，你很難一邊哼，一邊在腦中碎碎念。", "And it's hard to hum and nag yourself at the same time.", "Y es muy difícil tararear y regañarte por dentro a la vez.", E, "冷知識")
# 教學＋示範
ln("l1", "sys", 29.4, "蜂鳴呼吸：嘴巴閉上，鼻子吸 4 秒。吐氣時嘴巴不開，用鼻子哼 8 秒。", "Bee breath: mouth closed, in through your nose for 4. Then hum, mmm, for 8, lips shut.", "Respiración de abeja: boca cerrada, inhala por la nariz 4. Con los labios cerrados, tararea mmm durante 8.", S, "教學")
ln("l2", "awa", 37.6, "跟我一起，現在哼一次。", "Hum with me. Right now.", "Tararea conmigo. Ahora.", W, "教學")
ln("d0i", "sys", DEMO + 0.15, "用鼻子吸氣——", "In through your nose.", "Inhala por la nariz.", S, "示範")
ln("d0h", "sys", DEMO + 4.1, "嘴巴閉著，哼——", "Close your lips and hum.", "Labios cerrados. Tararea.", S, "示範")
ln("d1", "awa", DEMO + 12.4, "感覺到了嗎？頭裡面在震動。", "Feel that? Your head is buzzing. The good kind.", "¿Lo sientes? Te vibra la cabeza. Pero del bueno.", "[happy] ", "示範")
# 嗡嗡洞
ln("c0", "sys", 56.2, "嗡嗡洞。任務：用哼聲點亮山洞。", "Cave one: Buzz Cave. Quest: light it up with your hum.", "Cueva uno: la Cueva Zumbido. Misión: ilumínala entera con tu tarareo.", S, "嗡嗡洞")
def cue(pre, s, sec, full=True, first="", firstE="", firstS=""):
    if full:
        ln(f"{pre}i", "sys", s + 0.15, f"{first}吸氣——", f"{firstE}Breathe in slowly.", f"{firstS}Inhala.", S, sec)
        ln(f"{pre}h", "sys", s + 4.1, "嘴巴閉著，哼——", "Close your lips and hum.", "Labios cerrados y tararea.", S, sec)
    else:
        ln(f"{pre}i", "sys", s + 0.15, f"{first}吸氣——", f"{firstE}Breathe in slowly.", f"{firstS}Inhala.", S, sec)
for k in range(3): cue(f"a{k+1}", CAVE1[k], "嗡嗡洞", full=k < 2)
ln("a4c", "awa", CAVE1[2] + 10.1, "洞頂的小光點，醒了……", "The glowworms are waking up...", "Las luciérnagas despiertan...", W, "嗡嗡洞")
ln("a5c", "awa", CAVE1[4] + 0.3, "最後一口。", "Last one.", "La última.", W, "嗡嗡洞")
ln("a6", "sys", 122.3, "嗡嗡洞，全部點亮！", "Buzz Cave: fully lit!", "¡Cueva Zumbido: iluminada!", E, "嗡嗡洞")
# 急流 1
ln("r1", "sys", 125.0, "急流！正常呼吸就好。", "Rapids! Just breathe normally.", "¡Rápidos! Respira normal.", S, "急流 1")
ln("r2", "awa", 128.5, "呀呼——！", "Yahooo!", "¡Yujuuu!", E, "急流 1")
ln("r3", "awa", 135.5, "雜音只剩一半了！", "The noise is down to half!", "¡El ruido bajó a la mitad!", E, "急流 1")
ln("r4", "sys", 144.0, "前方：回音洞。", "Ahead: the Echo Cave.", "Adelante: la Cueva Eco.", S, "急流 1")
# 回音洞：反彈 → 大聲哼 → 嗆到 → 要長不要大聲
ln("e1", "sys", 150.5, "回音洞：聲音會彈回來。", "Echo Cave: sounds bounce back.", "Cueva Eco: los sonidos rebotan.", S, "回音洞・反轉")
ln("e2", "awa", 153.6, "雜音彈回來了！我哼大聲一點，蓋過它！", "The noise is bouncing back! I'll hum louder and drown it out!", "¡El ruido rebota! ¡Tarareo más fuerte para taparlo!", "[panicked] ", "回音洞・反轉")
ln("e3", "awa", 158.8, "咳咳……喉嚨好癢。", "Cough, cough... that tickles.", "Cof, cof... me pica la garganta.", "[coughing] ", "回音洞・反轉")
ln("e4", "sys", 161.1, "不用大聲，要哼長一點。", "Not louder. Longer.", "No más fuerte. Más largo.", S, "回音洞・反轉")
ln("e5", "awa", 163.1, "輕輕的，長長的。", "Soft and long.", "Suave y largo.", W, "回音洞・反轉")
cue("b1", CAVE2[0], "回音洞")
cue("b2", CAVE2[1], "回音洞", full=False)
ln("b3c", "awa", CAVE2[2] + 10.1, "咦？山洞在回答我。", "Huh? The cave is answering me.", "¿Eh? La cueva me responde.", "[surprised] ", "回音洞")
ln("b4c", "awa", CAVE2[3] + 10.1, "它在跟我一起哼……", "It's humming along with me...", "Está tarareando conmigo...", "[whisper] ", "回音洞")
ln("b6", "sys", 225.3, "回音洞，點亮！", "Echo Cave: lit!", "¡Cueva Eco: iluminada!", E, "回音洞")
# 大急流 → 瀑布
ln("w1", "awa", 228.2, "這段好快——！", "This part is fast!", "¡Esta parte va rapidísimo!", E, "大急流")
ln("w2", "sys", 235.0, "前方：瀑布。", "Ahead: a waterfall.", "Adelante: una cascada.", S, "大急流")
ln("w3", "awa", 238.6, "我們要……掉下去嗎？", "Are we... going over?", "¿Vamos a... caer?", "[scared] ", "大急流")
ln("w4", "sys", 244.0, "在瀑布前停一下。剩下的雜音，一口一口哼掉。", "Stop at the edge. Hum the last of the noise away, one breath at a time.", "Para en el borde. Tararea el ruido que queda, una respiración a la vez.", S, "瀑布邊")
cue("x1", EDGE[0], "瀑布邊", first="", firstE="")
cue("x2", EDGE[1], "瀑布邊", full=False)
ln("x3c", "awa", EDGE[2] + 10.1, "轟聲變遠了。", "The roar feels far away.", "La cascada suena... lejos ahora.", W, "瀑布邊")
ln("x4i", "sys", EDGE[3] + 0.15, "最後一口，吸——", "Last breath. In.", "Última. Inhala.", S, "瀑布")
ln("x4h", "sys", EDGE[3] + 4.1, "一直哼，別停——", "Keep humming all the way down.", "Tararea hasta abajo.", S, "瀑布")
# 螢光湖
ln("g1", "awa", 302.2, "……好安靜。", "...So quiet.", "...Qué silencio.", "[whisper] ", "螢光湖")
ln("g2", "sys", 305.5, "雜音歸零。任務完成。", "Noise: zero. Quest complete.", "Ruido: cero. Misión cumplida.", S, "螢光湖")
ln("g3", "awa", 309.6, "整面牆都在發光！是螢光章！", "The whole wall is glowing! A glow stamp!", "¡Toda la pared brilla! ¡Un sello de luz!", "[surprised] ", "螢光湖")
ln("g4", "awa", 315.5, "雜音不用趕走。給它一個更好聽的聲音，它就安靜了。", "You don't have to chase the noise away. Give it a nicer sound, and it goes quiet.", "No hace falta echar el ruido. Dale un sonido más bonito y se calla.", W, "螢光湖・宏大回報")
ln("g5", "awa", 324.5, "今晚，你哼完了一整條河。", "Tonight, you hummed your way down a whole river.", "Esta noche tarareaste un río entero.", W, "片尾")
ln("g6", "awa", 329.6, "下週三，我們去坐燈塔自由落體。", "Next Wednesday: the lighthouse drop tower.", "El próximo miércoles: la torre faro.", E, "片尾")
ln("g7", "awa", 334.2, "訂閱，我們一起把整座樂園玩完。", "Subscribe, and let's finish the whole park together.", "Suscríbete y terminemos juntos todo el parque.", W, "片尾")
ln("g8", "sys", 339.8, "存檔完成。", "Checkpoint saved.", "Progreso guardado.", S, "片尾")

L.sort(key=lambda d: d["at"])
# 雜音計 [秒, 值]：每口哼完（+11.6）降一點
NOISE = [[0, 100], [DEMO + 11.6, 92]]
for k, s in enumerate(CAVE1): NOISE.append([s + 11.6, round(92 - 8 * (k + 1))])          # → 52
NOISE.append([152.5, 78])                                                                   # 回音反彈
for k, s in enumerate(CAVE2): NOISE.append([s + 11.6, round(78 - 9 * (k + 1))])          # → 33
NOISE.append([238.0, 40])                                                                   # 瀑布轟聲
for k, s in enumerate(EDGE): NOISE.append([s + 11.6, [30, 20, 10, 0][k]])
TI = {"zh": "嗡嗡停不下來？哼一聲蓋過去 🐝 蜂鳴呼吸｜跟小章魚衝激流 · 呼吸練習電玩 FeelFul 章魚樂園 EP6",
      "en": "Humming Bee Breath for Overthinking 🐝 River Rapids with a Tiny Octopus | Octopus Park EP6",
      "es": "Respiración de abeja para dejar de sobrepensar 🐝 Rápidos con un pulpito | Parque Pulpo EP6"}
CH = [(0, "冷開場：腦袋嗡嗡嗡", "Cold open: brain buzzing", "Inicio: la cabeza zumba"), (14, "冷知識：哼聲＝一氧化氮 15 倍", "Fun fact: humming & nitric oxide ×15", "Dato: tararear y óxido nítrico ×15"),
      (30, "蜂鳴呼吸怎麼做＋一起哼一次", "How to do bee breath + hum with me", "Cómo hacerlo + tararea conmigo"), (56, "嗡嗡洞（5 口）", "Buzz Cave (5 breaths)", "Cueva Zumbido (5)"),
      (123, "急流", "Rapids", "Rápidos"), (150, "回音洞：越大聲越糟", "Echo Cave: louder makes it worse", "Cueva Eco: más fuerte es peor"), (165, "回音洞（5 口）", "Echo Cave (5 breaths)", "Cueva Eco (5)"),
      (226, "大急流", "Big rapids", "Grandes rápidos"), (248, "瀑布邊（4 口）", "Waterfall edge (4 breaths)", "Borde de la cascada (4)"), (292, "哼著衝下瀑布", "Humming down the waterfall", "Tarareando cascada abajo"),
      (300, "螢光湖", "Glow lagoon", "Laguna brillante"), (329, "下一集", "Next episode", "Próximo episodio")]
mm = lambda t: f"{int(t//60)}:{int(t%60):02d}"
chap = lambda i: "\n".join(f"{mm(c[0])} {c[i]}" for c in CH)
SUB = "https://www.youtube.com/@FeelFul?sub_confirmation=1"
DESC = {
 "zh": "🫁 這是教「蜂鳴呼吸」的電玩影片。嘴巴閉上，鼻子吸 4 秒；吐氣時嘴巴不開，「嗯——」哼 8 秒。不用大聲，要長。\n\n腦袋嗡嗡嗡停不下來？小章魚 Awaluz7 坐著橡皮艇衝章魚樂園的激流泛舟，一群雜音飛蟲一路追著。進山洞就哼，每哼一口，山洞裡的螢火蟲亮一段、雜音小一點；出山洞就是急流，正常呼吸、大叫也可以。回音洞會把雜音彈回來，越大聲越糟——要長，不要大聲。最後一口，哼著慢動作衝下瀑布。\n\n" + chap(1) +
       "\n\n📚 冷知識出處：Weitzberg & Lundberg（2002，American Journal of Respiratory and Critical Care Medicine）測量發現，哼的時候鼻腔一氧化氮約是安靜吐氣的 15 倍。蜂鳴呼吸對心率、血壓、焦慮的研究目前都很小、沒有雙盲、結果不一致，所以這支影片不說它能治療什麼。\n\n※ 鼻塞或感冒時改成自然呼吸；哼小聲就好；這一版不憋氣；頭暈就停下來。本影片幫助放鬆，不是醫療。\n\n👉 每週三，章魚樂園開一個新設施。訂閱 FeelFul，深呼吸，用遊戲學習：" + SUB + "\n\n#蜂鳴呼吸 #呼吸練習 #想太多 #放鬆 #激流泛舟 #章魚樂園 #FeelFul",
 "en": "🫁 A humming bee breath exercise you play like a video game. Mouth closed, breathe in through your nose for 4 seconds. Keep your lips shut and hum — mmm — for 8. Not louder. Longer.\n\nBrain buzzing and it won't stop? Awaluz7 the tiny octopus rides the Octopus Park river rapids with a swarm of noisy thought-bugs chasing the raft. In the caves you hum: every breath lights up more glowworms and quiets the noise. Between caves, the rapids — breathe normally, scream if you want. The Echo Cave bounces the noise back, and humming harder only makes it worse. Then the last breath: humming all the way down a waterfall in slow motion.\n\n" + chap(2) +
       "\n\n📚 Fun-fact source: Weitzberg & Lundberg (2002, American Journal of Respiratory and Critical Care Medicine) measured about 15 times more nasal nitric oxide during humming than during a quiet exhale. Research on bee breath for heart rate, blood pressure or anxiety is still small, unblinded and mixed, so this video doesn't claim it treats anything.\n\n※ Stuffy nose or a cold? Just breathe normally. Hum softly. No breath-holding in this version. If you feel dizzy, stop. For relaxation only, not medical advice.\n\n👉 A new Octopus Park ride every Wednesday. Subscribe to FeelFul — breathe deep, learn through play: " + SUB + "\n\n#beebreath #bhramari #hummingbreath #breathingexercise #overthinking #relax #FeelFul",
 "es": "🫁 Un ejercicio de respiración de abeja que se juega como un videojuego. Boca cerrada, inhala por la nariz 4 segundos; con los labios cerrados, tararea \"mmm\" durante 8. No más fuerte: más largo.\n\n¿La cabeza te zumba sin parar? Awaluz7, el pulpito, baja los rápidos del Parque Pulpo con un enjambre de bichos-pensamiento persiguiendo la balsa. En las cuevas se tararea: cada respiración enciende más luciérnagas y baja el ruido. Entre cuevas, rápidos: respira normal o grita. La Cueva Eco devuelve el ruido, y tararear más fuerte lo empeora. Al final, la última respiración: tarareando cascada abajo en cámara lenta.\n\n" + chap(3) +
       "\n\n📚 Fuente del dato: Weitzberg y Lundberg (2002, American Journal of Respiratory and Critical Care Medicine) midieron unas 15 veces más óxido nítrico nasal al tararear que en una exhalación tranquila. Los estudios sobre la respiración de abeja y el pulso, la presión o la ansiedad aún son pequeños y mixtos; este video no promete tratar nada.\n\n※ Con la nariz tapada, respira normal. Tararea suave. Sin retener el aire. Si te mareas, para. Solo para relajarse, no es consejo médico.\n\n👉 Una atracción nueva del Parque Pulpo cada miércoles. Suscríbete a FeelFul: " + SUB + "\n\n#respiraciondeabeja #bhramari #respiracion #ansiedad #relajacion #FeelFul"}
SHORT_T = {"A": {"zh": "腦袋嗡嗡嗡？跟小章魚哼一次 🐝 蜂鳴呼吸 #shorts", "en": "Brain Buzzing? Hum It Quiet 🐝 Bee Breath with a Tiny Octopus #shorts", "es": "¿La cabeza te zumba? Tararéalo 🐝 Respiración de abeja #shorts"},
           "B": {"zh": "哼著衝下瀑布 🐝 小章魚的蜂鳴呼吸 #shorts", "en": "Humming All the Way Down a Waterfall 🐝 Tiny Octopus Bee Breath #shorts", "es": "Tarareando cascada abajo 🐝 Pulpito y respiración de abeja #shorts"}}
D = {"id": "park06", "series": {"zh": "章魚樂園", "en": "Octopus Park", "es": "Parque Pulpo"}, "ep": 6,
     "name": {"zh": "激流泛舟", "en": "River Rapids", "es": "Rápidos"}, "tech": "bee",
     "voices": {"zh": {"sys": "a71c7dc48a9f4dc3b69df54f63769d63", "awa": "e855dc04a51f48549b484e41c4d4d4cc"}, "en": {"sys": "say:Daniel", "awa": "a325095a7cc049cebf39b1de9464fc73"}},
     "versions": {"long": {"w": 1920, "h": 1080, "intro": 56, "end": TOTAL - 300, "steps": [["in", 4], ["out", 8]], "rounds": 15, "total": TOTAL,
                  "breaths": BREATHS, "demo": DEMO, "zones": ZONES, "noise": NOISE,
                  "note": "蜂鳴呼吸 4 吸＋8 哼；breaths＝每口起點；zones＝河道段落；noise＝雜音計曲線；企劃 park/park06-大綱.md"}},
     "banners": [], "labels": {}, "meta": {}, "lines": L, "titles": TI, "desc": DESC, "short_titles": SHORT_T}
json.dump(D, open(f"{A}/ad/src/levels/park06.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
out = ["# 章魚樂園 EP6 激流泛舟 — 逐句台詞 v1（2026-11-09）", "", "> 唯一來源：`ad/src/levels/park06.json`（改台詞改 gen_park06_lines.py 後重產）。", f"> 總長 {mm(TOTAL)}；呼吸起點：{', '.join(str(b) for b in [DEMO] + BREATHS)}", ""]
sec = None
for d in L:
    if d["sec"] != sec:
        sec = d["sec"]; out += ["", f"## {sec}", "", "| 時間 | 誰 | 中文 | English | Español |", "|---|---|---|---|---|"]
    out.append(f"| {d['at']:.1f} | {'章魚' if d['who']=='awa' else '系統'} | {d['zh']} | {d['en']} | {d['es']} |")
open(f"{A}/park/park06-台詞.md", "w", encoding="utf-8").write("\n".join(out) + "\n")
bad = []
for a, b in zip(L, L[1:]):
    za = len(re.sub(r"[\W\d_]", "", a.get("zh_say", a["zh"]))) / 4.5 + 0.4
    ea = len(a["en"].split()) / 2.6 + 0.4
    if a["at"] + max(za, ea) > b["at"]: bad.append((a["id"], b["id"], round(a["at"] + max(za, ea) - b["at"], 1)))
print(len(L), "句；可能重疊：", bad)
print("標題長度", {k: len(v) for k, v in TI.items()})
