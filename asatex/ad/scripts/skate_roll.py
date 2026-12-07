# FeelFul LV.5 滑板輪子滾動聲（免費 numpy 合成）：帶通噪音＝輪子滾在水泥／坡道上，速度快（吸吐中段）時大聲，到坡頂和平地慢下來變小聲。
# 用法：python3 skate_roll.py 輸出.wav 秒數 [開頭準備秒數=0]
import numpy as np, wave, sys
SR = 48000; out = sys.argv[1]; DUR = float(sys.argv[2]); START = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
IN, OUT = 4, 6
n = int(SR * DUR); t = np.arange(n) / SR; rng = np.random.default_rng(5)
def speed(x):
    u = x - START
    if u < 0: return 0.25
    r = u % (IN + OUT)
    return 0.25 + 0.75 * (np.sin(np.pi * r / IN) if r < IN else np.sin(np.pi * (r - IN) / OUT))
sp = np.interp(t, t[::480], np.array([speed(x) for x in t[::480]]))
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y
w = rng.standard_normal(n)
roll = lp(w, 1400) - lp(w, 180); roll /= np.abs(roll).max()
rumble = lp(w, 120); rumble /= np.abs(rumble).max()
mix = (0.6 * roll + 0.5 * rumble) * sp
mix *= np.minimum(1, np.minimum(t / 0.6, (DUR - t) / 0.8)); mix = mix / np.abs(mix).max() * 0.6
with wave.open(out, "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes())
print(out, DUR)
