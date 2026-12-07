# 〈山城散步〉原創旋律（2026-11-17，用戶給一張 B 大調流行譜「只取感覺」→ 選 3：另寫原創，不抄那首）。60 BPM 靜心 lo-fi 拉丁，每小節倒。
#   取的只有風格：B 大調、長音接十六分音符同音連打、級進下行收尾；音符序列全部重寫。一句＝兩小節 4/4（8 拍）＝一口氣（吸 4 吐 6）。
#   可當〈章魚漫遊 EP01 瓦爾帕萊索〉配樂。從 jasmine_calm.py 複製改旋律／和弦／小節長度。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR
rng = np.random.default_rng(6)
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else 0); return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
def marimba(f, dur, vel=1.0):
    m = int(dur * SR); tt = np.arange(m) / SR; wob = 1 + 0.0025 * np.sin(2 * np.pi * 0.7 * tt)  # 帶子微晃
    x = np.sin(2 * np.pi * np.cumsum(f * wob) / SR) * np.exp(-tt / 0.9) + 0.25 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt / 0.12) + 0.08 * np.sin(2 * np.pi * 10 * f * tt) * np.exp(-tt / 0.03)
    return (x * np.minimum(1, tt / 0.004) * np.clip((dur - tt) / 0.3, 0, 1) * vel).astype(np.float32)
def piano(f, dur=3.0, vel=0.6):
    m = int(dur * SR); tt = np.arange(m) / SR; x = np.zeros(m)
    for h in range(1, 8):
        fh = f * h * math.sqrt(1 + 0.0004 * h * h); dec = 2.2 / (1 + 0.5 * h)
        x += (0.55 ** (h - 1)) * np.sin(2 * np.pi * fh * tt + h) * (0.6 * np.exp(-tt / dec) + 0.4 * np.exp(-tt / (dec * 5)))
    x = x * np.minimum(1, tt / 0.006) * np.clip((dur - tt) / 0.5, 0, 1)
    return (_lp(x.astype(np.float32), 1600 + 1500 * vel) * vel).astype(np.float32)
def pad(fs, dur):
    m = int(dur * SR); tt = np.arange(m) / SR
    x = sum(np.sin(2 * np.pi * f * tt + j) + 0.25 * np.sin(2 * np.pi * f * 2.004 * tt) for j, f in enumerate(fs))
    return _lp((x * np.minimum(1, tt / 2.5) * np.clip((dur - tt) / 2.5, 0, 1)).astype(np.float32), 800) / len(fs)
def rim():
    m = int(0.06 * SR); tt = np.arange(m) / SR
    return ((np.sin(2 * np.pi * 1700 * tt) * 0.6 + np.sin(2 * np.pi * 820 * tt)) * np.exp(-tt / 0.012)).astype(np.float32)
