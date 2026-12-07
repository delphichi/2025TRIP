# EP10 自律神經呼吸・家族版 15 分鐘（11/12）：產生時間表 → ad/src/levels/nerve10.json（畫面與聲音共用，保證對齊）
# 三段：0–340 循環嘆息（吸 2＋補吸 1＋吐 6＋停 1）｜340–640 吸 4 吐 6｜640–856 吸 4 吐 8｜856–900 自由呼吸、結尾
# 家族：每位家人自己的呼吸（吐氣開始＝牠的音），第一段各自快快的；游過來後節奏慢慢接近主角；對上拍（syncAt）後跟主角同一口氣。
# 聽到的都看得到：主角吐氣＝低音 C＋泡泡；每位家人吐氣＝自己的音（C／E／G）＋牠冒泡泡；全同步＝四個音同時響成一個和弦。
import json, os
TOTAL, SEG2, SEG3, FREE = 900.0, 340.0, 640.0, 856.0
B, t = [], 4.0
while t + 10 <= SEG2:  B.append([round(t, 2), 3, 6, "sigh"]); t += 10     # 吸 2＋補吸 1（共 3）＋吐 6＋停 1
t = SEG2
while t + 10 <= SEG3:  B.append([round(t, 2), 4, 6, "46"]); t += 10
t = SEG3
while t + 12 <= FREE:  B.append([round(t, 2), 4, 8, "48"]); t += 12
OUT = [s + a for s, a, e, k in B]                       # 主角吐氣開始

# 家人：名字、音、自己的週期（緊繃＝快）、游過來、對上拍
FAM = [
    {"id": "squid", "name": "Calmar4", "note": 60, "own": 6.5, "ph": 1.3, "join": 350, "sync": 451},
    {"id": "reef", "name": "Sereno6", "note": 64, "own": 7.5, "ph": 4.1, "join": 380, "sync": 481},
    {"id": "mini", "name": "Aire8", "note": 67, "own": 5.5, "ph": 2.6, "join": 560, "sync": 644},
]
for m in FAM:
    ev, x = [], m["ph"]
    while x < m["sync"]:
        ev.append(round(x, 2))
        u = max(0.0, min(1.0, (x - m["join"]) / (m["sync"] - m["join"])))
        x += m["own"] + (10 - m["own"]) * u               # 游過來後節奏慢慢變長，接近主角的 10 秒
    nxt = [o for o in OUT if o >= m["sync"]]
    ev += [round(o, 2) for o in nxt]                       # 對上拍之後＝跟主角同一口吐氣
    m["ev"] = ev
    m["syncAt"] = nxt[0] if nxt else FREE
SCALLOP_BELL = 720.0

CAP = [
    {"id": "how", "a": 0.8, "b": 12, "zh": "鼻子吸 → 再補吸一小口 → 嘴巴長長吐", "en": "Breathe in through the nose → sip in a little more → long breath out", "es": "Inhala por la nariz → un poquito más → exhala largo"},
    {"id": "dizzy", "a": 24, "b": 33, "zh": "如果覺得頭暈，就恢復平常的呼吸", "en": "If you feel dizzy, go back to normal breathing", "es": "Si te mareas, vuelve a respirar normal"},
    {"id": "sub", "a": 60, "b": 69, "zh": "如果這段對你有幫助，訂閱 FeelFul，或傳給一個最近很緊繃的家人。", "en": "If this helps, subscribe to FeelFul — or send it to someone in your family who's been tense lately.", "es": "Si te ayuda, suscríbete a FeelFul o compártelo con alguien de tu familia que anda tenso."},
    {"id": "s2", "a": 336, "b": 348, "zh": "接下來不用補吸：吸 4 秒，吐 6 秒", "en": "Now no extra sip: in for 4, out for 6", "es": "Ahora sin el extra: inhala 4, exhala 6"},
    {"id": "fam", "a": 452, "b": 462, "zh": "家人一個個跟上你的節奏", "en": "One by one, the family falls into your rhythm", "es": "Uno a uno, la familia sigue tu ritmo"},
    {"id": "s3", "a": 636, "b": 648, "zh": "吐氣再拉長一點：吸 4 秒，吐 8 秒", "en": "Breathe out a little longer: in for 4, out for 8", "es": "Exhala un poco más largo: inhala 4, exhala 8"},
    {"id": "end", "a": 860, "b": 874, "zh": "一起呼吸，會更容易", "en": "Breathing together makes it easier", "es": "Respirar juntos lo hace más fácil"},
    {"id": "cmt", "a": 876, "b": 893, "zh": "留言告訴我們：今天你身體哪裡最緊？", "en": "Tell us in the comments: where in your body felt tightest today?", "es": "Cuéntanos: ¿qué parte de tu cuerpo estaba más tensa hoy?"},
]
def cue(k, s, a, e, kind):
    if kind == "sigh":
        CAP.append({"id": f"in{k}", "pos": "mid", "a": s, "b": s + 2, "zh": "吸氣", "en": "Breathe in", "es": "Inhala"})
        CAP.append({"id": f"sip{k}", "pos": "mid", "a": s + 2, "b": s + 3, "zh": "再一小口", "en": "A little more", "es": "Un poco más"})
    else:
        CAP.append({"id": f"in{k}", "pos": "mid", "a": s, "b": s + a, "zh": "吸氣", "en": "Breathe in", "es": "Inhala"})
    CAP.append({"id": f"out{k}", "pos": "mid", "a": s + a, "b": s + a + e, "zh": "長長吐氣" if kind == "sigh" else "吐氣", "en": "Long breath out" if kind == "sigh" else "Breathe out", "es": "Exhala largo" if kind == "sigh" else "Exhala"})
k = 0
for seg_start, n in ((0, 5), (SEG2, 2), (SEG3, 2)):
    for s, a, e, kind in [b for b in B if b[0] >= seg_start][:n]: k += 1; cue(k, s, a, e, kind)

D = {"total": TOTAL, "seg2": SEG2, "seg3": SEG3, "free": FREE, "breaths": B, "family": FAM, "bell": SCALLOP_BELL, "captions": CAP,
     "titles": {"zh": "自律神經呼吸 15 分鐘｜身體一直緊繃的時候 🐙 生理嘆息＋長吐氣・跟章魚一家一起慢下來｜沒有口令 · FeelFul",
                "en": "15-Minute Breathing to Calm Your Nervous System 🐙 Physiological Sigh | Octopus Family · No Talking",
                "es": "Respiración para calmar el sistema nervioso 15 min 🐙 Suspiro fisiológico en familia · FeelFul"}}
for kk, v in D["titles"].items(): assert len(v) <= 100, (kk, len(v))
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../ad/src/levels/nerve10.json")
json.dump(D, open(p, "w"), ensure_ascii=False, indent=1)
print(f"{len(B)} 口氣（嘆息 {sum(b[3]=='sigh' for b in B)}／4-6 {sum(b[3]=='46' for b in B)}／4-8 {sum(b[3]=='48' for b in B)}）最後一口 {B[-1][0]}s")
for m in FAM: print(m["name"], "吐氣", len(m["ev"]), "次，對上拍", m["syncAt"])
