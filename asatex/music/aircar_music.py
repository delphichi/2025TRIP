# 〈章魚空中車大賽〉配樂（2026-12-04）：原創、120 BPM（一小節 2 秒，跟吸 4／吐 6 對齊：吸＝2 小節、吐＝3 小節）
# 吸氣：鼓變輕＋往上掃的 riser＋旋翼聲音調升高；吐氣：全鼓組＋原創旋律；穿光圈＝咻＋叮（一圈比一圈高）；終點＝和弦＋煙火
import os, sys, json, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_); sys.path.insert(0, H_)
from roam_taipei_bookends_music import piano, marimba, glass, kick, snare, hat, bass, nf, SR, sig_in, sig_out, _lp, rng
TL = json.load(open(f"{A}/aircar/tl.json")); dur = TL["total"]; n = int((dur + 3) * SR)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.2):
    i0 = int(at * SR)
    if i0 >= n or i0 < 0: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * np.sqrt(1 - pan); R[i0:e] += y * np.sqrt(pan); V[i0:e] += y * wet
def nb(d, lo, hi):
    m = int(d * SR); z = rng.standard_normal(m).astype(np.float32); return (_lp(z, hi) - _lp(z, lo)).astype(np.float32)
def pluck(f, d=0.35):
    m = int(d * SR); tt = np.arange(m) / SR; x = (np.sign(np.sin(2 * np.pi * f * tt)) * 0.5 + np.sin(2 * np.pi * f * tt)) * np.exp(-tt / 0.09)
    return _lp(x.astype(np.float32), 3500)
BAR = 2.0; BT = 0.5; T0 = 0.5
BRS = TL["breaths"]; RACE0 = BRS[0]["t0"]; FIN = TL["finish"]
CH = [("E", "E3 G#3 B3", "E2"), ("C#m", "C#3 E3 G#3", "C#2"), ("A", "A2 C#3 E3", "A1"), ("B", "B2 D#3 F#3", "B1")]
MEL = [["B4", "G#4", "E5", "B4"], ["C#5", "B4", "G#4", "E4"], ["A4", "C#5", "E5", "C#5"], ["D#5", "F#5", "B4", "D#5"]]   # 原創動機，每拍一音
def phase(t):
    for b in BRS:
        ti = b["t0"] + b["tin"]
        if b["t0"] <= t < ti: return "in"
        if ti <= t < ti + b["tout"]: return "out"
    return None
nbar = int((dur - T0) / BAR) + 1
for k in range(nbar):
    t = T0 + k * BAR; name, chord, root = CH[k % 4]
    if t >= dur - 1: break
    ph = phase(t + 0.01); race = RACE0 <= t < FIN; post = t >= FIN
    for q, s in enumerate(chord.split()): put(piano(nf(s), 2.2, 0.6), t + q * 0.01, 0.05 if race else 0.07, 0.4, 0.35)
    for b in range(4):
        tb = t + b * BT
        if race:
            put(kick(), tb, 0.36 if ph == "out" else 0.22, 0.5, 0.02)
            if ph == "out": put(hat(False), tb + BT / 2, 0.06, 0.65, 0.05); put(bass(nf(root), 0.22), tb, 0.2, 0.5, 0); put(bass(nf(root) * 2, 0.2), tb + BT / 2, 0.12, 0.5, 0)
            if ph == "out" and b in (1, 3): put(snare(), tb, 0.14, 0.52, 0.12)
            for e in range(2): put(pluck(nf(chord.split()[(b * 2 + e) % 3]) * 2), tb + e * BT / 2, 0.05, 0.3 + 0.4 * e, 0.2)
            if ph == "out": put(marimba(nf(MEL[k % 4][b]), 0.6, 0.9), tb, 0.08, 0.6, 0.3)
        elif t < RACE0 and t > 4.5:
            put(kick(), tb, 0.15, 0.5, 0.02)
        elif post and b == 0: put(kick(), tb, 0.14, 0.5, 0.02)
# 倒數嗶嗶
def beep(f, d=0.18):
    m = int(d * SR); tt = np.arange(m) / SR; return (np.sin(2 * np.pi * f * tt) * np.minimum(1, tt / 0.005) * np.clip((d - tt) / 0.04, 0, 1)).astype(np.float32)
