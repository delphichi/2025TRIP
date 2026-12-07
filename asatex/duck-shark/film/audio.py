"""章魚救援隊：配樂＋音效＋配音混音（全部程式合成，無版權素材）。
讀 lines.py、vo/meta.json、vo/*.wav → mix.wav（48k 立體聲、245.5 秒）
用法：python3 audio.py
"""
import json, wave
import numpy as np
from lines import L, T_END

SR = 48000
DUR = T_END + 0.5
N = int(SR * DUR)
rng = np.random.default_rng(1026)
MUS = np.zeros((N, 2)); SFX = np.zeros((N, 2)); VOX = np.zeros((N, 2))


def tt(n): return np.arange(n) / SR
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)


def add(buf, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    sig = sig[: N - i] * gain
    a = (pan + 1) * np.pi / 4
    buf[i:i + len(sig), 0] += sig * np.cos(a) * 1.414
    buf[i:i + len(sig), 1] += sig * np.sin(a) * 1.414


def env(n, a=0.002, d=0.2):
    e = np.exp(-tt(n) / d); k = max(1, int(a * SR)); e[:k] *= np.linspace(0, 1, k); return e


def lp(x, cut):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / cut) ** 4), len(x))


def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = ((f >= lo) & (f <= hi)).astype(float); return np.fft.irfft(X * m, len(x))


def noise(d): return rng.standard_normal(int(d * SR))


# ── 音色 ──
def marimba(m, d=0.5):
    n = int(d * SR); x = tt(n); f = hz(m)
    return (np.sin(2 * np.pi * f * x) * np.exp(-x / 0.25) + 0.3 * np.sin(2 * np.pi * f * 3.93 * x) * np.exp(-x / 0.05)) * env(n, 0.002, 10)


def pluck(m, d=0.35):
    n = int(d * SR); x = tt(n); f = hz(m); s = sum(np.sin(2 * np.pi * f * k * x) / k * np.exp(-x * (6 + 4 * k)) for k in range(1, 6)); return s * 0.6


def bass(m, d):
    n = int(d * SR); x = tt(n); return np.tanh(1.8 * np.sin(2 * np.pi * hz(m) * x)) * env(n, 0.005, d * 0.6) * 0.8


def pad(ms, d, a=0.8, r=1.2):
    n = int(d * SR); x = tt(n); s = np.zeros(n)
    for m in ms:
        for det in (-0.08, 0.0, 0.07):
            f = hz(m + det); s += (2 * ((f * x) % 1) - 1) * 0.12
    s = lp(s, 1400); e = np.minimum(1, x / a) * np.minimum(1, (d - x) / r).clip(0); return s * e


def kick():
    n = int(0.3 * SR); x = tt(n); f = 48 + 80 * np.exp(-x / 0.03); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.13)


def hat(): return bp(noise(0.05), 7000, 15000) * env(int(0.05 * SR), 0.0005, 0.012) * 0.5


def clap():
    n = int(0.2 * SR); s = bp(noise(0.2), 900, 5000); e = np.zeros(n)
    for k in (0, 0.01, 0.022): i = int(k * SR); e[i:] += np.exp(-tt(n - i) / 0.03)
    return s * e * 0.45


def tom(m=45):
    n = int(0.4 * SR); x = tt(n); f = hz(m) * (1 + 0.5 * np.exp(-x / 0.04)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.18)


def chip(m, d=0.12, duty=0.3):
    n = int(d * SR); ph = (hz(m) * tt(n)) % 1; return np.convolve(np.where(ph < duty, 1.0, -1.0) * 0.4, np.ones(6) / 6, mode="same") * env(n, 0.001, d * 0.5)


def sweep(m0, m1, d, kind="sin", g=1.0):
    n = int(d * SR); f = hz(m0) * (hz(m1) / hz(m0)) ** np.linspace(0, 1, n); ph = np.cumsum(f) / SR
    s = np.sin(2 * np.pi * ph) if kind == "sin" else np.where(ph % 1 < 0.5, 1.0, -1.0) * 0.5
    return s * env(n, 0.005, d * 0.6) * g


