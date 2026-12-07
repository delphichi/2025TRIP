# FeelFul LV.17 釣魚聲音（免費 numpy 合成；背景樂沿用 runner/bgm.wav 海浪＋木琴）：
#   splash.wav 魚拉出水面的「嘩啦」水花
# 用法：python3 fishing_sounds.py 輸出資料夾
import numpy as np, wave, sys, os
from scipy.signal import lfilter
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(17)
os.makedirs(out, exist_ok=True)
def save(name, x):
    x = x / np.abs(x).max() * 0.8
    with wave.open(os.path.join(out, name), "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
tt = np.arange(int(SR * 1.2)) / SR
noise = lfilter([0.3], [1, -0.6], rng.standard_normal(len(tt)))
drops = rng.standard_normal(len(tt)) * (rng.random(len(tt)) < 0.003) * 3
save("splash.wav", noise * np.exp(-tt / 0.18) * np.minimum(1, tt / 0.01) + drops * np.exp(-tt / 0.5))