for a in (5.2, 6.1, 7.0): put(beep(880), a, 0.18, 0.5, 0.1)
put(beep(1760, 0.5), 7.9, 0.2, 0.5, 0.2)
# 旋翼聲：音高跟轉速
f = np.full(n, 70.0, np.float32); tt = np.arange(n) / SR; amp = np.full(n, 0.0, np.float32)
amp[tt > 0] = 0.15; amp[tt > 5] = 0.4
for b in BRS:
    i0, i1, i2 = int(b["t0"] * SR), int((b["t0"] + b["tin"]) * SR), int((b["t0"] + b["tin"] + b["tout"]) * SR)
    f[i0:i1] = np.linspace(110, 170, i1 - i0); f[i1:i2] = np.linspace(170, 130, i2 - i1); amp[i0:i2] = 0.6
f[(tt > 5) & (tt < RACE0)] = 100; f[tt >= FIN] = 95; amp[tt >= FIN] = np.clip(0.5 - (tt[tt >= FIN] - FIN) * 0.05, 0.08, 0.5)
amp = _lp(amp, 3); ph_ = 2 * np.pi * np.cumsum(f) / SR; buzz = (np.sin(ph_) + 0.5 * np.sin(2 * ph_ + 1) + 0.25 * np.sin(4 * ph_)) * (0.7 + 0.3 * np.sin(2 * np.pi * 11 * tt))
hum = _lp((buzz * amp).astype(np.float32), 900) * 0.05 + _lp(rng.standard_normal(n).astype(np.float32), 1500) * amp * 0.012
L[:n] += hum; R[:n] += hum
# 吸氣 riser
for b in BRS:
    x = nb(b["tin"], 800, 6000); x *= np.linspace(0, 1, len(x)).astype(np.float32) ** 2; put(x, b["t0"], 0.05, 0.5, 0.2)
    put(sig_in(b["tin"]), b["t0"], 0.42, 0.5, 0.15); put(sig_out(b["tout"]), b["t0"] + b["tin"], 0.42, 0.5, 0.15)
# 穿光圈：咻＋叮（一圈比一圈高）
NOTES = [["E5", "G#5"], ["F#5", "B5"], ["G#5", "C#6"], ["A5", "E6"], ["B5", "E6", "G#6"]]
for i, b in enumerate(BRS):
    tp = b["t0"] + b["tin"] + b["tout"]; w = nb(1.0, 400, 4000); w *= np.sin(np.linspace(0, np.pi, len(w))).astype(np.float32) ** 2; put(w, tp - 0.6, 0.12, 0.3, 0.1)
    for q, s in enumerate(NOTES[i]): put(glass(nf(s), 1.4), tp + q * 0.08, 0.12, 0.4 + 0.1 * q, 0.45)
w = nb(1.2, 300, 3000); w *= np.sin(np.linspace(0, np.pi, len(w))).astype(np.float32) ** 2; put(w, TL["overtake"] + 1.0, 0.1, 0.8, 0.1)   # 超車
# 終點＋煙火
for s in ["E2", "B2", "E3", "G#3", "B3", "E4", "G#4", "B4"]: put(piano(nf(s), 5.0, 0.8), FIN, 0.07, 0.5, 0.45)
for f_ in range(8):
    t0 = FIN + 0.3 + f_ * 0.9; put(kick() * 0.8, t0, 0.14, 0.3 + 0.06 * f_, 0.5)
    for j in range(10): put(nb(0.05, 2000, 9000), t0 + 0.15 + j * 0.05 + rng.uniform(0, 0.03), 0.035, 0.3 + 0.06 * f_, 0.4)
for s in ["E3", "B3", "E4", "G#4", "D#5"]: put(piano(nf(s), 6.0, 0.6), TL["endBrand"], 0.06, 0.5, 0.5)
ir_n = int(1.4 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.4); ir = _lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
fade = np.clip((dur - tt) / 1.5, 0, 1) * np.minimum(1, tt / 0.3)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max(); st = st[: int(dur * SR)]
out = f"{A}/aircar/_music.wav"
with wave.open(out, "wb") as fo: fo.setnchannels(2); fo.setsampwidth(2); fo.setframerate(SR); fo.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 2))
