# 〈港口微風〉原創旋律（2026-11-17）＋每小節倒過來＋Afrobeats。用戶給一張 G 大調譜（Em、C、G、D、Am）只取調性與和弦色彩，旋律全部重寫。
# Afrobeats 鼓組：大鼓 1／2.75／3、拍手在 2、4，木頭邊擊 3-3-2（tresillo），沙鈴 16 分音符帶重音，log drum 跟著和弦根音走。104 BPM。
# 主旋律用馬林巴（Afrobeats 常見的撥奏色），第二輪換鋼琴＋高八度馬林巴。模式：fwd＝正著、bar＝每小節倒（預設）。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR
rng = np.random.default_rng(11)
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else 0); return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
def env(m, a, d): tt = np.arange(m) / SR; return tt, np.minimum(1, tt / a) * np.exp(-tt / d)
def marimba(f, dur, vel=1.0):
    m = int(dur * SR); tt = np.arange(m) / SR
    x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.55) + 0.3 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt / 0.08) + 0.1 * np.sin(2 * np.pi * 10 * f * tt) * np.exp(-tt / 0.02)
    return (x * np.minimum(1, tt / 0.003) * np.clip((dur - tt) / 0.15, 0, 1) * vel).astype(np.float32)
def piano(f, dur=1.5, vel=0.7):
    m = int(dur * SR); tt = np.arange(m) / SR; x = np.zeros(m)
    for h in range(1, 8):
        fh = f * h * math.sqrt(1 + 0.0004 * h * h); dec = 1.6 / (1 + 0.45 * h)
        x += (0.55 ** (h - 1)) * np.sin(2 * np.pi * fh * tt + h) * (0.7 * np.exp(-tt / dec) + 0.3 * np.exp(-tt / (dec * 5)))
    x = x * np.minimum(1, tt / 0.004) * np.clip((dur - tt) / 0.2, 0, 1)
    return (_lp(x.astype(np.float32), 1800 + 2500 * vel) * vel).astype(np.float32)
def kick():
    m = int(0.32 * SR); tt = np.arange(m) / SR; f = 50 + 90 * np.exp(-tt / 0.025)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.14)).astype(np.float32)
def clap():
    m = int(0.2 * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    e = sum(np.exp(-np.maximum(0, tt - o) / 0.008) * (tt >= o) for o in (0, 0.011, 0.022)) + np.exp(-tt / 0.07) * 0.6
    return ((_lp(nz, 6000) - _lp(nz, 1000)) * e).astype(np.float32)
def rimwood():
    m = int(0.05 * SR); tt = np.arange(m) / SR
    return ((np.sin(2 * np.pi * 1900 * tt) * 0.5 + np.sin(2 * np.pi * 950 * tt)) * np.exp(-tt / 0.01)).astype(np.float32)
def shaker():
    m = int(0.07 * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return ((nz - _lp(nz, 6000)) * np.sin(np.pi * tt / 0.07) ** 2).astype(np.float32)
def conga(f):
    m = int(0.25 * SR); tt = np.arange(m) / SR; ff = f * (1 + 0.3 * np.exp(-tt / 0.01))
    return (np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-tt / 0.09)).astype(np.float32)
def logdrum(f, dur):
    m = int(dur * SR); tt = np.arange(m) / SR; ff = f * (1 + 0.6 * np.exp(-tt / 0.03))   # 往下滑的木鼓低音
    x = np.sin(2 * np.pi * np.cumsum(ff) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(ff) / SR)
    return _lp((x * np.minimum(1, tt / 0.004) * np.exp(-tt / 0.35) * np.clip((dur - tt) / 0.05, 0, 1)).astype(np.float32), 700)
# 原創旋律（G 大調），一句兩小節 4/4；附點八分（.75）做出 3-3-2 的律動
P1 = [("B4", .75), ("B4", .75), ("G4", .5), ("A4", .5), ("B4", .5), ("D5", 1), ("E5", .75), ("D5", .75), ("B4", .5), ("A4", 2)]
P2 = [("B4", .75), ("B4", .75), ("G4", .5), ("A4", .5), ("B4", .5), ("G4", 1), ("F#4", .75), ("A4", .75), ("G4", .5), ("E4", 2)]
P3 = [("E5", .5), ("E5", .5), ("E5", .5), ("D5", .5), ("E5", .75), ("G5", .75), ("E5", .5), ("D5", .75), ("B4", .75), ("D5", .5), ("E5", 2)]
P4 = [("C5", .5), ("C5", .5), ("C5", .5), ("B4", .5), ("A4", .75), ("B4", .75), ("C5", .5), ("D5", .75), ("C5", .75), ("B4", .5), ("A4", 2)]
P5 = [("G5", 1), ("F#5", .5), ("E5", .5), ("D5", .75), ("E5", .75), ("D5", .5), ("B4", .75), ("A4", .75), ("B4", .5), ("D5", 2)]
P6 = [("G5", 1), ("F#5", .5), ("E5", .5), ("D5", .75), ("E5", .75), ("G5", .5), ("F#5", .75), ("E5", .75), ("D5", .5), ("E5", 2)]
P8 = [("C5", .75), ("B4", .75), ("A4", .5), ("B4", .5), ("D5", .5), ("E5", 1), ("D5", .75), ("B4", .75), ("A4", .5), ("G4", 2)]
FWD = [P1, P2, P3, P4, P5, P6, P1, P8]
BCH = [("Em", "C"), ("G", "D"), ("Em", "C"), ("Am", "D"), ("G", "D"), ("Em", "C"), ("Em", "C"), ("Am", "G")]   # 每小節一個和弦
for p in FWD: assert abs(sum(d for _, d in p) - 8) < 1e-9, p
def bars(ph):
    out, cur, b = [], [], 0
    for nd in ph:
        cur.append(nd); b += nd[1]
        if abs(b / 4 - round(b / 4)) < 1e-9: out.append(cur); cur = []
    return out
MODE = sys.argv[1] if len(sys.argv) > 1 else "bar"
PHR = FWD if MODE == "fwd" else [[nd for bar in bars(ph) for nd in bar[::-1]] for ph in FWD]
CHORD = {"Em": "E3 G3 B3 D4", "C": "E3 G3 C4 B3", "G": "D3 G3 B3 F#4", "D": "D3 F#3 A3 E4", "Am": "E3 A3 C4 G4"}
ROOT = {"Em": "E2", "C": "C2", "G": "G1", "D": "D2", "Am": "A1"}
BPM = 104; beat = 60 / BPM; LOOPS = 2; INTRO = 8; mel_b = 8 * len(PHR) * LOOPS; TOTAL_B = INTRO + mel_b + 8
dur = TOTAL_B * beat + 2.0; n = int(dur * SR)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.2):
    i0 = int(at * SR)
    if i0 >= n: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
