# FeelFul LV.13 塗鴉聲音（免費 numpy 合成）：
#   bgm.wav      F 大調柔和木琴（慢，每拍 0.75 秒），62 秒
#   scribble.wav 麥克筆來回塗的「唰唰」聲，4 秒（每 0.25 秒一下）
# 用法：python3 doodle_sounds.py 輸出資料夾
import numpy as np, wave, sys, os
from scipy.signal import lfilter
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(13)
os.makedirs(out, exist_ok=True)
def save(name, x):
    x = x / np.abs(x).max() * 0.8
    with wave.open(os.path.join(out, name), "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
def mallet(f, L=1.8, amp=1.0):
    t = np.arange(int(SR * L)) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.6) + 0.2 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.08)
    return x * np.minimum(1, t / 0.002) * amp
N = lambda m: 440 * 2 ** ((m - 69) / 12)
DUR = 62.0; n = int(SR * DUR); t = np.arange(n) / SR; bgm = np.zeros(n)
mel = [77, 81, 84, 81, 79, 77, 74, 0, 72, 74, 77, 79, 77, 74, 72, 0]
bass = [53, 0, 60, 0, 50, 0, 57, 0, 46, 0, 53, 0, 48, 0, 55, 0]
beat = 0.75
for i in range(int(DUR / beat)):
    s = int(i * beat * SR)
    for m, a, L in [(mel[i % len(mel)], 0.4, 1.8), (bass[i % len(bass)], 0.3, 2.4)]:
        if m:
            x = mallet(N(m), L=L, amp=a); e = min(n, s + len(x)); bgm[s:e] += x[: e - s]
bgm *= np.minimum(1, np.minimum(t / 1.5, (DUR - t) / 2))
save("bgm.wav", bgm)
L = 4.0; tt = np.arange(int(SR * L)) / SR
noise = lfilter([1, -0.9], [1], rng.standard_normal(len(tt)))  # 偏高頻的沙沙
env = np.abs(np.sin(np.pi * tt / 0.25)) ** 1.5 * np.minimum(1, np.minimum(tt / 0.1, (L - tt) / 0.2))
save("scribble.wav", noise * env)
