# FeelFul LV.12 海上跑道聲音（免費 numpy 合成）：
#   bgm.wav   海浪聲（慢慢起伏，跟 10 秒呼吸同週期）＋G 大調木琴輕快旋律，62 秒
#   whoosh.wav 障礙物擦身而過「咻」
# 用法：python3 runner_sounds.py 輸出資料夾
import numpy as np, wave, sys, os
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(12)
os.makedirs(out, exist_ok=True)
def save(name, x):
    x = x / np.abs(x).max() * 0.8
    with wave.open(os.path.join(out, name), "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
def mallet(f, L=1.4, amp=1.0):
    t = np.arange(int(SR * L)) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.45) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.08)
    return x * np.minimum(1, t / 0.002) * amp
N = lambda m: 440 * 2 ** ((m - 69) / 12)
DUR = 62.0; n = int(SR * DUR); t = np.arange(n) / SR
from scipy.signal import lfilter
waves = lfilter([0.02], [1, -0.98], rng.standard_normal(n)) * (0.35 + 0.65 * (0.5 - 0.5 * np.cos(2 * np.pi * t / 10)))
bgm = waves / np.abs(waves).max() * 0.5
mel = [67, 71, 74, 71, 76, 74, 71, 0, 69, 72, 76, 72, 74, 72, 69, 0, 67, 69, 71, 74, 71, 69, 67, 0, 64, 67, 69, 71, 69, 67, 62, 0]
bass = [43, 0, 50, 0, 47, 0, 50, 0, 45, 0, 52, 0, 48, 0, 50, 0]
beat = 0.5; mus = np.zeros(n)
for i in range(int(DUR / beat)):
    s = int(i * beat * SR)
    for m, a, L in [(mel[i % len(mel)], 0.4, 1.4), (bass[i % len(bass)], 0.28, 2.0)]:
        if m:
            x = mallet(N(m), L=L, amp=a); e = min(n, s + len(x)); mus[s:e] += x[: e - s]
bgm += mus / np.abs(mus).max() * 0.6
bgm *= np.minimum(1, np.minimum(t / 1.5, (DUR - t) / 2))
save("bgm.wav", bgm)
tt = np.arange(int(SR * 0.7)) / SR
wh = lfilter([0.15], [1, -0.85], rng.standard_normal(len(tt))) * np.sin(np.pi * tt / 0.7) ** 2
save("whoosh.wav", wh)
