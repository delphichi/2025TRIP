# 〈小星星〉小調雷鬼頓 v2（2026-11-17 用戶設計；〈小星星〉公有領域）。94 BPM，A 小調，Am–F–C–G 整首循環。
# 段落與「聽得出小星星」程度（用戶表）：
#   Intro 音樂盒（C 大調原版）★★★★★ → Verse 小調切碎、被 808 蓋住 ★★ → Pre-chorus 氣氛（每小節倒的片段）★ →
#   Chorus 完整輪廓反覆 ★★★★ → Bridge 只剩鼓＋喊聲 ☆ → Chorus 最滿 → Outro 小調音樂盒（黑化版小星星）★★★★
# 辨識三特徵（同音重複、開頭上跳五度、6 6 5 小勾）在小調版全部保留。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve, lfilter
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR
rng = np.random.default_rng(21)
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else 0); return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
def musicbox(f, d):
    m = int((d + 1.2) * SR); tt = np.arange(m) / SR
    x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.9) + 0.4 * np.sin(2 * np.pi * 3.01 * f * tt) * np.exp(-tt / 0.25) + 0.2 * np.sin(2 * np.pi * 5.4 * f * tt) * np.exp(-tt / 0.08)
    return (x * np.minimum(1, tt / 0.002)).astype(np.float32)
def pluck(f, d, cut=2600):
    m = int((d + 0.3) * SR); tt = np.arange(m) / SR; ph = (f * tt) % 1
    x = (2 * ph - 1) * 0.6 + np.sin(2 * np.pi * f * tt)
    y = _lp(x.astype(np.float32), cut) * np.exp(-tt / 0.35) * np.minimum(1, tt / 0.003) * np.clip((d + 0.3 - tt) / 0.1, 0, 1)
    return y.astype(np.float32)
def piano(f, dur=0.5, vel=0.6):
    m = int(dur * SR); tt = np.arange(m) / SR; x = np.zeros(m)
    for h in range(1, 8):
        fh = f * h * math.sqrt(1 + 0.0004 * h * h); dec = 1.4 / (1 + 0.45 * h); x += (0.55 ** (h - 1)) * np.sin(2 * np.pi * fh * tt + h) * np.exp(-tt / dec)
    return (_lp((x * np.minimum(1, tt / 0.003) * np.clip((dur - tt) / 0.08, 0, 1)).astype(np.float32), 2200 + 3000 * vel) * vel).astype(np.float32)
def marimba(f, d):
    m = int((d + 0.6) * SR); tt = np.arange(m) / SR
    return ((np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.5) + 0.3 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt / 0.07)) * np.minimum(1, tt / 0.003)).astype(np.float32)
def kick():
    m = int(0.35 * SR); tt = np.arange(m) / SR; f = 45 + 110 * np.exp(-tt / 0.03)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.16)).astype(np.float32)
