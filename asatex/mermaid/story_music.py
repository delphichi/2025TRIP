# 〈Awaluz7 與美人魚〉配樂（2026-11-28）：時間跟 story.html 的 SC/CUES 一樣
# S1 水下（悶住的和弦＋泡泡）→ S2 追（撥弦脈動＋水面）→ S3 上岸（海浪、變身琶音閃光、走路輕節奏）→ S4 繞圈（風聲＋節奏）→ S5 夕陽（鋼琴旋律、海鷗、潛水噗通）→ 片尾大和弦
import os, sys, math, wave, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, lfilter
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, f"{A}/music")
from roam_taipei_bookends_music import piano, glass, kick, snare, hat, bass, nf, _lp, rng, SR
OFF = 6.0   # 11/28 加 6 秒片頭（股票大跌 → 手機蓋上），故事整段往後 6 秒
TOT = 47.0 + OFF; n = int((TOT + 2) * SR); L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=.5, wet=.25, absolute=False):
    i0 = int((at + (0 if absolute else OFF)) * SR)
    if i0 < 0 or i0 >= n: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp; L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x).astype(np.float32)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def env(d, a=.3, r=.6): m = int(d * SR); t = np.arange(m) / SR; return np.minimum(1, t / a) * np.clip((d - t) / r, 0, 1)
def pad(notes, d, lp=2000):
    m = int(d * SR); t = np.arange(m) / SR; x = sum(np.sin(2 * np.pi * nf(s) * t + q) + .3 * np.sin(2 * np.pi * nf(s) * 2.003 * t) for q, s in enumerate(notes)) / len(notes)
    return (_lp(x.astype(np.float32), lp) * env(d, .8, 1.2)).astype(np.float32)
def pluck(f, d=.7):
    m = int(d * SR); t = np.arange(m) / SR; x = sum((.6 ** (h - 1)) * np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3 + h * 2)) for h in range(1, 7)); return (x * np.minimum(1, t / .002)).astype(np.float32)
def bubble():
    d = .12; t = np.arange(int(d * SR)) / SR; f = 500 + 2200 * t / d; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)).astype(np.float32)
