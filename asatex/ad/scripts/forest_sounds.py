# FeelFul LV.7 森林散步聲音（免費 numpy 合成）：steps.wav＝走 4 秒的輕腳步（8 步，軟軟的「噗」聲，落在草地／步道上）。
# 用法：python3 forest_sounds.py 輸出資料夾
import numpy as np, wave, sys, os
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(8)
n = int(SR * 4); x = np.zeros(n)
for k in range(8):
    s = int((0.2 + k * 0.48) * SR); L = int(0.09 * SR); t = np.arange(L) / SR
    thump = np.sin(2 * np.pi * (90 + 30 * (k % 2)) * t) * np.exp(-t / 0.025)
    rustle = rng.standard_normal(L) * np.exp(-t / 0.015) * 0.25
    x[s:s + L] += (thump + rustle) * (0.8 + 0.2 * (k % 2))
x = x / np.abs(x).max() * 0.7
with wave.open(os.path.join(out, "steps.wav"), "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
print("ok")
