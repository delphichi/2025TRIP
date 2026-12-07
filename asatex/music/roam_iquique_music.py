# 〈地圖漫遊・伊基克〉配樂（2026-12-04）：跟 lowpoly/roam_tl.json 對拍，92 BPM 一步一拍；漫遊規則：原創旋律＋每小節倒彈＋雷鬼頓 dembow
# 地圖段（0–50 拍）：紙張沙沙、只有鋼琴＋輕大鼓；城市每長一圈＝一串上行木琴；俯衝＝風聲＋白光叮。
# 商店街（50–142 拍）：全編制、走路時每拍腳步；每家店抵達＝門鈴叮咚；每口吸吐＝招牌呼吸聲。142 拍收成和弦。
import os, sys, json, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_); sys.path.insert(0, H_)
from roam_taipei_bookends_music import piano, marimba, glass, kick, snare, hat, bass, step_snd, nf, MR, CH, CHORD, ROOT, beat, SR, sig_in, sig_out, _lp, rng
TL = json.load(open(f"{A}/lowpoly/roam_tl.json")); TB = round(TL["total"] / beat); A_END = round(TL["aEnd"] / beat); END0 = round(TL["end0"] / beat)
dur = TL["total"]; n = int((dur + 3) * SR)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32); T = lambda b: b * beat
def put(x, at, amp, pan=0.5, wet=0.2):
    i0 = int(at * SR)
    if i0 >= n or i0 < 0: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * np.sqrt(1 - pan); R[i0:e] += y * np.sqrt(pan); V[i0:e] += y * wet
def noise_band(d, lo, hi):
    m = int(d * SR); nz = rng.standard_normal(m).astype(np.float32); return (_lp(nz, hi) - _lp(nz, lo)).astype(np.float32)
# 紙張沙沙（開場）
x = noise_band(2.2, 1200, 6000); x *= np.sin(np.linspace(0, np.pi, len(x))).astype(np.float32) ** 2; put(x, 0.2, 0.06, 0.45, 0.1)
# 鼓
for bb in range(TB * 4):
    b = bb / 4; s16 = bb % 8
    if 6 <= b < A_END - 4:
        if s16 == 0: put(kick(), T(b), 0.22, 0.5, 0.02)
        if s16 % 4 == 0 and b >= 12: put(hat(False), T(b), 0.03, 0.62, 0.05)
    elif A_END <= b < END0:
        if s16 in (0, 4): put(kick(), T(b), 0.34, 0.5, 0.02)
        if s16 in (3, 6) and b >= A_END + 4: put(snare(), T(b), 0.14, 0.52, 0.12)
        if s16 % 2 == 0: put(hat(s16 == 6), T(b), 0.05 if s16 % 4 else 0.032, 0.62, 0.05)
    elif END0 <= b < TB - 4 and s16 == 0 and int(b) % 2 == 0: put(kick(), T(b), 0.18, 0.5, 0.02)
# 和聲＋旋律（地圖段只有鋼琴）
for bar in range(TB // 4 + 1):
    b0 = bar * 4; c = CH[bar % 4]
    if b0 >= TB - 2: break
    full = A_END <= b0 < END0
    for bb in range(0, 4, 2):
        if full:
            for off, l2 in ((0, 0.7), (0.75, 0.7), (1.5, 0.45)): put(bass(nf(ROOT[c]) * (1.5 if off == 1.5 else 1), l2 * beat), T(b0 + bb + off), 0.22, 0.5, 0.0)
        for off in ((0.75, 1.5) if full else (0,)):
            for q, s in enumerate(CHORD[c].split()): put(piano(nf(s), 0.5 if full else 2.2, 0.55), T(b0 + bb + off) + q * 0.004, 0.035 if full else 0.03, 0.35, 0.25)
    if b0 >= 4:
        b = 0
        for s, d in MR[(bar + 1) % 4]:
            amp = 0.09 if full else 0.06
            if (bar // 4) % 2 == 0 or not full: put(piano(nf(s), d * beat + 0.8, 0.8), T(b0 + b), amp, 0.6, 0.3)
            else: put(marimba(nf(s), d * beat + 1.0, 0.9), T(b0 + b), amp * 0.9, 0.58, 0.3)
            b += d
# 呼吸聲
for br in TL["breaths"]: put(sig_in(br["tin"]), br["t0"], 0.42, 0.5, 0.15); put(sig_out(br["tout"]), br["t0"] + br["tin"], 0.42, 0.5, 0.15)
# 城市長一圈：吸氣時一串上行木琴
UP = ["B4", "C#5", "D#5", "F#5", "G#5", "B5"]
for k, br in enumerate([b for b in TL["breaths"] if b["where"] == "map"]):
    for q, s in enumerate(UP[: 3 + k]): put(marimba(nf(s), 1.2, 0.8), br["t0"] + q * br["tin"] / (3 + k), 0.07, 0.3 + 0.08 * q, 0.35)
# Awaluz7 在地圖上小跳（每拍一聲輕腳步）；吐氣時也走
for st in range(1, 12): put(step_snd(), T(st) + 0.01, 0.05, 0.5, 0.05)
for br in [b for b in TL["breaths"] if b["where"] == "map"]:
    for q in range(6): put(step_snd(), br["t0"] + br["tin"] + q * beat + 0.01, 0.05, 0.5, 0.05)
# 俯衝：風聲＋白光叮
x = noise_band(3.2, 300, 3000); x *= np.linspace(0, 1, len(x)).astype(np.float32) ** 2; put(x, T(46.5), 0.08, 0.5, 0.2)
for q, s in enumerate(["B5", "D#6", "F#6", "B6"]): put(glass(nf(s), 1.6), T(49.6) + q * 0.06, 0.08, 0.4 + 0.07 * q, 0.5)
# 商店街：走路腳步（Awaluz7 在走的拍子）＋到店門鈴
walk = [(TL["walkStart"], TL["shops"][0]["greet"])] + [(s["greet"] + 12 * beat, n2["greet"]) for s, n2 in zip(TL["shops"], TL["shops"][1:])]
for a, b in walk:
    t = a
    while t < b - 0.05: put(step_snd(), t + 0.01, 0.08, 0.45 + 0.1 * (round(t / beat) % 2), 0.05); t += beat
for s in TL["shops"]:
    put(glass(nf("G#5"), 1.4), s["greet"], 0.1, 0.45, 0.35); put(glass(nf("E5"), 1.6), s["greet"] + 0.45, 0.1, 0.55, 0.35)
# 片尾和弦
for s in ["B2", "F#3", "B3", "D#4", "F#4", "B4", "C#5"]: put(piano(nf(s), 5.0, 0.75), T(END0), 0.07, 0.5, 0.45)
for q, s in enumerate(["F#5", "B5", "D#6", "F#6"]): put(glass(nf(s), 1.8), T(END0) + 0.3 + q * 0.1, 0.06, 0.4 + 0.06 * q, 0.5)
ir_n = int(1.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45); ir = _lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
t = np.arange(n) / SR; fade = np.clip((dur - t) / 1.6, 0, 1) * np.minimum(1, t / 0.3)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max(); st = st[: int(dur * SR)]
out = f"{A}/lowpoly/roam/_music.wav"
with wave.open(out, "wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 2), "秒")
