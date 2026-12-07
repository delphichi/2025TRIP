# EP9 早晨呼吸 30 分鐘（11/11）：產生時間表 → ad/src/levels/morning09.json（畫面與聲音共用，保證對齊）
# 整支吸 4 吐 6（用戶 11/11 定：吐比吸長，不改 4-4）；「醒」靠天色、太陽、鳥變多，不靠節奏。
# 看：吸＝金色光點飄向章魚、太陽微亮；吐＝拇指琴響、飄出音符、草地開一朵花。聽：吸＝輕輕風聲湧起、吐＝拇指琴。
# 三段：0–10 分天快亮（1→2 隻鳥）｜10–20 分哼聲呼吸（吐氣哼「嗯」，前 3 口有示範）｜20–30 分太陽升起（鳥越來越多）
import json, math, os, random
TOTAL = 1800.0
B, t = [], 4.0
while t + 10 <= TOTAL - 16:          # 最後 16 秒留給「張眼、伸懶腰、早安」
    B.append([round(t, 2), 4, 6]); t += 10
SEG2, SEG3 = 600.0, 1200.0
# 鳥：到場時間（從畫面外飛進來停在樹枝），位置在 Morning09.tsx 的 PERCH
BIRD_ARRIVE = [40, 300, 640, 900, 1210, 1390, 1560]
# 鳥叫：只在吐氣中段叫（跟著吐氣唱，不搶吸氣）；每聲指定是哪一隻（畫面上那隻張嘴、冒音符）
rnd = random.Random(9)
CH = []
for s, a, e in B:
    if s < 20: continue
    here = [k for k, at in enumerate(BIRD_ARRIVE) if at + 6 <= s + a]
    if not here: continue
    p = 0.18 if s < SEG2 else (0.32 if s < SEG3 else 0.38 + 0.4 * (s - SEG3) / 600)
    n = 1 if s < SEG3 else (1 + (rnd.random() < 0.35 * (s - SEG3) / 600))
    if rnd.random() < p:
        for j in range(int(n)):
            CH.append({"t": round(s + a + 1.2 + rnd.random() * 3.2 + j * 0.9, 2), "b": rnd.choice(here), "v": rnd.randrange(4)})
CH.sort(key=lambda c: c["t"])
HUM_DEMO = [i for i, (s, a, e) in enumerate(B) if s >= SEG2][:3]
CAP = [
    {"id": "how", "a": 0.8, "b": 11, "zh": "光點飄過來，吸氣　·　琴聲響起，吐氣", "en": "Breathe in as the light drifts in  ·  breathe out with the kalimba", "es": "Inhala cuando llega la luz  ·  exhala con la kalimba"},
    {"id": "sub", "a": 60, "b": 69, "zh": "如果這段早晨對你有幫助，訂閱 FeelFul，或傳給一個早上總是很趕的朋友。", "en": "If this morning helps, subscribe to FeelFul — or send it to a friend whose mornings are always rushed.", "es": "Si esta mañana te ayuda, suscríbete a FeelFul o compártelo con alguien que siempre va con prisa."},
    {"id": "hum", "a": 597, "b": 612, "zh": "接下來吐氣時，閉著嘴輕輕哼「嗯——」　不想哼，照常吐氣也可以", "en": "Now, as you breathe out, hum softly with your mouth closed: \"mmm—\"  (or just breathe out)", "es": "Ahora, al exhalar, tararea suave con la boca cerrada: \"mmm—\"  (o solo exhala)"},
    {"id": "sun", "a": 1197, "b": 1208, "zh": "太陽出來了。一樣的節奏：吐得比吸得長。", "en": "The sun is up. Same rhythm: breathe out longer than you breathe in.", "es": "Salió el sol. El mismo ritmo: exhala más largo de lo que inhalas."},
    {"id": "cmt", "a": 1742, "b": 1757, "zh": "留一個數字：今天早上，你開了幾朵花？", "en": "Leave a number: how many flowers did you bloom this morning?", "es": "Deja un número: ¿cuántas flores abriste esta mañana?"},
    {"id": "gm", "pos": "mid", "k": 0, "a": 1789, "b": 1799, "zh": "早安", "en": "Good morning", "es": "Buenos días"},
]
for k, (s0, a0, e0) in enumerate(B[:6]):
    CAP.append({"id": f"in{k+1}", "pos": "mid", "k": k, "a": s0, "b": s0 + a0, "zh": "吸氣", "en": "Breathe in", "es": "Inhala"})
    CAP.append({"id": f"out{k+1}", "pos": "mid", "k": k, "a": s0 + a0, "b": s0 + a0 + e0, "zh": "吐氣", "en": "Breathe out", "es": "Exhala"})
D = {"total": TOTAL, "seg2": SEG2, "seg3": SEG3, "breaths": B, "birds": BIRD_ARRIVE, "chirps": CH, "humDemo": HUM_DEMO, "captions": CAP,
     "titles": {"zh": "提神呼吸 早晨 30 分鐘 🌅 鳥叫聲＋拇指琴，輕快醒來｜沒有口令・跟小章魚在公園看日出｜FeelFul",
                "en": "30-Minute Morning Breathing to Wake Up Gently 🌅 Birdsong & Kalimba | No Talking | Tiny Octopus",
                "es": "Respiración matutina 30 min 🌅 Pájaros y kalimba para despertar con calma | FeelFul"}}
for k, v in D["titles"].items(): assert len(v) <= 100, (k, len(v))
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ad/src/levels/morning09.json")
json.dump(D, open(p, "w"), ensure_ascii=False, indent=1)
print(f"{len(B)} 口氣（＝{len(B)} 朵花）；最後一口 {B[-1][0]}s；鳥叫 {len(CH)} 聲（三段：{sum(c['t']<SEG2 for c in CH)}/{sum(SEG2<=c['t']<SEG3 for c in CH)}/{sum(c['t']>=SEG3 for c in CH)}）；哼聲示範第 {HUM_DEMO} 口")
