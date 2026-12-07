# 〈章魚漫遊・台北 01 龍山寺 Short〉配樂（2026-11-27）：跟 stampbook/longshan_video.html 對拍，92 BPM 一步一拍，90 拍≈58.7 秒。
# 共用片頭片尾的音色與 D 大調五聲旋律（每小節倒）＋雷鬼頓 dembow；招牌吸吐聲每口都放。
# 音效都看得到才放：腳步（章魚原地走）、燈籠亮「叮」（一盞比一盞高，最後 2 盞同時）、廟貓呼嚕（貓在畫面上：22–32、66–72 拍）、晨鐘（72）、郵戳碰（77）、郵票裡跳出貓（78）。
# 卡關（62–66 拍）音樂收掉只剩輕大鼓；救局（66–72）回來＋兩聲吐氣疊在一起。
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
def purr(d, breath_env):
    m = int(d * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 24 * tt)) * 0.6
    return (_lp(nz, 260) * am * breath_env(tt)).astype(np.float32)
def temple_bell(f0=98.0, d=7.0):
    m = int(d * SR); tt = np.arange(m) / SR
    x = sum(a * np.sin(2 * np.pi * f0 * r * tt) * np.exp(-tt / (d * dc)) for r, a, dc in ((0.5, .6, .9), (1, 1, .7), (1.19, .5, .5), (1.56, .45, .35), (2, .4, .3), (2.66, .3, .2), (3.01, .25, .15)))
    strike = _lp(rng.standard_normal(m).astype(np.float32), 1500) * np.exp(-tt / 0.02)
    return ((x + strike * .8) * np.minimum(1, tt / 0.004) * (1 + .05 * np.sin(2 * np.pi * 1.3 * tt))).astype(np.float32)
B0 = 2; LIT = [B0 + 10 * k + 9.6 for k in range(6)] + [B0 + 60 + 9.6]
CRISIS = (62, 66)
# 鼓
for bb in range(TB * 4):
    b = bb / 4; s16 = bb % 8
    if 2 <= b < 62 or 66 <= b < 72:
        if s16 in (0, 4): put(kick(), T(b), 0.36, 0.5, 0.02)
        if s16 in (3, 6) and b >= 12: put(snare(), T(b), 0.15, 0.52, 0.12)
        if s16 % 2 == 0: put(hat(s16 == 6), T(b), 0.05 if s16 % 4 else 0.032, 0.62, 0.05)
    elif CRISIS[0] <= b < CRISIS[1] and s16 == 0: put(kick(), T(b), 0.3, 0.5, 0.02)
# 和弦＋貝斯＋旋律（每小節 4 拍）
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
    for s, d in MR[bar % 4]:
        at = T(b0 + b); amp = 0.06 if 22 <= b0 < 62 else 0.1
        if bar % 8 < 4: put(piano(nf(s), d * beat + 0.8, 0.8), at, amp, 0.6, 0.3)
        else: put(marimba(nf(s), d * beat + 1.0, 0.9), at, amp * 0.9, 0.58, 0.3)
        b += d
# 呼吸：7 口，招牌吸吐聲＋腳步；第 7 口吐氣疊兩聲（章魚＋廟貓）
for k in range(7):
    b0 = B0 + 10 * k
    put(sig_in(4 * beat), T(b0), 0.45, 0.5, 0.15); put(sig_out(6 * beat), T(b0 + 4), 0.45, 0.5, 0.15)
    if k == 6: put(sig_out(6 * beat, seed=23), T(b0 + 4) + 0.04, 0.3, 0.62, 0.2)
    if not (CRISIS[0] <= b0 < CRISIS[1]):
        for st in range(10): put(step_snd(), T(b0 + st) + 0.01, 0.07, 0.45 + 0.1 * (st % 2), 0.05)
# 燈籠亮：一盞比一盞高，最後兩盞同時
for i, b in enumerate(LIT):
    notes = [["D5"], ["E5"], ["F#5"], ["A5"], ["B5"], ["D6"], ["E6", "A6"]][i]
    for s in notes: put(glass(nf(s), 1.8), T(b), 0.14, 0.4 + 0.04 * i, 0.4)
    put(thud() * 0.25, T(b), 0.12, 0.5, 0.1)
# 廟貓呼嚕：跟著呼吸大小
def env_for(b_start):
    def f(tt):
        b = b_start + tt / beat; kb = (b - B0) % 10
        return np.where(kb < 4, 0.4 + 0.6 * kb / 4, 1 - 0.6 * (kb - 4) / 6)
    return f
put(purr(10 * beat, env_for(22)), T(22), 0.05, 0.6, 0.05); put(purr(6 * beat, env_for(66)), T(66), 0.05, 0.62, 0.05)
# 晨鐘、郵戳、貓跳出來、結尾和弦
put(temple_bell(), T(72), 0.4, 0.5, 0.35)
put(thud(), T(77), 0.42, 0.5, 0.15)
for q, s in enumerate(["D5", "F#5", "A5", "D6"]): put(glass(nf(s)), T(78) + q * 0.08, 0.1, 0.4 + 0.07 * q, 0.45)
for s in ["D2", "D3", "A3", "D4", "F#4", "A4", "E5"]: put(piano(nf(s), 5.0, 0.7), T(84), 0.06, 0.5, 0.5)
ir_n = int(1.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45); ir = _lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
t = np.arange(n) / SR; fade = np.clip((dur - t) / 1.6, 0, 1) * np.minimum(1, t / 0.4)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max(); st = st[: int(dur * SR)]
out = os.path.normpath(f"{A}/../完成檔/stampbook/longshan-short/_music.wav")
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 2), "秒")
