# 〈猜猜我拼什麼〉聲音：讀 beadguess.json。招牌吸／吐聲＋鋼琴（用戶 11/13 指定）＋豆子落板「喀」。
# 鋼琴：每口一個和弦，吸氣 4 個音往上爬、吐氣 6 個音往下解開；揭曉時整個和弦慢慢滾上去。不閃光、不搶呼吸聲。
# 用法：python3 sound_bead.py 輸出.wav
import json, os, sys, wave, math, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import sig_in, sig_out, _lp, SR
D = json.load(open(f"{A}/ad/src/levels/beadguess.json")); TOTAL = D["total"]; n = int(TOTAL * SR)
t = np.arange(n) / SR; rng = np.random.default_rng(5)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); verb = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.3):
    i0 = int(at * SR); idx = i0 + np.arange(len(x)); m = (idx >= 0) & (idx < n)
    y = (x[m] * amp).astype(np.float32); L[idx[m]] += y * math.sqrt(1 - pan); R[idx[m]] += y * math.sqrt(pan); verb[idx[m]] += y * wet
def nf(name):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[name[0]]; o = int(name[-1]); return 261.63 * 2 ** ((k + 12 * (o - 4)) / 12)
def piano(f, dur=3.0, vel=1.0):
    m = int(dur * SR); tt = np.arange(m) / SR; x = np.zeros(m)
    for h in range(1, 9):
        fh = f * h * math.sqrt(1 + 0.0004 * h * h)
        if fh > 9000: break
        dec = 1.6 / (1 + 0.5 * h) * (1.4 if f < 200 else 1.0)
        x += (0.6 ** (h - 1)) * np.sin(2 * np.pi * fh * tt + h) * (0.75 * np.exp(-tt / dec) + 0.25 * np.exp(-tt / (dec * 5)))
    ham = _lp(rng.standard_normal(m).astype(np.float32), 2500) * np.exp(-tt / 0.008) * 0.25
    x = (x + ham) * np.minimum(1, tt / 0.004) * np.clip((dur - tt) / 0.3, 0, 1)
    return (_lp(x.astype(np.float32), 2200 + 2500 * vel) * vel).astype(np.float32)
# 招牌吸／吐
for b in D["breaths"]:
    put(sig_in(b["m"] - b["a"]), b["a"], 0.42, 0.5, 0.2); put(sig_out(b["b"] - b["m"]), b["m"], 0.5, 0.5, 0.35)
# 鋼琴：每口一個和弦（低音＋吸氣往上 4 音＋吐氣往下 6 音）
CH = [("C3", "C4 E4 G4 B4", "D5 B4 G4 E4 D4 C4"), ("A2", "A3 C4 E4 G4", "B4 A4 G4 E4 C4 A3"), ("F2", "F3 A3 C4 E4", "G4 E4 C4 A3 G3 F3"),
      ("G2", "G3 B3 D4 E4", "F#4 E4 D4 B3 A3 G3"), ("E2", "E3 G3 B3 D4", "E4 D4 B3 G3 F#3 E3"), ("F2", "F3 A3 C4 G4", "A4 G4 E4 D4 C4 A3")]
def nf2(s): return nf(s.replace("#", "")) * (2 ** (1 / 12) if "#" in s else 1)
for b, (bass, up, down) in zip(D["breaths"], CH):
    put(piano(nf2(bass), 9.5, 0.8), b["a"], 0.10, 0.4, 0.4)
    for j, nm in enumerate(up.split()): put(piano(nf2(nm), 2.6, 0.7), b["a"] + 0.15 + j * 0.95, 0.065, 0.42 + 0.06 * j, 0.45)
    for j, nm in enumerate(down.split()): put(piano(nf2(nm), 2.6, 0.6), b["m"] + 0.15 + j * 0.95, 0.06, 0.66 - 0.05 * j, 0.45)
# 開頭：兩個輕音；揭曉：C 大調整串滾上去；片尾：輕輕的和弦
for j, nm in enumerate(["G4", "C5"]): put(piano(nf(nm), 3, 0.6), 0.6 + j * 1.2, 0.06, 0.5, 0.5)
R0, END = D["reveal"], D["end"]
put(piano(nf("C2"), 8, 0.9), R0, 0.12, 0.45, 0.4)
for j, nm in enumerate(["C3", "G3", "C4", "E4", "G4", "C5", "E5", "G5"]): put(piano(nf(nm), 5, 0.8), R0 + 0.1 + j * 0.16, 0.07, 0.3 + 0.05 * j, 0.5)
for j, nm in enumerate(["F3", "A3", "C4", "E4", "C3", "G3", "C4", "E4"]): put(piano(nf(nm), 4, 0.6), END + 0.1 + j * 0.45, 0.055, 0.5, 0.5)
# 豆子落板「喀」：落下時間跟畫面同一個公式（第 i 顆 s=i/n*0.7、落 0.3），每口最多取 70 顆
cnt = {}
for row in D["pattern"]["grid"]:
    for ch in row: cnt[ch] = cnt.get(ch, 0) + 1
def tick():
    m = int(0.03 * SR); tt = np.arange(m) / SR; f = rng.uniform(2600, 4200)
    return ((np.sin(2 * np.pi * f * tt) * 0.6 + rng.standard_normal(m) * 0.5) * np.exp(-tt / 0.004)).astype(np.float32)
for b in D["breaths"]:
    nn = cnt.get(b["k"], 0); dur = b["b"] - b["m"]; pick = range(nn) if nn <= 70 else sorted(rng.choice(nn, 70, replace=False))
    for i in pick:
        land = b["m"] + ((i / max(1, nn)) * 0.7 + 0.3) * dur * 0.97
        put(tick(), land, 0.05 * rng.uniform(0.5, 1.0) * (1.6 if nn <= 4 else 1), rng.uniform(0.3, 0.7), 0.1)
# 殘響＋頭尾淡入淡出
ir_n = int(2.2 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.7); ir = _lp(ir, 4000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(verb, ir.astype(np.float32))[:n].astype(np.float32) * 0.35
fade = np.minimum(1, t / 0.5) * np.clip((TOTAL - t) / 1.2, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max()
b0 = D["breaths"][0]
for a, bb, nm in [(0.5, 4, "開頭"), (b0["a"], b0["m"], "吸"), (b0["m"], b0["b"], "吐"), (R0, END, "揭曉"), (END, TOTAL - 1, "片尾")]:
    s_ = st[int(a * SR):int(bb * SR)]; print(nm, round(20 * math.log10(np.sqrt((s_ ** 2).mean()) + 1e-9), 1), "dB")
with wave.open(sys.argv[1], "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print("→", sys.argv[1])
