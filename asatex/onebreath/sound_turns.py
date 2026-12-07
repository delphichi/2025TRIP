# 一口氣・輪流比賽聲音（翻牌 cards／記憶力 memory）：python3 sound_turns.py 遊戲 輸出.wav。讀 onebreath_{遊戲}.json。翻牌＝翻牌輕「刷」＋配對音；記憶力＝按下輕「啵」＋音階。吸氣＝水流湧起｜吐氣＝輕輕的氣聲＋泡泡｜每落一塊＝木頭「喀」＋音階上一格｜拼完＝琶音＋和弦
import json, os, sys, wave, math, numpy as np
from scipy.signal import lfilter, fftconvolve
SR = 44100; H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
G = sys.argv[1]; D = json.load(open(f"{A}/ad/src/levels/onebreath_{G}.json")); TOTAL = D["total"]
n = int(TOTAL * SR); t = np.arange(n) / SR; rng = np.random.default_rng(11)
ease = lambda u: 0.5 - 0.5 * np.cos(np.pi * np.clip(u, 0, 1))
def lp(x, fc):
    a = math.exp(-2 * math.pi * fc / SR)
    for _ in range(2): x = lfilter([1 - a], [1, -a], x)
    return x
nrm = lambda x: x / (np.abs(x).max() + 1e-9)
L = np.zeros(n); R = np.zeros(n); verb = np.zeros(n)
def put(x, at, amp, pan=0.5, wet=0.3):
    i0 = int(at * SR); x = x[: max(0, n - i0)]
    L[i0:i0 + len(x)] += x * amp * math.sqrt(1 - pan); R[i0:i0 + len(x)] += x * amp * math.sqrt(pan); verb[i0:i0 + len(x)] += x * amp * wet
bed = nrm(lp(rng.standard_normal(n), 180)) * (0.8 + 0.2 * np.sin(2 * np.pi * t / 17)); L += bed * 0.09; R += np.roll(bed, 400) * 0.09
NOTE = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def mallet(m, dec):
    Ln = int((dec * 3 + 0.3) * SR); tt = np.arange(Ln) / SR; f = NOTE(m)
    return nrm((np.sin(2 * np.pi * f * tt) * np.exp(-tt / dec) + 0.25 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt / (dec * 0.4))) * np.minimum(1, tt / 0.01))
def tok():
    Ln = int(0.25 * SR); tt = np.arange(Ln) / SR
    if G == "cards": return nrm(lp(rng.standard_normal(Ln), 3000) - lp(rng.standard_normal(Ln), 600)) * np.exp(-tt / 0.03)   # 翻牌：輕輕「刷」
    return nrm(np.sin(2 * np.pi * (520 - 200 * tt / 0.25) * tt) * np.exp(-tt / 0.03))                                          # 按格子：輕「啵」
SCALE = [72, 74, 76, 79, 81]
for r in D["rounds"]:
    Ln = int((D["in"] + 0.6) * SR); tt = np.arange(Ln) / SR
    put(nrm(lp(rng.standard_normal(Ln), 1500) - lp(rng.standard_normal(Ln), 250)) * np.where(tt < D["in"], ease(tt / D["in"]), 1 - ease((tt - D["in"]) / 0.6)), r["s"], 0.14, 0.5, 0.1)
    if G == "cards":
        for q in (0.0, D["in"] - 0.5): put(tok(), r["s"] + q, 0.12, 0.5, 0.2)
    Ln = int(r["n"] * SR); tt = np.arange(Ln) / SR  # 吐氣：柔和氣聲
    put(nrm(lp(rng.standard_normal(Ln), 900)) * np.minimum(1, tt / 0.3) * np.minimum(1, (r["n"] - tt) / 0.5), r["ex"], 0.06, 0.5, 0.1)
    for j, d in enumerate(r["acts"]):
        k = r["p0"] + j; fl = d["at"] - (0.6 if G == "cards" else 0)
        put(tok(), fl, 0.2, 0.45, 0.2); put(mallet(SCALE[k], 1.2), d["at"], 0.13, 0.55, 0.35)
    if r["done"]:
        for i, m in enumerate([72, 76, 79, 84]): put(mallet(m, 1.6), r["done"] + 0.15 + i * 0.12, 0.12, 0.3 + 0.13 * i, 0.4)
for m in (60, 64, 67, 72): put(mallet(m, 3.0), D["res"] + 0.5, 0.08, 0.5, 0.5)
ir_n = int(2.0 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.6); ir = lp(ir, 3500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(verb, ir)[:n] * 0.35
fade = ease(t / 0.8) * (1 - ease((t - TOTAL + 2) / 2))
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max()
for a, b, l in [(0, 5, "intro"), (5, 9, "in"), (9, 12, "out"), (17.5, 22.5, "out2"), (D["res"], TOTAL, "res")]:
    s = st[int(a * SR):int(b * SR)].mean(1); print(l, round(float(np.sqrt((s ** 2).mean())), 3))
with wave.open(sys.argv[2], "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print("→", sys.argv[2])
