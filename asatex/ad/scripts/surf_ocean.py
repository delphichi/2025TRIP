# FeelFul LV.4 衝浪海浪聲（免費 numpy 合成）：濾波噪音＝浪聲，音量跟呼吸走（吸氣浪湧起變大、吐氣慢慢退）。
# 用法：python3 surf_ocean.py 輸出.wav 秒數 [開頭準備秒數=0] [輪數=1]
import numpy as np, wave, sys
SR = 48000; out = sys.argv[1]; DUR = float(sys.argv[2]); START = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
IN, OUT = 4, 6
n = int(SR * DUR); t = np.arange(n) / SR; rng = np.random.default_rng(11)
def fill(x):
    u = x - START
    if u < 0: return 0.0
    r = u % (IN + OUT); e = lambda k: (1 - np.cos(np.pi * k)) / 2
    return e(r / IN) if r < IN else 1 - e((r - IN) / OUT)
fl = np.interp(t, t[::480], np.array([fill(x) for x in t[::480]]))
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y
w = rng.standard_normal(n)
low = lp(w, 500); low /= np.abs(low).max()
hiss = lp(w, 3500) - lp(w, 900); hiss /= np.abs(hiss).max()
mix = low * (0.35 + 0.65 * fl) + 0.35 * hiss * (0.15 + 0.85 * fl ** 2)
mix *= np.minimum(1, np.minimum(t / 0.6, (DUR - t) / 0.8)); mix = mix / np.abs(mix).max() * 0.75
with wave.open(out, "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes())
print(out, DUR)
