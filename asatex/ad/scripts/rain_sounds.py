# FeelFul LV.9 雨中舞蹈聲音（免費 numpy 合成）：
#   rain.wav  雨聲（帶通噪音＋隨機雨滴「滴答」），62 秒
#   qin.wav   快速吸氣（0.6 秒，往上滑的氣音）
#   qout.wav  快速吐氣（0.6 秒，往下的「呼」）
# 用法：python3 rain_sounds.py 輸出資料夾 秒數
import numpy as np, wave, sys, os
SR = 48000; out = sys.argv[1]; DUR = float(sys.argv[2]); rng = np.random.default_rng(17)
def save(name, x, peak=0.75):
    x = x / np.abs(x).max() * peak
    with wave.open(os.path.join(out, name), "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y
n = int(SR * DUR); t = np.arange(n) / SR; w = rng.standard_normal(n)
rain = lp(w, 5000) - lp(w, 700); rain /= np.abs(rain).max(); rain *= 0.5
for at in rng.uniform(0.2, DUR - 0.2, int(DUR * 6)):
    s = int(at * SR); m = int(0.03 * SR); x = np.arange(m) / SR
    rain[s:s + m] += rng.uniform(0.1, 0.3) * np.sin(2 * np.pi * rng.uniform(1800, 3500) * x) * np.exp(-x / 0.008)
rain *= np.minimum(1, np.minimum(t / 1.0, (DUR - t) / 1.5)); save("rain.wav", rain)
m = int(0.6 * SR); x = np.arange(m) / SR; ww = rng.standard_normal(m)
breathy = lp(ww, 3000) - lp(ww, 400)
save("qin.wav", breathy * np.sin(np.pi * x / 0.6) ** 1.5 * (0.5 + x / 0.6), 0.6)
save("qout.wav", breathy * np.sin(np.pi * x / 0.6) ** 1.5 * (1.3 - x / 0.6), 0.6)
print("ok")
