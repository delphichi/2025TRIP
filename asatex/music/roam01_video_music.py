# 〈章魚漫遊 EP01 瓦爾帕萊索〉影片配樂（11/17）：〈山城散步〉每小節倒＋雷鬼頓，跟 roam/valpo_video.html 時間軸對拍。
# 92 BPM 一步一拍；一口氣 10 拍＝吸 4 步（旋律第 1 小節）＋吐 6 步（第 2 小節＋2 拍空）。前奏 12 拍、40 口、片尾 14 拍。
# 音效都看得到才放：腳步（港口／壁畫巷）、琴鍵（樓梯：吸 4 音往上、吐 6 音往下）、鐵軌喀啦（纜車）、海鷗＋船笛（觀景台）、亮燈叮（黃昏）。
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
BPM = 92; beat = 60 / BPM; INTRO = 12; NB = 40; OUTRO = 14
SECS = [(1, 4), (2, 8), (3, 6), (4, 10), (5, 8), (6, 4)]
SEC_OF = [sid for sid, n in SECS for _ in range(n)]
TOTAL_B = INTRO + NB * 10 + OUTRO; dur = TOTAL_B * beat + 1.0; n = int(dur * SR)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.2):
    i0 = int(at * SR)
    if i0 >= n: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
T = lambda b: b * beat
def marimba(f, d, vel=1.0):
    m = int(d * SR); tt = np.arange(m) / SR
    x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.7) + 0.25 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt / 0.1)
    return (x * np.minimum(1, tt / 0.004) * np.clip((d - tt) / 0.2, 0, 1) * vel).astype(np.float32)
