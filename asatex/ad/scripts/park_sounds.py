# FeelFul LV.6 公園靜坐聲音（免費 numpy 合成）：
#   bowl.wav  頌缽一聲（不和諧泛音＋兩個相近頻率的拍頻「嗡嗡」，8 秒長尾音）
#   hum.wav   吐氣時輕輕的「嗯——」哼聲引導（低頻＋鼻音共振，5.8 秒淡入淡出）
#   birds.wav 公園鳥叫（隨機短促上滑啾啾＋偶爾一串顫音，53 秒）
# 用法：python3 park_sounds.py 輸出資料夾
import numpy as np, wave, sys, os
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(21)
def save(name, x):
    x = x / np.abs(x).max() * 0.8
    with wave.open(os.path.join(out, name), "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
# 頌缽
t = np.arange(int(SR * 8)) / SR; f0 = 262.0
bowl = np.zeros_like(t)
for ratio, amp, dec in [(1, 1, 3.2), (2.71, 0.55, 2.2), (5.15, 0.3, 1.4), (8.4, 0.15, 0.9)]:
    f = f0 * ratio
    bowl += amp * (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * (f + 1.3) * t)) * np.exp(-t / dec)
bowl *= np.minimum(1, t / 0.004); save("bowl.wav", bowl)
# 哼聲
t = np.arange(int(SR * 5.8)) / SR
ph = 2 * np.pi * np.cumsum(132 + 2 * np.sin(2 * np.pi * 0.3 * t)) / SR
hum = sum(a * np.sin(k * ph) for k, a in [(1, 1), (2, 0.45), (3, 0.25), (4, 0.08)])
env = np.minimum(1, np.minimum(t / 0.8, (5.8 - t) / 1.2)); save("hum.wav", hum * env)
# 鳥叫
DUR = 53.0; n = int(SR * DUR); birds = np.zeros(n)
def chirp(at, f1, f2, L, amp):
    s = int(at * SR); m = int(L * SR); tt = np.arange(m) / SR
    f = np.linspace(f1, f2, m); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(m) * amp
    e = min(n, s + m); birds[s:e] += x[: e - s]
at = 1.0
while at < DUR - 1:
    if rng.random() < 0.25:   # 一串顫音
        for k in range(rng.integers(4, 8)): chirp(at + k * 0.07, 3600, 4200, 0.05, 0.5)
    else:                      # 兩三聲啾啾
        for k in range(rng.integers(2, 4)): chirp(at + k * 0.16, rng.uniform(2400, 3200), rng.uniform(3800, 5200), 0.09, rng.uniform(0.4, 0.8))
    at += rng.uniform(1.2, 3.2)
fade = np.minimum(1, np.minimum(np.arange(n) / SR / 1.0, (DUR - np.arange(n) / SR) / 1.5)); save("birds.wav", birds * fade)
print("ok")
