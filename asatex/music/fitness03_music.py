# 〈運動呼吸 EP03 海底躲避・間歇呼吸〉配樂＋音效（2026-11-20），跟 fitness/dodge_video.html 的時間軸對拍。
# 每關 32 秒：恢復 20（60 BPM 慢、吸4吐6×2、踏步聲）→ 看時機 2（滴答＋上升音、輕吸）→ 衝刺 10（120 BPM 鼓組＋貝斯、吐2吸2 從吐開始、快跑腳步）。
# 招牌呼吸聲每一口都放；音效只放看得到的：河豚消氣、蚌殼開合、錨鏈、泡泡、終點彩色泡泡。原創旋律。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR, sig_in, sig_out
rng = np.random.default_rng(23)
B0, REP, N, REC, HOLD, DASH = 5.0, 32.0, 5, 20.0, 2.0, 10.0; CL = B0 + REP * N; CA = CL + 6; TOTAL = CA + 3.5
n = int((TOTAL + 0.5) * SR); L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.2):
    i0 = int(at * SR)
    if i0 >= n or i0 < 0: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else 0); return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
def tt_(d): return np.arange(int(d * SR)) / SR
def kalimba(f, d=2.0, vel=1.0):
    t = tt_(d); x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.9) + 0.3 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.08) + 0.12 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.4)
    return (x * np.minimum(1, t / 0.003) * np.clip((d - t) / 0.2, 0, 1) * vel).astype(np.float32)
def pad(fs, d, att=0.8):
    t = tt_(d); x = np.zeros_like(t)
    for i, f in enumerate(fs):
        for det in (-0.12, 0.12): x += np.sin(2 * np.pi * (f + det) * t + i) + 0.2 * np.sin(2 * np.pi * 2 * (f + det) * t)
    env = np.minimum(1, t / att) * np.clip((d - t) / 0.8, 0, 1)
    return _lp((x * env / len(fs)).astype(np.float32), 1000)
def bass(f, d):
    t = tt_(d); x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return _lp((x * np.minimum(1, t / 0.02) * np.clip((d - t) / 0.3, 0, 1) * np.exp(-t / 2.0)).astype(np.float32), 400)
def kick():
    t = tt_(0.4); f = 42 + 90 * np.exp(-t / 0.03); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18)).astype(np.float32)
def snap():
    t = tt_(0.15); nz = rng.standard_normal(len(t)).astype(np.float32); return ((nz - _lp(nz, 1800)) * np.exp(-t / 0.04) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05)).astype(np.float32)
def shaker():
    t = tt_(0.08); nz = rng.standard_normal(len(t)).astype(np.float32); return ((nz - _lp(nz, 6000)) * np.exp(-t / 0.02)).astype(np.float32)
def whoosh(d=1.6):
    t = tt_(d); nz = rng.standard_normal(len(t)).astype(np.float32); env = np.minimum(1, t / 0.04) * np.exp(-t / 0.5)
    return (_lp(nz, 1600) * env * 1.6).astype(np.float32)
def bloop():
    d = 0.09 + rng.random() * 0.06; t = tt_(d); f0 = 500 + rng.random() * 700; f = f0 * (1 + 1.6 * t / d)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d)).astype(np.float32)
def bell(f, d=1.6):
    t = tt_(d); x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.6) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.25) + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.1)
    return (x * np.minimum(1, t / 0.002)).astype(np.float32)
def sparkle(d=0.8, n_=10, lo=1800, hi=4200):
    x = np.zeros(int(d * SR), np.float32)
    for i in range(n_):
        b = bell(lo + rng.random() * (hi - lo), 0.5) * 0.3; i0 = int(rng.random() * (d - 0.5) * SR); x[i0:i0 + len(b)] += b[:len(x) - i0]
    return x
def thud():
    t = tt_(0.25); f = 70 + 60 * np.exp(-t / 0.02); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.07)).astype(np.float32)
def splash(d=1.6):
    t = tt_(d); nz = rng.standard_normal(len(t)).astype(np.float32); env = np.minimum(1, t / 0.01) * np.exp(-t / 0.35)
    return ((nz - _lp(nz, 900)) * env * 0.9 + _lp(nz, 900) * env * 0.8).astype(np.float32)
t_all = np.arange(n) / SR
def step(f0=140, amp_n=0.6):
    t = tt_(0.11); f = f0 + 60 * np.exp(-t / 0.01); nz = _lp(rng.standard_normal(len(t)).astype(np.float32), 1800)
    return ((np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + nz * amp_n) * np.exp(-t / 0.03)).astype(np.float32)
def blip(f, d=0.07):
    t = tt_(d); return (np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.003) * np.clip((d - t) / 0.02, 0, 1)).astype(np.float32)
