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
for at, f0, amp, pan in [(1.25, 480, 0.35, 0.52), (11.55, 380, 0.3, 0.3), (16.55, 640, 0.25, 0.72), (24.6, 560, 0.25, 0.8), (58.1, 330, 0.45, 0.5)] + [(s + 2.05, 600, 0.3, 0.5) for s in D["tries"]]:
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
# 殘響＋頭尾淡入淡出
ir_n = int(2.0 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.6); ir = _lp(ir, 3500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(verb, ir.astype(np.float32))[:n].astype(np.float32) * 0.35
fade = np.minimum(1, t / 0.6) * np.clip((TOTAL - t) / 1.5, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max()
for a, b, name in [(0, 4.5, "rule"), (10, 21.5, "compare"), (27, 46, "try"), (54, 66, "together"), (73, 85, "viewer")]:
    seg = st[int(a * SR):int(b * SR)]; print(name, round(20 * math.log10(np.sqrt((seg ** 2).mean()) + 1e-9), 1), "dB")
with wave.open(sys.argv[1], "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print("→", sys.argv[1])
