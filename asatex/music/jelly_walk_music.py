# 〈腦袋停不下來？海底散步〉配樂（2026-12-04）：漫遊規則＝原創旋律＋每小節倒過來＋雷鬼頓 dembow 92 BPM（輕版，靜心優先）。
# 音效只放畫面看得到的：泡泡（一直有）、黃色魚群游過（24–30 秒）、片尾水母館一盞盞亮起（叮）；招牌呼吸聲每口一次。
import os, sys, json, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_); sys.path.insert(0, H_)
from roam_taipei_bookends_music import piano, marimba, glass, kick, snare, hat, bass, nf, SR, sig_in, sig_out, _lp, rng
TL = json.load(open(f"{A}/grove/video/tl.json")); dur = TL["total"]; n = int((dur + 3) * SR); tt = np.arange(n) / SR
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.25):
    i0 = int(at * SR)
    if i0 >= n or i0 < 0: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * np.sqrt(1 - pan); R[i0:e] += y * np.sqrt(pan); V[i0:e] += y * wet
# 原創旋律（D 大調，8 小節 × 4 拍），每小節倒過來彈
FWD = [[("F#4", 1), ("A4", 1), ("B4", .5), ("A4", .5), ("F#4", 1)], [("E4", 1.5), ("F#4", .5), ("D4", 2)],
       [("A4", 1), ("B4", 1), ("D5", .5), ("C#5", .5), ("B4", 1)], [("A4", 3), ("F#4", 1)],
       [("G4", 1), ("B4", 1), ("A4", .5), ("G4", .5), ("F#4", 1)], [("E4", 1), ("G4", 1), ("F#4", 2)],
       [("B4", 1), ("A4", .5), ("F#4", .5), ("E4", 1), ("F#4", 1)], [("D4", 4)]]
RETRO = [bar[::-1] for bar in FWD]
PROG = ["D", "A", "Bm", "F#m", "G", "D", "Em", "A"]
CHD = {"D": "D4 F#4 A4", "A": "C#4 E4 A4", "Bm": "D4 F#4 B4", "F#m": "C#4 F#4 A4", "G": "D4 G4 B4", "Em": "E4 G4 B4"}
ROOT = {"D": "D2", "A": "A1", "Bm": "B1", "F#m": "F#2", "G": "G1", "Em": "E2"}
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
# 泡泡：細小「啵」
def blip():
    m = int(0.12 * SR); t2 = np.arange(m) / SR; f = 600 + 1800 * t2 / 0.12
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t2 / 0.03)).astype(np.float32)
for k in range(int(dur * 1.3)): put(blip(), rng.uniform(0.5, dur - 1), rng.uniform(0.008, 0.02), rng.uniform(0.2, 0.8), 0.3)
# 魚群游過（左→右 swish）
m = int(6 * SR); z = rng.standard_normal(m).astype(np.float32); sw = (_lp(z, 2200) - _lp(z, 500)) * np.sin(np.pi * np.arange(m) / m) ** 2
for i, at in enumerate(np.linspace(23.8, 29.0, 7)): seg = sw[i * m // 8:(i + 1) * m // 8 + 2000]; put(seg, at, 0.05, 0.2 + 0.1 * i, 0.15)
for br in TL["breaths"]: put(sig_in(br["tin"]), br["t0"], 0.42, 0.5, 0.15); put(sig_out(br["tout"]), br["t0"] + br["tin"], 0.42, 0.5, 0.15)
# 換場輕叮；片尾水母館一盞盞亮（叮，跟 tail.js 每館 0.7 秒同步，前 5 館）
for s2 in TL["scenes"][1:]: put(glass(nf("A5"), 1.2), s2["t0"] + 0.1, 0.045, 0.5, 0.4)
for i, nt in enumerate(["D6", "F#6", "A6", "B6", "D7"]): put(glass(nf(nt), 1.6), END + 0.3 + i * 0.7, 0.06, 0.3 + 0.1 * i, 0.5)
for nt in ["D2", "A2", "D3", "F#3", "A3", "E4"]: put(piano(nf(nt), 6.0, 0.7), END, 0.07, 0.5, 0.5)
ir_n = int(2.2 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.7); ir = _lp(ir, 4500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.35
fade = np.clip((dur - tt) / 1.6, 0, 1) * np.minimum(1, tt / 0.4)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 500)) * fade], 1); st *= 0.85 / np.abs(st).max(); st = st[: int(dur * SR)]
out = f"{A}/grove/video/_music.wav"
with wave.open(out, "wb") as fo: fo.setnchannels(2); fo.setsampwidth(2); fo.setframerate(SR); fo.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 2))
