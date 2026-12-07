# 〈章魚微型探險・海藻森林〉A 版影片配樂＋音效（2026-11-19），跟 microdive/kelp_video.html 的時間軸對拍。
# 60 BPM（一拍＝一秒）：每口氣 12 拍＝吸 4（Bbmaj7）＋停 2（Am7）＋吐 6（Gm7 → Fmaj7）。原創旋律（跟珊瑚礁不同）：吸 4 音往上、停 1 音、吐 6 音往下。
# 招牌呼吸聲每口都放；音效只放看得到的：按面罩嗶、縮小下滑音＋光點、轉身咻、遙控台滑上來、鎖定嗶、噴射＋泡泡、收碎片叮、衝出海面水花、過關、變大上滑音、碎片彈出、片尾和弦；出水後換成海浪拍打（水面看得到）。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR, sig_in, sig_out
rng = np.random.default_rng(27)
I2, I3, OR, B0, BR, NBR = 1.2, 2.4, 3.4, 5.0, 12, 5
CL = B0 + BR * NBR; EN = CL + 2.5; CA = EN + 4.0; TOTAL = CA + 2.5
TC = [B0 + k * BR + 10.6 for k in range(NBR)]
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
def pad(fs, d, att=1.2):
    t = tt_(d); x = np.zeros_like(t)
    for i, f in enumerate(fs):
        for det in (-0.12, 0.12): x += np.sin(2 * np.pi * (f + det) * t + i) + 0.2 * np.sin(2 * np.pi * 2 * (f + det) * t)
    env = np.minimum(1, t / att) * np.clip((d - t) / 1.0, 0, 1)
    return _lp((x * env / len(fs)).astype(np.float32), 900)
def bass(f, d):
    t = tt_(d); x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return _lp((x * np.minimum(1, t / 0.02) * np.clip((d - t) / 0.3, 0, 1) * np.exp(-t / 2.5)).astype(np.float32), 400)
def kick():
    t = tt_(0.4); f = 42 + 90 * np.exp(-t / 0.03); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18)).astype(np.float32)
def shaker():
    t = tt_(0.08); nz = rng.standard_normal(len(t)).astype(np.float32); return ((nz - _lp(nz, 6000)) * np.exp(-t / 0.02)).astype(np.float32)
def blip(f, d=0.07):
    t = tt_(d); return (np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.003) * np.clip((d - t) / 0.02, 0, 1)).astype(np.float32)
