# FeelFul LV.10 萬聖節連連看聲音（免費 numpy 合成，可愛不嚇人）：
#   musicbox.wav 輕柔八音盒（小調、慢、50 秒，音量低當背景）
#   pop.wav      圖案消失的「啵＋叮」
#   firework.wav 結尾小煙火（咻—砰＋沙沙）
# 用法：python3 halloween_sounds.py 輸出資料夾
import numpy as np, wave, sys, os
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(10)
def save(name, x):
    x = x / np.abs(x).max() * 0.8
    with wave.open(os.path.join(out, name), "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
def bell(f, L=2.2, amp=1.0):
    t = np.arange(int(SR * L)) / SR
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, a, d in [(1, 1, 0.9), (2.0, 0.35, 0.5), (3.0, 0.15, 0.25), (4.2, 0.08, 0.15)])
    return x * np.minimum(1, t / 0.003) * amp
# 八音盒：A 小調，每拍 0.5 秒（慢、搖籃曲感）
N = lambda m: 440 * 2 ** ((m - 69) / 12)
mel = [76, 72, 69, 72, 76, 77, 76, 72, 74, 71, 67, 71, 74, 76, 74, 71, 72, 69, 64, 69, 72, 74, 72, 69, 71, 68, 64, 68, 71, 72, 71, 0]
bass = [57, 0, 64, 0, 53, 0, 60, 0, 55, 0, 62, 0, 52, 0, 59, 0]
DUR = 50.0; n = int(SR * DUR); mb = np.zeros(n); beat = 0.5
for i in range(int(DUR / beat)):
    m = mel[i % len(mel)]; s = int(i * beat * SR)
    if m:
        x = bell(N(m), amp=0.5); e = min(n, s + len(x)); mb[s:e] += x[: e - s]
    b = bass[i % len(bass)]
    if b:
        x = bell(N(b), L=3, amp=0.3); e = min(n, s + len(x)); mb[s:e] += x[: e - s]
mb *= np.minimum(1, np.minimum(np.arange(n) / SR / 1.5, (DUR - np.arange(n) / SR) / 2))
save("musicbox.wav", mb)
# 啵＋叮
t = np.arange(int(SR * 0.9)) / SR
pop = np.sin(2 * np.pi * np.cumsum(np.linspace(300, 900, len(t))) / SR) * np.exp(-t / 0.04)
ding = bell(N(88), L=0.9, amp=0.6) + bell(N(93), L=0.9, amp=0.4)
save("pop.wav", pop * 0.7 + np.pad(ding, (int(0.05 * SR), 0))[: len(t)])
# 煙火：咻（上滑）→ 砰（低頻）→ 沙沙（亮片）
t = np.arange(int(SR * 2.6)) / SR; fw = np.zeros_like(t)
k = t < 0.7; fw[k] = 0.25 * np.sin(2 * np.pi * np.cumsum(np.linspace(500, 1800, k.sum())) / SR) * np.linspace(0.2, 1, k.sum())
s = int(0.7 * SR); tt = t[s:] - 0.7
fw[s:] += np.sin(2 * np.pi * 70 * tt) * np.exp(-tt / 0.18) + 0.5 * rng.standard_normal(len(tt)) * np.exp(-tt / 0.08)
crk = rng.standard_normal(len(tt)) * (rng.random(len(tt)) < 0.004) * np.exp(-tt / 0.8) * 2
fw[s:] += crk
save("firework.wav", fw)
