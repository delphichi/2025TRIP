# 〈章魚漫遊・台北〉片頭／片尾配樂（2026-11-27）：跟 stampbook/map_video.html 對拍，92 BPM 一步一拍。
# 漫遊系列規則：原創旋律＋每小節倒著彈＋雷鬼頓 dembow（見 feedback_roam_music）。台北用 D 大調五聲音階（D E F# A B）。
# 吸／吐＝招牌呼吸聲 sound/signature.py。音效都看得到才放：開機嗶、路線亮點叮（片頭）、印章碰＋叮、郵冊翻頁（片尾）、走路腳步（練呼吸／最後一口）。
# 用法：python3 roam_taipei_bookends_music.py → 完成檔/stampbook/影片/_music-intro.wav、_music-outro.wav
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR, sig_in, sig_out
BPM = 92; beat = 60 / BPM
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else 0); return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
def piano(f, dur=2.0, vel=1.0):
    m = int(dur * SR); tt = np.arange(m) / SR; x = np.zeros(m)
    for h in range(1, 10):
        fh = f * h * math.sqrt(1 + 0.0004 * h * h)
        if fh > 10000: break
        dec = 1.5 / (1 + 0.45 * h)
        x += (0.6 ** (h - 1)) * np.sin(2 * np.pi * fh * tt + h) * (0.7 * np.exp(-tt / dec) + 0.3 * np.exp(-tt / (dec * 5)))
    x = x * np.minimum(1, tt / 0.003) * np.clip((dur - tt) / 0.15, 0, 1)
    return (_lp(x.astype(np.float32), 2000 + 3500 * vel) * vel).astype(np.float32)
def marimba(f, d, vel=1.0):
    m = int(d * SR); tt = np.arange(m) / SR
    x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.7) + 0.25 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt / 0.1)
    return (x * np.minimum(1, tt / 0.004) * np.clip((d - tt) / 0.2, 0, 1) * vel).astype(np.float32)
def glass(f, d=1.6):
    m = int(d * SR); tt = np.arange(m) / SR
    x = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.01 * tt) * np.exp(-tt / 0.3) + 0.2 * np.sin(2 * np.pi * f * 3.98 * tt) * np.exp(-tt / 0.15)) * np.exp(-tt / 0.6)
    return (x * np.minimum(1, tt / 0.002)).astype(np.float32)
def kick():
    m = int(0.35 * SR); tt = np.arange(m) / SR; f = 45 + 110 * np.exp(-tt / 0.03)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.16)).astype(np.float32)
