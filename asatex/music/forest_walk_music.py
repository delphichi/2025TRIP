# 〈工作壓力大？扇貝殼植物館散步〉配樂（2026-12-04，照 jelly_walk_music.py）：漫遊規則＝原創旋律＋每小節倒過來＋雷鬼頓 dembow 92 BPM（輕版，靜心優先）。
# 音效只放畫面看得到的：Awaluz7 走路的腳步（一秒一步，9–52 秒走路段）；招牌呼吸聲每口一次。秋天感＝G 大調、旋律原創。
import os, sys, json, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_); sys.path.insert(0, H_)
from roam_taipei_bookends_music import piano, marimba, glass, kick, snare, hat, bass, step_snd, nf, SR, sig_in, sig_out, _lp, rng
TL = json.load(open(f"{A}/grove/video_shell/tl.json")); dur = TL["total"]; n = int((dur + 3) * SR); tt = np.arange(n) / SR
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.25):
    i0 = int(at * SR)
    if i0 >= n or i0 < 0: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * np.sqrt(1 - pan); R[i0:e] += y * np.sqrt(pan); V[i0:e] += y * wet
# 原創旋律（G 大調，8 小節 × 4 拍），每小節倒過來彈
FWD = [[("B4", 1), ("D5", 1), ("E5", .5), ("D5", .5), ("B4", 1)], [("A4", 1.5), ("B4", .5), ("G4", 2)],
       [("D5", 1), ("E5", 1), ("G5", .5), ("F#5", .5), ("E5", 1)], [("D5", 3), ("B4", 1)],
       [("C5", 1), ("E5", 1), ("D5", .5), ("C5", .5), ("B4", 1)], [("A4", 1), ("C5", 1), ("B4", 2)],
       [("E5", 1), ("D5", .5), ("B4", .5), ("A4", 1), ("B4", 1)], [("G4", 4)]]
RETRO = [bar[::-1] for bar in FWD]
PROG = ["G", "D", "Em", "Bm", "C", "G", "Am", "D"]
CHD = {"G": "D4 G4 B4", "D": "D4 F#4 A4", "Em": "E4 G4 B4", "Bm": "D4 F#4 B4", "C": "C4 E4 G4", "Am": "C4 E4 A4"}
ROOT = {"G": "G1", "D": "D2", "Em": "E2", "Bm": "B1", "C": "C2", "Am": "A1"}
BPM = 92; beat = 60 / BPM; BAR = 4 * beat; END = TL["end0"]
T0 = 0.3; nbars = int((END - T0) / BAR)
for b in range(nbars):
    t = T0 + b * BAR; c = PROG[b % 8]
    for s in range(16):                                   # dembow（輕）
        at = t + s * beat / 4
        if s % 4 == 0: put(kick(), at, 0.28, 0.5, 0.02)
        if s in (3, 6, 11, 14) and b >= 2: put(snare(), at, 0.12, 0.52, 0.1)
        if s % 2 == 0: put(hat(s == 14), at, 0.035, 0.62, 0.05)
    for off, ln in ((0, 0.7), (0.75, 0.7), (1.5, 0.45), (2, 0.7), (2.75, 0.7), (3.5, 0.45)):
        put(bass(nf(ROOT[c]), ln * beat), t + off * beat, 0.22, 0.5, 0.0)
    for off in (0.75, 1.5, 2.75, 3.5):
        for k, s_ in enumerate(CHD[c].split()): put(piano(nf(s_), 0.5, 0.5), t + off * beat + k * 0.004, 0.035, 0.38, 0.2)
    if b >= 2:                                             # 旋律（前 2 小節只有節奏）
        at = t
        for s_, d in RETRO[(b - 2) % 8]: put(piano(nf(s_), d * beat + 0.8, 0.75), at, 0.11, 0.6, 0.35); put(marimba(nf(s_) * 2, 0.8, 0.6), at, 0.025, 0.7, 0.3); at += d * beat
# 腳步：Awaluz7 一秒一步（tail.js 的 step(t) 在整數秒落地），走路段 9–52 秒
for k in range(10, 52): put(step_snd(), float(k), 0.05, 0.48, 0.08)
for br in TL["breaths"]: put(sig_in(br["tin"]), br["t0"], 0.42, 0.5, 0.15); put(sig_out(br["tout"]), br["t0"] + br["tin"], 0.42, 0.5, 0.15)
for s2 in TL["scenes"][1:]: put(glass(nf("G5"), 1.2), s2["t0"] + 0.1, 0.045, 0.5, 0.4)
for nt in ["G1", "D2", "G2", "B2", "D3", "A3"]: put(piano(nf(nt), 6.0, 0.7), END, 0.07, 0.5, 0.5)
ir_n = int(2.2 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.7); ir = _lp(ir, 4500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.35
fade = np.clip((dur - tt) / 1.6, 0, 1) * np.minimum(1, tt / 0.4)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 500)) * fade], 1); st *= 0.85 / np.abs(st).max(); st = st[: int(dur * SR)]
out = f"{A}/grove/video_shell/_music.wav"
with wave.open(out, "wb") as fo: fo.setnchannels(2); fo.setsampwidth(2); fo.setframerate(SR); fo.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 2))