def shaker():
    m = int(0.09 * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return ((nz - _lp(nz, 5000)) * np.sin(np.pi * tt / 0.09) ** 2).astype(np.float32)
def bass(f, dur):
    m = int(dur * SR); tt = np.arange(m) / SR
    return _lp(((np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(4 * np.pi * f * tt)) * np.minimum(1, tt / 0.03) * np.exp(-tt / 1.6) * np.clip((dur - tt) / 0.2, 0, 1)).astype(np.float32), 400)
# 原創旋律，B 大調（B C# D# E F# G# A#），4/4，一句兩小節 8 拍
R4 = lambda n: [(n, .25)] * 4
P1 = [("F#4", 1.5)] + R4("G#4") + [("A#4", .5), ("B4", .5), ("C#5", .5), ("D#5", 1), ("C#5", .5), ("B4", .5), ("G#4", 2)]
P2 = [("F#4", 1.5)] + R4("G#4") + [("A#4", .5), ("B4", .5), ("D#5", .5), ("C#5", 1), ("B4", .5), ("A#4", .5), ("B4", 2)]
P3 = R4("D#5") + [("D#5", .25), ("C#5", .25), ("D#5", .5), ("E5", .5), ("D#5", .5), ("C#5", 1), ("B4", .5), ("C#5", .5), ("D#5", 1), ("F#4", 2)]
P4 = R4("D#5") + [("E5", .25), ("D#5", .25), ("C#5", .5), ("B4", .5), ("A#4", .5), ("G#4", 1), ("A#4", .5), ("B4", .5), ("C#5", 1), ("B4", 2)]
P5 = [("G#5", 1)] + R4("F#5") + [("E5", .5), ("D#5", .5), ("C#5", 1), ("D#5", .5), ("E5", .5), ("F#5", 1), ("D#5", 2)]
P6 = [("G#5", 1)] + R4("F#5") + [("E5", .5), ("D#5", .5), ("E5", 1), ("D#5", .5), ("C#5", .5), ("B4", 1), ("A#4", 2)]
P8 = [("F#4", 1.5)] + R4("G#4") + [("A#4", .5), ("C#5", .5), ("D#5", .5), ("C#5", 1), ("A#4", .5), ("C#5", .5), ("B4", 2)]
FWD = [P1, P2, P3, P4, P5, P6, P1, P8]
for p in FWD: assert abs(sum(d for _, d in p) - 8) < 1e-9, p
# MODE：fwd＝正著（核對旋律用）；whole＝整首倒；bar＝每小節（4 拍）自己倒、句子順序不變
MODE = sys.argv[1] if len(sys.argv) > 1 else "whole"
def bars(phrase):
    out, cur, b = [], [], 0
    for nd in phrase:
        cur.append(nd); b += nd[1]
        if abs(b / 4 - round(b / 4)) < 1e-9: out.append(cur); cur = []
    return out
def chunk(seq):
    out, cur, b = [], [], 0
    for nd in seq:
        cur.append(nd); b += nd[1]
        if abs(b - 8) < 1e-9: out.append(cur); cur, b = [], 0
    return out
if MODE == "fwd": PHR = FWD; CH = [("B69", "G#m7"), ("Emaj7", "B69"), ("G#m7", "D#m7"), ("Emaj7", "F#7sus"), ("Emaj7", "D#m7"), ("C#m7", "F#7sus"), ("B69", "G#m7"), ("Emaj7", "B69")]
elif MODE == "bar": PHR = [[nd for bar in bars(ph) for nd in bar[::-1]] for ph in FWD]; CH = [("B69", "G#m7"), ("Emaj7", "B69"), ("G#m7", "D#m7"), ("Emaj7", "F#7sus"), ("Emaj7", "D#m7"), ("C#m7", "F#7sus"), ("B69", "G#m7"), ("Emaj7", "B69")]
else: PHR = chunk([nd for p in FWD for nd in p][::-1]); CH = [("B69", "Emaj7"), ("D#m7", "G#m7"), ("Emaj7", "C#m7"), ("D#m7", "B69"), ("G#m7", "F#7sus"), ("Emaj7", "D#m7"), ("G#m7", "Emaj7"), ("F#7sus", "B69")]
# 長版：第二個參數＝重複幾輪（11/14 長片用），每輪換主旋律樂器：馬林巴 → 鋼琴 → 馬林巴＋低八度鋼琴
LOOPS = int(sys.argv[2]) if len(sys.argv) > 2 else 1
NPH = len(PHR); PHR = PHR * LOOPS; CH = CH * LOOPS
VO = {"B69": "B2 F#3 C#4 G#4", "G#m7": "G#2 D#3 F#3 B3", "Emaj7": "E2 B2 D#3 G#3", "C#m7": "C#3 G#3 B3 E4", "D#m7": "D#3 A#3 C#4 F#4", "F#7sus": "F#2 C#3 E3 B3"}
BEAT, PH = 1.0, 10  # 60 BPM、一句 10 拍
INTRO = PH; total = INTRO + PH * len(PHR) + 8; n = int(total * SR)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.3):
    i0 = int(at * SR); e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
t0 = 0.5
# 打擊：每句前 8 拍放 dembow 影子（16 分格 3,6,11,14 輕敲），沙鈴每 8 分音符，最後 2 拍只剩沙鈴漸弱
for p in range(len(PHR) + 1):
    base = t0 + p * PH
    for s in range(32):
        b = s / 4
        if s % 16 in (3, 6, 11, 14): put(rim(), base + b, 0.06 if p else 0.04, 0.4, 0.15)
        if s % 2 == 0: put(shaker(), base + b + rng.normal(0, 0.006), 0.025 * (1.2 if s % 4 == 2 else 0.8), 0.65, 0.1)
    for s in range(4): put(shaker(), base + 8 + s * 0.5, 0.02 * (1 - s / 4), 0.65, 0.1)
