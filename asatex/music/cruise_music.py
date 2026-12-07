# 〈Awaluz7 搭郵輪〉配樂（2026-12-04）：原創、緩慢 72 BPM 鋼琴＋馬林巴分解和弦（冰海感），每層樓換和弦色彩；音效都看得到才放：
#   遠景＝郵輪汽笛；甲板＝風＋海鷗；走道＝腳步；賭場＝拉桿喀＋轉輪滴答＋中獎叮叮＋貝殼嘩啦；餐廳＝碗盤輕碰；泳池＝水聲；招牌呼吸聲每層一口
import os, sys, json, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_); sys.path.insert(0, H_)
from roam_taipei_bookends_music import piano, marimba, glass, kick, step_snd, nf, SR, sig_in, sig_out, _lp, rng
TL = json.load(open(f"{A}/cruise/tl.json")); dur = TL["total"]; n = int((dur + 3) * SR); tt = np.arange(n) / SR
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.25):
    i0 = int(at * SR)
    if i0 >= n or i0 < 0: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * np.sqrt(1 - pan); R[i0:e] += y * np.sqrt(pan); V[i0:e] += y * wet
def nb(d, lo, hi):
    m = int(d * SR); z = rng.standard_normal(m).astype(np.float32); return (_lp(z, hi) - _lp(z, lo)).astype(np.float32)
SC = {s["v"]: s for s in TL["scenes"]}
PROG = {"far": ["D", "Bm", "G", "A"], "deck": ["D", "A", "Bm", "G"], "corridor": ["G", "D", "Em", "A"], "casino": ["Bm", "G", "D", "A"], "restaurant": ["G", "Em", "C", "D"], "pool": ["D", "G", "Bm", "A", "G", "A", "D", "D"]}
CHD = {"D": "D3 F#3 A3 D4", "Bm": "B2 D3 F#3 B3", "G": "G2 B2 D3 G3", "A": "A2 C#3 E3 A3", "Em": "E3 G3 B3 E4", "C": "C3 E3 G3 C4"}
BAR = 60 / 72 * 4   # 3.33 秒
for v, s in SC.items():
    t = s["t0"] + 0.1; k = 0
    while t < s["t1"] - 0.3:
        c = PROG[v][k % len(PROG[v])]; notes = CHD[c].split()
        for q, nt in enumerate(notes): put(piano(nf(nt), 3.6, 0.55), t + q * 0.015, 0.06, 0.45, 0.4)
        arp = notes[1:] + [notes[1][:-1] + str(int(notes[1][-1]) + 1), notes[2][:-1] + str(int(notes[2][-1]) + 1)]
        for e in range(8): put(marimba(nf(arp[(e * 3) % len(arp)]) * 2, 1.2, 0.8), t + e * BAR / 8, 0.035, 0.3 + 0.05 * e, 0.4)
        t += BAR; k += 1
# 海的底噪
sea = _lp(rng.standard_normal(n).astype(np.float32), 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.12 * tt) ** 2); put(sea.astype(np.float32), 0, 0.05, 0.5, 0.1)
# 遠景：汽笛
d = 2.6; m = int(d * SR); t2 = np.arange(m) / SR; horn = sum((0.7 ** h) * np.sin(2 * np.pi * 98 * h * t2) for h in range(1, 6)) * np.minimum(1, t2 / 0.3) * np.clip((d - t2) / 0.8, 0, 1)
put(_lp(horn.astype(np.float32), 900), 1.2, 0.08, 0.4, 0.5)
# 甲板：風＋海鷗
s = SC["deck"]; w = nb(s["t1"] - s["t0"], 300, 2500); w *= (0.4 + 0.6 * np.sin(np.linspace(0, 6, len(w))) ** 2).astype(np.float32); put(w, s["t0"], 0.04, 0.6, 0.1)
def gull():
    dd = 0.5; m2 = int(dd * SR); t3 = np.arange(m2) / SR; f = 1500 - 700 * (t3 / dd) + 120 * np.sin(2 * np.pi * 9 * t3); ph = 2 * np.pi * np.cumsum(f) / SR
    return (_lp((np.sin(ph) + 0.5 * np.sin(2 * ph)).astype(np.float32), 4000) * np.sin(np.pi * t3 / dd) ** 0.6).astype(np.float32)
for a in (10.2, 16.5, 19.4): put(gull(), a, 0.05, 0.3, 0.4)
# 走道：腳步（Awaluz7 一路在走，約每 0.62 秒一步）
s = SC["corridor"]; t = s["t0"] + 0.3
while t < s["t1"] - 0.3: put(step_snd(), t, 0.07, 0.45, 0.1); t += 0.625
# 賭場
b = [x for x in TL["breaths"] if x["where"] == "casino"][0]; te = b["t0"] + b["tin"]
put(nb(0.08, 500, 3000), b["t0"] + 3.6, 0.15, 0.4, 0.1)                                    # 拉桿喀
for k in range(int(3.2 / 0.08)): put(nb(0.02, 2000, 7000), te + k * 0.08, 0.05, 0.4, 0.05)    # 轉輪滴答
for q, nt in enumerate(["A5", "D6", "F#6", "A6", "D7"]): put(glass(nf(nt), 1.4), te + 3.2 + q * 0.09, 0.09, 0.35 + 0.08 * q, 0.5)   # 中獎
for k in range(16): put(nb(0.04, 2500, 9000), te + 3.3 + k * 0.07 + rng.uniform(0, 0.03), 0.05, 0.3 + 0.03 * k, 0.2)   # 貝殼嘩啦
# 餐廳：碗盤輕碰
for a in (46.2, 49.8, 53.5): put(glass(nf("E7"), 0.5), a, 0.025, 0.7, 0.3); put(glass(nf("C#7"), 0.5), a + 0.12, 0.02, 0.7, 0.3)
# 泳池：水聲
s = SC["pool"]; wa = _lp(rng.standard_normal(int((TL["end0"] - s["t0"]) * SR)).astype(np.float32), 900); wa *= (0.3 + 0.7 * np.sin(np.linspace(0, 20, len(wa))) ** 4).astype(np.float32); put(wa, s["t0"], 0.05, 0.4, 0.1)
for br in TL["breaths"]: put(sig_in(br["tin"]), br["t0"], 0.42, 0.5, 0.15); put(sig_out(br["tout"]), br["t0"] + br["tin"], 0.42, 0.5, 0.15)
# 換場：輕叮（電梯到樓層）
for s2 in TL["scenes"][1:]: put(glass(nf("A5"), 1.2), s2["t0"] + 0.1, 0.06, 0.5, 0.4); put(glass(nf("D6"), 1.4), s2["t0"] + 0.35, 0.06, 0.5, 0.4)
for nt in ["D2", "A2", "D3", "F#3", "A3", "E4"]: put(piano(nf(nt), 6.0, 0.7), TL["end0"], 0.07, 0.5, 0.5)
ir_n = int(2.0 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.6); ir = _lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.35
fade = np.clip((dur - tt) / 1.6, 0, 1) * np.minimum(1, tt / 0.4)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 500)) * fade], 1); st *= 0.85 / np.abs(st).max(); st = st[: int(dur * SR)]
out = f"{A}/cruise/_music.wav"
with wave.open(out, "wb") as fo: fo.setnchannels(2); fo.setsampwidth(2); fo.setframerate(SR); fo.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 2))
