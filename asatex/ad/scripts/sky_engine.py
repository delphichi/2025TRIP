# FeelFul LV.3 天空賽道引擎聲（免費 numpy 合成）：柔和低音引擎 purr，音高跟著呼吸走（吸氣微升、吐氣回落）＋風聲，53 秒單聲道 48k。
import numpy as np, wave, sys
SR = 48000; IN, OUT, START, N = 4, 6, 3.0, 5; DUR = START + N * (IN + OUT)
n = int(SR * DUR); t = np.arange(n) / SR; rng = np.random.default_rng(3)
def fill(x):
    u = x - START
    if u < 0: return 0.0
    r = u % (IN + OUT) if u < N * (IN + OUT) else IN + OUT
    e = lambda k: (1 - np.cos(np.pi * k)) / 2
    return e(r / IN) if r < IN else 1 - e(min(1, (r - IN) / OUT))
fl = np.array([fill(x) for x in t[::480]]); fl = np.interp(t, t[::480], fl)
f0 = 46 + 12 * fl                                     # 引擎基頻 46→58 Hz
ph = 2 * np.pi * np.cumsum(f0) / SR
eng = sum(a * np.sin(k * ph) for k, a in [(1, 1), (2, 0.5), (3, 0.28), (4, 0.12)])
eng *= 0.75 + 0.25 * np.sin(ph * 0.5)                 # 汽缸起伏
w = rng.standard_normal(n); a = np.exp(-2 * np.pi * 900 / SR)
wind = np.zeros(n); acc = 0.0
for i in range(n): acc = (1 - a) * w[i] + a * acc; wind[i] = acc
wind /= np.abs(wind).max(); wind *= 0.35 * (0.6 + 0.4 * np.sin(2 * np.pi * t / 7))
mix = 0.55 * eng / np.abs(eng).max() + wind
mix *= np.minimum(1, np.minimum(t / 1.2, (DUR - t) / 1.5)); mix = mix / np.abs(mix).max() * 0.7
with wave.open(sys.argv[1], "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes())
print(sys.argv[1], DUR)
