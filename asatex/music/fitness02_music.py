# 〈運動呼吸 EP02 跑步跳橋〉配樂＋音效（2026-11-20），跟 fitness/run_video.html 的時間軸對拍。
# 60 BPM 底（一拍 1 秒）：每座橋 12 拍＝吸 4（跑：大鼓＋木板腳步）／停 2（鼓停、鎖定嗶）／吐 6（滑翔：風聲＋旋律往下）。原創旋律。
# 招牌呼吸聲每座橋都放；音效只放看得到的：木板腳步、鎖定、起跳、風、落地、星星、海鷗（看得到才叫）、海浪、終點煙火星星。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR, sig_in, sig_out
rng = np.random.default_rng(21)
B0, REP, N = 5.0, 12.0, 5; CL = B0 + REP * N; CA = CL + 6; TOTAL = CA + 3.5; FLY = 5.2
TL = [B0 + k * REP + 6 + FLY for k in range(N)]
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
def step():
    t = tt_(0.12); f = 160 + 80 * np.exp(-t / 0.01); nz = _lp(rng.standard_normal(len(t)).astype(np.float32), 2500)
    return ((np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.8 + nz * 0.5) * np.exp(-t / 0.03)).astype(np.float32)
def blip(f, d=0.07):
    t = tt_(d); return (np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.003) * np.clip((d - t) / 0.02, 0, 1)).astype(np.float32)
def wind(d):
    t = tt_(d); nz = rng.standard_normal(len(t)).astype(np.float32); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5 * (0.7 + 0.3 * np.sin(2 * np.pi * t / 1.7))
    return ((_lp(nz, 900) - _lp(nz, 250)) * env * 2.2).astype(np.float32)