def step_snd():
    m = int(0.09 * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return (_lp(nz, 900) * np.exp(-tt / 0.02) * 3 + np.sin(2 * np.pi * 90 * tt) * np.exp(-tt / 0.03)).astype(np.float32)
def clack():
    m = int(0.07 * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return ((nz - _lp(nz, 2500)) * np.exp(-tt / 0.012) + 0.6 * np.sin(2 * np.pi * 1300 * tt) * np.exp(-tt / 0.02)).astype(np.float32)
def gull_call():
    d = 0.55; m = int(d * SR); tt = np.arange(m) / SR; f = 1500 - 700 * (tt / d) + 120 * np.sin(2 * np.pi * 9 * tt)
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)
    return (_lp(x.astype(np.float32), 4000) * np.sin(np.pi * tt / d) ** 0.6).astype(np.float32)
def horn():
    d = 2.6; m = int(d * SR); tt = np.arange(m) / SR; x = sum((0.7 ** h) * np.sin(2 * np.pi * 98 * h * tt) for h in range(1, 7))
    return (_lp(x.astype(np.float32), 900) * np.minimum(1, tt / 0.3) * np.clip((d - tt) / 0.8, 0, 1)).astype(np.float32)
# 鼓：dembow（每 2 拍一循環）；觀景台／黃昏只留輕的大鼓＋hi-hat
for bb in range(int(TOTAL_B * 4)):
    b = bb / 4; s16 = bb % 8; k = int((b - INTRO) // 10) if b >= INTRO else -1
    if b > INTRO + NB * 10 + 2: break
    sec = SEC_OF[k] if 0 <= k < NB else (1 if k < 0 else 6)
    soft = sec in (5, 6) or k < 0
    if s16 in (0, 4): put(kick(), T(b), 0.5 if not soft else 0.3, 0.5, 0.02)
    if s16 in (3, 6) and not soft: put(snare(), T(b), 0.26, 0.52, 0.12)
    if s16 % 2 == 0: put(hat(s16 == 6), T(b), (0.07 if s16 % 4 else 0.045) * (0.7 if soft else 1), 0.62, 0.05)
# 和弦＋貝斯＋旋律：前奏 12 拍用 G#m–E–B–F# 循環
for j, c in enumerate(["G#m", "E", "B", "F#", "G#m", "F#"]):
    for off, ln in ((0, 0.7), (0.75, 0.7), (1.5, 0.45)): put(bass(nf(ROOT[c]) * (1.5 if off == 1.5 else 1), ln * beat), T(j * 2 + off), 0.28, 0.5, 0.0)
for k in range(NB):
    b0 = INTRO + k * 10; sec = SEC_OF[k]; ph = FWD[k % 8]; ci, co = PCH[k % 8]; loop = k // 8
    for c, s0, ln in ((ci, 0, 4), (co, 4, 6)):
        for bb in range(0, ln, 2):
            for off, l2 in ((0, 0.7), (0.75, 0.7), (1.5, 0.45)): put(bass(nf(ROOT[c]) * (1.5 if off == 1.5 else 1), l2 * beat), T(b0 + s0 + bb + off), 0.3 if sec < 5 else 0.2, 0.5, 0.0)
            for off in (0.75, 1.5):
                for q, s in enumerate(CHORD[c].split()): put(piano(nf(s), 0.5, 0.55), T(b0 + s0 + bb + off) + q * 0.004, 0.045, 0.35, 0.25)
    # 旋律：每小節自己倒；樓梯段讓位給琴鍵，只留很輕
    mel = [nd for bar in bars(ph) for nd in bar[::-1]]; b = 0
    amp = 0.05 if sec == 2 else (0.11 if sec in (5, 6) else 0.16)
    for s, d in mel:
        at = T(b0 + b)
        if loop % 2 == 0: put(piano(nf(s), d * beat + 0.8, 0.8), at, amp, 0.6, 0.3)
        else: put(marimba(nf(s), d * beat + 1.0, 0.9), at, amp * 0.9, 0.58, 0.3)
        put(piano(nf(s) / 2, d * beat + 0.5, 0.5), at, amp * 0.3, 0.6, 0.3); b += d
    # 音效（看得到才放）
    for st in range(10):
        at = T(b0 + st)
        if sec in (1, 4): put(step_snd(), at + 0.01, 0.12, 0.45 + 0.1 * (st % 2), 0.05)
        if sec == 2: put(piano(nf(["B4", "C#5", "D#5", "E5", "F#5", "E5", "D#5", "C#5", "B4", "A#4"][st]), 1.2, 0.85), at, 0.2, 0.5, 0.35)
        if sec == 3: put(clack(), at, 0.08, 0.5, 0.05); put(clack(), at + beat * 0.25, 0.05, 0.5, 0.05)
        if sec == 6 and st >= 4: put(piano(nf(["F#5", "G#5", "B5", "C#6", "D#6", "F#6"][st - 4]), 1.6, 0.5), at, 0.07, 0.3 + 0.08 * (st - 4), 0.6)
    if sec == 5:
        for q, off in enumerate((4.2, 6.1, 7.4)): put(gull_call(), T(b0 + off) + rng.normal(0, 0.05), 0.05 if k != 29 else 0.09, 0.3 + 0.2 * q, 0.4)
        if k == 30: put(horn(), T(b0 + 4), 0.12, 0.45, 0.3)
# 結尾：B 和弦＋大鼓
end = INTRO + NB * 10
for s in ["B1", "B2", "F#3", "B3", "D#4", "F#4", "B4"]: put(piano(nf(s), 4.0, 0.8), T(end + 0.5), 0.07, 0.5, 0.45)
put(kick(), T(end + 0.5), 0.5)
ir_n = int(1.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45); ir = _lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
t = np.arange(n) / SR; fade = np.clip((dur - t) / 1.5, 0, 1)
# 在 T(end+2) 之後把鼓和弦都停掉（只留結尾和弦殘響）——簡單做法：整體淡出已涵蓋
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max()
O = f"{A}/完成檔/music"; out = f"{O}/漫遊EP01-瓦爾帕萊索-影片配樂.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(dur, 1), "秒")
