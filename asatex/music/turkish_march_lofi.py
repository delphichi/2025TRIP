# 莫札特〈土耳其進行曲〉lo-fi 版（2026-11-17 用戶：前 10 秒原曲 → 之後每小節倒過來 lo-fi → 最後 10 秒回原曲收尾）
# 創意：原曲 → lo-fi 用「錄音帶停下來」（速度與音高一起往下沉）銜接；lo-fi → 原曲用「錄音帶加速」回來。
# 原曲段：鋼琴，原速（♩=120，2/4）。lo-fi 段：60 BPM、每個音拉長一倍（用戶：還是太快），主題每個 2/4 小節自己倒過來，三輪（馬林巴→卡林巴＋鋼琴留白→馬林巴＋低八度鋼琴漸弱）。
# 編制照 jasmine_calm.py 的靜心 lo-fi 拉丁：慢琶音鋼琴、長音墊底、dembow 影子輕敲、沙鈴、軟貝斯、帶子微晃；不加黑膠沙沙聲（11/14 用戶要求）。
# 旋律同 turkish_march_afro.py（憑記憶，⚠ 待用戶對原譜）。只照原曲譜自己合成，不用任何錄音。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR
rng = np.random.default_rng(41)
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else 0); return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
def piano(f, dur=1.0, vel=0.7):
    m = int(dur * SR); tt = np.arange(m) / SR; x = np.zeros(m)
    for h in range(1, 8):
        fh = f * h * math.sqrt(1 + 0.0004 * h * h); dec = 1.8 / (1 + 0.45 * h)
        x += (0.55 ** (h - 1)) * np.sin(2 * np.pi * fh * tt + h) * (0.65 * np.exp(-tt / dec) + 0.35 * np.exp(-tt / (dec * 5)))
    return (_lp((x * np.minimum(1, tt / 0.004) * np.clip((dur - tt) / 0.15, 0, 1)).astype(np.float32), 1800 + 2600 * vel) * vel).astype(np.float32)
def marimba(f, d, vel=1.0):
    m = int((d + 1.2) * SR); tt = np.arange(m) / SR; wob = 1 + 0.0025 * np.sin(2 * np.pi * 0.7 * tt)
    x = np.sin(2 * np.pi * np.cumsum(f * wob) / SR) * np.exp(-tt / 0.8) + 0.25 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt / 0.1)
    return (x * np.minimum(1, tt / 0.004) * vel).astype(np.float32)
def kalimba(f, d):
    m = int((d + 1.0) * SR); tt = np.arange(m) / SR
    x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.8) + 0.3 * np.sin(2 * np.pi * 5.9 * f * tt) * np.exp(-tt / 0.04)
    return (x * np.minimum(1, tt / 0.002)).astype(np.float32)
def pad(fs, d):
    m = int(d * SR); tt = np.arange(m) / SR; x = sum(np.sin(2 * np.pi * f * tt + j) + 0.25 * np.sin(2 * np.pi * f * 2.004 * tt) for j, f in enumerate(fs))
    return _lp((x * np.minimum(1, tt / 1.5) * np.clip((d - tt) / 1.5, 0, 1)).astype(np.float32), 800) / len(fs)
def rim():
    m = int(0.06 * SR); tt = np.arange(m) / SR
    return ((np.sin(2 * np.pi * 1700 * tt) * 0.6 + np.sin(2 * np.pi * 820 * tt)) * np.exp(-tt / 0.012)).astype(np.float32)
def shaker():
    m = int(0.09 * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return ((nz - _lp(nz, 5000)) * np.sin(np.pi * tt / 0.09) ** 2).astype(np.float32)
def kick():
    m = int(0.3 * SR); tt = np.arange(m) / SR; f = 48 + 70 * np.exp(-tt / 0.03)
    return _lp((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.15)).astype(np.float32), 300)
def bass(f, d):
    m = int(d * SR); tt = np.arange(m) / SR
    return _lp(((np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(4 * np.pi * f * tt)) * np.minimum(1, tt / 0.03) * np.exp(-tt / 1.4) * np.clip((d - tt) / 0.2, 0, 1)).astype(np.float32), 400)
