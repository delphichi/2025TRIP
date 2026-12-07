# 〈平安夜〉倒過來・60 BPM 3/4 靜心 lo-fi 拉丁（11/14 用戶；從 jasmine_calm.py 複製，改 3/4 打擊與吸4吐8）。一拍＝一秒；一句旋律＝一口氣（吸 4 吐 6＝10 拍）。
#   吸 4：長音＋兩個音往上走（Do— Re Re）；吐 6：四個音＋兩拍休息（Mi Mi Fa Fa · ·）
# 編制：馬林巴主旋律、鋼琴慢琶音（7 和弦）、長音墊底、輕木頭敲擊（dembow 的影子）、沙鈴、軟貝斯、帶子微晃（黑膠沙沙聲 11/14 用戶要求移除）。
# 前奏一口氣（只有墊底＋敲擊）＋6 句＝7 口氣＋尾巴。輸出 完成檔/music/小星星-倒過來-靜心lofi拉丁.wav
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR
rng = np.random.default_rng(6)
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]]; return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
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
# 〈平安夜〉（Gruber 1818，公有領域）C 調、3/4 拍，一小節 3 拍，一句 4 小節 12 拍＝一口氣（吸 4 吐 8，60 BPM）。
P1 = [("G5", 1.5), ("A5", .5), ("G5", 1), ("E5", 3), ("G5", 1.5), ("A5", .5), ("G5", 1), ("E5", 3)]   # Silent night, holy night
P2 = [("D6", 2), ("D6", 1), ("B5", 3), ("C6", 2), ("C6", 1), ("G5", 3)]                              # All is calm, all is bright
P3 = [("A5", 2), ("A5", 1), ("C6", 1.5), ("B5", .5), ("A5", 1), ("G5", 1.5), ("A5", .5), ("G5", 1), ("E5", 3)]  # Round yon virgin mother and child
P5 = [("D6", 2), ("D6", 1), ("F6", 1.5), ("D6", .5), ("B5", 1), ("C6", 3), ("E6", 3)]                # Sleep in heavenly peace
P6 = [("C6", 1.5), ("G5", .5), ("E5", 1), ("G5", 1.5), ("F5", .5), ("D5", 1), ("C5", 6)]             # Sleep in heavenly peace
FWD = [P1, P2, P3, P3, P5, P6]
BAR, PL = 3, 12
for p in FWD: assert abs(sum(d for _, d in p) - PL) < 1e-9, p
MODE = sys.argv[1] if len(sys.argv) > 1 else "whole"
def bars(phrase):
    out, cur, b = [], [], 0
    for nd in phrase:
        cur.append(nd); b += nd[1]
        if abs(b / BAR - round(b / BAR)) < 1e-9: out.append(cur); cur = []
    if cur: out.append(cur)
    return out
def chunk(seq):
    out, cur, b = [], [], 0
    for nd in seq:
        cur.append(nd); b += nd[1]
        if abs(b - PL) < 1e-9: out.append(cur); cur, b = [], 0
    return out
FCH = [("C69", "Cmaj7"), ("G7sus", "Cmaj7"), ("Fmaj7", "Cmaj7"), ("Fmaj7", "C69"), ("G7sus", "Cmaj7"), ("Cmaj7", "C69")]
if MODE == "fwd": PHR = FWD; CH = FCH
elif MODE == "bar": PHR = [[nd for bar in bars(ph) for nd in bar[::-1]] for ph in FWD]; CH = FCH
else: PHR = chunk([nd for p in FWD for nd in p][::-1]); CH = [("C69", "G7sus"), ("Cmaj7", "G7sus"), ("C69", "Fmaj7"), ("Cmaj7", "Fmaj7"), ("Cmaj7", "G7sus"), ("Am7", "C69")]
# 長版：第二個參數＝重複幾輪（11/14 長片用），每輪換主旋律樂器：馬林巴 → 鋼琴 → 馬林巴＋低八度鋼琴
LOOPS = int(sys.argv[2]) if len(sys.argv) > 2 else 1
NPH = len(PHR); PHR = PHR * LOOPS; CH = CH * LOOPS
VO = {"C69": "C3 G3 D4 A4", "G7sus": "G2 D3 F3 C4", "Cmaj7": "C3 G3 B3 E4", "Fmaj7": "F2 C3 E3 A3", "Am7": "A2 E3 G3 C4", "Dm7": "D3 A3 C4 F4", "G7": "G2 D3 F3 B3", "Em7": "E3 B3 D4 G4"}
BEAT, PH = 1.0, 12  # 60 BPM、一句 12 拍（吸 4 吐 8）
INTRO = PH; total = INTRO + PH * len(PHR) + 8; n = int(total * SR)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.3):
    i0 = int(at * SR); e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