def tick(f=2600):
    t = tt_(0.04); return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.008)).astype(np.float32)
def riser(d):
    t = tt_(d); nz = rng.standard_normal(len(t)).astype(np.float32); f = 300 * (6 ** (t / d)); tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
    return ((_lp(nz, 3000) * 0.5 + tone) * (t / d) ** 2).astype(np.float32)
def hat():
    t = tt_(0.05); nz = rng.standard_normal(len(t)).astype(np.float32); return ((nz - _lp(nz, 7000)) * np.exp(-t / 0.012)).astype(np.float32)
def deflate():
    d = 0.9; t = tt_(d); f = 700 * (0.3 ** (t / d)); nz = _lp(rng.standard_normal(len(t)).astype(np.float32), 2500)
    return ((np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + nz * 0.6) * np.sin(np.pi * t / d) ** 0.5).astype(np.float32)
def clunk():
    t = tt_(0.35); f = 110 + 40 * np.exp(-t / 0.02); return _lp((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09)).astype(np.float32), 900)
def creak(d=0.7):
    t = tt_(d); f = 180 + 60 * np.sin(2 * np.pi * 3 * t); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3
    return _lp((x * np.sin(np.pi * t / d)).astype(np.float32), 1200)
def chain():
    x = np.zeros(int(0.5 * SR), np.float32)
    for i in range(5):
        b = bell(2200 + 900 * rng.random(), 0.25) * 0.4; i0 = int((0.05 + 0.08 * i + 0.02 * rng.random()) * SR); x[i0:i0 + len(b)] += b[:len(x) - i0]
    return x
# ── 水底環境聲 ──
amb = _lp(rng.standard_normal(n).astype(np.float32), 260); amb /= np.abs(amb).max()
amb *= (0.75 + 0.25 * np.sin(2 * np.pi * t_all / 7.3)) * np.clip((TOTAL - 0.5 - t_all) / 1.5, 0, 1)
L += amb * 0.05; R += np.roll(amb, 900) * 0.05
CH = {"Fmaj7": "F3 A3 C4 E4", "Em7": "E3 G3 B3 D4", "Dm7": "D3 F3 A3 C4", "Cmaj7": "C3 E3 G3 B3", "G6": "G2 B2 D3 E3", "Am7": "A2 C3 E3 G3"}
RT = {"Fmaj7": "F2", "Em7": "E2", "Dm7": "D2", "Cmaj7": "C2", "G6": "G1", "Am7": "A1"}
def chord(name, at, d, amp=0.11):
    put(pad([nf(s) for s in CH[name].split()], d + 0.8), at, amp, 0.5, 0.35); put(bass(nf(RT[name]), d), at, 0.2, 0.5, 0.05)