def sweep(f0, f1, d):
    t = tt_(d); f = f0 * (f1 / f0) ** (t / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
    nz = _lp(rng.standard_normal(len(t)).astype(np.float32), 3000) * np.sin(np.pi * t / d) ** 2 * 0.3
    return (x * 0.7 + nz).astype(np.float32)
def whoosh(d=1.4):
    t = tt_(d); nz = rng.standard_normal(len(t)).astype(np.float32); env = np.minimum(1, t / 0.04) * np.exp(-t / 0.45)
    return (_lp(nz, 1400) * env * 1.6).astype(np.float32)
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

# ── 水底環境聲（水在畫面上一直看得到）──
amb = _lp(rng.standard_normal(n).astype(np.float32), 260); amb /= np.abs(amb).max()
t_all = np.arange(n) / SR; amb *= (0.75 + 0.25 * np.sin(2 * np.pi * t_all / 7.3)) * np.clip((CL - t_all) / 0.15, 0, 1)
wv = _lp(rng.standard_normal(n).astype(np.float32), 1800); wv /= np.abs(wv).max(); wv *= (0.35 + 0.65 * np.clip(np.sin(2 * np.pi * t_all / 3.1), 0, 1) ** 2) * np.clip((t_all - CL) / 0.3, 0, 1) * np.clip((CA + 1.5 - t_all) / 1.5, 0, 1)
L += wv * 0.035; R += np.roll(wv, 1300) * 0.035
L += amb * 0.05; R += np.roll(amb, 900) * 0.05

# ── 和弦、旋律（原創）──
CH = {"Bbmaj7": "A#2 D3 F3 A3", "Am7": "A2 C3 E3 G3", "Gm7": "G2 A#2 D3 F3", "Fmaj7": "F3 A3 C4 E4"}
RT = {"Bbmaj7": "A#1", "Am7": "A1", "Gm7": "G1", "Fmaj7": "F2"}
def chord(name, at, d, amp=0.12):
    put(pad([nf(s) for s in CH[name].split()], d + 1.0), at, amp, 0.5, 0.35); put(bass(nf(RT[name]), d), at, 0.22, 0.5, 0.05)
MEL = [("D5 F5 A5 C6", "C6", "A#5 A5 F5 D5 C5 A4"), ("F4 A4 D5 F5", "G5", "F5 D5 C5 A#4 A4 F4"), ("A#4 D5 F5 A5", "A5", "G5 F5 D5 C5 A#4 G4"),
       ("C5 F5 A5 C6", "D6", "C6 A5 G5 F5 D5 C5"), ("F5 A5 C6 D6", "E6", "D6 C6 A5 F5 E5 F5")]
# 開場：按面罩、推進、成形
put(blip(1760), 0.6, 0.35, 0.62, 0.2); put(blip(2200), 0.7, 0.3, 0.62, 0.2)
put(sweep(1800, 260, I3 - I2 + 0.2), I2, 0.25, 0.5, 0.3); put(sparkle(1.2, 14), I2, 0.35, 0.5, 0.5)
put(whoosh(1.0), I3, 0.18, 0.4, 0.2)
put(blip(880), 3.0, 0.15, 0.5, 0.2); put(blip(1320), 3.15, 0.15, 0.5, 0.2); put(blip(1760), 3.3, 0.15, 0.5, 0.2)
chord("Bbmaj7", I2, B0 - I2, 0.09)
for i, s in enumerate(["F5", "C6", "A5", "D6"]): put(kalimba(nf(s), 2.0, 0.7), 3.0 + i * 0.45, 0.12, 0.4 + 0.07 * i, 0.4)
# 五口氣
for k in range(NBR):
    b = B0 + k * BR; vin, vhold, vout = MEL[k]
    chord("Bbmaj7", b, 4); chord("Am7", b + 4, 2); chord("Gm7", b + 6, 3); chord("Fmaj7", b + 9, 3)
    for i, s in enumerate(vin.split()): put(kalimba(nf(s), 2.0, 0.8), b + i, 0.16, 0.42 + 0.05 * i, 0.35)
    put(kalimba(nf(vhold), 2.6, 0.6), b + 4, 0.13, 0.55, 0.45)
    soft = 0.75 if k == 4 else 1.0
    for i, s in enumerate(vout.split()): put(kalimba(nf(s), 2.2, 0.75), b + 6 + i, 0.15 * soft, 0.62 - 0.05 * i, 0.4)
    # 輕鼓：每拍 1／3 小鼓、反拍沙鈴
    for beat in range(12):
        if beat in (0, 6): put(kick(), b + beat, 0.32, 0.5, 0.02)
        elif beat in (3, 9): put(kick(), b + beat, 0.16, 0.5, 0.02)
        put(shaker(), b + beat + 0.5, 0.05, 0.6, 0.05)
    # 招牌呼吸聲
    put(sig_in(4.0), b, 0.2, 0.5, 0.25); put(sig_out(6.0, seed=11 + k), b + 6, 0.2, 0.5, 0.25)
    # 音效：鎖定嗶、噴射＋泡泡、收珍珠叮
    put(blip(1320), b + 4.05, 0.18, 0.6, 0.15); put(blip(1760), b + 4.18, 0.15, 0.6, 0.15)
    put(whoosh(1.6 if k != 4 else 2.2), b + 6, 0.32 * soft, 0.5, 0.15)
    for i in range(14): put(bloop(), b + 6 + rng.random() * 1.8, 0.05, 0.3 + 0.4 * rng.random(), 0.2)
    put(bell(nf("F6")), TC[k], 0.16, 0.5, 0.4); put(bell(nf("C7")), TC[k] + 0.08, 0.1, 0.55, 0.4)
# 衝出海面水花、過關、變大、碎片、片尾
spl = _lp(rng.standard_normal(int(0.9 * SR)).astype(np.float32), 5000) * np.exp(-np.arange(int(0.9 * SR)) / SR / 0.22); put(spl, CL, 0.45, 0.5, 0.2)
for i in range(10): put(bloop(), CL + 0.1 + rng.random() * 0.8, 0.05, 0.3 + 0.4 * rng.random(), 0.2)
for i, s_ in enumerate(["F5", "A5", "C6", "F6"]): put(kalimba(nf(s_), 2.4, 1.0), CL + 0.4 + i * 0.12, 0.2, 0.4 + 0.07 * i, 0.4)
chord("Fmaj7", CL + 0.4, EN - CL + 0.2, 0.12); put(sparkle(1.0, 12), CL + 0.5, 0.4, 0.5, 0.5)
put(sweep(260, 1600, 1.6), EN + 0.3, 0.2, 0.5, 0.3); put(sparkle(1.6, 14, 1500, 3200), EN + 0.3, 0.3, 0.6, 0.5)
chord("Bbmaj7", EN + 0.3, 2.0, 0.09); chord("Fmaj7", EN + 2.3, 1.7, 0.09)
for i in range(5): put(bell(nf(["F6", "G6", "A6", "C7", "D7"][i]), 0.8), EN + 1.6 + i * 0.3, 0.09, 0.3 + 0.1 * i, 0.4)
for s_ in ["F2", "C3", "A3", "E4", "G4", "C5"]: put(kalimba(nf(s_), 3.0, 0.7), CA + 0.05, 0.1, 0.5, 0.5)
ir_n = int(1.8 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.55); ir = _lp(ir, 4500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.32
fade = np.clip((TOTAL + 0.3 - t_all) / 1.2, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 450)) * fade], 1); st *= 0.85 / np.abs(st).max()
O = f"{A}/完成檔/microdive/A-海藻森林"; os.makedirs(O, exist_ok=True); out = f"{O}/配樂-章魚微型探險-海藻森林.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 1), "秒")