def whoosh(d=0.6, lo=300, hi=3000):
    n = int(d * SR); s = bp(noise(d), lo, hi); x = tt(n); return s * np.sin(np.pi * x / d) ** 2 * 0.6


def splash(d=1.0):
    n = int(d * SR); return (bp(noise(d), 400, 7000) * env(n, 0.005, 0.25) + bp(noise(d), 80, 400) * env(n, 0.002, 0.15)) * 0.8


def bloop(m=60):
    n = int(0.12 * SR); x = tt(n); f = hz(m) * (1 + 2.5 * x / 0.12); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.05) * 0.5


def boing():
    n = int(0.7 * SR); x = tt(n); f = 110 + 60 * np.sin(2 * np.pi * 9 * x) * np.exp(-x / 0.25) + 120 * np.exp(-x / 0.05)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.3) * 0.9


def buzz(d=0.5):
    n = int(d * SR); ph = (hz(40) * tt(n)) % 1; return lp(np.where(ph < 0.5, 1.0, -1.0), 1200) * env(n, 0.003, d) * 0.35


def chime(ms, gap=0.07, d=0.9):
    out = np.zeros(int((len(ms) * gap + d) * SR))
    for i, m in enumerate(ms):
        n = int(d * SR); x = tt(n); s = (np.sin(2 * np.pi * hz(m) * x) + 0.4 * np.sin(2 * np.pi * hz(m + 12) * x)) * np.exp(-x / 0.35) * 0.35
        j = int(i * gap * SR); out[j:j + n] += s
    return out


def boom():
    n = int(2.5 * SR); x = tt(n); f = 35 + 60 * np.exp(-x / 0.1); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.9) + lp(noise(2.5), 900) * env(n, 0.003, 0.6) * 0.5)


