# 〈小星星〉逆行（倒過來寫）鋼琴版（11/14 用戶：「小星星倒過來用鋼琴試試」）
# 原曲＝法國民謠 Ah! vous dirai-je, maman（公共財）。逆行＝音符順序和節奏一起倒過來：
#   原 Do Do Sol Sol La La Sol—  →  倒 Sol— La La Sol Sol Do Do（長音跑到樂句開頭，變成「先停一下再走」）
# 輸出：小星星-原曲.wav（對照）、小星星-倒過來.wav
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR
rng = np.random.default_rng(3)
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else 0); return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
def piano(f, dur=3.0, vel=1.0):
    m = int(dur * SR); tt = np.arange(m) / SR; x = np.zeros(m)
    for h in range(1, 10):
        fh = f * h * math.sqrt(1 + 0.0004 * h * h)
        if fh > 10000: break
        dec = 1.8 / (1 + 0.45 * h) * (1.4 if f < 200 else 1.0)
        x += (0.6 ** (h - 1)) * np.sin(2 * np.pi * fh * tt + h) * (0.7 * np.exp(-tt / dec) + 0.3 * np.exp(-tt / (dec * 5)))
    ham = _lp(rng.standard_normal(m).astype(np.float32), 2500) * np.exp(-tt / 0.008) * 0.25
    x = (x + ham) * np.minimum(1, tt / 0.004) * np.clip((dur - tt) / 0.4, 0, 1)
    return (_lp(x.astype(np.float32), 1800 + 3000 * vel) * vel).astype(np.float32)
# 原曲（音名＋拍數）
A_ = [("C5", 1), ("C5", 1), ("G5", 1), ("G5", 1), ("A5", 1), ("A5", 1), ("G5", 2)]
B_ = [("F5", 1), ("F5", 1), ("E5", 1), ("E5", 1), ("D5", 1), ("D5", 1), ("C5", 2)]
C_ = [("G5", 1), ("G5", 1), ("F5", 1), ("F5", 1), ("E5", 1), ("E5", 1), ("D5", 2)]
ORIG = A_ + B_ + C_ + C_ + A_ + B_
RETRO = ORIG[::-1]
# 和弦：每 2 拍一個（原曲用原本的配法；倒過來版重新配，讓長音開頭的樂句聽起來像在「抬頭」）
CH_O = ["C", "C", "F", "C", "F", "C", "G", "C"] + ["C", "F", "C", "G"] * 2 + ["C", "C", "F", "C", "F", "C", "G", "C"]
CH_R = ["C", "G", "Am", "F", "G", "Am", "G", "C"] + ["G", "C", "F", "G", "Em", "Am", "Dm", "G"] + ["C", "G", "Am", "F", "G", "F", "G", "C"]
CHORD = {"C": "C3 G3 C4 E4", "G": "G2 D3 G3 B3", "F": "F2 C3 F3 A3", "Am": "A2 E3 A3 C4", "Em": "E2 B2 E3 G3", "Dm": "D3 A3 D4 F4"}
def render(mel, chords, bpm, out, tail_chord="C"):
    beat = 60 / bpm; total_beats = sum(d for _, d in mel); dur = total_beats * beat + 4.5; n = int(dur * SR)
    L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
    def put(x, at, amp, pan, wet=0.35):
        i0 = int(at * SR); e = min(n, i0 + len(x)); y = x[:e - i0] * amp
        L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
    t0 = 0.6; b = 0
    for i, (s, d) in enumerate(mel):  # 右手旋律：句首重一點、稍微不準的人味
        vel = 0.85 if b % 8 == 0 else 0.72 + 0.06 * rng.random()
        put(piano(nf(s), d * beat + 1.8, vel), t0 + b * beat + rng.normal(0, 0.008), 0.16, 0.58)
        b += d
    for j, c in enumerate(chords):  # 左手：分解和弦，2 拍走 4 個八分音符
        ns = CHORD[c].split()
        for k, s in enumerate([ns[0], ns[1], ns[2], ns[3]]):
            put(piano(nf(s), 1.6, 0.55), t0 + (j * 2 + k * 0.5) * beat + rng.normal(0, 0.006), 0.075, 0.38)
    end = t0 + total_beats * beat
    for k, s in enumerate(CHORD[tail_chord].split() + ["C5"]): put(piano(nf(s), 4.0, 0.6), end + k * 0.07, 0.09, 0.45)
    ir_n = int(2.4 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.8); ir = _lp(ir, 4500); ir /= np.sqrt((ir ** 2).sum())
    wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
    t = np.arange(n) / SR; fade = np.minimum(1, t / 0.05) * np.clip((dur - t) / 1.5, 0, 1)
    st = np.stack([(L + wet) * fade, (R + np.roll(wet, 500)) * fade], 1); st *= 0.8 / np.abs(st).max()
    with wave.open(out, "wb") as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
    print(out, round(dur, 1), "秒")
O = f"{A}/完成檔/music"; os.makedirs(O, exist_ok=True)
render(ORIG, CH_O, 96, f"{O}/小星星-原曲.wav")
render(RETRO, CH_R, 84, f"{O}/小星星-倒過來.wav")
names = {"C": "Do", "D": "Re", "E": "Mi", "F": "Fa", "G": "Sol", "A": "La"}
fmt = lambda seq: " ".join(names[s[0]] + ("—" if d == 2 else "") for s, d in seq)
for i in range(0, len(RETRO), 7): print(fmt(RETRO[i:i + 7]))