t0 = 0.5
# 打擊：每句前 8 拍放 dembow 影子（16 分格 3,6,11,14 輕敲），沙鈴每 8 分音符，最後 2 拍只剩沙鈴漸弱
for p in range(len(PHR) + 1):
    base = t0 + p * PH
    for bar in range(4):
        g = 1 - 0.4 * (bar == 3)
        for bb in (1, 2.5): put(rim(), base + bar * 3 + bb, (0.055 if p else 0.035) * g, 0.4, 0.15)
        for e in range(6): put(shaker(), base + bar * 3 + e * 0.5 + rng.normal(0, 0.006), 0.022 * g * (1.2 if e % 2 else 0.8), 0.65, 0.1)
# 前奏一口氣（只有墊底＋敲擊）＋6 句＝7 口氣＋尾巴。輸出 完成檔/music/小星星-倒過來-靜心lofi拉丁.wav
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR
rng = np.random.default_rng(6)
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]]; return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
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
# 〈平安夜〉（Gruber 1818，公有領域）C 調、3/4 拍，一小節 3 拍，一句 4 小節 12 拍＝一口氣（吸 4 吐 8，60 BPM）。
P1 = [("G5", 1.5), ("A5", .5), ("G5", 1), ("E5", 3), ("G5", 1.5), ("A5", .5), ("G5", 1), ("E5", 3)]   # Silent night, holy night
P2 = [("D6", 2), ("D6", 1), ("B5", 3), ("C6", 2), ("C6", 1), ("G5", 3)]                              # All is calm, all is bright
P3 = [("A5", 2), ("A5", 1), ("C6", 1.5), ("B5", .5), ("A5", 1), ("G5", 1.5), ("A5", .5), ("G5", 1), ("E5", 3)]  # Round yon virgin mother and child
P5 = [("D6", 2), ("D6", 1), ("F6", 1.5), ("D6", .5), ("B5", 1), ("C6", 3), ("E6", 3)]                # Sleep in heavenly peace
P6 = [("C6", 1.5), ("G5", .5), ("E5", 1), ("G5", 1.5), ("F5", .5), ("D5", 1), ("C5", 6)]             # Sleep in heavenly peace
FWD = [P1, P2, P3, P3, P5, P6]
BAR, PL = 3, 12
for p in FWD: assert abs(sum(d for _, d in p) - PL) < 1e-9, p
MODE = sys.argv[1] if len(sys.argv) > 1 else "whole"
def bars(phrase):
    out, cur, b = [], [], 0
    for nd in phrase:
        cur.append(nd); b += nd[1]
        if abs(b / BAR - round(b / BAR)) < 1e-9: out.append(cur); cur = []
    if cur: out.append(cur)
    return out
def chunk(seq):
    out, cur, b = [], [], 0
    for nd in seq:
        cur.append(nd); b += nd[1]
        if abs(b - PL) < 1e-9: out.append(cur); cur, b = [], 0
    return out