T = lambda b: 0.2 + b * beat
bar_chords = ["Em", "C"] + [c for _ in range(LOOPS) for pair in BCH for c in pair] + ["G", "G"]
for bi, c in enumerate(bar_chords):
    b0 = bi * 4; last = bi == len(bar_chords) - 1
    for s in range(16):
        b = b0 + s / 4
        if last and s > 0: break
        if s in (0, 7, 8): put(kick(), T(b), 0.5, 0.5, 0.02)                       # 大鼓 1、2.75、3
        if s in (4, 12) and bi >= 1: put(clap(), T(b), 0.22, 0.48, 0.15)             # 拍手 2、4
        if s in (0, 3, 6, 8, 11, 14): put(rimwood(), T(b), 0.07, 0.35, 0.1)         # 3-3-2
        put(shaker(), T(b) + rng.normal(0, 0.004), 0.035 if s % 2 else 0.055, 0.66, 0.05)
        if s in (2, 10, 13) and bi >= 2: put(conga(240 if s != 13 else 180), T(b), 0.12, 0.6, 0.1)
    # log drum：根音在 1、2.5、3.75，跳到五度
    r = nf(ROOT[c])
    for off, mult in ((0, 1), (1.5, 1), (2.75, 1.5), (3.5, 1)): put(logdrum(r * mult, 0.5 * beat * 2), T(b0 + off), 0.32, 0.5, 0.02)
    if bi >= 1 and not last:   # 鋼琴和弦：切分落在 & 上
        for off in (0.5, 1.5, 2.5, 3.25):
            for q, s in enumerate(CHORD[c].split()): put(piano(nf(s), 0.45, 0.5), T(b0 + off) + q * 0.005, 0.04, 0.4, 0.25)
b = INTRO
for lp in range(LOOPS):
    for ph in PHR:
        for s, d in ph:
            if lp == 0: put(marimba(nf(s), d * beat + 0.6, 0.9), T(b), 0.2, 0.58, 0.3)
            else: put(piano(nf(s), d * beat + 0.8, 0.75), T(b), 0.17, 0.55, 0.3); put(marimba(nf(s) * 2, d * beat + 0.4, 0.7), T(b), 0.07, 0.65, 0.3)
            b += d
end = INTRO + mel_b
for q, s in enumerate(["G2", "D3", "G3", "B3", "D4", "G4", "B4"]): put(piano(nf(s), 3.0, 0.75), T(end) + q * 0.03, 0.07, 0.5, 0.45)
ir_n = int(1.4 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.4); ir = _lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.28
t = np.arange(n) / SR; fade = np.minimum(1, t / 0.3) * np.clip((dur - t) / 1.5, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max()
out = f"{A}/完成檔/music/港口微風-原創-{'正著' if MODE == 'fwd' else '倒過來'}-Afrobeats{'-每小節倒' if MODE != 'fwd' else ''}.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
J = {"E4": "6.", "F#4": "7.", "G4": "1", "A4": "2", "B4": "3", "C5": "4", "D5": "5", "E5": "6", "F#5": "7", "G5": "i"}
for ph in PHR: print(" ".join(J[x] + ("—" if d >= 2 else "-" if d >= 1 else "." if d == .75 else "") for x, d in ph))
print(out, round(dur, 1), "秒")
