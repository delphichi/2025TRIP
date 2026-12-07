# 纏繞畫呼吸 聲音：讀 doodle.json。
# 背景音樂＝鋼琴（每口一個和弦，吸 4 音往上、吐 6 音往下）＋一層很輕的長音墊底。
# 動作音樂＝吸氣虛線浮出的細碎亮音、吐氣筆尖沙沙聲（跟章魚走路同步）＋小腳步、快轉的連續筆聲＋往上琶音、上陰影的鉛筆側鋒刷聲、揭曉和弦。
# 招牌吸／吐聲照全頻道規則。用法：python3 sound_doodle.py 輸出.wav
import json, os, sys, wave, math, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import sig_in, sig_out, _lp, SR
D = json.load(open(f"{A}/ad/src/levels/doodle.json")); TOTAL = D["total"]; n = int(TOTAL * SR)
t = np.arange(n) / SR; rng = np.random.default_rng(9)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); verb = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.3):
    i0 = int(at * SR); idx = i0 + np.arange(len(x)); m = (idx >= 0) & (idx < n)
    y = (x[m] * amp).astype(np.float32); L[idx[m]] += y * math.sqrt(1 - pan); R[idx[m]] += y * math.sqrt(pan); verb[idx[m]] += y * wet
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else 0); return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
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
def pad(fs, dur):
    m = int(dur * SR); tt = np.arange(m) / SR
    x = sum(np.sin(2 * np.pi * f * tt + j) + 0.3 * np.sin(2 * np.pi * f * 2.003 * tt) for j, f in enumerate(fs))
    env = np.minimum(1, tt / 2.0) * np.clip((dur - tt) / 2.0, 0, 1)
    return _lp((x * env).astype(np.float32), 900) / len(fs)
def scratch(dur, seed, bright=1.0):  # 筆尖在紙上：帶通噪音＋紙纖維的細顆粒
    m = int(dur * SR); tt = np.arange(m) / SR; r = np.random.default_rng(seed)
    nz = r.standard_normal(m).astype(np.float32); band = _lp(nz, 5200 * bright) - _lp(nz, 1400 * bright)
    grain = (r.random(m) < 0.004).astype(np.float32) * r.standard_normal(m).astype(np.float32); grain = _lp(grain, 3000)
    wob = 0.65 + 0.35 * np.sin(2 * np.pi * (2.3 + r.random()) * tt + r.random() * 6)
    env = np.minimum(1, tt / 0.08) * np.clip((dur - tt) / 0.15, 0, 1)
    x = (band * wob + grain * 3) * env; return (x / (np.abs(x).max() + 1e-9)).astype(np.float32)
def shimmer(dur):  # 虛線浮出：一串很輕的高音小點
    m = int(dur * SR); x = np.zeros(m, np.float32)
    for j in range(9):
        a = int(j / 9 * dur * 0.8 * SR); f = 1568 * 2 ** (rng.integers(0, 8) * 2 / 12); k = int(0.6 * SR); tt = np.arange(k) / SR
        s = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.18) * 0.5; e = min(m, a + k); x[a:e] += s[:e - a].astype(np.float32)
    return x
def step():
    m = int(0.05 * SR); tt = np.arange(m) / SR; f = rng.uniform(380, 520)
    return (np.sin(2 * np.pi * f * tt * (1 - tt * 4)) * np.exp(-tt / 0.012)).astype(np.float32)
CH = [("C3", "C4 E4 G4 B4", "D5 B4 G4 E4 D4 C4", "C3 G3 E4"), ("A2", "A3 C4 E4 G4", "B4 A4 G4 E4 C4 A3", "A2 E3 C4"),
      ("F2", "F3 A3 C4 E4", "G4 E4 C4 A3 G3 F3", "F2 C3 A3"), ("G2", "G3 B3 D4 E4", "F#4 E4 D4 B3 A3 G3", "G2 D3 B3"),
      ("E2", "E3 G3 B3 D4", "E4 D4 B3 G3 F#3 E3", "E2 B2 G3"), ("F2", "F3 A3 C4 G4", "A4 G4 E4 D4 C4 A3", "F2 C3 A3")]
