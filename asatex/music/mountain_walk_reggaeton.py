# 〈山城散步〉（原創，mountain_walk_calm.py 的旋律）每小節倒過來＋雷鬼頓（dembow）節奏（11/17 用戶）。dembow 是曲風共用節奏、不屬於任何一首歌。
# 編制照 little_star_reggaeton.py：dembow 鼓＋合成貝斯＋鋼琴和弦切分＋鋼琴主旋律。92 BPM，B 大調。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR
rng = np.random.default_rng(4)
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else 0); return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
def piano(f, dur=2.0, vel=1.0):
    m = int(dur * SR); tt = np.arange(m) / SR; x = np.zeros(m)
    for h in range(1, 10):
        fh = f * h * math.sqrt(1 + 0.0004 * h * h)
        if fh > 10000: break
        dec = 1.5 / (1 + 0.45 * h)
        x += (0.6 ** (h - 1)) * np.sin(2 * np.pi * fh * tt + h) * (0.7 * np.exp(-tt / dec) + 0.3 * np.exp(-tt / (dec * 5)))
    x = x * np.minimum(1, tt / 0.003) * np.clip((dur - tt) / 0.15, 0, 1)
    return (_lp(x.astype(np.float32), 2000 + 3500 * vel) * vel).astype(np.float32)
def kick():
    m = int(0.35 * SR); tt = np.arange(m) / SR; f = 45 + 110 * np.exp(-tt / 0.03)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.16)).astype(np.float32)
def snare():
    m = int(0.18 * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    body = np.sin(2 * np.pi * 210 * tt) * np.exp(-tt / 0.03); noise = (_lp(nz, 7000) - _lp(nz, 1500)) * np.exp(-tt / 0.06)
    return (body * 0.6 + noise * 1.4).astype(np.float32)
def hat(open_=False):
    m = int((0.12 if open_ else 0.04) * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return ((nz - _lp(nz, 7000)) * np.exp(-tt / (0.05 if open_ else 0.012))).astype(np.float32)
def bass(f, dur):
    m = int(dur * SR); tt = np.arange(m) / SR
    x = np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 2 * f * tt) + 0.15 * np.sign(np.sin(2 * np.pi * f * tt))
    return _lp((x * np.minimum(1, tt / 0.01) * np.clip((dur - tt) / 0.05, 0, 1) * np.exp(-tt / 0.6)).astype(np.float32), 600)
R4 = lambda n: [(n, .25)] * 4
P1 = [("F#4", 1.5)] + R4("G#4") + [("A#4", .5), ("B4", .5), ("C#5", .5), ("D#5", 1), ("C#5", .5), ("B4", .5), ("G#4", 2)]
P2 = [("F#4", 1.5)] + R4("G#4") + [("A#4", .5), ("B4", .5), ("D#5", .5), ("C#5", 1), ("B4", .5), ("A#4", .5), ("B4", 2)]
P3 = R4("D#5") + [("D#5", .25), ("C#5", .25), ("D#5", .5), ("E5", .5), ("D#5", .5), ("C#5", 1), ("B4", .5), ("C#5", .5), ("D#5", 1), ("F#4", 2)]
P4 = R4("D#5") + [("E5", .25), ("D#5", .25), ("C#5", .5), ("B4", .5), ("A#4", .5), ("G#4", 1), ("A#4", .5), ("B4", .5), ("C#5", 1), ("B4", 2)]
P5 = [("G#5", 1)] + R4("F#5") + [("E5", .5), ("D#5", .5), ("C#5", 1), ("D#5", .5), ("E5", .5), ("F#5", 1), ("D#5", 2)]
P6 = [("G#5", 1)] + R4("F#5") + [("E5", .5), ("D#5", .5), ("E5", 1), ("D#5", .5), ("C#5", .5), ("B4", 1), ("A#4", 2)]
P8 = [("F#4", 1.5)] + R4("G#4") + [("A#4", .5), ("C#5", .5), ("D#5", .5), ("C#5", 1), ("A#4", .5), ("C#5", .5), ("B4", 2)]
FWD = [P1, P2, P3, P4, P5, P6, P1, P8]
def bars(ph):
    out, cur, b = [], [], 0
    for nd in ph:
        cur.append(nd); b += nd[1]
        if abs(b / 4 - round(b / 4)) < 1e-9: out.append(cur); cur = []
    return out
RETRO = [nd for ph in FWD for bar in bars(ph) for nd in bar[::-1]]   # 每小節自己倒，句子順序不變
PCH = [("B", "G#m"), ("E", "B"), ("G#m", "D#m"), ("E", "F#"), ("E", "D#m"), ("C#m", "F#"), ("B", "G#m"), ("E", "B")]
CH_R = [c for ci, co in PCH for c in (ci, ci, co, co)]
CHORD = {"B": "B3 D#4 F#4", "G#m": "G#3 B3 D#4", "E": "G#3 B3 E4", "C#m": "G#3 C#4 E4", "D#m": "A#3 D#4 F#4", "F#": "A#3 C#4 F#4"}
ROOT = {"B": "B1", "G#m": "G#1", "E": "E2", "C#m": "C#2", "D#m": "D#2", "F#": "F#1"}
BPM = 92; beat = 60 / BPM; INTRO = 8  # 前奏 2 小節只有鼓＋貝斯
mel_beats = sum(d for _, d in RETRO); TOTAL_B = INTRO + mel_beats + 4
dur = TOTAL_B * beat + 2.5; n = int(dur * SR)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.2):
    i0 = int(at * SR); e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
