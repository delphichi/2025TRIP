# 〈運動呼吸 EP05 彩色貝殼溜滑梯〉配樂＋音效（2026-11-20），讀 完成檔/運動呼吸/EP05-彩色貝殼溜滑梯/timeline.json（影片頁 window.EXPORT）對拍。
# 60 BPM：每段 10 拍＝吸 4（和弦 A、旋律往上）＋吐 6（和弦 B、旋律往下）。招牌呼吸聲每口都放。
# 音效只放看得到的：滑梯水流、吃到同色貝殼啵、別色被推開輕碰、穿過拱門閃光、轉彎咻、陡坡風、吐貝殼疊塔（每顆一聲、越疊越高音）、終點彩色泡泡。原創旋律。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR, sig_in, sig_out
import json
rng = np.random.default_rng(24)
D = json.load(open(f"{A}/完成檔/運動呼吸/EP05-彩色貝殼溜滑梯/timeline.json")); TT = D['T']
B0, SEGL, N = TT['B0'], TT['SEG'], TT['N']; TW, SP, RS = TT['TW'], TT['SP'], TT['RS']; CA = TT['CA']; TOTAL = TT['TOTAL']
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
def blip(f, d=0.07):
    t = tt_(d); return (np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.003) * np.clip((d - t) / 0.02, 0, 1)).astype(np.float32)
def wind(d):
    t = tt_(d); nz = rng.standard_normal(len(t)).astype(np.float32); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.2
    return ((_lp(nz, 1100) - _lp(nz, 250)) * env * 2.2).astype(np.float32)
def swoosh(d=0.8):
    t = tt_(d); nz = rng.standard_normal(len(t)).astype(np.float32); env = np.sin(np.pi * t / d) ** 2
    return ((_lp(nz, 3500) - _lp(nz, 700)) * env * 1.4).astype(np.float32)
def pop(f):
    d = 0.12; t = tt_(d); ff = f * (1 + 0.8 * t / d); return (np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.sin(np.pi * t / d) ** 0.6).astype(np.float32)
def tap():
    t = tt_(0.12); nz = _lp(rng.standard_normal(len(t)).astype(np.float32), 1500); return (nz * np.exp(-t / 0.02)).astype(np.float32)
def clack(f):
    t = tt_(0.25); x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.05) + 0.5 * np.sin(2 * np.pi * 2.7 * f * t) * np.exp(-t / 0.03)
    nz = rng.standard_normal(len(t)).astype(np.float32) * np.exp(-t / 0.01) * 0.4; return (x + nz).astype(np.float32)
def shimmer(d=1.2):
    t = tt_(d); x = np.zeros_like(t)
    for i in range(6): f = 1200 * 2 ** (i / 4); x += np.sin(2 * np.pi * f * t + i) * np.exp(-((t - i * 0.12) / 0.15) ** 2)
    return (x * 0.5 + sparkle(d, 10, 2000, 4500)[:len(t)]).astype(np.float32)
# ── 環境：潟湖輕浪（一直看得到）＋滑梯水流（溜的時候）──
wv = _lp(rng.standard_normal(n).astype(np.float32), 900); wv /= np.abs(wv).max()
wv *= (0.55 + 0.45 * np.sin(2 * np.pi * t_all / 4.3) ** 2) * np.clip((TOTAL - 0.5 - t_all) / 1.5, 0, 1)
L += wv * 0.035; R += np.roll(wv, 1700) * 0.035
fl = rng.standard_normal(n).astype(np.float32); fl = _lp(fl, 3000) - _lp(fl, 500); fl /= np.abs(fl).max()
fl *= np.clip((t_all - B0 + 0.5) / 0.8, 0, 1) * np.clip((TW + 1.5 - t_all) / 1.0, 0, 1) * (0.8 + 0.2 * np.sin(2 * np.pi * t_all / 2.3))
L += fl * 0.045; R += np.roll(fl, 900) * 0.045
CH = {"Fmaj7": "F3 A3 C4 E4", "Em7": "E3 G3 B3 D4", "Dm7": "D3 F3 A3 C4", "Cmaj7": "C3 E3 G3 B3", "G6": "G2 B2 D3 E3", "Am7": "A2 C3 E3 G3"}
RT = {"Fmaj7": "F2", "Em7": "E2", "Dm7": "D2", "Cmaj7": "C2", "G6": "G1", "Am7": "A1"}
def chord(name, at, d, amp=0.1):
    put(pad([nf(s) for s in CH[name].split()], d + 0.8), at, amp, 0.5, 0.35); put(bass(nf(RT[name]), d), at, 0.18, 0.5, 0.05)
