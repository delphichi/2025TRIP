# 一口氣・章魚跳高 聲音：讀 onebreath_jump.json（跟畫面同一份）。用法：python3 sound_jump.py 輸出.wav
# 聽到的都看得到：吸氣＝水流湧起｜吐氣＝那隻章魚的哼聲「嗯——」（越高音越亮一點）｜每升 1 公尺＝音階往上一格（Do Re Mi…）｜插旗＝小鈴｜結果＝和弦
import json, os, sys, wave, math, numpy as np
from scipy.signal import lfilter, fftconvolve
SR = 44100; H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
D = json.load(open(f"{A}/ad/src/levels/onebreath_jump.json")); TOTAL = D["total"]
n = int(TOTAL * SR); t = np.arange(n) / SR; rng = np.random.default_rng(7)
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
PAN = {"mini": 0.3, "squid": 0.43, "reef": 0.57, "octo": 0.7}
# 海底底噪
bed = nrm(lp(rng.standard_normal(n), 180)) * (0.8 + 0.2 * np.sin(2 * np.pi * t / 17)); L += bed * 0.09; R += np.roll(bed, 400) * 0.09
NOTE = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def mallet(m, dec):
    Ln = int((dec * 3 + 0.3) * SR); tt = np.arange(Ln) / SR; f = NOTE(m)
    x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / dec) + 0.25 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt / (dec * 0.4)) + 0.06 * np.sin(2 * np.pi * 3.9 * f * tt) * np.exp(-tt / 0.08)
    return nrm(x * np.minimum(1, tt / 0.01))
def hum(f0, dur):
    # 閉嘴哼「嗯」：諧波＋低通（鼻音共鳴 ~250Hz、上面很暗），微顫音，音高隨高度慢慢升 2 個半音
    Ln = int(dur * SR); tt = np.arange(Ln) / SR
    f = f0 * 2 ** ((2 * tt / dur) / 12) * (1 + 0.004 * np.sin(2 * np.pi * 5 * tt)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k ** 1.3 for k in range(1, 12))
    x = lp(x, 700) + 0.6 * lp(x, 260)
    env = np.minimum(1, tt / 0.35) * np.minimum(1, (dur - tt) / 0.6) * (0.85 + 0.15 * tt / dur)
    return nrm(x) * env
F0 = {"mini": NOTE(57), "squid": NOTE(55), "reef": NOTE(53), "octo": NOTE(50)}
SCALE = [72, 74, 76, 77, 79, 81, 83, 84]  # 第 1～8 公尺：Do Re Mi Fa Sol La Si Do
for r in D["rounds"]:
    # 吸氣：水流湧起
    Ln = int((D["in"] + 0.6) * SR); tt = np.arange(Ln) / SR
    sw = nrm(lp(rng.standard_normal(Ln), 1500) - lp(rng.standard_normal(Ln), 250)) * np.where(tt < D["in"], ease(tt / D["in"]), 1 - ease((tt - D["in"]) / 0.6))
    put(sw, r["s"], 0.14, 0.5, 0.1)
    put(hum(F0[r["id"]], r["n"]), r["ex"], 0.07, PAN[r["id"]], 0.35)
    for k in range(1, r["n"] + 1): put(mallet(SCALE[k - 1], 1.0), r["ex"] + k - 0.02, 0.13 + 0.01 * k, PAN[r["id"]], 0.3)
    # 插旗：小鈴
    Ln = int(2.5 * SR); tt = np.arange(Ln) / SR
    put(nrm(np.sin(2 * np.pi * 1760 * tt) * np.exp(-tt / 0.7) + 0.35 * np.sin(2 * np.pi * 1760 * 2.76 * tt) * np.exp(-tt / 0.25)), r["end"] + 0.05, 0.1, 0.2, 0.5)
# 結果：柱子長起來時一個一個音，最後和弦
for i, m in enumerate([72, 76, 79, 84]): put(mallet(m, 2.2), D["res"] + 0.4 + i * 0.25, 0.14, 0.3 + 0.13 * i, 0.4)
for m in (60, 64, 67, 72): put(mallet(m, 3.0), D["res"] + 4.0, 0.08, 0.5, 0.5)
ir_n = int(2.0 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.6); ir = lp(ir, 3500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(verb, ir)[:n] * 0.35
fade = ease(t / 0.8) * (1 - ease((t - TOTAL + 2) / 2))
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max()
print("rms", round(float(np.sqrt((st ** 2).mean())), 4))
with wave.open(sys.argv[1], "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print("→", sys.argv[1])
