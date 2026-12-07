# EP8 3 小時版的夜間聲音：一段剛好 240 秒、首尾無縫的循環（全部用循環式 FFT 濾波／殘響）。
# 循環第 0 秒＝影片絕對時間 1785 秒（N0）；章魚每 10 秒起伏一次，輕拍船聲落在絕對時間 ≡ 5.3（mod 10）。沒有頌缽。
# 用法：python3 night_audio.py 輸出.wav 目標RMS
import sys, numpy as np, wave
from lapping import slap
SR = 44100; P = 240; T0 = 1785; n = P * SR; rng = np.random.default_rng(31)
f = np.fft.rfftfreq(n, 1 / SR); f1 = np.maximum(f, 1)
def cfilt(x, H): return np.fft.irfft(np.fft.rfft(x) * H, n)
t = T0 + np.arange(n) / SR; pulse = 0.5 - 0.5 * np.cos(2 * np.pi * t / 10)
out = np.zeros((2, n))
for ch in (0, 1):
    bed = cfilt(rng.standard_normal(n), 1 / np.sqrt(1 + (f1 / 380) ** 4)); out[ch] = bed / np.abs(bed).max() * (0.10 + 0.04 * pulse)
for k in range(P // 10):
    st = 0.3 + 10 * k + (rng.random() - 0.5) * 0.15; x = slap(rng, 0.22 * (0.6 + 0.4 * rng.random())); p = (rng.random() - 0.5) * 0.3
    idx = (int(st * SR) + np.arange(len(x))) % n
    out[0, idx] += x * (1 - p); out[1, idx] += x * (1 + p)
drone = 0.035 * (np.sin(2 * np.pi * 73.4 * t) + 0.6 * np.sin(2 * np.pi * 110.1 * t + 1)) * (0.8 + 0.2 * np.sin(2 * np.pi * t / 24))
ir_n = int(3.2 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.9); ir = np.pad(ir, (0, n - ir_n))
IR = np.fft.rfft(ir) / (1 + (f1 / 3500) ** 2); IR /= np.sqrt((np.abs(np.fft.irfft(IR, n)) ** 2).sum())
for ch in (0, 1):
    dry = out[ch] + drone * (1 if ch == 0 else 0.97)
    out[ch] = dry * 0.8 + np.fft.irfft(np.fft.rfft(dry) * IR, n) * 0.25
rms = np.sqrt((out ** 2).mean()); out *= float(sys.argv[2]) / rms
print("loop rms", round(float(np.sqrt((out ** 2).mean())), 4), "peak", round(float(np.abs(out).max()), 3), "seam jump", round(float(np.abs(out[:, 0] - out[:, -1]).max()), 4))
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out.T, -1, 1) * 32767).astype(np.int16).tobytes())
