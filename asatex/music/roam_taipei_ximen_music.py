# 〈章魚漫遊・台北 02 西門紅樓 Short〉配樂（2026-11-27）：跟 stampbook/ximen_video.html 對拍，92 BPM 一步一拍，90 拍≈58.7 秒。
# 共用片頭片尾／龍山寺的音色與 D 大調五聲旋律（每小節倒）＋雷鬼頓；招牌吸吐聲每口都放。
# 音效都看得到才放：腳步、泡泡離手「啵」＋飄到位「叮」（一顆比一顆高）、鴿子咕咕（鴿子在畫面上：22–32 拍黑板旁、74 拍後坐在巨大泡泡上）、
# 巨大泡泡（第 7 口吐氣慢慢長大＝泛音鋪開；71.6 拍離手包住大樓＝和弦開出來）、正午光圈（72 琶音）、郵戳碰（77）、郵票裡紅樓包進泡泡（78）。
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_); sys.path.insert(0, H_)
from roam_taipei_bookends_music import piano, marimba, glass, kick, snare, hat, bass, step_snd, thud, nf, MR, CH, CHORD, ROOT, beat, SR, sig_in, sig_out, _lp, rng
TB = 90; dur = TB * beat; n = int((dur + 3) * SR)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
T = lambda b: b * beat
def put(x, at, amp, pan=0.5, wet=0.2):
    i0 = int(at * SR)
    if i0 >= n or i0 < 0: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
def bloop(f=520):   # 泡泡離手：往上滑的圓潤「啵」
    d = .22; m = int(d * SR); tt = np.arange(m) / SR; fr = f * (1 + 1.2 * tt / d)
    return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * tt / d) ** 1.5).astype(np.float32)
def coo():          # 鴿子咕咕：兩聲低低的
    out = np.zeros(int(1.1 * SR), np.float32)
    for k, (s, d) in enumerate(((0, .35), (.45, .5))):
        m = int(d * SR); tt = np.arange(m) / SR; f = 330 - 60 * tt / d + 15 * np.sin(2 * np.pi * 6 * tt)
        x = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * tt / d)
        i = int(s * SR); out[i:i + m] += _lp(x.astype(np.float32), 900)
    return out
def swell(d):       # 巨大泡泡長大：泛音慢慢鋪開
    m = int(d * SR); tt = np.arange(m) / SR; u = tt / d
    x = sum(np.sin(2 * np.pi * nf(s) * tt + q) * (u ** (1 + q * .3)) for q, s in enumerate(["D4", "A4", "D5", "F#5", "A5"]))
    return (x * (1 + .1 * np.sin(2 * np.pi * 5 * tt)) * np.clip((d + .3 - tt) / .3, 0, 1) / 5).astype(np.float32)
B0 = 2; bs = lambda k: B0 + 10 * k; REL = [bs(k) + 9.6 for k in range(6)]; GIANT = bs(6) + 9.6; CRISIS = (62, 66)
for bb in range(TB * 4):
    b = bb / 4; s16 = bb % 8
    if 2 <= b < 62 or 66 <= b < 72:
        if s16 in (0, 4): put(kick(), T(b), 0.34, 0.5, 0.02)
        if s16 in (3, 6) and b >= 12 and not 66 <= b < 72: put(snare(), T(b), 0.14, 0.52, 0.12)
        if s16 % 2 == 0: put(hat(s16 == 6), T(b), 0.05 if s16 % 4 else 0.032, 0.62, 0.05)
    elif CRISIS[0] <= b < CRISIS[1] and s16 == 0: put(kick(), T(b), 0.3, 0.5, 0.02)
for bar in range(TB // 4 + 1):
    b0 = bar * 4; c = CH[bar % 4]
    if CRISIS[0] <= b0 < CRISIS[1]: continue
    calm = b0 < 2 or b0 >= 80
    for bb in range(0, 4, 2):
        for off, l2 in ((0, 0.7), (0.75, 0.7), (1.5, 0.45)):
            if not calm and b0 + bb + off < 72: put(bass(nf(ROOT[c]) * (1.5 if off == 1.5 else 1), l2 * beat), T(b0 + bb + off), 0.22, 0.5, 0.0)
        for off in (0.75, 1.5):
            for q, s in enumerate(CHORD[c].split()): put(piano(nf(s), 0.5, 0.55), T(b0 + bb + off) + q * 0.004, 0.035, 0.35, 0.25)
    b = 0
    for s, d in MR[(bar + 2) % 4]:   # 跟龍山寺錯開兩小節，同一首但聽起來換了一段
        at = T(b0 + b); amp = 0.06 if 22 <= b0 < 62 else 0.1
        if bar % 8 >= 4: put(piano(nf(s), d * beat + 0.8, 0.8), at, amp, 0.6, 0.3)
        else: put(marimba(nf(s), d * beat + 1.0, 0.9), at, amp * 0.9, 0.58, 0.3)
        b += d
for k in range(7):
    b0 = bs(k)
    put(sig_in(4 * beat), T(b0), 0.45, 0.5, 0.15); put(sig_out(6 * beat), T(b0 + 4), 0.45, 0.5, 0.15)
    if not (CRISIS[0] <= b0 < CRISIS[1]):
        for st in range(10): put(step_snd(), T(b0 + st) + 0.01, 0.07, 0.45 + 0.1 * (st % 2), 0.05)
for i, b in enumerate(REL):
    put(bloop(480 + 40 * i), T(b), 0.12, 0.45, 0.2)
    put(glass(nf(["D5", "E5", "F#5", "A5", "B5", "D6"][i]), 1.6), T(b + 2.5), 0.13, 0.35 + 0.06 * i, 0.4)
put(swell(6 * beat), T(bs(6) + 4), 0.16, 0.5, 0.4)
put(bloop(300), T(GIANT), 0.18, 0.5, 0.3)
for q, s in enumerate(["D4", "A4", "D5", "E5", "F#5", "A5"]): put(glass(nf(s), 2.4), T(GIANT + .6) + q * .05, 0.08, 0.3 + 0.08 * q, 0.5)
for b in (24.5, 28.5): put(coo(), T(b), 0.1, 0.3, 0.1)
put(coo(), T(75), 0.09, 0.45, 0.15)
for q, s in enumerate(["A5", "D6", "F#6", "A6"]): put(glass(nf(s), 1.4), T(72) + q * 0.1, 0.08, 0.4 + 0.06 * q, 0.5)
put(thud(), T(77), 0.42, 0.5, 0.15)
for q, s in enumerate(["D5", "F#5", "A5", "D6"]): put(glass(nf(s)), T(78) + q * 0.08, 0.1, 0.4 + 0.07 * q, 0.45)
for s in ["D2", "D3", "A3", "D4", "F#4", "A4", "E5"]: put(piano(nf(s), 5.0, 0.7), T(84), 0.06, 0.5, 0.5)
ir_n = int(1.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45); ir = _lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
t = np.arange(n) / SR; fade = np.clip((dur - t) / 1.6, 0, 1) * np.minimum(1, t / 0.4)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max(); st = st[: int(dur * SR)]
out = os.path.normpath(f"{A}/../完成檔/stampbook/ximen-short/_music.wav")
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 2), "秒")