rng = np.random.default_rng(27)
def snare():
    m = int(0.18 * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return (np.sin(2 * np.pi * 210 * tt) * np.exp(-tt / 0.03) * 0.6 + (_lp(nz, 7000) - _lp(nz, 1500)) * np.exp(-tt / 0.06) * 1.4).astype(np.float32)
def hat(open_=False):
    m = int((0.12 if open_ else 0.04) * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return ((nz - _lp(nz, 7000)) * np.exp(-tt / (0.05 if open_ else 0.012))).astype(np.float32)
def bass(f, dur):
    m = int(dur * SR); tt = np.arange(m) / SR
    x = np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 2 * f * tt) + 0.15 * np.sign(np.sin(2 * np.pi * f * tt))
    return _lp((x * np.minimum(1, tt / 0.01) * np.clip((dur - tt) / 0.05, 0, 1) * np.exp(-tt / 0.6)).astype(np.float32), 600)
def step_snd():
    m = int(0.09 * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return (_lp(nz, 900) * np.exp(-tt / 0.02) * 3 + np.sin(2 * np.pi * 90 * tt) * np.exp(-tt / 0.03)).astype(np.float32)
def beep(f, d=0.09):
    m = int(d * SR); tt = np.arange(m) / SR
    return (np.sign(np.sin(2 * np.pi * f * tt)) * 0.3 + np.sin(2 * np.pi * f * tt)) .astype(np.float32) * np.clip((d - tt) / 0.02, 0, 1) * np.minimum(1, tt / 0.003)
def thud():   # 印章蓋下：低沉的木頭碰＋紙
    m = int(0.4 * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    body = np.sin(2 * np.pi * (70 + 60 * np.exp(-tt / 0.02)) * tt) * np.exp(-tt / 0.08)
    paper = (_lp(nz, 3500) - _lp(nz, 600)) * np.exp(-tt / 0.03)
    return (body * 1.2 + paper * 0.9).astype(np.float32)
def sweep(d):
    m = int(d * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32); u = tt / d
    lo = _lp(nz, 6000) - _lp(nz, 2500); hi = nz - _lp(nz, 4000)
    return ((lo * (1 - u) + hi * u) * u ** 2 * np.clip((d - tt) / 0.1, 0, 1)).astype(np.float32)
def page_flip(d):   # 翻頁：紙張刷過去的氣流（中段最大）＋落下時一聲輕拍
    m = int((d + 0.3) * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32); u = np.clip(tt / d, 0, 1)
    air = (_lp(nz, 5000) - _lp(nz, 800)) * np.sin(np.pi * u) ** 1.5 * (tt < d)
    slap = (_lp(nz, 3000) - _lp(nz, 300)) * np.exp(-np.clip(tt - d, 0, None) / 0.025) * (tt >= d)
    return (air * 0.8 + slap * 1.2).astype(np.float32)
# 原創旋律（D 大調五聲），每小節自己倒著彈
M = [[("A4", 1), ("B4", .5), ("A4", .5), ("F#4", 1), ("E4", 1)],
     [("D4", .5), ("E4", .5), ("F#4", 1), ("A4", 1.5), ("B4", .5)],
     [("D5", 1), ("B4", .5), ("A4", .5), ("B4", 1), ("A4", 1)],
     [("F#4", .5), ("E4", .5), ("D4", 1), ("E4", .5), ("F#4", .5), ("D4", 1)]]
MR = [bar[::-1] for bar in M]
CH = ["D", "Bm", "G", "A"]
CHORD = {"D": "D4 F#4 A4", "Bm": "D4 F#4 B4", "G": "D4 G4 B4", "A": "C#4 E4 A4"}
ROOT = {"D": "D2", "Bm": "B1", "G": "G1", "A": "A1"}
def render(part):
    TB = 48 if part == "intro" else 54
    dur = TB * beat + 3.0; n = int(dur * SR)
    L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
    T = lambda b: b * beat
    def put(x, at, amp, pan=0.5, wet=0.2):
        i0 = int(at * SR)
        if i0 >= n or i0 < 0: return
        e = min(n, i0 + len(x)); y = x[:e - i0] * amp
        L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
    BR = (34, 44)   # 呼吸段（兩段都是 34–44 拍：吸 34–38、吐 38–44）
    groove = (4, 34) if part == "intro" else (4, 34)
    tail = (44, 48) if part == "intro" else (44, 54)
    # 鼓：dembow；呼吸段只留輕大鼓；片頭 44 起停鼓、片尾 44 起停鼓
    for bb in range(TB * 4):
        b = bb / 4; s16 = bb % 8
        if groove[0] <= b < groove[1]:
            if s16 in (0, 4): put(kick(), T(b), 0.48, 0.5, 0.02)
            if s16 in (3, 6): put(snare(), T(b), 0.24, 0.52, 0.12)
            if s16 % 2 == 0: put(hat(s16 == 6), T(b), 0.07 if s16 % 4 else 0.045, 0.62, 0.05)
        elif BR[0] <= b < BR[1] and s16 == 0: put(kick(), T(b), 0.22, 0.5, 0.02)
    # 和弦＋貝斯＋旋律：每小節 4 拍
    for bar in range(TB // 4):
        b0 = bar * 4; c = CH[bar % 4]
        if b0 < 4 and part == "intro":   # 開機：只有長音 pad
            for s in CHORD[c].split(): put(piano(nf(s), 4 * beat + 1, 0.4), T(b0), 0.035, 0.5, 0.5)
            continue
        inbr = BR[0] <= b0 < BR[1]; intail = b0 >= tail[0]
        for bb in range(0, 4, 2):
            for off, l2 in ((0, 0.7), (0.75, 0.7), (1.5, 0.45)):
                if not intail: put(bass(nf(ROOT[c]) * (1.5 if off == 1.5 else 1), l2 * beat), T(b0 + bb + off), 0.16 if inbr else 0.28, 0.5, 0.0)
            for off in (0.75, 1.5):
                for q, s in enumerate(CHORD[c].split()): put(piano(nf(s), 0.5, 0.55), T(b0 + bb + off) + q * 0.004, 0.03 if inbr else 0.045, 0.35, 0.25)
        b = 0; amp = 0.07 if inbr else (0.1 if intail else 0.15)
        for s, d in MR[bar % 4]:
            at = T(b0 + b)
            if bar % 8 < 4: put(piano(nf(s), d * beat + 0.8, 0.8), at, amp, 0.6, 0.3)
            else: put(marimba(nf(s), d * beat + 1.0, 0.9), at, amp * 0.9, 0.58, 0.3)
            b += d
    # 呼吸段：招牌吸吐聲＋每拍一步
    put(sig_in(4 * beat), T(34), 0.5, 0.5, 0.15); put(sig_out(6 * beat), T(38), 0.5, 0.5, 0.15)
    for k in range(10): put(step_snd(), T(34 + k) + 0.01, 0.12, 0.45 + 0.1 * (k % 2), 0.05)
    if part == "intro":
        put(beep(1320), T(0.6), 0.08, 0.5, 0.1); put(beep(1760), T(0.6) + 0.14, 0.08, 0.5, 0.1); put(beep(2093, 0.16), T(1.2), 0.06, 0.5, 0.2)
        for i, s in enumerate(["D5", "E5", "F#5", "A5", "B5", "D6"]): put(glass(nf(s)), T(10 + 4 * i), 0.16, 0.3 + 0.08 * i, 0.4)
        put(sweep(2.2 * beat), T(44), 0.1, 0.5, 0.3)
        for s in ["D3", "A3", "D4", "F#4", "A4", "D5"]: put(piano(nf(s), 3.0, 0.9), T(44), 0.08, 0.5, 0.45)
        put(kick(), T(44), 0.5); put(sweep(1.6 * beat), T(45.8), 0.12, 0.5, 0.4)
    else:
        for i in range(6):
            tb = 5 + 4 * i
            put(thud(), T(tb), 0.42, 0.5, 0.15); put(glass(nf(["D6", "E6", "F#6", "A6", "B6", "D7"][i]), 1.2), T(tb) + 0.08, 0.09, 0.6, 0.4)
            if i < 5:
                for k in range(3): put(step_snd(), T(tb + 1.2 + k * 0.8), 0.08, 0.45 + 0.1 * (k % 2), 0.05)
        for k, s in enumerate(["D5", "F#5", "A5", "D6", "F#6", "A6"]): put(glass(nf(s)), T(28) + k * 0.09, 0.12, 0.3 + 0.08 * k, 0.45)
        for s in ["D3", "A3", "D4", "F#4", "A4"]: put(piano(nf(s), 3.0, 0.9), T(28), 0.07, 0.5, 0.45)
        put(sweep(2 * beat), T(43.8), 0.06, 0.5, 0.4)
        put(page_flip(2 * beat), T(46.5), 0.35, 0.45, 0.2)   # 郵冊右頁翻過去（畫面 46.5–48.5 拍）
        for s in ["D2", "D3", "A3", "D4", "F#4", "A4", "E5"]: put(piano(nf(s), 5.0, 0.7), T(50), 0.07, 0.5, 0.5)
    ir_n = int(1.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45); ir = _lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
    wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
    t = np.arange(n) / SR; vid = TB * beat
    fade = np.clip((vid - t) / (1.2 if part == "intro" else 2.5), 0, 1) if part == "outro" else np.clip((vid + 0.3 - t) / 0.6, 0, 1)
    fin = np.minimum(1, t / 0.05)
    st = np.stack([(L + wet) * fade * fin, (R + np.roll(wet, 400)) * fade * fin], 1); st *= 0.85 / np.abs(st).max()
    st = st[: int(vid * SR)]
    out = f"{A}/../完成檔/stampbook/影片/_music-{part}.wav"
    out = os.path.normpath(out)
    with wave.open(out, "wb") as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
    print(out, round(len(st) / SR, 2), "秒")
if __name__ == "__main__":
    for p in ("intro", "outro"): render(p)
