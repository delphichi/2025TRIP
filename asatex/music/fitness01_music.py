# 〈運動呼吸 EP01 深蹲噴射〉配樂＋音效（2026-11-20），跟 fitness/squat_video.html 的時間軸對拍。
# 80 BPM（一拍 0.75 秒）：每下 8 拍＝蹲下吸 4 拍（和弦 A、旋律往上）＋站起吐 4 拍（和弦 B、噴射＋旋律）。
# 越往上升，旋律起音越高、鼓越完整（從海溝深處的安靜 → 接近海面的明亮）。原創旋律。
# 招牌呼吸聲（sound/signature.py）每下都放；音效只放畫面上看得到的：噴射氣泡、落地、收珍珠叮、衝出水面水花、片尾和弦。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR, sig_in, sig_out
rng = np.random.default_rng(20)
B0, REP, N = 5.0, 6.0, 10; CL = B0 + REP * N; CA = CL + 6; TOTAL = CA + 3.5; BT = 0.75; FL = 1.8
TC = [B0 + k * REP + 3 + FL for k in range(N - 1)] + [B0 + 9 * REP + 3 + 1.44]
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

# ── 環境聲：海溝裡低沉水聲（到 CL）→ 海面輕浪（看得到海面才有浪）──
amb = _lp(rng.standard_normal(n).astype(np.float32), 240); amb /= np.abs(amb).max()
amb *= (0.75 + 0.25 * np.sin(2 * np.pi * t_all / 7.3)) * np.clip((CL + 0.3 - t_all) / 0.3, 0, 1)
L += amb * 0.05; R += np.roll(amb, 900) * 0.05
wv = _lp(rng.standard_normal(n).astype(np.float32), 1200); wv /= np.abs(wv).max()
wv *= (0.6 + 0.4 * np.sin(2 * np.pi * t_all / 3.1) ** 2) * np.clip((t_all - CL) / 0.5, 0, 1) * np.clip((TOTAL - 0.5 - t_all) / 1.5, 0, 1)
L += wv * 0.04; R += np.roll(wv, 1500) * 0.04

# ── 和弦、旋律（原創）──
CH = {"Fmaj7": "F3 A3 C4 E4", "Cmaj7": "C3 E3 G3 B3", "Dm7": "D3 F3 A3 C4", "Am7": "A2 C3 E3 G3", "G6": "G2 B2 D3 E3", "Em7": "E3 G3 B3 D4"}
RT = {"Fmaj7": "F2", "Cmaj7": "C2", "Dm7": "D2", "Am7": "A1", "G6": "G1", "Em7": "E2"}
def chord(name, at, d, amp=0.11):
    put(pad([nf(s) for s in CH[name].split()], d + 0.8), at, amp, 0.5, 0.35); put(bass(nf(RT[name]), d), at, 0.2, 0.5, 0.05)
PAIRS = [("Fmaj7", "Cmaj7"), ("Dm7", "Am7"), ("Fmaj7", "G6"), ("Em7", "Am7")]
PENT = "C4 D4 E4 G4 A4 C5 D5 E5 G5 A5 C6 D6 E6 G6".split()
# 片頭
chord("Fmaj7", 0.2, B0 - 0.2, 0.08)
for i, s in enumerate(["C5", "E5", "G5", "A5", "G5"]): put(kalimba(nf(s), 2.0, 0.7), 0.6 + i * 0.6, 0.12, 0.4 + 0.05 * i, 0.4)
put(kick(), B0 - 2 * BT, 0.12, 0.5, 0.02); put(kick(), B0 - BT, 0.16, 0.5, 0.02)
# 十下
for k in range(N):
    b = B0 + k * REP; ca, cb = PAIRS[k % 4]; lift = min(k, 8) // 2  # 越往上起音越高
    chord(ca, b, 3); chord(cb, b + 3, 3)
    up = PENT[lift:lift + 4]; dn = [PENT[lift + 6], PENT[lift + 5], PENT[lift + 4], PENT[lift + 2]]
    for i, s in enumerate(up): put(kalimba(nf(s), 1.8, 0.75), b + i * BT, 0.14, 0.42 + 0.05 * i, 0.35)
    for i, s in enumerate(dn): put(kalimba(nf(s), 1.8, 0.85), b + 3 + i * BT, 0.15, 0.62 - 0.05 * i, 0.4)
    # 鼓：前 2 下只有心跳般的大鼓 → 第 3 下加沙鈴 → 第 6 下加拍手
    for beat in range(8):
        tb = b + beat * BT
        if beat in (0, 4): put(kick(), tb, 0.3, 0.5, 0.02)
        if k >= 2: put(shaker(), tb + BT / 2, 0.045, 0.62, 0.05)
        if k >= 5 and beat in (2, 6): put(snap(), tb, 0.09, 0.45, 0.15)
    # 招牌呼吸聲
    put(sig_in(3.0), b, 0.2, 0.5, 0.25); put(sig_out(3.0, seed=11 + k), b + 3, 0.2, 0.5, 0.25)
    # 噴射＋氣泡、落地、珍珠叮
    put(whoosh(1.6), b + 3, 0.3, 0.5, 0.15)
    for i in range(12): put(bloop(), b + 3 + rng.random() * 1.6, 0.045, 0.3 + 0.4 * rng.random(), 0.2)
    if k < N - 1: put(thud(), TC[k] - 0.02, 0.18, 0.5, 0.05)
    pf = nf(PENT[min(5 + k, 13)]) * 2
    put(bell(pf), TC[k], 0.15, 0.5, 0.4); put(bell(pf * 1.5), TC[k] + 0.08, 0.09, 0.56, 0.4)
# 衝出水面
put(splash(1.8), CL, 0.42, 0.5, 0.2)
for i in range(16): put(bloop(), CL + rng.random() * 0.8, 0.05, 0.3 + 0.4 * rng.random(), 0.2)
put(sparkle(1.2, 14), CL + 0.3, 0.4, 0.5, 0.5)
chord("Cmaj7", CL + 0.1, 3.0, 0.12); chord("Fmaj7", CL + 3.0, 3.0, 0.1)
for i, s in enumerate(["C5", "E5", "G5", "C6", "E6"]): put(kalimba(nf(s), 2.4, 1.0), CL + 0.4 + i * 0.15, 0.18, 0.35 + 0.08 * i, 0.4)
for i, s in enumerate(["G5", "A5", "C6", "A5", "G5", "E5"]): put(kalimba(nf(s), 2.0, 0.7), CL + 2.2 + i * BT, 0.11, 0.5, 0.4)
# 片尾
for s in ["C3", "G3", "E4", "B4", "D5", "G5"]: put(kalimba(nf(s), 3.2, 0.7), CA + 0.05, 0.1, 0.5, 0.5)
chord("Cmaj7", CA, TOTAL - CA, 0.08)
ir_n = int(1.8 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.55); ir = _lp(ir, 4500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.32
fade = np.clip((TOTAL + 0.3 - t_all) / 1.2, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 450)) * fade], 1); st *= 0.85 / np.abs(st).max()
O = f"{A}/完成檔/運動呼吸/EP01-深蹲噴射"; os.makedirs(O, exist_ok=True); out = f"{O}/配樂-深蹲噴射.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 1), "秒")