def snare():
    m = int(0.18 * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return (np.sin(2 * np.pi * 210 * tt) * np.exp(-tt / 0.03) * 0.6 + (_lp(nz, 7000) - _lp(nz, 1500)) * np.exp(-tt / 0.06) * 1.4).astype(np.float32)
def hat(open_=False):
    m = int((0.12 if open_ else 0.04) * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return ((nz - _lp(nz, 7000)) * np.exp(-tt / (0.05 if open_ else 0.012))).astype(np.float32)
def b808(f, d, slide_to=None):
    m = int(d * SR); tt = np.arange(m) / SR; ff = np.full(m, f, np.float64)
    if slide_to: k = np.clip((tt - d * 0.6) / (d * 0.35), 0, 1); ff = f * (slide_to / f) ** (k * k)   # 尾巴往下一個根音滑
    x = np.tanh(1.8 * np.sin(2 * np.pi * np.cumsum(ff) / SR)) * np.exp(-tt / 1.4) * np.minimum(1, tt / 0.005) * np.clip((d - tt) / 0.05, 0, 1)
    return _lp(x.astype(np.float32), 500)
def pad(fs, d):
    m = int(d * SR); tt = np.arange(m) / SR; x = sum(np.sin(2 * np.pi * f * tt + j) + 0.3 * np.sin(2 * np.pi * f * 1.006 * tt) for j, f in enumerate(fs))
    return _lp((x * np.minimum(1, tt / 0.8) * np.clip((d - tt) / 0.8, 0, 1)).astype(np.float32), 1200) / len(fs)
def riser(d):
    m = int(d * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32); out = np.zeros(m, np.float32); seg = int(0.05 * SR)
    for i in range(0, m, seg):
        cut = 400 + 7000 * (i / m) ** 2; out[i:i + seg] = _lp(nz[i:i + seg], cut)
    return out * (tt / d) ** 2
def chant(f0=190, d=0.28, vowel="e"):
    # 簡單共振峰合成的「Ey!」喊聲（不是任何人的錄音）
    m = int(d * SR); tt = np.arange(m) / SR; f = f0 * (1 + 0.15 * np.exp(-tt / 0.05)); ph = np.cumsum(f) / SR
    src = (2 * (ph % 1) - 1).astype(np.float32); y = np.zeros(m, np.float32)
    for F, bw, g in ({"e": [(550, 80, 1), (1850, 120, 0.6), (2600, 160, 0.3)], "a": [(800, 90, 1), (1200, 120, 0.7), (2600, 160, 0.2)]}[vowel]):
        r = math.exp(-math.pi * bw / SR); th = 2 * math.pi * F / SR
        y += g * lfilter([1 - r], [1, -2 * r * math.cos(th), r * r], src).astype(np.float32)
    return (y * np.minimum(1, tt / 0.01) * np.clip((d - tt) / 0.08, 0, 1)).astype(np.float32)
# 〈小星星〉：大調原版（音樂盒用）＋A 小調版（1＝A：1 2 3 4 5 6 → A B C D E F）
MAJ = {"1": "C5", "2": "D5", "3": "E5", "4": "F5", "5": "G5", "6": "A5"}
MIN = {"1": "A4", "2": "B4", "3": "C5", "4": "D5", "5": "E5", "6": "F5"}
LINES = {"A1": "1155665", "A2": "4433221", "B": "5544332"}
def even(line, tab, oct_=1.0): return [(nf(tab[c]) * oct_, 1 if i < 6 else 2) for i, c in enumerate(line)]          # 原節奏：六個四分＋一個二分
def chop(line, tab, oct_=1.0):   # 切碎：同音第二顆提前（附點）＋最後一顆長音
    R = [.75, .75, .5, .75, .75, .5, 2]; return [(nf(tab[c]) * oct_, R[i]) for i, c in enumerate(line)] + [(None, 2)]
def chorus_rh(line, tab, oct_=1.0):  # 副歌：輪廓完整，只把每組同音的第二顆提前半拍
    R = [1, .5, 1.5, .5, 1, .5, 3]; return [(nf(tab[c]) * oct_, R[i]) for i, c in enumerate(line)]
BPM = 94; beat = 60 / BPM
SECS = [("intro", 4), ("verse", 16), ("pre", 4), ("chorus", 8), ("chorus2", 8), ("bridge", 4), ("chorus3", 8), ("outro", 4)]
TOTAL_BARS = sum(n for _, n in SECS); dur = TOTAL_BARS * 4 * beat + 4.0; n = int(dur * SR)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.2):
    i0 = int(at * SR)
    if i0 >= n or amp == 0: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
T = lambda b: 0.3 + b * beat
CH = ["Am", "F", "C", "G"]; CHORD = {"Am": "A3 C4 E4", "F": "A3 C4 F4", "C": "G3 C4 E4", "G": "G3 B3 D4"}; ROOT = {"Am": "A1", "F": "F1", "C": "C2", "G": "G1"}
def melody(notes, b0, fn, amp, pan=0.55, wet=0.3):
    b = b0
    for f, d in notes:
        if f: put(fn(f, d * beat), T(b), amp, pan, wet)
        b += d
bar0 = 0
for name, nb in SECS:
    B0 = bar0 * 4
    drums = name in ("verse", "chorus", "chorus2", "chorus3", "bridge") or (name == "pre")
    for bi in range(nb):
        b = B0 + bi * 4; c = CH[(bar0 + bi) % 4]; nxt = CH[(bar0 + bi + 1) % 4]
        # 鼓：dembow；pre-chorus 只留 hi-hat＋輕大鼓，bridge 鼓最大
        if drums:
            for s in range(16):
                t_ = T(b + s / 4)
                if s % 4 == 0: put(kick(), t_, 0.55 if name != "pre" else 0.25, 0.5, 0.02)
                if s in (3, 6, 11, 14) and name != "pre": put(snare(), t_, 0.3 if name != "bridge" else 0.36, 0.52, 0.12)
                if s % 2 == 0: put(hat(s == 14), t_, 0.08 if s % 4 else 0.05, 0.62, 0.05)
                if name == "bridge" and s % 4 == 2 and bi >= 2: put(hat(), t_, 0.05, 0.38, 0.05)
        # 808：verse／chorus／bridge，每小節尾巴滑到下一個根音
        if name in ("verse", "chorus", "chorus2", "chorus3", "bridge"):
            put(b808(nf(ROOT[c]), 2.6 * beat), T(b), 0.42, 0.5, 0.0)
            put(b808(nf(ROOT[c]) * 1.0, 1.4 * beat, slide_to=nf(ROOT[nxt])), T(b + 2.75), 0.36, 0.5, 0.0)
        # 鋼琴反拍和弦（verse 起）
        if name not in ("intro", "outro", "bridge"):
            for off in (0.75, 1.5, 2.75, 3.5):
                for q, s in enumerate(CHORD[c].split()): put(piano(nf(s), 0.45, 0.55), T(b + off) + q * 0.004, 0.04 if name != "pre" else 0.03, 0.35, 0.25)
        if name in ("pre", "outro", "intro"): put(pad([nf(s) for s in CHORD[c].split()], 4 * beat + 0.8), T(b), 0.07 if name != "intro" else 0.04, 0.5, 0.4)
    # 旋律
    if name == "intro":   # 原調原節奏音樂盒：1155665- 4433221-（C 大調）
        melody(even(LINES["A1"], MAJ) + even(LINES["A2"], MAJ), B0, musicbox, 0.16, 0.6, 0.5)
        put(riser(4 * beat), T(B0 + 12), 0.06, 0.5, 0.1)
    if name == "verse":   # 小調、切碎、壓低八度、音量小 → 隱約熟
        seq = []
        for ln in ("A1", "A2", "B", "B", "A1", "A2", "A1", "A2"): seq += chop(LINES[ln], MIN, 0.5)
        melody(seq, B0, lambda f, d: pluck(f, d, 1800), 0.12, 0.55, 0.25)
    if name == "pre":     # 每小節倒過來的片段（頻道招牌），只當氣氛
        frag = [(nf(MIN[c]) * 2, .5) for c in "2233445"][::-1] + [(None, .5)]
        for k in range(4): melody(frag + [(None, 0)], B0 + k * 4, marimba, 0.06, 0.4 + 0.08 * k, 0.5)
        put(riser(4 * beat), T(B0 + 12), 0.1, 0.5, 0.1)
    if name.startswith("chorus"):   # 完整輪廓：A1 A2 B B（8 小節），chorus2 高八度＋馬林巴，chorus3 全部疊
        seq = []
        for ln in ("A1", "A2", "B", "B"): seq += chorus_rh(LINES[ln], MIN)
        if name == "chorus": melody(seq, B0, pluck, 0.17)
        if name == "chorus2": melody([(f * 2, d) for f, d in seq], B0, lambda f, d: pluck(f, d, 3500), 0.13); melody(seq, B0, marimba, 0.1, 0.4)
        if name == "chorus3": melody(seq, B0, pluck, 0.15); melody([(f * 2, d) for f, d in seq], B0, marimba, 0.09, 0.4); melody([(f / 2, d) for f, d in seq], B0, lambda f, d: piano(f, d + 0.3, 0.6), 0.06, 0.5)
        if name == "chorus2": put(riser(2 * beat), T(B0 + 30), 0.06, 0.5, 0.1)
    if name == "bridge":  # 只剩鼓＋喊聲
        for k in range(4):
            put(chant(190, 0.26, "e"), T(B0 + k * 4 + 0.5), 0.16, 0.45, 0.35)
            if k % 2: put(chant(170, 0.3, "a"), T(B0 + k * 4 + 2.75), 0.13, 0.55, 0.35)
        put(riser(4 * beat), T(B0 + 12), 0.1, 0.5, 0.1)
    if name == "outro":   # 小調音樂盒、原節奏：黑化版小星星
        melody(even(LINES["A1"], MIN) + even(LINES["A2"], MIN), B0, musicbox, 0.17, 0.6, 0.55)
    bar0 += nb
end = TOTAL_BARS * 4
put(pad([nf(s) for s in "A2 E3 A3 C4".split()], 4.0), T(end), 0.07, 0.5, 0.5)
ir_n = int(1.8 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.5); ir = _lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
t = np.arange(n) / SR; fade = np.minimum(1, t / 0.2) * np.clip((dur - t) / 2.0, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max()
out = f"{A}/完成檔/music/小星星-小調雷鬼頓-v2.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
b = 0
for nm, nb in SECS: print(f"{nm:8s} {int(T(b * 4) // 60)}:{T(b * 4) % 60:05.2f}"); b += nb
print(out, round(dur, 1), "秒")