# 前奏：只有墊底＋敲擊
put(pad([nf(x) for x in "B2 F#3 D#4".split()], PH + 3), t0, 0.06, 0.5, 0.3)
for p, (phr, (ci, co)) in enumerate(zip(PHR, CH)):
    base = t0 + INTRO + p * PH
    # 墊底跟著吸／吐換和弦
    put(pad([nf(x) for x in VO[ci].split()], 4 + 2.5), base - 0.5, 0.05, 0.5, 0.3)
    put(pad([nf(x) for x in VO[co].split()], 6 + 3), base + 3.5, 0.05, 0.5, 0.3)
    # 軟貝斯：吸、吐開頭各一下
    put(bass(nf(VO[ci].split()[0]) / 2, 4), base, 0.22, 0.5, 0.05); put(bass(nf(VO[co].split()[0]) / 2, 6), base + 4, 0.22, 0.5, 0.05)
    # 鋼琴慢琶音：吸氣往上、吐氣往下
    for k, s in enumerate(VO[ci].split()): put(piano(nf(s), 4), base + 0.1 + k * 0.5, 0.06, 0.35 + 0.05 * k, 0.4)
    for k, s in enumerate(reversed(VO[co].split())): put(piano(nf(s), 4), base + 4.1 + k * 0.75, 0.055, 0.55 - 0.05 * k, 0.4)
    # 主旋律（馬林巴）
    b = 0
    for s, d in phr:
        lp = (p // NPH) % 3; v = 0.9 if b == 0 else 0.75
        if lp != 1: put(marimba(nf(s), d + 1.5, v), base + b + rng.normal(0, 0.01), 0.15, 0.58, 0.35)
        if lp == 1: put(piano(nf(s), d + 2, 0.7), base + b + rng.normal(0, 0.01), 0.2, 0.5, 0.45)
        if lp == 2: put(piano(nf(s) / 2, d + 2, 0.5), base + b + 0.02, 0.1, 0.42, 0.45)
        b += d
# 結尾：Cmaj7 琶音慢慢散開
end = t0 + INTRO + PH * len(PHR)
for k, s in enumerate(("B2 F#3 C#4 G#4 B4 F#5" if MODE != "whole" else "B2 F#3 C#4 G#4 B4 D#5").split()): put(piano(nf(s), 6, 0.55), end + k * 0.35, 0.06, 0.4 + 0.04 * k, 0.5)
put(pad([nf(x) for x in "B2 F#3 A#3 D#4".split()], 8), end - 0.5, 0.06, 0.5, 0.4)
# 黑膠沙沙聲
crack = (rng.random(n) < 0.0006).astype(np.float32) * rng.standard_normal(n).astype(np.float32) * 0.5
hiss = (_lp(rng.standard_normal(n).astype(np.float32), 6000) - _lp(rng.standard_normal(n).astype(np.float32), 2000)) * 0.004
noise = np.zeros(n, np.float32)  # 11/14 用戶：移除黑膠沙沙聲（crack/hiss 不再混入）
ir_n = int(2.8 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.9); ir = _lp(ir, 4000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.32
t = np.arange(n) / SR; fade = np.minimum(1, t / 1.5) * np.clip((total - t) / 3, 0, 1)
mixL = _lp(L + wet, 5500); mixR = _lp(R + np.roll(wet, 500), 5500)  # lo-fi：高頻收一點
st = np.stack([(mixL + noise) * fade, (mixR + np.roll(noise, 300)) * fade], 1); st *= 0.8 / np.abs(st).max()
O = f"{A}/完成檔/music"; out = f"{O}/山城散步-原創-{ {'fwd': '正著', 'whole': '倒過來', 'bar': '倒過來'}[MODE] }-靜心lofi拉丁{'-每小節倒' if MODE == 'bar' else ''}.wav"
if LOOPS > 1: out = out.replace('.wav', f'-長版x{LOOPS}.wav')
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
J = {"F#4": "5.", "G#4": "6.", "A#4": "7.", "B4": "1", "C#5": "2", "D#5": "3", "E5": "4", "F#5": "5", "G#5": "6"}
for ph in PHR: print(" ".join(J[x] + ("—" if d >= 2 else "-" if d >= 1 else "_" if d < .5 else "") for x, d in ph))
print(out, round(total, 1), "秒；前奏", INTRO, "秒後每 10 秒一口氣（吸 4 吐 6）")
