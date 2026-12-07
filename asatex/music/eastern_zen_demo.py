# 東方風格配樂試聽（2026-11-19）：兩種風格各一段，5 口氣 × 吸 4 停 2 吐 6（60 BPM，一拍一秒），全部原創、自己合成。
#   A｜現代禪風：柔音鋼琴（吸，往上 4 音）＋簫長音（停）＋古箏（吐，往下 6 音、尾音揉弦）＋長和弦墊底，D 五聲音階，無鼓
#   B｜五音呼吸：每口氣一個調式 宮→商→角→徵→羽（C 五聲音階），古琴（吸往上撥、吐往下滑、帶走手音）＋簫＋頌缽，低音空弦持續
# 參考風格：GuangYuan Studio〈Inner Peace〉（Modern Zen）、五音歸元〈五音療癒〉— 只取風格，不取任何旋律或錄音。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR
rng = np.random.default_rng(5)
B0, BR, NBR = 2.0, 12, 5; END = B0 + BR * NBR; TOTAL = END + 5.0
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else 0); return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
def tt_(d): return np.arange(int(d * SR)) / SR

class Mix:
    def __init__(s): s.n = int((TOTAL + 1) * SR); s.L = np.zeros(s.n, np.float32); s.R = np.zeros(s.n, np.float32); s.V = np.zeros(s.n, np.float32)
    def put(s, x, at, amp, pan=.5, wet=.4):
        i0 = int(at * SR); e = min(s.n, i0 + len(x)); y = x[:e - i0] * amp
        s.L[i0:e] += y * math.sqrt(1 - pan); s.R[i0:e] += y * math.sqrt(pan); s.V[i0:e] += y * wet
    def write(s, path, rev=3.2, wetg=.45):
        ir_n = int(rev * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / (rev / 4.5)); ir = _lp(ir, 3800); ir /= np.sqrt((ir ** 2).sum())
        wet = fftconvolve(s.V, ir.astype(np.float32))[:s.n].astype(np.float32) * wetg
        t = np.arange(s.n) / SR; fade = np.clip((TOTAL + .5 - t) / 2.5, 0, 1)
        st = np.stack([(s.L + wet) * fade, (s.R + np.roll(wet, 700)) * fade], 1); st *= .85 / np.abs(st).max()
        with wave.open(path, "wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())

# ── 樂器 ──
def felt_piano(f, d=3.5, vel=1.0):
    t = tt_(d); x = np.zeros_like(t)
    for h, a in enumerate([1, .5, .28, .14, .08, .05], 1):
        fh = f * h * (1 + .0004 * h * h); x += a * np.sin(2 * np.pi * fh * t) * np.exp(-t * (.7 + .9 * h))
    thump = _lp(rng.standard_normal(len(t)).astype(np.float32), 300) * np.exp(-t / .02) * .25
    x = (x + thump) * np.minimum(1, t / .012) * np.clip((d - t) / .4, 0, 1) * vel
    return _lp(x.astype(np.float32), 1600)
def pluck(fcurve, d, bright=1.0, decay=1.6, parts=(1, .6, .4, .25, .15, .1, .06)):
    """古箏／古琴：加法合成撥弦；fcurve 是隨時間變的頻率（可做滑音、揉弦）"""
    t = tt_(d); f = fcurve(t); ph = 2 * np.pi * np.cumsum(f) / SR; x = np.zeros_like(t)
    for h, a in enumerate(parts, 1): x += a * np.sin(ph * h * (1 + .0008 * h)) * np.exp(-t * (1 / decay) * (1 + .55 * (h - 1) * bright))
    att = _lp(rng.standard_normal(len(t)).astype(np.float32), 4000) * np.exp(-t / .006) * .3 * bright
    return ((x + att) * np.minimum(1, t / .003) * np.clip((d - t) / .3, 0, 1)).astype(np.float32)
def zheng(f, d=2.6, rou=True):   # 古箏：亮、尾音揉弦（左手按顫）
    return pluck(lambda t: f * (1 + (.006 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - .35) / .4, 0, 1) if rou else 0)), d, 1.0, 1.4)
def qin(f, d=3.2, slide=0.0):     # 古琴：低、木質，撥完往上／下走手（slide＝半音數）
    return _lp(pluck(lambda t: f * 2 ** (slide / 12 * np.clip((t - .45) / .7, 0, 1) ** 1.5) * (1 + .003 * np.sin(2 * np.pi * 4 * t)), d, .6, 2.2, (1, .7, .35, .3, .12, .08, .05, .03)), 2400)
def xiao(f, d):                   # 簫：慢起音、氣聲、後段顫音
    t = tt_(d); vib = 1 + .006 * np.sin(2 * np.pi * 5 * t) * np.clip((t - .6) / .6, 0, 1); ph = 2 * np.pi * np.cumsum(f * vib) / SR
    x = np.sin(ph) + .18 * np.sin(2 * ph) + .06 * np.sin(3 * ph)
    br = _lp(rng.standard_normal(len(t)).astype(np.float32), 3000) - _lp(rng.standard_normal(len(t)).astype(np.float32), 1200)
    env = np.minimum(1, t / .35) ** 1.5 * np.clip((d - t) / .6, 0, 1)
    return ((x * .9 + br * .12) * env).astype(np.float32)
def pad(fs, d, att=1.6):
    t = tt_(d); x = np.zeros_like(t)
    for i, f in enumerate(fs):
        for det in (-.15, .15): x += np.sin(2 * np.pi * (f + det) * t + i) + .15 * np.sin(2 * np.pi * 2 * (f + det) * t)
    return _lp((x * np.minimum(1, t / att) * np.clip((d - t) / 1.5, 0, 1) / len(fs)).astype(np.float32), 700)
