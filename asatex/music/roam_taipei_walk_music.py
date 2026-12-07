# 〈章魚漫遊・台北 街頭漫遊 Short〉配樂（2026-11-27）：跟 stampbook/roam_walk_<id>.html 對拍。用法：python3 roam_taipei_walk_music.py longshan|ximen
# 一直在走：92 BPM 一步一拍、雷鬼頓 dembow 不停、腳步每拍一聲；招牌吸吐聲每口都放（7 口，2–72 拍）；抵達（72 拍）音樂收成和弦、77 拍郵戳碰。
# 音效都看得到才放（時間＝章魚走到那個位置的拍數，跟頁面的 awAt() 同一條公式）：
#   龍山寺：早餐店蒸籠（嘶）、貓從機車跳下來（喵）、斑馬線小綠人（過馬路的鳥叫提示音）、廟口三串燈籠亮（叮）
#   西門紅樓：泡泡藝人的泡泡（啵）、鴿子（咕咕）、珍奶攤（冰塊搖杯聲）
#   台北 101：城市低鳴、腳下車流呼嘯、101 每亮一節一聲叮（越來越高）、抵達塔尖亮＋煙火（碰＋劈哩啪啦）
#   淡水：河水拍岸、渡輪汽笛、小吃攤滋滋、海鷗叫（海鷗出現後）、橋燈一盞盞亮（叮叮往上）
#   貓空：茶園風聲、纜車經過鐵塔（喀噠）、茶館倒茶＋杯子輕碰、抵達纜車站（叮咚）
#   中正紀念堂：林蔭大道樹葉沙沙、穿過自由廣場大門（呼～回音）、風箏拍風、最後爬階梯一步一個音往上
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_); sys.path.insert(0, H_)
from roam_taipei_bookends_music import piano, marimba, glass, kick, snare, hat, bass, step_snd, thud, nf, MR, CH, CHORD, ROOT, beat, SR, sig_in, sig_out, _lp, rng
SPOT = sys.argv[1]
CFG = {"longshan": dict(Z0=98, Z1=6.8, mel=0), "ximen": dict(Z0=98, Z1=13.4, mel=2), "cks": dict(Z0=100, Z1=8, mel=1), "maokong": dict(Z0=98, Z1=6.5, mel=3), "tamsui": dict(Z0=98, Z1=-4, mel=2), "t101": dict(Z0=100, Z1=8, mel=0)}[SPOT]
B0, WALK_END, TB = 2, 72, 90
def beat_at_z(z):   # 章魚走到 z 的拍數（awAt 的反函數，忽略最後 8% 的減速）
    return B0 + (CFG["Z0"] - z) / (CFG["Z0"] - CFG["Z1"]) * (WALK_END - B0)
dur = TB * beat; n = int((dur + 3) * SR)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
T = lambda b: b * beat
def put(x, at, amp, pan=0.5, wet=0.2):
    i0 = int(at * SR)
    if i0 >= n or i0 < 0: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
def noise_burst(d, lo, hi, dec):
    m = int(d * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return ((_lp(nz, hi) - _lp(nz, lo)) * np.exp(-tt / dec) * np.minimum(1, tt / .01)).astype(np.float32)
def meow():
    d = .6; m = int(d * SR); tt = np.arange(m) / SR; f = 520 + 260 * np.sin(np.pi * tt / d) - 120 * tt / d
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)
    return (_lp(x.astype(np.float32), 3000) * np.sin(np.pi * tt / d) ** .8).astype(np.float32)
def chirp():   # 行人號誌提示音：短短的鳥叫，一拍兩聲
    d = .12; m = int(d * SR); tt = np.arange(m) / SR; f = 2600 + 900 * tt / d
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d)).astype(np.float32)
def bloop(f=520):
    d = .22; m = int(d * SR); tt = np.arange(m) / SR; fr = f * (1 + 1.2 * tt / d)
    return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * tt / d) ** 1.5).astype(np.float32)
def coo():
    out = np.zeros(int(1.1 * SR), np.float32)
    for s, d in ((0, .35), (.45, .5)):
        m = int(d * SR); tt = np.arange(m) / SR; f = 330 - 60 * tt / d + 15 * np.sin(2 * np.pi * 6 * tt)
        x = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * tt / d)
        i = int(s * SR); out[i:i + m] += _lp(x.astype(np.float32), 900)
    return out
def ice():
    out = np.zeros(int(.9 * SR), np.float32)
    for k in range(9): x = noise_burst(.05, 2500, 9000, .012); i = int((k * .09 + rng.uniform(0, .02)) * SR); out[i:i + len(x)] += x * (1 - k / 12)
    return out
# 鼓：走路時一直有；抵達後只剩輕大鼓到 80
for bb in range(TB * 4):
    b = bb / 4; s16 = bb % 8
    if 2 <= b < 72:
        if s16 in (0, 4): put(kick(), T(b), 0.36, 0.5, 0.02)
        if s16 in (3, 6) and b >= 10: put(snare(), T(b), 0.15, 0.52, 0.12)
        if s16 % 2 == 0: put(hat(s16 == 6), T(b), 0.05 if s16 % 4 else 0.032, 0.62, 0.05)
    elif 72 <= b < 80 and s16 == 0: put(kick(), T(b), 0.22, 0.5, 0.02)
