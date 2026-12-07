# FeelFul LV.11 跳水母聲音（免費 numpy 合成，輕快、水上樂園感）：
#   bgm.wav   C 大調五聲音階的木琴＋水滴感背景樂（慢、56 秒，音量低）
#   boing.wav 落在水母上「啵唷」彈一下
#   star.wav  收星星「叮」
# 用法：python3 jelly_sounds.py 輸出資料夾
import numpy as np, wave, sys, os
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(11)
os.makedirs(out, exist_ok=True)
def save(name, x):
    x = x / np.abs(x).max() * 0.8
    with wave.open(os.path.join(out, name), "wb") as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype(np.int16).tobytes())
def mallet(f, L=1.4, amp=1.0):
    # 木琴：基頻＋4 倍泛音，衰減快
    t = np.arange(int(SR * L)) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.45) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.08)
    return x * np.minimum(1, t / 0.002) * amp
N = lambda m: 440 * 2 ** ((m - 69) / 12)
# 每拍 0.5 秒，C 大調五聲（C D E G A），輕輕跳動
mel = [72, 76, 79, 76, 81, 79, 76, 0, 74, 76, 79, 81, 79, 76, 74, 0, 72, 74, 76, 79, 76, 74, 72, 0, 69, 72, 74, 76, 74, 72, 67, 0]
bass = [48, 0, 55, 0, 52, 0, 55, 0, 50, 0, 57, 0, 53, 0, 55, 0]
DUR = 56.0; n = int(SR * DUR); bgm = np.zeros(n); beat = 0.5
for i in range(int(DUR / beat)):
    s = int(i * beat * SR)
    for m, a, L in [(mel[i % len(mel)], 0.45, 1.4), (bass[i % len(bass)], 0.3, 2.0)]:
        if m:
            x = mallet(N(m), L=L, amp=a); e = min(n, s + len(x)); bgm[s:e] += x[: e - s]
# 偶爾的水滴聲
for s0 in rng.uniform(1, DUR - 1, 40):
    t = np.arange(int(SR * 0.15)) / SR; f0 = rng.uniform(900, 1600)
    x = 0.12 * np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2 * t)) / SR) * np.exp(-t / 0.03)
    s = int(s0 * SR); bgm[s:s + len(x)] += x
bgm *= np.minimum(1, np.minimum(np.arange(n) / SR / 1.5, (DUR - np.arange(n) / SR) / 2))
save("bgm.wav", bgm)
# 啵唷：低頻下滑再彈上，加一點顫動
t = np.arange(int(SR * 0.6)) / SR
fq = 180 + 260 * np.exp(-t / 0.08) + 40 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.2)
save("boing.wav", np.sin(2 * np.pi * np.cumsum(fq) / SR) * np.exp(-t / 0.18) * np.minimum(1, t / 0.004))
# 叮：兩個高音
star = mallet(N(91), L=0.8, amp=0.6) + np.pad(mallet(N(96), L=0.7, amp=0.5), (int(0.1 * SR), 0))[: int(0.8 * SR)]
save("star.wav", star)
