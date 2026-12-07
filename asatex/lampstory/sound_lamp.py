# 〈燈泡回燈塔〉聲音：讀 lampstory.json。招牌吸／吐聲（asatex/sound/signature.py）＋泡泡成形「啵」＋沉下去的低滑音＋燈塔亮的鈴＋海底低頻。
# 同一時間的同一口氣只放一次（全家一起吐＝一聲，音量最大那個）。用法：python3 sound_lamp.py 輸出.wav
import json, os, sys, wave, math, numpy as np
from scipy.signal import fftconvolve
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
sys.path.insert(0, f"{A}/sound"); from signature import sig_in, sig_out, _lp, SR
D = json.load(open(f"{A}/ad/src/levels/lampstory.json")); TOTAL = D["total"]; n = int(TOTAL * SR)
t = np.arange(n) / SR; rng = np.random.default_rng(3)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); verb = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.3):
    i0 = int(at * SR); idx = i0 + np.arange(len(x)); m = (idx >= 0) & (idx < n)
    y = (x[m] * amp).astype(np.float32); L[idx[m]] += y * math.sqrt(1 - pan); R[idx[m]] += y * math.sqrt(pan); verb[idx[m]] += y * wet
# 海底低頻
bed = _lp(rng.standard_normal(n).astype(np.float32), 180); bed /= np.abs(bed).max()
bed *= 0.75 + 0.25 * np.sin(2 * np.pi * t / 19)
L += bed * 0.06; R += np.roll(bed, 500) * 0.06
# 招牌吸／吐（同 a,b,kind 合併）
seen = {}
for b in D["breaths"]:
    k = (b["a"], b["b"], b["kind"]); seen[k] = max(seen.get(k, 0), b["vol"])
for (a, bb, kind), v in sorted(seen.items()):
    x = sig_in(bb - a) if kind == "in" else sig_out(bb - a)
    together = sum(1 for z in D["breaths"] if z["a"] == a and z["kind"] == kind) >= 3
    put(x, a, (0.42 if kind == "in" else 0.55) * v * (1.15 if together else 1), 0.5, 0.35 if kind == "out" else 0.2)
# 泡泡成形「啵」
def pop(f0=520):
    m = int(0.09 * SR); tt = np.arange(m) / SR
    return (np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.6 * tt / 0.09)) / SR) * np.exp(-tt / 0.025)).astype(np.float32)
P = D["pops"]  # v2：啵的時間從 json 讀（吐氣開始那一刻）
for at, f0, amp, pan in [(P[0], 480, 0.35, 0.52), (P[1], 380, 0.3, 0.3), (P[2], 640, 0.25, 0.72), (P[3], 560, 0.25, 0.8), (P[4], 330, 0.45, 0.5)] + [(x, 600, 0.3, 0.5) for x in P[5:]]:
    put(pop(f0), at, amp, pan, 0.4)
# 沉下去：低滑音（每次試完）
for s in D["tries"]:
    m = int(1.4 * SR); tt = np.arange(m) / SR; f = 330 * 2 ** (-7 / 12 * tt / 1.4)
    put((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.6) * np.minimum(1, tt / 0.05)).astype(np.float32), s + 5.1, 0.12, 0.5, 0.5)
# 燈塔亮：鈴＋溫暖和弦
m = int(4 * SR); tt = np.arange(m) / SR
bell = (np.sin(2 * np.pi * 1568 * tt) * np.exp(-tt / 1.0) + 0.4 * np.sin(2 * np.pi * 1568 * 2.76 * tt) * np.exp(-tt / 0.3)).astype(np.float32)
put(bell / np.abs(bell).max(), D["light"], 0.22, 0.35, 0.5)
m = int(6 * SR); tt = np.arange(m) / SR
chord = sum(np.sin(2 * np.pi * f * tt) for f in (261.63, 329.63, 392.0, 523.25)) * np.minimum(1, tt / 0.8) * np.exp(-tt / 3.0)
put((chord / np.abs(chord).max()).astype(np.float32), D["light"] + 0.1, 0.16, 0.5, 0.6)
# ── 配樂（v2，11/13 用戶：背景音樂也要補）──
# 暖墊音跟著故事換和弦：規則 F／掉燈泡 Dm／比較 C→Am／伏筆 F／三次嘗試 Am（變小聲）／想起 Dm→G／全家 C 大調漲起來／片尾搖籃曲 C-Am-F-G。
# 卡林巴跟著呼吸走：吸氣往上爬、吐氣往下解開（同一口氣只彈一次）。音樂比招牌呼吸聲小，不搶。
def nf(name):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[name[0]]; o = int(name[-1]); return 261.63 * 2 ** ((k + 12 * (o - 4)) / 12)
DD = D["D"]; S_ = lambda x: x if x < 4.5 else x + DD
CH = [(0, 6, "F3 A3 C4 F4", 1.0), (6, 11.5, "D3 F3 A3 D4", 0.9), (11.5, 18, "C3 G3 C4 E4", 1.0), (18, 23, "A2 E3 A3 C4", 0.9),
      (23, 28.5, "F3 C4 F4 A4", 0.9), (28.5, 48, "A2 E3 A3 C4", 0.7), (48, 50, "D3 A3 D4 F4", 0.9), (50, 52, "G2 D3 G3 B3", 1.0),
      (52, 70, "C3 G3 C4 E4", 1.25), (70, 74.5, "C3 G3 E4", 1.0), (74.5, 78.5, "A2 E3 C4", 1.0), (78.5, 82.5, "F2 C3 A3", 1.0), (82.5, TOTAL, "G2 D3 B3 C4", 1.0)]