def bowl(f, d=6.0):
    t = tt_(d); x = np.sin(2 * np.pi * f * t) * np.exp(-t / 2.5) + .4 * np.sin(2 * np.pi * 2.71 * f * t) * np.exp(-t / 1.2) + .15 * np.sin(2 * np.pi * 5.15 * f * t) * np.exp(-t / .5)
    return (x * np.minimum(1, t / .004) * (1 + .05 * np.sin(2 * np.pi * 3.5 * t))).astype(np.float32)

O = f"{A}/完成檔/配樂試聽/東方風格-20261119"; os.makedirs(O, exist_ok=True)

# ═══ A｜現代禪風（D 五聲：D E F# A B）═══
m = Mix()
PADS = [("D3 A3 F#4", "B2 F#3 D4"), ("G2 D3 B3", "E3 B3 F#4"), ("B2 F#3 D4", "A2 E3 C#4"), ("G2 D3 A3", "D3 A3 E4"), ("E3 B3 F#4", "D3 A3 F#4")]
MEL_A = [("D4 F#4 A4 B4", "D5", "B4 A4 F#4 E4 D4 B3"), ("E4 A4 B4 D5", "E5", "D5 B4 A4 F#4 E4 D4"), ("F#4 A4 D5 E5", "F#5", "E5 D5 B4 A4 F#4 E4"),
         ("A4 B4 D5 F#5", "E5", "D5 B4 A4 F#4 E4 D4"), ("D4 E4 F#4 A4", "B4", "A4 F#4 E4 D4 B3 A3")]
m.put(pad([nf(s) for s in "D3 A3 F#4".split()], B0 + 2), 0, .1)
for i, s in enumerate("A4 F#4 D4".split()): m.put(felt_piano(nf(s), 3), .3 + i * .5, .2, .45, .5)
for k in range(NBR):
    b = B0 + k * BR; vin, vh, vout = MEL_A[k]; p1, p2 = PADS[k]
    m.put(pad([nf(s) for s in p1.split()], 7.0), b, .1, .5, .5); m.put(pad([nf(s) for s in p2.split()], 7.5), b + 6, .1, .5, .5)
    m.put(felt_piano(nf(p1.split()[0]) / 2, 5), b, .14, .45, .3)
    for i, s in enumerate(vin.split()): m.put(felt_piano(nf(s), 3.5, .85 + .05 * i), b + i, .2, .42 + .04 * i, .45)
    m.put(xiao(nf(vh), 2.6), b + 4, .13, .6, .55)
    for i, s in enumerate(vout.split()): m.put(zheng(nf(s), 2.8), b + 6 + i, .16, .62 - .05 * i, .45)
    if k % 2 == 1:  # 古箏刮奏點綴（往下一串）
        for j, s in enumerate("D6 B5 A5 F#5 E5 D5".split()): m.put(zheng(nf(s), 1.4, False), b + 11.2 + j * .05, .04, .7, .6)
for s in "D3 A3 F#4 A4 D5".split(): m.put(felt_piano(nf(s), 5), END + .1, .14, .5, .6)
m.put(xiao(nf("A4"), 4), END + .6, .08, .55, .6)
m.write(f"{O}/A-現代禪風-柔音鋼琴古箏簫.wav", 3.4, .5)

# ═══ B｜五音呼吸（C 五聲：宮 C 商 D 角 E 徵 G 羽 A），每口氣一個調式 ═══
m = Mix()
SCALE = ["C", "D", "E", "G", "A"]
def deg(i, base_oct=4):  # 五聲音階第 i 級（可跨八度）
    o, r = divmod(i, 5); return f"{SCALE[r]}{base_oct + o}"
MODES = [("宮", 0), ("商", 1), ("角", 2), ("徵", 3), ("羽", 4)]
m.put(bowl(nf("C3")), 0, .2, .5, .3); m.put(qin(nf("C3"), 4), .4, .3, .45, .4)
for k, (name, r) in enumerate(MODES):
    b = B0 + k * BR; root = deg(r, 3); fifth = deg(r + 3, 3)
    m.put(bowl(nf(deg(r, 3)) * (1 if r < 3 else .5), 8), b, .12, .5, .3)
    m.put(qin(nf(deg(r, 2)), 6), b, .3, .45, .3); m.put(pad([nf(deg(r, 2)), nf(deg(r + 3, 2)), nf(deg(r + 5, 3))], 12.5, 2.5), b, .07, .5, .4)
    ins = [deg(r + i, 4) for i in range(4)]                         # 吸：從主音往上 4 個音
    for i, s in enumerate(ins): m.put(qin(nf(s), 3.0, 0 if i < 3 else 2 if SCALE[(r + i) % 5] in "CG" else 1), b + i, .3, .4 + .05 * i, .45)
    m.put(xiao(nf(deg(r + 5, 4)), 2.7), b + 4, .14, .6, .55)        # 停：簫吹高八度主音
    outs = [deg(r + 4 - i, 4) for i in range(6)]                    # 吐：往下 6 個音，最後落回主音下方
    for i, s in enumerate(outs): m.put(qin(nf(s), 3.2, -1 if i == 5 else 0), b + 6 + i, .28, .6 - .04 * i, .45)
    m.put(qin(nf(root) * 2, 4.5, 0), b + 11.4, .18, .5, .55)        # 句尾泛音感的主音
m.put(bowl(nf("C3"), 7), END, .22, .5, .4); m.put(qin(nf("C2"), 5), END + .2, .3, .45, .4); m.put(qin(nf("G3"), 5, 0), END + .5, .2, .55, .5)
m.put(xiao(nf("C5"), 4), END + 1.0, .09, .55, .6)
m.write(f"{O}/B-五音呼吸-古琴簫頌缽.wav", 4.0, .55)
print(O)
