# 莫札特〈土耳其進行曲〉（K.331 第三樂章，公有領域）× Afrobeats（2026-11-17 用戶：「土耳其進行曲+Afrobeats+你的創意」）
# 創意：原曲本來就在模仿鄂圖曼軍樂隊的鼓與鈸 → 把軍樂隊換成西非 Afrobeats 樂團（「莫札特的軍樂隊搬到拉哥斯」）。
#   ① 片頭大鍵琴原版（1783 年的聲音）② 鼓進來：卡林巴琴＋馬林巴主旋律 ③ 一問一答：鋼琴問、說話鼓（talking drum，會滑音的西非鼓）答
#   ④ 呼吸空間：卡林巴把主題每小節倒過來、放慢一倍（頻道招牌）⑤ 全員大合奏＋「Ey!」⑥ 大鍵琴收尾、說話鼓最後一聲
# 只照原曲譜自己合成，不用任何錄音。旋律憑記憶寫（前 4 小節最有名的那段），⚠ 請用戶對照原譜。108 BPM，A 小調。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve, lfilter
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR
rng = np.random.default_rng(31)
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else 0); return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
def harpsichord(f, d):
    m = int((d + 0.5) * SR); tt = np.arange(m) / SR; x = np.zeros(m)
    for h in range(1, 14): x += (0.8 ** h) * np.sin(2 * np.pi * f * h * tt + h * 0.7) * np.exp(-tt * (2.5 + 0.6 * h))
    return (_lp(x.astype(np.float32), 7000) * np.minimum(1, tt / 0.001)).astype(np.float32)
def kalimba(f, d):
    m = int((d + 0.7) * SR); tt = np.arange(m) / SR
    x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.6) + 0.35 * np.sin(2 * np.pi * 5.9 * f * tt) * np.exp(-tt / 0.04) + 0.15 * np.sin(2 * np.pi * 2.0 * f * tt) * np.exp(-tt / 0.2)
    return (x * np.minimum(1, tt / 0.002)).astype(np.float32)
def marimba(f, d):
    m = int((d + 0.5) * SR); tt = np.arange(m) / SR
    return ((np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.45) + 0.3 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt / 0.06)) * np.minimum(1, tt / 0.003)).astype(np.float32)
def piano(f, dur=0.5, vel=0.6):
    m = int(dur * SR); tt = np.arange(m) / SR; x = np.zeros(m)
    for h in range(1, 8):
        fh = f * h * math.sqrt(1 + 0.0004 * h * h); dec = 1.4 / (1 + 0.45 * h); x += (0.55 ** (h - 1)) * np.sin(2 * np.pi * fh * tt + h) * np.exp(-tt / dec)
    return (_lp((x * np.minimum(1, tt / 0.003) * np.clip((dur - tt) / 0.08, 0, 1)).astype(np.float32), 2200 + 3000 * vel) * vel).astype(np.float32)
