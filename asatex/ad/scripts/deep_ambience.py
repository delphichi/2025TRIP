# FeelFul LV.2 深海水溝環境音（免費 numpy 合成）：低頻海流 rumble＋緩慢起伏＋遠處泡泡聲，53 秒單聲道 48k。
import numpy as np, wave, sys
SR, DUR = 48000, 53.0
n = int(SR * DUR); rng = np.random.default_rng(7); t = np.arange(n) / SR
# 棕噪音 → 一階低通兩次（約 120 Hz 以下）＝深水 rumble
b = np.cumsum(rng.standard_normal(n)); b -= np.convolve(b, np.ones(SR) / SR, "same"); b /= np.abs(b).max()
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y
rum = lp(lp(b, 140), 140); rum /= np.abs(rum).max()
rum *= 0.55 + 0.25 * np.sin(2 * np.pi * t / 9.0) + 0.1 * np.sin(2 * np.pi * t / 3.7)
# 低沉的水下嗡鳴（55 Hz＋82 Hz，慢慢呼吸）
hum = 0.12 * np.sin(2 * np.pi * 55 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 11)) + 0.06 * np.sin(2 * np.pi * 82.4 * t)
# 遠處小泡泡：短促上滑正弦
bub = np.zeros(n)
for at in rng.uniform(0.5, DUR - 1, 46):
    L = int(SR * rng.uniform(0.04, 0.09)); s = int(at * SR); tt = np.arange(L) / SR
    f0 = rng.uniform(500, 1300); ph = 2 * np.pi * np.cumsum(f0 * (1 + 2.5 * tt / tt[-1])) / SR
    bub[s:s + L] += rng.uniform(0.05, 0.14) * np.sin(ph) * np.hanning(L)
mix = 0.75 * rum + hum + bub
fade = np.minimum(1, np.minimum(t / 1.5, (DUR - t) / 1.5)); mix *= fade
mix = mix / np.abs(mix).max() * 0.8
out = sys.argv[1]
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print(out, DUR)
