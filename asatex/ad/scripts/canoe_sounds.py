# FeelFul LV.8 夜晚獨木舟聲音（免費 numpy 合成）：
#   ocean478.wav  夜晚海浪聲，跟著 4-7-8 起伏（吸氣浪湧起變大、停 7 秒維持但放輕、吐 8 秒慢慢退），60 秒
#   paddle.wav    一下划槳水聲（短促的「唰」＋小水滴）
# 用法：python3 canoe_sounds.py 輸出資料夾
import numpy as np, wave, sys, os
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(13)
START, IN, HOLD, OUT, N = 3.0, 4, 7, 8, 3; DUR = START + N * (IN + HOLD + OUT)
def save(name, x):
    x = x / np.abs(x).max() * 0.75
    with wave.open(os.path.join(out, name), "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y
def fill(x):
    u = x - START
    if u < 0: return 0.0
    r = u % (IN + HOLD + OUT); e = lambda k: (1 - np.cos(np.pi * k)) / 2
    return e(r / IN) if r < IN else 1.0 if r < IN + HOLD else 1 - e((r - IN - HOLD) / OUT)
n = int(SR * DUR); t = np.arange(n) / SR
fl = np.interp(t, t[::480], np.array([fill(x) for x in t[::480]]))
w = rng.standard_normal(n); low = lp(w, 420); low /= np.abs(low).max()
hiss = lp(w, 3000) - lp(w, 800); hiss /= np.abs(hiss).max()
mix = low * (0.3 + 0.5 * fl) + 0.25 * hiss * (0.1 + 0.6 * fl ** 2)
mix *= np.minimum(1, np.minimum(t / 1.0, (DUR - t) / 1.5)); save("ocean478.wav", mix)
L = int(SR * 0.7); tt = np.arange(L) / SR; ww = rng.standard_normal(L)
splash = (lp(ww, 2500) - lp(ww, 400)) * np.exp(-tt / 0.12) * np.minimum(1, tt / 0.03)
for k in range(4):
    s = int(SR * (0.15 + k * 0.08)); m = int(SR * 0.05); x = np.arange(m) / SR
    splash[s:s + m] += 0.25 * np.sin(2 * np.pi * rng.uniform(900, 1600) * x) * np.hanning(m)
save("paddle.wav", splash); print("ok", DUR)