PAIRS = [("Fmaj7", "Cmaj7"), ("Dm7", "Am7"), ("Fmaj7", "G6"), ("Am7", "Em7"), ("Fmaj7", "Cmaj7"), ("Dm7", "G6"), ("Fmaj7", "Cmaj7"), ("Dm7", "Am7"), ("Fmaj7", "Cmaj7")]
PENT = "C4 D4 E4 G4 A4 C5 D5 E5 G5 A5 C6 D6 E6 G6".split()
chord("Fmaj7", 0.2, B0 - 0.2, 0.08)
for i, s in enumerate(["C5", "E5", "G5", "A5", "G5"]): put(kalimba(nf(s), 2.0, 0.7), 0.6 + i * 0.6, 0.12, 0.4 + 0.05 * i, 0.4)
for ph in D['phases']:
    k, io, t0, t1, mv = ph['k'], ph['io'], ph['t0'], ph['t1'], ph['move']; du = t1 - t0
    ca, cb = PAIRS[k]; chord(cb if io else ca, t0, du)
    lift = [0, 1, 2, 3, 4, 4, 3, 5, 4][k]
    if not io:
        for i, s in enumerate(PENT[lift:lift + 4]): put(kalimba(nf(s), 1.8, 0.8), t0 + i, 0.14, 0.42 + 0.05 * i, 0.35)
        put(sig_in(du), t0, 0.2, 0.5, 0.25)
    else:
        notes = [PENT[lift + 6], PENT[lift + 5], PENT[lift + 4], PENT[lift + 3], PENT[lift + 2], PENT[lift + 1], PENT[lift], PENT[max(0, lift - 1)]][:int(du)]
        for i, s in enumerate(notes): put(kalimba(nf(s), 2.2, 0.75), t0 + i, 0.13, 0.62 - 0.05 * i, 0.4)
        put(sig_out(du, seed=11 + k), t0, 0.2, 0.5, 0.25)
    for beat in range(int(du)):
        tb = t0 + beat
        if beat % 2 == 0: put(kick(), tb, 0.22 if mv != 'push' else 0.12, 0.5, 0.02)
        put(shaker(), tb + 0.5, 0.035, 0.6, 0.05)
    if mv in ('L', 'R'): put(swoosh(1.0), t0 + 1.0, 0.16, 0.25 if mv == 'L' else 0.75, 0.2)
    if mv == 'drop': put(wind(2.6), t0 + 0.3, 0.18, 0.5, 0.2)
    if mv == 'slide': put(whoosh(1.6), t0, 0.28, 0.5, 0.15); put(wind(5.0), t0 + 0.4, 0.22, 0.5, 0.2)
# 吃到同色貝殼：啵（音高往上繞）；被推開：輕碰
PF = [nf(s) * 2 for s in "C5 D5 E5 G5 A5".split()]
for i, tc in enumerate(D['eat']): put(pop(PF[i % 5]), tc, 0.07, 0.35 + 0.3 * ((i * 7) % 3) / 2, 0.2)
for tc in D['push']: put(tap(), tc, 0.06, 0.3 + 0.4 * rng.random(), 0.1)
# 穿過珊瑚拱門：一串閃光
for ta in D['archT']: put(shimmer(1.2), ta - 0.1, 0.3, 0.5, 0.5); put(blip(1760, 0.1), ta, 0.12, 0.5, 0.2)
# 吐貝殼疊塔：每顆落地一聲，越疊越高音
for i, tl in enumerate(D['land']): put(clack(500 * 2 ** (i / len(D['land']) * 1.5)), tl, 0.07, 0.45 + 0.1 * (i % 2), 0.15)
# 結算
put(sparkle(1.4, 18), RS + 0.2, 0.45, 0.5, 0.5)
for i in range(16): put(bloop(), RS + 0.2 + rng.random() * 2.0, 0.05, 0.2 + 0.6 * rng.random(), 0.3)
chord("Cmaj7", RS, 4.0, 0.12)
for i, s in enumerate(["C5", "E5", "G5", "C6", "E6", "G6"]): put(kalimba(nf(s), 2.4, 1.0), RS + 0.2 + i * 0.13, 0.18, 0.3 + 0.08 * i, 0.4)
for s in ["C3", "G3", "E4", "B4", "D5", "G5"]: put(kalimba(nf(s), 3.2, 0.7), CA + 0.05, 0.1, 0.5, 0.5)
chord("Cmaj7", CA, TOTAL - CA, 0.08)
ir_n = int(1.8 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.55); ir = _lp(ir, 4500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
fade = np.clip((TOTAL + 0.3 - t_all) / 1.2, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 450)) * fade], 1); st *= 0.85 / np.abs(st).max()
O = f"{A}/完成檔/運動呼吸/EP05-彩色貝殼溜滑梯"; out = f"{O}/配樂-彩色貝殼溜滑梯.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 1), "秒")
