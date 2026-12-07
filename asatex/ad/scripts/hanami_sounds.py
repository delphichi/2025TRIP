# FeelFul LV.16 富士山野餐聲音（免費 numpy 合成）：
#   bgm.wav  日本五聲音階（都節）撥弦（Karplus-Strong 像古箏）＋風鈴，慢，62 秒
#   blow.wav 輕輕吹氣的風聲，6 秒
# 用法：python3 hanami_sounds.py 輸出資料夾
import numpy as np, wave, sys, os
from scipy.signal import lfilter
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(16)
os.makedirs(out, exist_ok=True)
def save(name, x):
    x = x / np.abs(x).max() * 0.8
    with wave.open(os.path.join(out, name), "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
def pluck(f, L=2.5, amp=1.0):
    n = int(SR * L); p = int(SR / f); buf = rng.uniform(-1, 1, p); y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % p]; buf[i % p] = 0.996 * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return y * amp
N = lambda m: 440 * 2 ** ((m - 69) / 12)
DUR = 62.0; n = int(SR * DUR); t = np.arange(n) / SR; bgm = np.zeros(n)
# 都節音階 E F A B C：慢慢一個一個撥
mel = [64, 0, 69, 71, 72, 0, 71, 69, 65, 0, 64, 0, 69, 0, 72, 76, 77, 0, 76, 72, 71, 0, 69, 0]
cache = {}
beat = 0.75
for i in range(int(DUR / beat)):
    m = mel[i % len(mel)]
    if not m: continue
    if m not in cache: cache[m] = pluck(N(m), amp=0.5)
    x = cache[m]; s = int(i * beat * SR); e = min(n, s + len(x)); bgm[s:e] += x[: e - s]
    if i % 8 == 0:
        if m - 12 not in cache: cache[m - 12] = pluck(N(m - 12), L=3, amp=0.35)
        x = cache[m - 12]; e = min(n, s + len(x)); bgm[s:e] += x[: e - s]
# 風鈴：偶爾幾個高音
for s0 in rng.uniform(2, DUR - 2, 18):
    tt = np.arange(int(SR * 2)) / SR; f0 = rng.choice([2637, 2794, 3520, 3951])
    x = 0.08 * (np.sin(2 * np.pi * f0 * tt) + 0.4 * np.sin(2 * np.pi * f0 * 2.76 * tt)) * np.exp(-tt / 0.6)
    s = int(s0 * SR); bgm[s:s + len(x)] += x[: n - s]
bgm *= np.minimum(1, np.minimum(t / 1.5, (DUR - t) / 2))
save("bgm.wav", bgm)
L = 6.0; tt = np.arange(int(SR * L)) / SR
wind = lfilter([0.05], [1, -0.95], rng.standard_normal(len(tt))) * np.sin(np.pi * tt / L) ** 1.5
save("blow.wav", wind)