T = lambda b: 0.3 + b * beat
# 鼓：dembow 每小節（16 分音符格）大鼓 0,4,8,12；小鼓 3,6,11,14；hi-hat 每 8 分音符
for bar in range(int(TOTAL_B // 4)):
    for s in range(16):
        b = bar * 4 + s / 4
        if s % 4 == 0: put(kick(), T(b), 0.55, 0.5, 0.02)
        if s in (3, 6, 11, 14): put(snare(), T(b), 0.30, 0.52, 0.12)
        if s % 2 == 0: put(hat(s == 14), T(b), 0.08 if s % 4 else 0.05, 0.62, 0.05)
# 和弦（每 2 拍一個）：前奏用 C–G 循環
chords = ["G#m", "E", "B", "F#"] + CH_R + ["B", "B"]
for j, c in enumerate(chords):
    b0 = j * 2
    for off, ln in ((0, 0.7), (0.75, 0.7), (1.5, 0.45)):  # 貝斯跟 dembow 走
        put(bass(nf(ROOT[c]) * (1.5 if off == 1.5 else 1), ln * beat), T(b0 + off), 0.32, 0.5, 0.0)
    if j >= 2:  # 鋼琴和弦切分（落在「恰」上）
        for off in (0.75, 1.5):
            for k, s in enumerate(CHORD[c].split()): put(piano(nf(s), 0.5, 0.55), T(b0 + off) + k * 0.004, 0.05, 0.35, 0.2)
# 主旋律：長音開頭照原本，重複音的第二顆提前 1/4 拍（拉丁切分）
b = INTRO; prev = None
for s, d in RETRO:
    at = b - (0.25 if (s == prev and d == 1) else 0)
    put(piano(nf(s), d * beat + 0.8, 0.8), T(at), 0.17, 0.6, 0.3); put(piano(nf(s) / 2, d * beat + 0.5, 0.5), T(at), 0.05, 0.6, 0.3)
    prev = s; b += d
# 結尾：B 和弦＋大鼓重音
end = INTRO + mel_beats
for s in ["B1", "B2", "F#3", "B3", "D#4", "F#4", "B4"]: put(piano(nf(s), 2.5, 0.8), T(end + 2), 0.07, 0.5, 0.4)
put(kick(), T(end + 2), 0.6)
ir_n = int(1.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45); ir = _lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
t = np.arange(n) / SR; fade = np.clip((dur - t) / 1.5, 0, 1)
# 在 T(end+2) 之後把鼓和弦都停掉（只留結尾和弦殘響）——簡單做法：整體淡出已涵蓋
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max()
O = f"{A}/完成檔/music"; out = f"{O}/山城散步-原創-倒過來-雷鬼頓-每小節倒.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(dur, 1), "秒")