for bar in range(TB // 4 + 1):
    b0 = bar * 4; c = CH[bar % 4]
    for bb in range(0, 4, 2):
        for off, l2 in ((0, 0.7), (0.75, 0.7), (1.5, 0.45)):
            if 2 <= b0 + bb + off < 72: put(bass(nf(ROOT[c]) * (1.5 if off == 1.5 else 1), l2 * beat), T(b0 + bb + off), 0.24, 0.5, 0.0)
        for off in (0.75, 1.5):
            for q, s in enumerate(CHORD[c].split()): put(piano(nf(s), 0.5, 0.55), T(b0 + bb + off) + q * 0.004, 0.035, 0.35, 0.25)
    b = 0
    for s, d in MR[(bar + CFG["mel"]) % 4]:
        at = T(b0 + b); amp = 0.1 if b0 < 72 else 0.07
        if (bar // 4) % 2 == 0: put(piano(nf(s), d * beat + 0.8, 0.8), at, amp, 0.6, 0.3)
        else: put(marimba(nf(s), d * beat + 1.0, 0.9), at, amp * 0.9, 0.58, 0.3)
        b += d
for k in range(7):
    b0 = B0 + 10 * k
    put(sig_in(4 * beat), T(b0), 0.42, 0.5, 0.15); put(sig_out(6 * beat), T(b0 + 4), 0.42, 0.5, 0.15)
for st in range(B0, WALK_END): put(step_snd(), T(st) + 0.01, 0.08, 0.45 + 0.1 * (st % 2), 0.05)
if SPOT == "longshan":
    put(noise_burst(2.5, 1500, 7000, 1.2), T(beat_at_z(89)), 0.05, 0.3, 0.1)          # 蒸籠
    put(meow(), T(beat_at_z(74 - 2.2)), 0.12, 0.65, 0.15)                              # 貓跳下機車
    b_cross = beat_at_z(54)
    for k in range(8): put(chirp(), T(b_cross + k * .5), 0.05, 0.7, 0.1); put(chirp(), T(b_cross + k * .5 + .14), 0.04, 0.7, 0.1)   # 小綠人
    for i, z in enumerate((32, 28, 24)):
        for q, s in enumerate(["D6", "F#6", "A6"][: i + 1]): put(glass(nf(s), 1.6), T(beat_at_z(z + 3)) + q * .06, 0.1, 0.4 + 0.1 * i, 0.4)
elif SPOT == "cks":
    m = int(beat_at_z(70) * beat * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    rustle = (_lp(nz, 5000) - _lp(nz, 1200)) * (0.5 + 0.5 * np.sin(2 * np.pi * .3 * tt) ** 2) * np.minimum(1, tt / 1.5) * np.clip((m / SR - tt) / 1.5, 0, 1)
    put(rustle.astype(np.float32), T(0), 0.05, 0.4, 0.1)                                # 樹葉沙沙
    put(noise_burst(2.2, 200, 1400, .9), T(beat_at_z(73)), 0.12, 0.5, 0.6)             # 穿過大門
    for b in np.arange(30, 60, 3.3): put(noise_burst(.5, 300, 2000, .12), T(b), 0.04, 0.25, 0.1)   # 風箏拍風
    b_st = beat_at_z(16)
    for k, s2 in enumerate(["D5", "E5", "F#5", "A5", "B5", "D6", "E6"]):
        b = b_st + k * (72 - b_st) / 7
        if b < 72: put(piano(nf(s2), 1.2, 0.85), T(b), 0.12, 0.5, 0.35)                 # 一步一階
elif SPOT == "maokong":
    m = int(72 * beat * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    wind = (_lp(nz, 2500) - _lp(nz, 400)) * (0.4 + 0.6 * np.sin(2 * np.pi * .12 * tt) ** 2) * np.minimum(1, tt / 2) * np.clip((m / SR - tt) / 2, 0, 1)
    put(wind.astype(np.float32), T(0), 0.04, 0.5, 0.15)                                # 茶園風聲
    for b in np.arange(6, 72, 6.5): put(noise_burst(.06, 1500, 6000, .015), T(b), 0.05, 0.75, 0.2); put(noise_burst(.06, 1200, 5000, .015), T(b) + .12, 0.04, 0.75, 0.2)   # 纜車喀噠
    bt = beat_at_z(52)
    put(noise_burst(1.4, 600, 3500, .9), T(bt), 0.05, 0.3, 0.15)                       # 倒茶
    for q in range(2): put(glass(nf("E7"), .5), T(bt + 2.2) + q * .12, 0.03, 0.3, 0.2)  # 杯子輕碰
    put(glass(nf("A5"), 1.4), T(73), 0.1, 0.5, 0.3); put(glass(nf("F#5"), 1.6), T(73.8), 0.1, 0.5, 0.3)   # 叮咚
elif SPOT == "tamsui":
    m = int(TB * beat * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    lap = _lp(nz, 700) * (0.3 + 0.7 * np.sin(2 * np.pi * .18 * tt) ** 4) * np.minimum(1, tt / 2) * np.clip((m / SR - tt) / 2, 0, 1)
    put(lap.astype(np.float32), T(0), 0.06, 0.25, 0.15)                                  # 河水拍岸
    d = 2.4; mm = int(d * SR); t2_ = np.arange(mm) / SR
    horn = sum((0.7 ** h) * np.sin(2 * np.pi * 110 * h * t2_) for h in range(1, 6)) * np.minimum(1, t2_ / .3) * np.clip((d - t2_) / .8, 0, 1)
    put(_lp(horn.astype(np.float32), 900), T(10), 0.06, 0.2, 0.4)                       # 渡輪汽笛
    put(noise_burst(2.4, 2000, 8000, 1.0), T(beat_at_z(70)), 0.035, 0.7, 0.1)            # 小吃攤滋滋
    def gull_call():
        dd = .5; m2 = int(dd * SR); t3 = np.arange(m2) / SR; f = 1500 - 700 * (t3 / dd) + 120 * np.sin(2 * np.pi * 9 * t3)
        ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)
        return (_lp(x.astype(np.float32), 4000) * np.sin(np.pi * t3 / dd) ** .6).astype(np.float32)
    for b in (33, 37.5, 47, 58, 66): put(gull_call(), T(b), 0.05, 0.35, 0.4)
    for k, s2 in enumerate(["D5", "E5", "F#5", "A5", "B5", "D6", "E6", "F#6"]): put(glass(nf(s2), 1.6), T(70 + k * .7), 0.06, 0.3 + 0.05 * k, 0.5)   # 橋燈
elif SPOT == "t101":
    m = int(TB * beat * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    put((_lp(nz, 300) * np.minimum(1, tt / 2) * np.clip((m / SR - tt) / 2, 0, 1)).astype(np.float32), T(0), 0.05, 0.5, 0.1)   # 城市低鳴
    for b in np.arange(4, 72, 4.7): x = noise_burst(1.4, 300, 2500, .5); put(x * np.sin(np.linspace(0, np.pi, len(x))).astype(np.float32), T(b), 0.035, 0.3 + 0.4 * ((b * 7) % 1), 0.1)   # 車流
    for k, s2 in enumerate(["D5", "E5", "F#5", "A5", "B5", "D6", "E6"]): put(glass(nf(s2), 1.8), T(2 + 10 * k + 9.6), 0.11, 0.4 + 0.03 * k, 0.45)   # 每亮一節
    for q, s2 in enumerate(["F#6", "A6", "D7"]): put(glass(nf(s2), 2.0), T(72 + q * .5), 0.08, 0.5, 0.5)                          # 頂部＋塔尖
    for k in range(7):
        t0 = 74 + k * 1.6; put(kick() * .8, T(t0), 0.16, 0.3 + 0.07 * k, 0.5)
        for j in range(10): put(noise_burst(.05, 2000, 9000, .015), T(t0) + .15 + j * .05 + rng.uniform(0, .03), 0.03, 0.3 + 0.07 * k, 0.4)   # 煙火
else:
    put(ice(), T(beat_at_z(81)), 0.07, 0.3, 0.1)                                       # 珍奶攤
    for i in range(14):
        t0 = 28 + i * 1.6
        if t0 < 60: put(bloop(440 + 30 * (i % 5)), T(t0 + 1.2), 0.06, 0.4 + 0.04 * (i % 5), 0.25)
    for b in (12, 30, 50, 75): put(coo(), T(b), 0.08, 0.4, 0.1)
# 抵達：和弦開出來；77 郵戳碰＋叮
for s in ["D3", "A3", "D4", "F#4", "A4", "D5"]: put(piano(nf(s), 4.0, 0.8), T(72), 0.07, 0.5, 0.45)
for q, s in enumerate(["A5", "D6", "F#6", "A6"]): put(glass(nf(s), 1.6), T(72.3) + q * 0.1, 0.07, 0.4 + 0.06 * q, 0.5)
put(thud(), T(77), 0.4, 0.5, 0.15)
for q, s in enumerate(["D5", "F#5", "A5", "D6"]): put(glass(nf(s)), T(77.2) + q * 0.08, 0.09, 0.4 + 0.07 * q, 0.45)
for s in ["D2", "D3", "A3", "D4", "F#4", "A4", "E5"]: put(piano(nf(s), 5.0, 0.7), T(84), 0.06, 0.5, 0.5)
ir_n = int(1.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45); ir = _lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
t = np.arange(n) / SR; fade = np.clip((dur - t) / 1.6, 0, 1) * np.minimum(1, t / 0.4)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max(); st = st[: int(dur * SR)]
out = os.path.normpath(f"{A}/../完成檔/stampbook/walk-{SPOT}/_music.wav")
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 2), "秒")