def alarm(d=2.0):
    n = int(d * SR); x = tt(n); f = np.where((x * 4) % 1 < 0.5, hz(81), hz(76)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 * np.minimum(1, (d - x) * 4).clip(0)


def heartbeat(): s = np.zeros(int(0.6 * SR)); a = tom(33) * 0.8; s[:len(a)] += a; s[int(0.18 * SR):int(0.18 * SR) + len(a)] += a * 0.6; return s


# ── 配樂 ──
def groove(t0, t1, bpm, chords, inten=1.0, drums=True, arp=True, g=0.5):
    """chords：每小節一個 (根音 midi, 'maj'|'min')；四拍一小節"""
    beat = 60 / bpm; bar = beat * 4; k = 0; t = t0
    while t < t1 - 0.01:
        root, q = chords[k % len(chords)]; third = 4 if q == "maj" else 3; notes = [root, root + third, root + 7, root + 12]
        add(MUS, bass(root - 12, beat * 1.8), t, 0.55 * g); add(MUS, bass(root - 12, beat * 1.8), t + beat * 2, 0.45 * g)
        if arp:
            for i in range(8):
                tt_ = t + i * beat / 2
                if tt_ < t1: add(MUS, marimba(notes[(i * 3) % 4] + 12, 0.45), tt_, 0.3 * g, pan=0.25 * ((-1) ** i))
        if drums:
            for b in range(4):
                tb = t + b * beat
                if tb >= t1: break
                if b in (0, 2) or (inten > 1.2 and b == 3): add(MUS, kick(), tb, 0.55 * g * inten)
                if b in (1, 3): add(MUS, clap(), tb, 0.35 * g * inten)
                add(MUS, hat(), tb + beat / 2, 0.3 * g); add(MUS, hat(), tb, 0.18 * g)
        t += bar; k += 1


def fadeout(buf, t0, t1):
    i0, i1 = int(t0 * SR), int(t1 * SR); buf[i0:i1] *= np.linspace(1, 0, i1 - i0)[:, None]; buf[i1:] = 0


R3 = [(134, 4, 4, 6), (148, 4, 4, 6), (162, 4, 4, 6)]
R4 = [(201.4, 4, 0, 8), (213.4, 4, 0, 8)]

# 0–5.3 陽光碼頭
groove(0, 5.3, 120, [(60, "maj"), (65, "maj"), (67, "maj")], 0.8, g=0.45)
# 7–28 深海緊張：低音墊＋零星低音鋼琴
add(MUS, pad([45, 52], 21.5, a=3, r=2), 7, 0.6)
for k in range(9): add(MUS, marimba(45 + [0, 3, 7, 3][k % 4], 1.5), 8 + k * 2.2, 0.35)
add(MUS, pad([46, 53], 8, a=4, r=0.5), 20, 0.5)
# 30–40.5 洞穴神秘
add(MUS, pad([50, 57, 62], 10.8, a=1.5, r=0.6), 30, 0.45)
for k in range(14): add(MUS, pluck(62 + [0, 5, 7, 10, 12, 10, 7, 5][k % 8], 0.5), 30.4 + k * 0.72, 0.25, pan=0.3 * ((-1) ** k))
# 40.5–75 冒險
groove(40.5, 75, 132, [(62, "min"), (58, "maj"), (60, "maj"), (57, "maj")], 1.0, g=0.5)
# 75–90 解謎
groove(75, 90, 110, [(65, "maj"), (62, "min"), (58, "maj"), (60, "maj")], 0.6, drums=True, g=0.4)
# 90–104 聚能（跟著光核脹縮）
for (a, ti, th, te) in [(90, 3, 0, 4), (97, 3, 0, 4)]:
    add(MUS, pad([57, 64, 69, 73], ti + te, a=ti, r=te), a, 0.55)
    add(SFX, chime([81, 84, 88], 0.12, 1.2), a + ti, 0.5)
# 104–120 高潮
groove(104, 107.5, 140, [(62, "min")], 1.3, g=0.55)
groove(108.5, 115, 140, [(58, "maj"), (60, "maj")], 1.4, g=0.55)
add(MUS, chime([72, 76, 79, 84, 88], 0.08, 1.4), 115, 0.8)
add(MUS, pad([60, 64, 67, 72], 5, a=0.3, r=2), 115.2, 0.4)
# 120–134 Boss
beat = 60 / 120
for k in range(int(14 / beat)):
    tb = 120 + k * beat
    add(MUS, bass(40 + [0, 0, 3, 5][(k // 2) % 4], beat * 0.9), tb, 0.45)
    if k % 2 == 0: add(MUS, tom(41 if k % 4 else 38), tb, 0.45)
    add(MUS, hat(), tb + beat / 2, 0.15)
# 134–176 三輪：吸＝和弦漸強、停＝只剩低音（聲音被抽掉）、吐＝下行鈴聲
for i, (a, ti, th, te) in enumerate(R3):
    base = [57, 59, 62][i]
    add(MUS, pad([base, base + 4, base + 7, base + 11], ti + 0.3, a=ti, r=0.3), a, 0.55)
    add(MUS, pad([base - 12, base - 5], th + 0.2, a=0.1, r=0.3), a + ti, 0.35)
    add(MUS, pad([base, base + 4, base + 7], te, a=0.2, r=te * 0.9), a + ti + th, 0.45)
    for k in range(6): add(MUS, marimba(base + 24 - [0, 3, 5, 7, 10, 12][k], 1.2), a + ti + th + k * 0.9, 0.22, pan=0.4 * ((-1) ** k))
# 176–185 衝刺
groove(176, 184.5, 150, [(62, "min"), (60, "maj"), (58, "maj"), (60, "maj")], 1.4, g=0.55)
add(MUS, chime([74, 79, 83, 86], 0.06, 1.2), 184.6, 0.6)
# 185–201.4 溫暖
groove(185.3, 201.4, 92, [(65, "maj"), (60, "maj"), (62, "min"), (58, "maj")], 0.5, drums=False, g=0.45)
add(MUS, pad([53, 60, 65, 69], 16, a=1, r=0.3), 185.4, 0.35)
fadeout(MUS, 201.4, 201.8)
# 231.9–240 存檔
add(MUS, pad([53, 60, 64, 69, 72], 8.3, a=0.6, r=2), 231.9, 0.45)
# 240–245 彩蛋：俏皮撥弦
for k, m in enumerate([72, 76, 79, 76, 81, 79, 84]): add(MUS, pluck(m, 0.4), 240.3 + k * 0.32, 0.35, pan=0.3 * ((-1) ** k))

# ── 音效 ──
for k in range(10): add(SFX, whoosh(0.5, 2000, 8000), 0.1 + k * 0.5, 0.18)        # 溜冰聲
add(SFX, whoosh(0.8, 200, 1200), 4.4, 0.4); add(SFX, sweep(70, 90, 0.3, "sq", 0.25), 5.2, 1)  # 加速、絆到
add(SFX, sweep(84, 60, 1.4, "sin", 0.25), 5.4, 1)                                   # 飛出去
add(SFX, splash(1.2), 7.0, 1.0)
add(SFX, lp(noise(21), 250) * 0.25, 7.2, 1)                                         # 海底悶聲
for k in range(16): add(SFX, bloop(60 + (k * 5) % 14), 7.3 + k * 1.2, 0.35)
hb = 21.0
while hb < 28: add(SFX, heartbeat(), hb, 0.7); hb += max(0.42, 0.95 - (hb - 21) * 0.08)
add(SFX, whoosh(1.2, 80, 600), 26.6, 0.8)
add(SFX, alarm(2.0), 28, 0.8); add(SFX, boom()[: int(0.8 * SR)], 28, 0.5)
add(SFX, lp(noise(22), 300) * 0.18, 30, 1)
for k in range(12): add(SFX, chip(88 if k % 2 else 84, 0.1), 32.5 + k * 0.6, 0.18)  # 警示貝殼嗶嗶
add(SFX, sweep(60, 84, 0.3, "sq", 0.2), 33.0, 1)                                    # 投影出現
add(SFX, chime([67, 71, 74, 79, 83], 0.07, 1.0), 40.5, 0.6)                          # 任務開始
add(SFX, sweep(72, 96, 0.5, "sin", 0.25), 43, 1)                                    # 信標
add(SFX, whoosh(1.0, 300, 4000), 49.6, 0.7); add(SFX, whoosh(1.2, 300, 4000), 52, 0.5)
add(SFX, whoosh(1.5, 150, 1200), 55.2, 0.6)                                          # 鯊魚衝來
add(SFX, sweep(72, 96, 1.5, "sin", 0.15), 57.0, 1)                                  # 畫光圈
add(SFX, bloop(72), 58.5, 1.0); add(SFX, chime([79, 84], 0.05, 0.6), 58.6, 0.5)
add(SFX, boing(), 60.8, 0.9); add(SFX, boing(), 61.5, 0.7)
add(SFX, whoosh(0.7, 200, 2500), 64.8, 0.8)                                          # 甩尾
add(SFX, buzz(0.5), 66.0, 1.0)
add(SFX, whoosh(3.0, 300, 3000), 65.3, 0.5)                                          # 翻滾
add(SFX, chime([72, 79, 84], 0.09, 0.8), 71.5, 0.5)                                  # 新目標
for k in range(3): add(SFX, sweep(60, 64, 0.25, "sq", 0.15), 77 + k * 0.9, 1)        # 轉錯
add(SFX, buzz(0.6), 80.6, 1.0)
for k, m in enumerate([55, 62, 69]): add(SFX, marimba(m, 1.0), [83.5, 84.8, 86.1][k], 0.8); add(SFX, sweep(60, 67, 0.2, "sq", 0.12), [83.5, 84.8, 86.1][k] - 0.4, 1)
add(SFX, chime([72, 76, 79, 84], 0.08, 1.0), 86.3, 0.5)
add(SFX, chime([84, 88, 91, 96], 0.06, 1.2), 103.0, 0.5)
add(SFX, sweep(48, 72, 3.2, "sin", 0.2), 104.3, 1)                                  # 蓄力
add(SFX, boom(), 107.6, 1.0); add(SFX, whoosh(3.0, 100, 2000), 107.7, 0.7)
add(SFX, chime([76, 79, 84, 88, 91], 0.06, 1.0), 115.0, 0.4)
add(SFX, alarm(1.6), 120.2, 0.5)
add(SFX, sweep(60, 96, 2.4, "sin", 0.12), 129, 1)                                   # 掃描
add(SFX, chime([79, 83, 86], 0.08, 0.8), 132.0, 0.5)
for i, (a, ti, th, te) in enumerate(R3):
    for k in ([0] if i == 0 else [0, 1] if i == 1 else [0, 1, 2]):
        add(SFX, sweep(55, 60, ti * 0.9, "sq", 0.06), a + k * 0.15, 1)              # 鉸鏈慢慢打開
    add(SFX, sweep(72, 40, 0.9, "sin", 0.3), a + ti, 1)                              # 子彈時間：音高下沉
    add(SFX, sweep(40, 60, 0.6, "sin", 0.15), a + ti + th, 1)
    add(SFX, tom(55) * 0.6, a + ti + th + te - 0.2, 1); add(SFX, chime([84, 91], 0.05, 0.5), a + ti + th + te - 0.1, 0.5)  # 地板卡榫
add(SFX, chime([72, 76, 79, 84, 88, 91], 0.07, 1.2), 175.6, 0.6)
add(SFX, whoosh(1.5, 300, 5000), 179.3, 0.8); add(SFX, tom(36), 179.9, 0.8); add(SFX, whoosh(1.0, 100, 800), 179.6, 0.6)
add(SFX, splash(1.2), 185.0, 0.9); add(SFX, chime([72, 79, 84, 91], 0.08, 1.2), 185.8, 0.6)
add(SFX, sweep(70, 76, 1.0, "sin", 0.15), 187.3, 1); add(SFX, bloop(67), 188.7, 1)
# 海浪＋風（185 之後）：安全區跟著呼吸起伏
x = np.arange(int(60.5 * SR)) / SR + 185
wav_env = 0.35 + 0.25 * np.sin(2 * np.pi * x / 7.0)
for (a, ti, th, te) in R4:
    m = (x >= a) & (x < a + ti); wav_env[m] = 0.3 + 0.5 * ((x[m] - a) / ti)
    m = (x >= a + ti) & (x < a + ti + te); wav_env[m] = 0.8 - 0.55 * ((x[m] - a - ti) / te)
add(SFX, lp(noise(60.5), 900) * wav_env * 0.45, 185, 1, pan=-0.2)
add(SFX, bp(noise(60.5), 300, 2500) * (0.08 + 0.06 * np.sin(2 * np.pi * x / 11)), 185, 1, pan=0.3)
add(SFX, chime([72, 77, 81, 84, 89], 0.1, 1.5), 231.9, 0.7)                          # 存檔
add(SFX, splash(0.8), 240.3, 0.5); add(SFX, tom(60) * 0.5, 242.3, 1); add(SFX, chime([96, 100], 0.05, 0.4), 242.4, 0.6); add(SFX, splash(0.8), 244.0, 0.4)

# ── 配音 ──
meta = json.load(open("vo/meta.json"))
vo_on = np.zeros(N)
for (i, spk, t, *_rest) in L:
    if i not in meta: continue
    with wave.open(f"vo/{i}.wav") as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
    add(VOX, a, t, 1.0 if spk != "sys" else 0.85, pan={"duck": 0.15, "awa": -0.15, "sys": 0}[spk])
    j0, j1 = int((t - 0.1) * SR), int((t + len(a) / SR + 0.2) * SR); vo_on[max(0, j0):min(N, j1)] = 1
# 有人說話時音樂壓低
k = int(0.15 * SR); duck = 1 - 0.55 * np.convolve(vo_on, np.ones(k) / k, mode="same")
mix = MUS * duck[:, None] * 0.8 + SFX * 0.75 + VOX * 1.1
mix /= max(1e-9, np.abs(mix).max() / 0.89)
with wave.open("mix.wav", "w") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mix.wav", round(DUR, 1), "s")