def gull():
    d = .5; t = np.arange(int(d * SR)) / SR; f = 1500 - 700 * (t / d) + 120 * np.sin(2 * np.pi * 9 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return (_lp((np.sin(ph) + .5 * np.sin(2 * ph)).astype(np.float32), 4000) * np.sin(np.pi * t / d) ** .6).astype(np.float32)
CH = [["D3", "A3", "D4", "F#4"], ["B2", "F#3", "B3", "D4"], ["G2", "D3", "G3", "B3"], ["A2", "E3", "A3", "C#4"]]
PENT = ["D5", "E5", "F#5", "A5", "B5", "D6"]
# ── 片頭 0–6：緊張的低鳴＋滴答（看盤）→ 3 秒手機蓋上：吐一口氣＋亮音 ──
put(bp(noise(3.2), 50, 180) * env(3.2, .3, .4) * 2.5, 0, .3, .5, .1, True)
for i in range(12): put((np.sin(2 * np.pi * 1800 * np.arange(int(.03 * SR)) / SR) * np.exp(-np.arange(int(.03 * SR)) / SR * 120)).astype(np.float32), .2 + i * .25, .05, .5 + .2 * (i % 2 - .5), .05, True)
put(bp(noise(.25), 200, 2000) * np.exp(-np.arange(int(.25 * SR)) / SR / .05).astype(np.float32), 3.0, .3, .5, .2, True)   # 手機蓋上的「啪」
sys.path.insert(0, f"{A}/sound")
from signature import sig_in, sig_out
put(sig_out(2.4), 3.3, .4, .5, .2, True)
for q, s_ in enumerate(["D5", "F#5", "A5"]): put(glass(nf(s_), 2.4), 3.5 + q * .1, .06, .4 + .1 * q, .6, True)
# ── S1 水下 0–9 ──
for k in range(3): put(pad(CH[k % 4], 3.4, 900), k * 3, .16, .5, .6)
put(bp(noise(9), 80, 500) * env(9, 1, 1), 0, .25, .5, .2)
for i in range(30): put(bubble(), .3 + i * .29 + rng.random() * .2, .05, .2 + .6 * rng.random(), .4)
for i, s in enumerate(["D5", "F#5", "A5", "D6", "A5", "F#5", "E5", "D5"]): put(_lp(pluck(nf(s), 1.2), 1500), 2.8 + i * .55, .06, .4 + .03 * i, .5)
# ── S2 追 9–17：撥弦脈動（100 BPM 八分）＋水面 ──
for k in range(4): put(pad(CH[k], 2.2, 1600), 9 + k * 2, .12, .5, .5)
for i in range(32):
    t = 9 + i * .3; put(pluck(nf(["D4", "A4", "F#4", "A4"][i % 4]), .4), t, .06, .35 + .3 * (i % 2), .3)
    if i % 4 == 0: put(bass(nf(["D2", "B1", "G1", "A1"][(i // 8) % 4]), .5), t, .22, .5, 0)
put(bp(noise(8), 300, 3000) * env(8, 1, 1) * .5, 9, .12, .5, .1)
for i in range(16): put(bubble(), 9.2 + i * .5, .04, .15 + .3 * rng.random(), .3)
# ── S3 上岸 17–28 ──
put(bp(noise(11), 120, 1500) * (.6 + .4 * np.sin(np.arange(int(11 * SR)) / SR * 2 * np.pi / 4.2) ** 2).astype(np.float32) * env(11, .5, .8), 17, .28, .5, .2)
for k in range(5): put(pad(CH[k % 4], 2.4, 2200), 17 + k * 2.2, .11, .5, .5)
# 變身 22.2–23.6：往上的琶音閃光＋亮音
for i, s in enumerate(["D5", "E5", "F#5", "A5", "B5", "D6", "E6", "F#6", "A6", "D7"]): put(glass(nf(s), 2.2), 22.0 + i * .12, .07, .25 + .055 * i, .7)
put(bp(noise(1.6), 3000, 12000) * env(1.6, .6, .8), 21.8, .12, .5, .5)
for q, s in enumerate(["D4", "F#4", "A4", "D5"]): put(piano(nf(s), 3, .8), 23.6 + q * .03, .07, .5, .5)
# 走上沙灘 24.2–28：輕鼓＋沙鈴
for i in range(16):
    t = 24.2 + i * .3
    if i % 4 == 0: put(kick(), t, .3, .5, .02)
    if i % 4 == 2: put(snare(), t, .14, .52, .2)
    put(hat(i % 2 == 1), t, .04, .62, .05)
for i, s in enumerate(["A4", "B4", "D5", "E5", "F#5", "E5", "D5", "B4"]): put(pluck(nf(s), .6), 24.2 + i * .6, .07, .55, .35)
# ── S4 繞圈 28–34.2 ──
u = np.clip((np.arange(int(6.2 * SR)) / SR - .6) / 4.4, 0, 1); put(bp(noise(6.2), 400, 4000) * (np.sin(np.pi * u) ** 1.5).astype(np.float32), 28, .3, .5, .2)
for k in range(3): put(pad(CH[(k + 1) % 4], 2.2, 2200), 28 + k * 2, .1, .5, .5)
for i in range(20):
    t = 28 + i * .3
    if i % 4 == 0: put(kick(), t, .28, .5, .02)
    if i % 4 == 2: put(snare(), t, .13, .52, .2)
    put(hat(i % 2 == 1), t, .035, .62, .05)
for f in (880, 1318.5, 1760): put((np.sin(2 * np.pi * f * np.arange(int(2 * SR)) / SR) * np.exp(-np.arange(int(2 * SR)) / SR * 2.2)).astype(np.float32), 33.0, .07, .6, .5)
# ── S5 夕陽 34.2–43：鋼琴旋律、海鷗、潛水噗通 ──
put(bp(noise(8.8), 120, 1400) * env(8.8, .6, 1), 34.2, .2, .5, .2)
for k in range(4): put(pad(CH[k], 2.3, 1800), 34.2 + k * 2.2, .12, .5, .55)
mel = ["F#5", "A5", "B5", "A5", "F#5", "E5", "D5", "E5", "F#5", "D5"]
for i, s in enumerate(mel): put(piano(nf(s), 1.6, .8), 34.6 + i * .8, .08, .45 + .02 * i, .45)
for t in (35.2, 36.9, 40.3): put(gull(), t, .05, .3 + .2 * rng.random(), .4)
put(bp(noise(1.2), 200, 4000) * np.exp(-np.arange(int(1.2 * SR)) / SR / .35).astype(np.float32), 38.1, .35, .4, .5)   # 噗通
for i in range(10): put(bubble(), 38.3 + i * .12, .05, .35 + .03 * i, .4)
# ── 片尾 43–47 ──
for q, s in enumerate(["D2", "D3", "A3", "D4", "F#4", "A4", "E5"]): put(piano(nf(s), 4.5, .9), 43.05 + q * .03, .07, .5, .55)
put(pad(["D3", "A3", "D4", "F#4", "A4"], 4.2, 2400), 43, .12, .5, .6)
# 殘響＋淡出
ir_n = int(2.0 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / .6); ir = _lp(ir.astype(np.float32), 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * .3
t_ = np.arange(n) / SR; fade = np.clip((TOT - t_) / 1.5, 0, 1) * np.minimum(1, t_ / .3)
# 水下兩段整體悶一點
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 500)) * fade], 1); st *= .88 / np.abs(st).max(); st = st[: int(TOT * SR)]
O = os.path.normpath(f"{A}/../完成檔/mermaid/影片")
with wave.open(f"{O}/_story.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
out = f"{O}/FeelFul-Awaluz7與美人魚-股票大跌片頭-20261128.mp4"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{O}/_silent-story.mp4", "-i", f"{O}/_story.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", out], check=True)
print("→", out)