s, e, q = .25, .5, 1
PICK = [("B4", s), ("A4", s), ("G#4", s), ("A4", s)]
M = [
    [("C5", e), (None, e), ("D5", s), ("C5", s), ("B4", s), ("C5", s)],
    [("E5", e), (None, e), ("F5", s), ("E5", s), ("D#5", s), ("E5", s)],
    [("B5", s), ("A5", s), ("G#5", s), ("A5", s), ("B5", s), ("A5", s), ("G#5", s), ("A5", s)],
    [("C6", q), ("A5", e), ("B5", e)],
    [("C6", e), ("B5", e), ("A5", e), ("G#5", e)],
    [("A5", e), ("E5", e), ("F5", e), ("D5", e)],
    [("C5", q), ("B4", q)],
    [("A4", q), (None, q)],
]
THEME = [nd for b in M for nd in b]
AUG = 2   # 11/17 用戶「還是太快」：lo-fi 段每個音拉長一倍（十六分→八分）
REV = [(nn, d * AUG) for b in M for nn, d in b[::-1]]   # 每個 2/4 小節自己倒過來
CHB = ["Am", "E", "F", "E"]
VO = {"Am": "A2 E3 G3 C4", "E": "E2 B2 D3 G#3", "F": "F2 C3 E3 A3"}
LH = {"Am": ["A2", "E3"], "E": ["E2", "B2"], "F": ["F2", "C3"]}
class Buf:
    def __init__(s_, sec): s_.n = int(sec * SR); s_.L = np.zeros(s_.n, np.float32); s_.R = np.zeros(s_.n, np.float32); s_.V = np.zeros(s_.n, np.float32)
    def put(s_, x, at, amp, pan=0.5, wet=0.25):
        i0 = int(at * SR)
        if i0 < 0 or i0 >= s_.n: return
        e_ = min(s_.n, i0 + len(x)); y = x[:e_ - i0] * amp
        s_.L[i0:e_] += y * math.sqrt(1 - pan); s_.R[i0:e_] += y * math.sqrt(pan); s_.V[i0:e_] += y * wet
    def mix(s_, rev=0.25, lp=None):
        ir_n = int(2.2 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.7); ir = _lp(ir, 4000); ir /= np.sqrt((ir ** 2).sum())
        w = fftconvolve(s_.V, ir.astype(np.float32))[:s_.n].astype(np.float32) * rev
        l, r = s_.L + w, s_.R + np.roll(w, 400)
        if lp: l, r = _lp(l, lp), _lp(r, lp)
        return np.stack([l, r], 1)
