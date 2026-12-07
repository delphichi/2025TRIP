# 六款呼吸面板 Shorts 配樂（2026-12-04）：靜、不用鼓。鋪底＋稀疏鋼琴（原創旋律）＋招牌吸／吐聲＋只放畫面上看得到的動作音。
# 用法：python3 vortex_music.py 01..06 → vortex/video/_music_0N.wav（時間讀 vortex/video/tl_0N.json）
import os, sys, json, wave, numpy as np
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_); sys.path.insert(0, H_)
from roam_taipei_bookends_music import piano, glass, marimba, sweep, beep, nf, SR, sig_in, sig_out, _lp
K = sys.argv[1]; V = f"{A}/vortex/video"; TL = json.load(open(f"{V}/tl_{K}.json"))
N = int((TL["total"] + 0.5) * SR); mus = np.zeros(N, np.float32); fx = np.zeros(N, np.float32)
def put(buf, x, t, gain=1.0):
    s = int(t * SR); e = min(N, s + len(x))
    if 0 <= s < N: buf[s:e] += (x[: e - s] * gain).astype(np.float32)
def pad(fs, d):
    m = int(d * SR); tt = np.arange(m) / SR; x = np.zeros(m)
    for f in fs:
        for det in (-0.6, 0.6): x += np.sin(2 * np.pi * (f + det) * tt) + 0.3 * np.sin(2 * np.pi * 2 * (f + det) * tt)
    env = np.minimum(1, tt / 1.5) * np.clip((d - tt) / 1.5, 0, 1)
    return _lp((x * env / len(fs)).astype(np.float32), 1400)
# 每款一個調＋四和弦循環（自己的進行）＋五聲音階旋律
KEYS = {"01": ["D3 A3 F#4", "B2 F#3 D4", "G2 D3 B3", "A2 E3 C#4"], "02": ["F2 C3 A3", "D2 A2 F3", "A#1 F2 D3", "C2 G2 E3"],
        "03": ["E3 B3 G#4", "C#3 G#3 E4", "A2 E3 C#4", "B2 F#3 D#4"], "04": ["G2 D3 B3", "E2 B2 G3", "C3 G3 E4", "D3 A3 F#4"],
        "05": ["C3 G3 E4", "A2 E3 C4", "F2 C3 A3", "G2 D3 B3"], "06": ["A2 E3 C#4", "F#2 C#3 A3", "D3 A3 F#4", "E3 B3 G#4"]}
PENT = {"01": "D5 E5 F#5 A5 B5", "02": "F4 G4 A4 C5 D5", "03": "E5 F#5 G#5 B5 C#6", "04": "G4 A4 B4 D5 E5", "05": "C5 D5 E5 G5 A5", "06": "A4 B4 C#5 E5 F#5"}[K].split()
L = sum(d for _, d in TL["ph"]); CH = KEYS[K]; rng = np.random.default_rng(int(K) * 13)
t, i = 0.0, 0
while t < TL["total"]:
    seg = min(L if t >= TL["t0"] else TL["t0"], TL["total"] - t) if t < TL["end0"] else TL["total"] - t
    fs = [nf(n) for n in CH[i % 4].split()]; put(mus, pad(fs, seg + 1.5), t, 0.5)
    put(mus, piano(fs[0] / 2, 3.0, 0.5), t, 0.5)
    # 旋律：每段 3–4 個音，吐氣段更稀
    mi = 2
    for b in np.arange(0, seg - 1, 1.3):
        if rng.random() < 0.55:
            mi = int(np.clip(mi + rng.choice([-2, -1, 1, 2]), 0, 4)); put(mus, piano(nf(PENT[mi]), 2.2, 0.35), t + b + 0.2, 0.32)
    t += seg; i += 1
# 招牌呼吸聲（輕停段不放聲）
for c in TL["caps"]:
    if c["kind"]: continue
    d = c["t1"] - c["t0"]
    if c["p"] == "in": put(fx, sig_in(d), c["t0"], 0.32)
    elif c["p"] == "out": put(fx, sig_out(d), c["t0"], 0.32)
# 開頭卡三行各一聲玻璃；片尾一聲
for c, f in zip([c for c in TL["caps"] if c["kind"] in ("q", "a", "c")], ["A5", "C#6", "E6"]): put(fx, glass(nf(f), 1.4), c["t0"], 0.05)
put(fx, glass(nf("E6"), 2.0), TL["end0"] + 0.3, 0.06); put(fx, glass(nf("B5"), 2.0), TL["end0"] + 4.9, 0.05)
# 看得到的動作音
outs = [c for c in TL["caps"] if not c["kind"] and c["p"] == "out"]
for j, c in enumerate(outs):
    a, b = c["t0"], c["t1"]
    if K == "01": put(fx, sweep(1.2)[::-1].copy(), a + 0.05, 0.05)                         # 念頭膠囊甩出去
    if K == "02": put(fx, glass(nf("C6"), 1.2), b - 0.15, 0.05)                              # 清單變「已放下」
    if K == "04": [put(fx, glass(nf(n), 1.4), a + 0.05 + q * 0.08, 0.04) for q, n in enumerate(["D6", "G6", "B6"])]  # 星星變金
    if K == "05": put(fx, sweep(b - a - 0.6), a, 0.025); put(fx, glass(nf("G5"), 1.2), a + (b - a) * 0.9, 0.06)       # 光點飛過去＋收到
    if K == "06": put(fx, beep(nf("E6"), 0.07), b - 0.02, 0.05); put(fx, glass(nf("A6"), 1.0), b, 0.04)               # 計數器 +1
if K == "03":  # 格子一秒亮一欄
    for c in [c for c in TL["caps"] if not c["kind"]]:
        for s in range(int(c["t1"] - c["t0"])): put(fx, marimba(nf("E6"), 0.4, 0.6), c["t0"] + s + 0.5, 0.025)
if K == "06": [put(fx, glass(nf(n), 1.6), outs[-1]["t1"] + q * 0.1, 0.05) for q, n in enumerate(["A5", "C#6", "E6", "A6"])]  # 徽章亮
mix = mus / max(1e-6, np.abs(mus).max()) * 0.35 + fx
tt = np.arange(N) / SR; mix *= np.minimum(1, tt / 1.0) * np.clip((TL["total"] - tt) / 2.0, 0, 1)
mix = (mix / np.abs(mix).max() * 0.9).astype(np.float32)
with wave.open(f"{V}/_music_{K}.wav", "wb") as o: o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes())
print("→", K, f"{N / SR:.1f}s")
