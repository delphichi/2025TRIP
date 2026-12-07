# FeelFul LV.15 出披薩聲音（免費 numpy 合成）：
#   bgm.wav  A 大調義式小餐館木琴（6/8 搖擺感），70 秒
#   plop.wav 披薩疊上來「噗」一聲（軟）
# 用法：python3 pizza_sounds.py 輸出資料夾
import numpy as np, wave, sys, os
from scipy.signal import lfilter
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(15)
os.makedirs(out, exist_ok=True)
def save(name, x):
    x = x / np.abs(x).max() * 0.8
    with wave.open(os.path.join(out, name), "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
def mallet(f, L=1.2, amp=1.0):
    t = np.arange(int(SR * L)) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.35) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.06)
    return x * np.minimum(1, t / 0.002) * amp
N = lambda m: 440 * 2 ** ((m - 69) / 12)
DUR = 70.0; n = int(SR * DUR); t = np.arange(n) / SR; bgm = np.zeros(n)
# 6/8：每拍 0.3 秒，6 拍一小節
mel = [76, 73, 76, 81, 80, 78, 76, 73, 69, 71, 73, 74, 76, 78, 76, 74, 73, 71, 73, 69, 73, 76, 0, 0]
bass = [45, 0, 0, 52, 0, 0, 50, 0, 0, 52, 0, 0]
beat = 0.3
for i in range(int(DUR / beat)):
    s = int(i * beat * SR)
    for m, a, L in [(mel[i % len(mel)], 0.35, 1.0), (bass[i % len(bass)], 0.3, 1.6)]:
        if m:
            x = mallet(N(m), L=L, amp=a); e = min(n, s + len(x)); bgm[s:e] += x[: e - s]
bgm *= np.minimum(1, np.minimum(t / 1.5, (DUR - t) / 2))
save("bgm.wav", bgm)
tt = np.arange(int(SR * 0.25)) / SR
plop = np.sin(2 * np.pi * np.cumsum(220 + 300 * np.exp(-tt / 0.03)) / SR) * np.exp(-tt / 0.06) + 0.2 * lfilter([1], [1, -0.8], rng.standard_normal(len(tt))) * np.exp(-tt / 0.02)
save("plop.wav", plop)
