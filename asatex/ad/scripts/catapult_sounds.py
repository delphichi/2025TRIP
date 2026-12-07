# FeelFul LV.18 飛天章魚聲音（免費 numpy 合成）：
#   bgm.wav   C 大調輕快木琴＋刷鼓，66 秒
#   creak.wav 木頭投石機往下壓的「嘎—」，4 秒
#   swish.wav 穿過籃網「唰」
# 用法：python3 catapult_sounds.py 輸出資料夾
import numpy as np, wave, sys, os
from scipy.signal import lfilter
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(18)
os.makedirs(out, exist_ok=True)
def save(name, x):
    x = x / np.abs(x).max() * 0.8
    with wave.open(os.path.join(out, name), "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
def mallet(f, L=1.2, amp=1.0):
    t = np.arange(int(SR * L)) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.35) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.06)
    return x * np.minimum(1, t / 0.002) * amp
N = lambda m: 440 * 2 ** ((m - 69) / 12)
DUR = 66.0; n = int(SR * DUR); t = np.arange(n) / SR; bgm = np.zeros(n)
mel = [72, 76, 79, 84, 79, 76, 77, 0, 74, 77, 81, 77, 76, 74, 72, 0, 69, 72, 76, 72, 74, 77, 79, 0, 76, 74, 72, 71, 72, 0, 67, 0]
bass = [48, 0, 55, 0, 53, 0, 55, 0, 50, 0, 57, 0, 55, 0, 43, 0]
brush = lfilter([1, -0.95], [1], rng.standard_normal(int(SR * 0.12))) * np.exp(-np.arange(int(SR * 0.12)) / SR / 0.03)
beat = 0.45
for i in range(int(DUR / beat)):
    s = int(i * beat * SR)
    for m, a, L in [(mel[i % len(mel)], 0.4, 1.1), (bass[i % len(bass)], 0.3, 1.6)]:
        if m:
            x = mallet(N(m), L=L, amp=a); e = min(n, s + len(x)); bgm[s:e] += x[: e - s]
    e = min(n, s + len(brush)); bgm[s:e] += 0.07 * brush[: e - s] * (1.4 if i % 2 else 0.8)
bgm *= np.minimum(1, np.minimum(t / 1.5, (DUR - t) / 2))
save("bgm.wav", bgm)
L = 4.0; tt = np.arange(int(SR * L)) / SR
# 嘎：低頻鋸齒＋顫動，越壓越緊（音高慢慢升）
f0 = 70 + 40 * tt / L; ph = np.cumsum(f0) / SR
creak = ((ph % 1) * 2 - 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt)) * np.minimum(1, np.minimum(tt / 0.2, (L - tt) / 0.3))
save("creak.wav", lfilter([0.3], [1, -0.7], creak))
tt = np.arange(int(SR * 0.5)) / SR
save("swish.wav", lfilter([1, -0.97], [1], rng.standard_normal(len(tt))) * np.sin(np.pi * tt / 0.5) ** 2)