pad = np.zeros(n, np.float32)
for i, (a, b, notes, g) in enumerate(CH):
    a0, b0 = max(0, a - 0.8), min(TOTAL, b + 0.8); i0, i1 = int(a0 * SR), int(b0 * SR); tt = np.arange(i1 - i0) / SR
    env = np.minimum(1, tt / 1.2) * np.minimum(1, (b0 - a0 - tt) / 1.2)
    x = sum((1 / (1 + j * 0.35)) * (np.sin(2 * np.pi * nf(nm) * tt) + 0.5 * np.sin(2 * np.pi * nf(nm) * 1.003 * tt)) for j, nm in enumerate(notes.split()))
    pad[i0:i1] += (x * env * g).astype(np.float32)
pad = _lp(pad, 1400); pad /= np.abs(pad).max()
swell = 1 + 0.35 * np.clip((t - 59.5) / 3, 0, 1) * np.clip((70.5 - t) / 2, 0, 1)
L += pad * 0.07 * swell; R += np.roll(pad, 300) * 0.07 * swell
def kal(f, dur=1.8):
    m = int(dur * SR); tt = np.arange(m) / SR
    x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.7) + 0.22 * np.sin(2 * np.pi * f * 5.9 * tt) * np.exp(-tt / 0.08) + 0.1 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt / 0.3)
    return (x * np.minimum(1, tt / 0.003)).astype(np.float32)
def chord_at(x):
    for a, b, notes, g in CH:
        if a <= x < b: return notes.split()
    return CH[-1][2].split()
def up(nm, k=1): return nm[:-1] + str(int(nm[-1]) + k)
for (a, bb, kind), v in sorted(seen.items()):
    ns = [up(z) for z in chord_at(a + 0.01)]; ns = sorted(set(ns), key=nf)
    if kind == "in": seq = ns[:4]
    else: seq = (ns[::-1] + [up(ns[0], -1)])[:5] if bb - a >= 6 else ns[::-1][:3]
    gap = (bb - a) / len(seq); amp = (0.07 if kind == "in" else 0.075) * (1.2 if a >= 52 else 0.85 if 28.5 <= a < 48 else 1)
    for i, nm in enumerate(seq): put(kal(nf(nm)), a + 0.05 + i * gap, amp, 0.35 + 0.3 * (i % 2), 0.45)
# 想起伏筆：音樂盒小閃光
for i, nm in enumerate(["D5", "F5", "A5", "D6", "B5", "G5"]): put(kal(nf(nm), 1.2), 48.2 + i * 0.6, 0.045, 0.3 + 0.08 * i, 0.5)
# 殘響＋頭尾淡入淡出
ir_n = int(2.0 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.6); ir = _lp(ir, 3500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(verb, ir.astype(np.float32))[:n].astype(np.float32) * 0.35
fade = np.minimum(1, t / 0.6) * np.clip((TOTAL - t) / 1.5, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max()
for a, b, name in [(0, 6, "rule"), (11.5, 23, "compare"), (28.5, 47.5, "try"), (55.5, 67.5, "together"), (74.5, 86.5, "viewer")]:
    seg = st[int(a * SR):int(b * SR)]; print(name, round(20 * math.log10(np.sqrt((seg ** 2).mean()) + 1e-9), 1), "dB")
with wave.open(sys.argv[1], "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print("→", sys.argv[1])