RECM = [("C5 E5 G5 A5", "G5 E5 D5 C5 A4 G4"), ("D5 E5 G5 A5", "A5 G5 E5 D5 C5 A4"), ("E5 G5 A5 C6", "A5 G5 E5 D5 C5 G4"), ("C5 D5 E5 G5", "E5 D5 C5 A4 G4 E4"), ("G5 A5 C6 D6", "C6 A5 G5 E5 D5 C5")]
RIFF = "A4 C5 E5 A5 G5 E5 D5 C5"
# 片頭
chord("Fmaj7", 0.2, B0 - 0.2, 0.08)
for i, s in enumerate(["E5", "G5", "A5", "C6", "A5"]): put(kalimba(nf(s), 2.0, 0.7), 0.6 + i * 0.6, 0.12, 0.4 + 0.05 * i, 0.4)
for k in range(N):
    b = B0 + k * REP; ds = b + REC + HOLD
    # 恢復 20 秒：吸4吐6 × 2
    for c in range(2):
        cb = b + c * 10; vin, vout = RECM[k]
        chord("Fmaj7" if c == 0 else "Am7", cb, 4, 0.1); chord("Dm7", cb + 4, 3, 0.1); chord("Cmaj7" if c == 0 else "G6", cb + 7, 3, 0.1)
        for i, s in enumerate(vin.split()): put(kalimba(nf(s), 1.8, 0.7), cb + i, 0.13, 0.42 + 0.05 * i, 0.35)
        for i, s in enumerate(vout.split()): put(kalimba(nf(s), 2.2, 0.65), cb + 4 + i, 0.12, 0.62 - 0.05 * i, 0.4)
        for beat in range(10):
            if beat in (0, 4): put(kick(), cb + beat, 0.16, 0.5, 0.02)
            put(shaker(), cb + beat + 0.5, 0.035, 0.6, 0.05)
        put(sig_in(4.0), cb, 0.2, 0.5, 0.25); put(sig_out(6.0, seed=11 + 2 * k + c), cb + 4, 0.2, 0.5, 0.25)
    for j in range(int(REC * 1.8)): put(step(130, 0.5), b + j / 1.8, 0.07, 0.44 + 0.12 * (j % 2), 0.05)
    # 會開合的蚌：每次關起來咚一聲（看得到）
    if k in (1, 4):
        for c in range(4): put(clunk(), b + c * 5 + 0.02, 0.18 if k == 4 else 0.13, 0.5, 0.2)
    # 看時機 2 秒：滴答＋上升音＋輕吸
    chord("Em7", b + REC, 2, 0.1); put(blip(988), b + REC + 0.05, 0.14, 0.55, 0.15); put(blip(1319), b + REC + 0.15, 0.12, 0.55, 0.15)
    for i in range(4): put(tick(2600 if i % 2 == 0 else 2000), b + REC + i * 0.5, 0.1, 0.5, 0.1)
    put(riser(HOLD), b + REC, 0.12, 0.5, 0.2); put(sig_in(2.0, seed=7), b + REC, 0.18, 0.5, 0.25)
    # 衝刺 10 秒：120 BPM，吐2吸2 從吐開始
    put(blip(1760, 0.12), ds, 0.2, 0.5, 0.15)
    if k in (0, 3): put(deflate(), ds, 0.3, 0.6 if k == 0 else 0.5, 0.2)
    if k in (1, 4): put(creak(0.7), ds, 0.16, 0.5, 0.2); put(clunk(), ds + 0.6, 0.2, 0.5, 0.2)
    if k == 2: put(chain(), ds, 0.3, 0.4, 0.2); put(chain(), ds + 0.3, 0.3, 0.6, 0.2)
    for c, nm in enumerate(["Am7", "Fmaj7", "G6", "Am7", "Fmaj7"]): chord(nm, ds + c * 2, 2, 0.1)
    for bt in range(20):
        tb = ds + bt * 0.5
        put(kick(), tb, 0.3, 0.5, 0.02)
        if bt % 2 == 1: put(snap(), tb, 0.12, 0.45, 0.12)
        put(hat(), tb + 0.25, 0.05, 0.62, 0.05); put(hat(), tb, 0.03, 0.62, 0.05)
        put(bass(nf(["A1", "A1", "F1", "F1", "G1", "G1", "A1", "A1", "F1", "F1"][bt // 2]) * (2 if bt % 2 else 1), 0.45), tb, 0.16, 0.5, 0.02)
    for i in range(16): put(kalimba(nf(RIFF.split()[i % 8]), 0.8, 0.7), ds + 2 + i * 0.25 if i < 8 else ds + 6 + (i - 8) * 0.25, 0.1, 0.4 + 0.03 * (i % 8), 0.3)
    for j in range(int(DASH * 3.2)): put(step(170, 0.7), ds + j / 3.2, 0.1, 0.42 + 0.16 * (j % 2), 0.05)
    for i in range(10): put(bloop(), ds + rng.random() * DASH, 0.04, 0.3 + 0.4 * rng.random(), 0.2)
    for c in range(5): put((sig_out if c % 2 == 0 else sig_in)(2.0, seed=31 + k * 5 + c), ds + c * 2, 0.17, 0.5, 0.25)
# 終點
put(sparkle(1.4, 18), CL + 0.3, 0.45, 0.5, 0.5)
for i in range(18): put(bloop(), CL + 0.3 + rng.random() * 2.0, 0.06, 0.2 + 0.6 * rng.random(), 0.3)
chord("Cmaj7", CL + 0.1, 3.0, 0.12); chord("Fmaj7", CL + 3.0, 3.0, 0.1)
for i, s in enumerate(["C5", "E5", "G5", "C6", "E6", "G6"]): put(kalimba(nf(s), 2.4, 1.0), CL + 0.3 + i * 0.13, 0.18, 0.3 + 0.08 * i, 0.4)
for i, s in enumerate(["G5", "A5", "C6", "D6", "C6", "A5"]): put(kalimba(nf(s), 2.0, 0.7), CL + 2.2 + i * 0.6, 0.11, 0.5, 0.4)
for s in ["C3", "G3", "E4", "B4", "D5", "G5"]: put(kalimba(nf(s), 3.2, 0.7), CA + 0.05, 0.1, 0.5, 0.5)
chord("Cmaj7", CA, TOTAL - CA, 0.08)
ir_n = int(1.8 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.55); ir = _lp(ir, 4500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
fade = np.clip((TOTAL + 0.3 - t_all) / 1.2, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 450)) * fade], 1); st *= 0.85 / np.abs(st).max()
O = f"{A}/完成檔/運動呼吸/EP03-海底躲避-間歇"; os.makedirs(O, exist_ok=True); out = f"{O}/配樂-海底躲避.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 1), "秒")