def talking(f0, f1, d=0.22):   # 說話鼓：敲下去之後音高滑動（擠壓鼓繩）
    m = int(d * SR); tt = np.arange(m) / SR; ff = f0 + (f1 - f0) * np.clip(tt / (d * 0.7), 0, 1) ** 0.7
    x = np.sin(2 * np.pi * np.cumsum(ff) / SR) + 0.3 * np.sin(2 * np.pi * 2.3 * np.cumsum(ff) / SR)
    nz = rng.standard_normal(m).astype(np.float32) * np.exp(-tt / 0.006) * 0.4
    return (x * np.exp(-tt / (d * 0.55)) * np.minimum(1, tt / 0.002) + nz).astype(np.float32)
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
def cymbal(d=1.2):   # 向原曲的軍樂隊鈸致敬
    m = int(d * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return ((nz - _lp(nz, 5000)) * np.exp(-tt / 0.4)).astype(np.float32)
def logdrum(f, d):
    m = int(d * SR); tt = np.arange(m) / SR; ff = f * (1 + 0.6 * np.exp(-tt / 0.03))
    x = np.sin(2 * np.pi * np.cumsum(ff) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(ff) / SR)
    return _lp((x * np.minimum(1, tt / 0.004) * np.exp(-tt / 0.35) * np.clip((d - tt) / 0.05, 0, 1)).astype(np.float32), 700)
def pad(fs, d):
    m = int(d * SR); tt = np.arange(m) / SR; x = sum(np.sin(2 * np.pi * f * tt + j) + 0.3 * np.sin(2 * np.pi * f * 1.006 * tt) for j, f in enumerate(fs))
    return _lp((x * np.minimum(1, tt / 0.8) * np.clip((d - tt) / 0.8, 0, 1)).astype(np.float32), 1200) / len(fs)
def chant(f0=190, d=0.26):
    m = int(d * SR); tt = np.arange(m) / SR; f = f0 * (1 + 0.15 * np.exp(-tt / 0.05)); ph = np.cumsum(f) / SR
    src = (2 * (ph % 1) - 1).astype(np.float32); y = np.zeros(m, np.float32)
    for F, bw, g in ((550, 80, 1), (1850, 120, 0.6), (2600, 160, 0.3)):
        r = math.exp(-math.pi * bw / SR); th = 2 * math.pi * F / SR; y += g * lfilter([1 - r], [1, -2 * r * math.cos(th), r * r], src).astype(np.float32)
    return (y * np.minimum(1, tt / 0.01) * np.clip((d - tt) / 0.08, 0, 1)).astype(np.float32)
# 主題（A 小調，原曲 2/4 → 一個 2/4 小節＝2 拍；十六分音符＝0.25 拍）。PICK＝弱起 1 拍。
s, e, q = .25, .5, 1
PICK = [("B4", s), ("A4", s), ("G#4", s), ("A4", s)]
M = [
    [("C5", e), (None, e), ("D5", s), ("C5", s), ("B4", s), ("C5", s)],
    [("E5", e), (None, e), ("F5", s), ("E5", s), ("D#5", s), ("E5", s)],
    [("B5", s), ("A5", s), ("G#5", s), ("A5", s), ("B5", s), ("A5", s), ("G#5", s), ("A5", s)],
    [("C6", q), ("A5", e), ("B5", e)],
    [("C6", e), ("B5", e), ("A5", e), ("G#5", e)],
    [("A5", e), ("E5", e), ("F5", e), ("D5", e)],
    [("C5", q), ("B4", q)],
    [("A4", q), (None, q)],
]
for b in M: assert abs(sum(d for _, d in b) - 2) < 1e-9, b
THEME = [nd for b in M for nd in b]                 # 16 拍＝4 個 4/4 小節
REV2 = [(n_, d * 2) for b in M for n_, d in b[::-1]]  # 每小節倒過來＋放慢一倍（32 拍）
CHB = ["Am", "E", "F", "E"]                          # 每個 4/4 小節一個和弦
CHORD = {"Am": "A3 C4 E4", "E": "G#3 B3 E4", "F": "A3 C4 F4", "Dm": "A3 D4 F4", "C": "G3 C4 E4", "G": "G3 B3 D4"}
ROOT = {"Am": "A1", "E": "E2", "F": "F1", "Dm": "D2", "C": "C2", "G": "G1"}
BPM = 108; beat = 60 / BPM
SECS = [("intro", 4), ("drop", 8), ("callresp", 8), ("breath", 8), ("final", 8), ("outro", 3)]
TOTAL_B = sum(n for _, n in SECS) * 4; dur = (TOTAL_B + 2) * beat + 3.0; n = int(dur * SR)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.2):
    i0 = int(at * SR)
    if i0 < 0 or i0 >= n or amp == 0: return
    e_ = min(n, i0 + len(x)); y = x[:e_ - i0] * amp
    L[i0:e_] += y * math.sqrt(1 - pan); R[i0:e_] += y * math.sqrt(pan); V[i0:e_] += y * wet
OFF = 1.0   # 留一拍給弱起
T = lambda b: 0.3 + (b + OFF) * beat
def play(seq, b0, fn, amp, pan=0.55, wet=0.3, oct_=1.0):
    b = b0
    for nn, d in seq:
        if nn: put(fn(nf(nn) * oct_, d * beat), T(b), amp, pan, wet)
        b += d
