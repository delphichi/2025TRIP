# FeelFul LV.14 漢堡店聲音（免費 numpy 合成）：
#   bgm.wav     D 大調輕快小餐館木琴＋輕刷鼓，58 秒
#   kaching.wav 收銀機「叮鈴」
# 用法：python3 burger_sounds.py 輸出資料夾
import numpy as np, wave, sys, os
from scipy.signal import lfilter
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(14)
os.makedirs(out, exist_ok=True)
def save(name, x):
    x = x / np.abs(x).max() * 0.8
    with wave.open(os.path.join(out, name), "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
def mallet(f, L=1.4, amp=1.0):
    t = np.arange(int(SR * L)) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.4) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.07)
    return x * np.minimum(1, t / 0.002) * amp
N = lambda m: 440 * 2 ** ((m - 69) / 12)
DUR = 58.0; n = int(SR * DUR); t = np.arange(n) / SR; bgm = np.zeros(n)
mel = [74, 78, 81, 78, 83, 81, 78, 76, 74, 76, 78, 81, 78, 76, 74, 0, 71, 74, 76, 78, 76, 74, 71, 69, 71, 74, 76, 74, 73, 71, 69, 0]
bass = [50, 0, 57, 0, 47, 0, 54, 0, 43, 0, 50, 0, 45, 0, 52, 0]
beat = 0.5
brush = lfilter([1, -0.95], [1], rng.standard_normal(int(SR * 0.12))) * np.exp(-np.arange(int(SR * 0.12)) / SR / 0.03)
for i in range(int(DUR / beat)):
    s = int(i * beat * SR)
    for m, a, L in [(mel[i % len(mel)], 0.4, 1.2), (bass[i % len(bass)], 0.3, 1.8)]:
        if m:
            x = mallet(N(m), L=L, amp=a); e = min(n, s + len(x)); bgm[s:e] += x[: e - s]
    e = min(n, s + len(brush)); bgm[s:e] += 0.08 * brush[: e - s] * (1.4 if i % 2 else 0.8)
bgm *= np.minimum(1, np.minimum(t / 1.5, (DUR - t) / 2))
save("bgm.wav", bgm)
tt = np.arange(int(SR * 1.0)) / SR
clunk = lfilter([1], [1, -0.7], rng.standard_normal(len(tt))) * np.exp(-tt / 0.02)
bell = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.35) for f, a in [(2093, 1), (2637, 0.6), (4186, 0.25)])
save("kaching.wav", 0.4 * clunk + np.pad(bell, (int(0.06 * SR), 0))[: len(tt)])
