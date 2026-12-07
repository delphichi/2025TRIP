# EP8 螢光湖 睡前呼吸 30 分鐘：產生呼吸時間表 → ad/src/levels/lagoon08.json（畫面與聲音共用，保證對齊）
# 沒有口令。看：光亮起來＝吸、變暗＋漣漪＝吐；聽：水聲湧起＝吸、頌缽一響＝吐；數：每口一盞燈漂到湖上。
import json, math, os
TOTAL = 1800.0
ease = lambda x: 0.5 - 0.5 * math.cos(math.pi * max(0, min(1, x)))
def exhale(t):  # 吸 4 吐 6 → 10–20 分慢慢拉到吐 8
    return 6 + 2 * ease((t - 600) / 600)
def cue(t):  # 提示強度：20 分後慢慢變淡（留一點，數燈的人還看得到）
    return 1 - 0.8 * ease((t - 1200) / 500)
B, t = [], 4.0
while True:
    e = round(exhale(t), 2)
    if t + 4 + e > TOTAL - 6: break
    B.append([round(t, 2), 4, e, round(cue(t + 4), 3)]); t += 4 + e
CAP = [
    {"id": "how", "a": 0.8, "b": 11, "zh": "光亮起來，吸氣　·　缽聲響起，吐氣", "en": "Breathe in as the light rises  ·  breathe out at the bowl", "es": "Inhala cuando sube la luz  ·  exhala con el cuenco"},
    {"id": "sub", "a": 60, "b": 69, "zh": "如果這段安靜對你有幫助，訂閱 FeelFul，或把它傳給一個最近很累的朋友。", "en": "If this quiet helps, subscribe to FeelFul — or send it to a friend who's been tired lately.", "es": "Si esta calma te ayuda, suscríbete a FeelFul o compártelo con alguien que esté cansado."},
    {"id": "cmt", "a": 1742, "b": 1757, "zh": "還醒著嗎？留一個數字：你數到第幾盞燈？", "en": "Still awake? Leave a number: how many lanterns did you count?", "es": "¿Sigues despierto? Deja un número: ¿cuántas linternas contaste?"},
]
# 前 6 口每口提示「吸氣／吐氣」（畫面中間，越來越淡），之後讓觀眾自己跟光和缽聲（11/10 用戶要求）
for k, (s0, a0, e0, _) in enumerate(B[:6]):
    CAP.append({"id": f"in{k+1}", "pos": "mid", "k": k, "a": s0, "b": s0 + a0, "zh": "吸氣", "en": "Breathe in", "es": "Inhala"})
    CAP.append({"id": f"out{k+1}", "pos": "mid", "k": k, "a": s0 + a0, "b": s0 + a0 + e0, "zh": "吐氣", "en": "Breathe out", "es": "Exhala"})
D = {"total": TOTAL, "breaths": B, "captions": CAP,
     "titles": {"zh": "螢光湖 睡前呼吸 30 分鐘 🌙 跟著光和頌缽，吸 4 吐 6｜沒有口令・小章魚陪你睡｜FeelFul",
                "en": "30-Minute Sleep Breathing 🌙 Glowworm Lagoon, Singing Bowl, No Talking | Breathe with a Tiny Octopus",
                "es": "Respiración para dormir 30 min 🌙 Laguna luminosa y cuenco tibetano, sin voz | FeelFul"}}
p = os.path.join(os.path.dirname(__file__), "../ad/src/levels/lagoon08.json")
json.dump(D, open(p, "w"), ensure_ascii=False, indent=1)
print(f"{len(B)} 口氣（＝{len(B)} 盞燈）；最後一口在 {B[-1][0]}s；吐氣 {B[0][2]}→{B[-1][2]}s")