bar0 = 0
for name, nb in SECS:
    B0 = bar0 * 4
    for bi in range(nb):
        b = B0 + bi * 4; c = CHB[bi % 4]
        if name in ("drop", "callresp", "final", "breath"):
            light = name == "breath"
            for st in range(16):
                t_ = T(b + st / 4)
                if st in (0, 7, 8) and not (light and st == 7): put(kick(), t_, 0.5 if not light else 0.3, 0.5, 0.02)
                if st in (4, 12) and not light: put(clap(), t_, 0.22, 0.48, 0.15)
                if st in (0, 3, 6, 8, 11, 14): put(rimwood(), t_, 0.07 if not light else 0.04, 0.35, 0.1)
                put(shaker(), t_ + rng.normal(0, 0.004), (0.035 if st % 2 else 0.055) * (0.6 if light else 1), 0.66, 0.05)
            r = nf(ROOT[c])
            for off, mult in ((0, 1), (1.5, 1), (2.75, 1.5), (3.5, 1)): put(logdrum(r * mult, beat), T(b + off), 0.3 if not light else 0.18, 0.5, 0.02)
            for off in (0.5, 1.5, 2.5, 3.25):
                for k, sn in enumerate(CHORD[c].split()): put(piano(nf(sn), 0.4, 0.5), T(b + off) + k * 0.005, 0.035, 0.4, 0.25)
        if name == "breath": put(pad([nf(sn) for sn in CHORD[c].split()], 4 * beat + 0.8), T(b), 0.06, 0.5, 0.4)
    if name == "intro":                      # 大鍵琴原版：一聽就知道
        play(PICK, B0 - 1, harpsichord, 0.16, 0.5, 0.35); play(THEME, B0, harpsichord, 0.16, 0.5, 0.35)
        for k in range(4): play([("A2" if k % 2 == 0 else "E2", 1)], B0 + k * 4, harpsichord, 0.08, 0.45, 0.3)
        put(cymbal(), T(B0 + 15.5), 0.08, 0.5, 0.2)
    if name == "drop":                       # 鼓進來：卡林巴＋高八度馬林巴，主題兩次
        for k in range(2):
            play(PICK, B0 + k * 16 - 1, kalimba, 0.17); play(THEME, B0 + k * 16, kalimba, 0.17)
            if k: play(THEME, B0 + k * 16, marimba, 0.07, 0.4, 0.3, 2.0)
        put(cymbal(), T(B0), 0.1, 0.5, 0.2)
    if name == "callresp":                   # 鋼琴問、說話鼓答：每個 2/4 小節前半鋼琴、後半說話鼓模仿輪廓
        for k in range(16):
            mb = M[k % 8]; head = []; acc = 0
            for nn, d in mb:
                if acc >= 1: break
                head.append((nn, d)); acc += d
            play(head, B0 + k * 2, lambda f, d: piano(f, d + 0.4, 0.75), 0.17, 0.6, 0.3)
            pitches = [nf(nn) for nn, _ in mb if nn][-3:] or [nf("A4")]
            for j, p in enumerate(pitches):  # 說話鼓用低兩個八度的音高，往下一個音滑
                f0 = p / 4; f1 = (pitches[j + 1] / 4) if j + 1 < len(pitches) else f0 * 0.85
                put(talking(f0, f1, 0.2), T(B0 + k * 2 + 1 + j * 0.33), 0.28, 0.4, 0.15)
    if name == "breath":                     # 呼吸空間：主題每小節倒過來、放慢一倍
        play(REV2, B0, kalimba, 0.13, 0.55, 0.45)
    if name == "final":                      # 全員：卡林巴＋馬林巴高八度＋鋼琴低八度＋喊聲
        for k in range(2):
            play(PICK, B0 + k * 16 - 1, kalimba, 0.15); play(THEME, B0 + k * 16, kalimba, 0.15)
            play(THEME, B0 + k * 16, marimba, 0.08, 0.4, 0.3, 2.0); play(THEME, B0 + k * 16, lambda f, d: piano(f, d + 0.3, 0.6), 0.06, 0.5, 0.3, 0.5)
            for j in range(4): put(chant(190 + 15 * (j % 2), 0.24), T(B0 + k * 16 + j * 4 + 3.5), 0.1, 0.45 + 0.1 * (j % 2), 0.35)
        put(cymbal(), T(B0), 0.12, 0.5, 0.2)
    if name == "outro":                      # 大鍵琴收尾：最後兩小節＋說話鼓最後一聲
        play(M[6] + M[7], B0, harpsichord, 0.16, 0.5, 0.4)
        play([("A2", 2)], B0 + 2, harpsichord, 0.1, 0.45, 0.4); put(talking(nf("A2"), nf("E2"), 0.4), T(B0 + 4), 0.3, 0.5, 0.3)
        put(cymbal(2.0), T(B0 + 4), 0.07, 0.5, 0.3)
    bar0 += nb
ir_n = int(1.5 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45); ir = _lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.28
t = np.arange(n) / SR; fade = np.minimum(1, t / 0.1) * np.clip((dur - t) / 2.0, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max()
out = f"{A}/完成檔/music/土耳其進行曲-Afrobeats-莫札特的軍樂隊搬到拉哥斯.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
b = 0
for nm, nb in SECS: tt_ = T(b * 4); print(f"{nm:9s} {int(tt_ // 60)}:{tt_ % 60:05.2f}"); b += nb
print(out, round(dur, 1), "秒")