def gull(f0=1500):
    d = 0.45; t = tt_(d); f = f0 * (1 + 0.35 * np.sin(np.pi * t / d)) * (1 - 0.3 * t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return _lp((x * np.sin(np.pi * t / d) ** 0.7 * (0.6 + 0.4 * np.sin(2 * np.pi * 22 * t))).astype(np.float32), 3500)
# ── 海浪（海一直看得到）──
wv = _lp(rng.standard_normal(n).astype(np.float32), 900); wv /= np.abs(wv).max()
wv *= (0.55 + 0.45 * np.sin(2 * np.pi * t_all / 4.3) ** 2) * np.clip((TOTAL - 0.5 - t_all) / 1.5, 0, 1)
L += wv * 0.05; R += np.roll(wv, 1700) * 0.05
# ── 海鷗：片頭＋第 3 座橋前後（畫面上有海鷗才叫）──
for at in (1.2, 2.9, 28.5, 31.0, 34.6, 38.2, 41.0): put(gull(1400 + 300 * rng.random()), at, 0.07, 0.3 + 0.4 * rng.random(), 0.3)
CH = {"Fmaj7": "F3 A3 C4 E4", "Em7": "E3 G3 B3 D4", "Dm7": "D3 F3 A3 C4", "Cmaj7": "C3 E3 G3 B3", "G6": "G2 B2 D3 E3", "Am7": "A2 C3 E3 G3"}
RT = {"Fmaj7": "F2", "Em7": "E2", "Dm7": "D2", "Cmaj7": "C2", "G6": "G1", "Am7": "A1"}
def chord(name, at, d, amp=0.11):
    put(pad([nf(s) for s in CH[name].split()], d + 0.8), at, amp, 0.5, 0.35); put(bass(nf(RT[name]), d), at, 0.2, 0.5, 0.05)
MEL = [("C5 D5 E5 G5", "A5", "G5 E5 D5 C5 A4 G4"), ("D5 E5 G5 A5", "B5", "A5 G5 E5 D5 B4 A4"), ("E5 G5 A5 C6", "D6", "C6 A5 G5 E5 D5 C5"),
       ("G5 A5 C6 D6", "E6", "D6 C6 A5 G5 E5 D5"), ("A5 C6 D6 E6", "G6", "E6 D6 C6 A5 G5 C5")]
# 片頭
chord("Fmaj7", 0.2, B0 - 0.2, 0.08)
for i, s in enumerate(["G4", "C5", "E5", "G5", "E5"]): put(kalimba(nf(s), 2.0, 0.7), 0.6 + i * 0.6, 0.12, 0.4 + 0.05 * i, 0.4)
put(kick(), B0 - 1, 0.14, 0.5, 0.02)
for k in range(N):
    b = B0 + k * REP; vin, vhold, vout = MEL[k]
    chord("Fmaj7" if k % 2 == 0 else "Dm7", b, 4); chord("Em7", b + 4, 2); chord("Dm7" if k % 2 == 0 else "G6", b + 6, 3); chord("Cmaj7" if k < N - 1 else "Fmaj7", b + 9, 3)
    for i, s in enumerate(vin.split()): put(kalimba(nf(s), 1.8, 0.8), b + i, 0.15, 0.42 + 0.05 * i, 0.35)
    put(kalimba(nf(vhold), 2.6, 0.6), b + 4, 0.13, 0.55, 0.45)
    for i, s in enumerate(vout.split()): put(kalimba(nf(s), 2.2, 0.75), b + 6 + i, 0.14, 0.62 - 0.05 * i, 0.4)
    # 跑：大鼓每拍＋反拍沙鈴＋木板腳步（2.6 步／秒，跟畫面彈跳同步）
    for beat in range(4):
        put(kick(), b + beat, 0.3 if beat % 2 == 0 else 0.2, 0.5, 0.02); put(shaker(), b + beat + 0.5, 0.05, 0.6, 0.05)
        if k >= 2: put(snap(), b + beat + 0.5, 0.06, 0.45, 0.12)
    for j in range(int(4 * 2.6)): put(step(), b + j / 2.6, 0.16, 0.42 + 0.16 * (j % 2), 0.08)
    # 停：鎖定嗶
    put(blip(1320), b + 4.05, 0.18, 0.6, 0.15); put(blip(1760), b + 4.18, 0.15, 0.6, 0.15)
    # 吐：起跳＋風＋滑翔輕鼓（半速）＋落地＋星星
    put(whoosh(1.0), b + 6, 0.25, 0.5, 0.15); put(wind(FLY), b + 6.2, 0.16, 0.5, 0.2)
    for beat in (0, 2, 4): put(kick(), b + 6 + beat, 0.14, 0.5, 0.02)
    put(step(), TL[k] - 0.02, 0.3, 0.5, 0.05); put(thud(), TL[k], 0.16, 0.5, 0.05)
    put(bell(nf(["E6", "G6", "A6", "C6", "E6"][k]) * (2 if k == 3 else 1)), TL[k], 0.15, 0.5, 0.4); put(bell(nf("B6")), TL[k] + 0.08, 0.09, 0.55, 0.4)
    put(sig_in(4.0), b, 0.2, 0.5, 0.25); put(sig_out(6.0, seed=11 + k), b + 6, 0.2, 0.5, 0.25)
# 終點：歡呼和弦＋星星煙火
put(sparkle(1.4, 18), CL + 0.3, 0.45, 0.5, 0.5)
chord("Cmaj7", CL + 0.1, 3.0, 0.12); chord("Fmaj7", CL + 3.0, 3.0, 0.1)
for i, s in enumerate(["C5", "E5", "G5", "C6", "E6", "G6"]): put(kalimba(nf(s), 2.4, 1.0), CL + 0.3 + i * 0.13, 0.18, 0.3 + 0.08 * i, 0.4)
for i, s in enumerate(["G5", "A5", "C6", "D6", "C6", "A5"]): put(kalimba(nf(s), 2.0, 0.7), CL + 2.2 + i * 0.6, 0.11, 0.5, 0.4)
for s in ["C3", "G3", "E4", "B4", "D5", "G5"]: put(kalimba(nf(s), 3.2, 0.7), CA + 0.05, 0.1, 0.5, 0.5)
chord("Cmaj7", CA, TOTAL - CA, 0.08)
ir_n = int(1.8 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.55); ir = _lp(ir, 4500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
fade = np.clip((TOTAL + 0.3 - t_all) / 1.2, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 450)) * fade], 1); st *= 0.85 / np.abs(st).max()
O = f"{A}/完成檔/運動呼吸/EP02-跑步跳橋"; os.makedirs(O, exist_ok=True); out = f"{O}/配樂-跑步跳橋.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 1), "秒")