FCH = [("C69", "Cmaj7"), ("G7sus", "Cmaj7"), ("Fmaj7", "Cmaj7"), ("Fmaj7", "C69"), ("G7sus", "Cmaj7"), ("Cmaj7", "C69")]
if MODE == "fwd": PHR = FWD; CH = FCH
elif MODE == "bar": PHR = [[nd for bar in bars(ph) for nd in bar[::-1]] for ph in FWD]; CH = FCH
else: PHR = chunk([nd for p in FWD for nd in p][::-1]); CH = [("C69", "G7sus"), ("Cmaj7", "G7sus"), ("C69", "Fmaj7"), ("Cmaj7", "Fmaj7"), ("Cmaj7", "G7sus"), ("Am7", "C69")]
VO = {"C69": "C3 G3 D4 A4", "G7sus": "G2 D3 F3 C4", "Cmaj7": "C3 G3 B3 E4", "Fmaj7": "F2 C3 E3 A3", "Am7": "A2 E3 G3 C4", "Dm7": "D3 A3 C4 F4", "G7": "G2 D3 F3 B3", "Em7": "E3 B3 D4 G4"}
BEAT, PH = 1.0, 12  # 60 BPM、一句 12 拍（吸 4 吐 8）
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
put(pad([nf(x) for x in "C3 G3 E4".split()], PH + 3), t0, 0.06, 0.5, 0.3)
for p, (phr, (ci, co)) in enumerate(zip(PHR, CH)):
    base = t0 + INTRO + p * PH
    # 墊底跟著吸／吐換和弦
    put(pad([nf(x) for x in VO[ci].split()], 4 + 2.5), base - 0.5, 0.05, 0.5, 0.3)
    put(pad([nf(x) for x in VO[co].split()], 8 + 3), base + 3.5, 0.05, 0.5, 0.3)
    # 軟貝斯：吸、吐開頭各一下
    put(bass(nf(VO[ci].split()[0]) / 2, 4), base, 0.22, 0.5, 0.05); put(bass(nf(VO[co].split()[0]) / 2, 8), base + 4, 0.22, 0.5, 0.05)
    # 鋼琴慢琶音：吸氣往上、吐氣往下
    for k, s in enumerate(VO[ci].split()): put(piano(nf(s), 4), base + 0.1 + k * 0.5, 0.06, 0.35 + 0.05 * k, 0.4)
    for k, s in enumerate(reversed(VO[co].split())): put(piano(nf(s), 5), base + 4.1 + k * 1.0, 0.055, 0.55 - 0.05 * k, 0.4)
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
for k, s in enumerate(("C3 G3 D4 A4 C5 E5" if MODE != "whole" else "C3 G3 D4 A4 C5 G5").split()): put(piano(nf(s), 6, 0.55), end + k * 0.35, 0.06, 0.4 + 0.04 * k, 0.5)
put(pad([nf(x) for x in "C3 G3 B3 E4".split()], 8), end - 0.5, 0.06, 0.5, 0.4)
# 黑膠沙沙聲
crack = (rng.random(n) < 0.0006).astype(np.float32) * rng.standard_normal(n).astype(np.float32) * 0.5
hiss = (_lp(rng.standard_normal(n).astype(np.float32), 6000) - _lp(rng.standard_normal(n).astype(np.float32), 2000)) * 0.004
noise = np.zeros(n, np.float32)  # 11/14 用戶：移除黑膠沙沙聲（crack/hiss 不再混入）
ir_n = int(2.8 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.9); ir = _lp(ir, 4000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.32
t = np.arange(n) / SR; fade = np.minimum(1, t / 1.5) * np.clip((total - t) / 3, 0, 1)
mixL = _lp(L + wet, 5500); mixR = _lp(R + np.roll(wet, 500), 5500)  # lo-fi：高頻收一點
st = np.stack([(mixL + noise) * fade, (mixR + np.roll(noise, 300)) * fade], 1); st *= 0.8 / np.abs(st).max()
O = f"{A}/完成檔/music"; out = f"{O}/平安夜-{ {'fwd': '原曲', 'whole': '倒過來', 'bar': '倒過來'}[MODE] }-靜心lofi拉丁{'-每小節倒' if MODE == 'bar' else ''}.wav"
if LOOPS > 1: out = out.replace('.wav', f'-長版x{LOOPS}.wav')
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
J = {"C5": "1", "D5": "2", "E5": "3", "F5": "4", "G5": "5", "A5": "6", "B5": "7", "C6": "i", "D6": "2'", "E6": "3'", "F6": "4'"}
for ph in PHR: print(" ".join(J[x] + ("—" if d >= 2 else "-" if d >= 1 else "") for x, d in ph))
print(out, round(total, 1), "秒；前奏", INTRO, "秒後每 12 秒一口氣（吸 4 吐 8）")