def original(extra_end=0.0, bpm=120):   # 原曲：鋼琴，右手主題＋左手「咚恰」
    bt = 60 / bpm; buf = Buf((1 + 16) * bt + 2.0 + extra_end); T = lambda b: 0.05 + b * bt
    b = 0
    for nn, d in PICK + THEME:
        if nn: buf.put(piano(nf(nn), d * bt + 0.6, 0.8), T(b), 0.2, 0.55, 0.2)
        b += d
    for k in range(8):   # 每個 2/4 小節：低音＋和弦
        c = CHB[k // 2]; lo, hi = LH[c]
        buf.put(piano(nf(lo), 0.45, 0.6), T(1 + k * 2), 0.1, 0.4, 0.15); buf.put(piano(nf(hi), 0.3, 0.5), T(1 + k * 2 + 0.5), 0.06, 0.4, 0.15)
        buf.put(piano(nf(hi), 0.3, 0.5), T(1 + k * 2 + 1.5), 0.06, 0.4, 0.15)
    return buf.mix(0.2), (1 + 16) * bt
def tape(x, ramp, slow_down=True):
    # 錄音帶效果：速度從 1 → 0（停下來）或 0 → 1（啟動），音高一起變
    n = len(x); k = int(ramp * SR); out = []
    if slow_down:
        body, tail = x[:n - k], x[n - k:]
        sp = np.linspace(1, 0.05, k) ** 1.5; pos = np.cumsum(sp); pos = pos[pos < len(tail) - 1]
        res = np.stack([np.interp(pos, np.arange(len(tail)), tail[:, c]) for c in range(2)], 1) * np.linspace(1, 0, len(pos))[:, None]
        return np.concatenate([body, res])
    head, body = x[:k * 2], x[k * 2:]
    sp = np.linspace(0.05, 1, k * 2) ** 1.5; pos = np.cumsum(sp); pos = pos[pos < len(head) - 1]
    res = np.stack([np.interp(pos, np.arange(len(head)), head[:, c]) for c in range(2)], 1) * np.linspace(0, 1, len(pos))[:, None]
    return np.concatenate([res, body])
# ── lo-fi 段：76 BPM，五輪 ──
BPM = 60; bt = 60 / BPM; LOOPS = 3; LB = 16 * AUG; lo_b = LOOPS * LB + 4
lo = Buf(lo_b * bt + 4.0); T = lambda b: 0.1 + b * bt
NBAR = LOOPS * LB // 4
for bar in range(NBAR + 1):
    b0 = bar * 4; c = CHB[(bar // AUG) % 4] if bar < NBAR else "Am"; lp_ = bar // (LB // 4)
    lo.put(pad([nf(x) for x in VO[c].split()], 4 * bt + 2.5), T(b0) - 0.3, 0.05, 0.5, 0.3)
    lo.put(bass(nf(VO[c].split()[0]) / 2, 4 * bt), T(b0), 0.22, 0.5, 0.05)
    for k, sn in enumerate(VO[c].split()): lo.put(piano(nf(sn), 3.0, 0.55), T(b0 + 0.1 + k * 0.5), 0.05, 0.35 + 0.05 * k, 0.4)
    if lp_ != 1 and bar < NBAR:   # 第 2 輪留白：只有琶音、墊底、卡林巴
        for st in range(16):
            if st in (3, 6, 11, 14): lo.put(rim(), T(b0 + st / 4), 0.05, 0.4, 0.15)
            if st % 2 == 0: lo.put(shaker(), T(b0 + st / 4) + rng.normal(0, 0.006), 0.022 * (1.2 if st % 4 == 2 else 0.8), 0.65, 0.1)
            if st in (0, 10): lo.put(kick(), T(b0 + st / 4), 0.25, 0.5, 0.02)
for lp_ in range(LOOPS):
    b = lp_ * LB
    for nn, d in REV:
        if nn:
            f = nf(nn); at = T(b) + rng.normal(0, 0.008); v = 0.8 if lp_ == 2 else 1.0
            if lp_ in (0, 2): lo.put(marimba(f, d * bt, v), at, 0.14 * (1 - 0.15 * (lp_ == 2)), 0.58, 0.35)
            if lp_ == 1: lo.put(kalimba(f, d * bt), at, 0.13, 0.55, 0.5); lo.put(piano(f, d * bt + 1.5, 0.5), at + 0.01, 0.06, 0.5, 0.45)
            if lp_ == 2: lo.put(piano(f / 2, d * bt + 1.2, 0.5), at + 0.02, 0.08, 0.42, 0.45)
        b += d
lofi = lo.mix(0.32, lp=5500)
# ── 接起來：原曲（尾巴錄音帶停）→ lo-fi → 原曲（開頭錄音帶加速）──
A1, a_len = original(extra_end=0.0, bpm=60);   # 11/17 用戶：開頭結尾也都 60 BPM
A1 = A1[:int((a_len + 0.6) * SR)]; A1 = tape(A1, 2.0, True)
A2, _ = original(extra_end=1.0, bpm=60); A2 = tape(A2, 0.7, False)
def xfade(a, b, sec):
    k = int(sec * SR); w = np.linspace(0, 1, k)[:, None]; mid = a[-k:] * (1 - w) + b[:k] * w
    return np.concatenate([a[:-k], mid, b[k:]])
lofi_n = lofi * (0.95 / max(1e-6, np.abs(lofi).max())); A1 *= 0.9 / np.abs(A1).max(); A2 *= 0.9 / np.abs(A2).max()
lofi_cut = lofi_n[:int((lo_b * bt + 0.6) * SR)]
full = xfade(np.concatenate([A1, np.zeros((int(0.15 * SR), 2), np.float32)]), lofi_cut, 0.25)
full = xfade(full, A2, 0.8)
t = np.arange(len(full)) / SR; dur = len(full) / SR; fade = np.clip((dur - t) / 1.2, 0, 1)
full = full * fade[:, None]; full *= 0.85 / np.abs(full).max()
out = f"{A}/完成檔/music/土耳其進行曲-倒過來-靜心lofi拉丁-每小節倒.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((full * 32767).astype(np.int16).tobytes())
print(f"原曲 {len(A1) / SR:.1f}s → lo-fi {len(lofi_cut) / SR:.1f}s → 原曲 {len(A2) / SR:.1f}s；共 {dur:.1f}s")
print(out)