FF = D["ff"]; R0, END = D["reveal"], D["end"]
# 背景墊底：開頭 C、每口跟著和弦、快轉沿用第 5 口、揭曉回 C
put(pad([nf(x) for x in "C3 G3 E4".split()], D["intro"] + 2), 0, 0.05, 0.5, 0.3)
for b, (bass, up, down, pd) in zip(D["breaths"], CH):
    put(pad([nf(x) for x in pd.split()], b["b"] - b["a"] + 2), b["a"] - 0.5, 0.05, 0.5, 0.3)
    put(piano(nf(bass), 9.5, 0.8), b["a"], 0.09, 0.4, 0.4)
    for j, s in enumerate(up.split()): put(piano(nf(s), 2.6, 0.7), b["a"] + 0.15 + j * 0.95, 0.055, 0.42 + 0.06 * j, 0.45)
    for j, s in enumerate(down.split()): put(piano(nf(s), 2.6, 0.6), b["m"] + 0.15 + j * 0.95, 0.05, 0.66 - 0.05 * j, 0.45)
    # 招牌吸／吐
    put(sig_in(b["m"] - b["a"]), b["a"], 0.40, 0.5, 0.2); put(sig_out(b["b"] - b["m"]), b["m"], 0.48, 0.5, 0.35)
    # 動作：吸氣虛線浮出亮音；吐氣筆尖沙沙＋腳步（陰影那口改成鉛筆側鋒，低一點、寬一點）
    put(shimmer(b["m"] - b["a"]), b["a"] + 0.2, 0.05, 0.6, 0.6)
    sh = b["s"] == "shade"
    put(scratch(b["b"] - b["m"] - 0.2, 100 + b["i"], 0.55 if sh else 1.0), b["m"] + 0.1, 0.10 if sh else 0.075, 0.45, 0.1)
    if not sh:
        for k in range(int((b["b"] - b["m"]) / 0.36)): put(step(), b["m"] + 0.2 + k * 0.36, 0.035, 0.4 + 0.2 * (k % 2), 0.05)
    # 吸氣開頭章魚跳到下一個起點：輕輕一聲「啵」
    m = int(0.12 * SR); tt = np.arange(m) / SR; put((np.sin(2 * np.pi * (500 + 900 * tt / 0.12) * tt) * np.exp(-tt / 0.04)).astype(np.float32), b["a"] + 0.1, 0.05, 0.5, 0.3)
# 快轉：一連串短筆聲＋往上爬的琶音
put(pad([nf(x) for x in "E2 B2 G3".split()], FF["b"] - FF["a"] + 1.5), FF["a"] - 0.3, 0.05, 0.5, 0.3)
N = len(D["ffItems"])
for j in range(N):
    a = FF["a"] + j / N * (FF["b"] - FF["a"]); put(scratch(0.11, 300 + j), a, 0.06, 0.3 + 0.4 * rng.random(), 0.05)
ARP = "C4 E4 G4 B4 C5 E5 G5 B5".split()
for j in range(16): put(piano(nf(ARP[j % 8]) * (2 if j >= 8 else 1) / (2 if j >= 8 else 1), 1.4, 0.6), FF["a"] + j * (FF["b"] - FF["a"]) / 16, 0.045, 0.3 + 0.025 * j, 0.4)
# 揭曉：C 大調慢慢滾上去；片尾：輕和弦
put(pad([nf(x) for x in "C3 G3 E4".split()], TOTAL - R0 + 1), R0, 0.05, 0.5, 0.3)
put(piano(nf("C2"), 8, 0.9), R0, 0.11, 0.45, 0.4)
for j, s in enumerate("C3 G3 C4 E4 G4 C5 E5 G5".split()): put(piano(nf(s), 5, 0.8), R0 + 0.1 + j * 0.16, 0.065, 0.3 + 0.05 * j, 0.5)
for j, s in enumerate("F3 A3 C4 E4 C3 G3 C4 E4".split()): put(piano(nf(s), 4, 0.6), END + 0.1 + j * 0.45, 0.05, 0.5, 0.5)
for j, s in enumerate(["G4", "C5"]): put(piano(nf(s), 3, 0.6), 0.8 + j * 1.4, 0.055, 0.5, 0.5)
# 殘響＋頭尾淡入淡出
ir_n = int(2.2 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.7); ir = _lp(ir, 4000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(verb, ir.astype(np.float32))[:n].astype(np.float32) * 0.35
fade = np.minimum(1, t / 0.5) * np.clip((TOTAL - t) / 1.2, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max()
b0 = D["breaths"][0]
for a, bb, nm in [(0.5, 4, "開頭"), (b0["a"], b0["m"], "吸"), (b0["m"], b0["b"], "吐"), (FF["a"], FF["b"], "快轉"), (R0, END, "揭曉"), (END, TOTAL - 1, "片尾")]:
    s_ = st[int(a * SR):int(bb * SR)]; print(nm, round(20 * math.log10(np.sqrt((s_ ** 2).mean()) + 1e-9), 1), "dB")
with wave.open(sys.argv[1], "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print("→", sys.argv[1])
