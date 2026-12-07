# 〈呼吸風光 MV〉配樂（2026-11-27）：120 BPM，結構跟 breathmv/breathmv_video.html 的剪接一模一樣（開場 4 秒＋10 口 × 12 秒＋片尾 12 秒＝136 秒）
# 吸 4：鼓全開（四拍大鼓、二四拍小鼓、十六分踩鈸）＋一路往上的 riser＋每個切點一聲「咻」
# 停 2：鼓全停，低音「咚」＋光亮泛音，聲音拉開（配慢動作）
# 吐 6：半速律動（大鼓每兩秒、小鼓在第三拍）＋五聲撥弦旋律
# 看得到才放：穿越機風切（B1–B4、B10 吸氣）、海浪、水下海豚哨音（B5 吸）、飛旋落水（B5 吐）、海豚噴氣（B6 吐）、衝浪板劃水（B7–B8 吐）、家族一起吐（B9）、海鷗（B10）
# 每口招牌吸吐聲：sig_in(4)／sig_out(6)。用法：python3 breathmv_music.py → 完成檔/breathmv/影片/_music.wav
import os, sys, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_); sys.path.insert(0, H_); sys.path.insert(0, f"{A}/sound")
from roam_taipei_bookends_music import piano, glass, kick, snare, hat, bass, nf, _lp, rng, SR
from signature import sig_in, sig_out
T0, BRS, NB = 4, 12, 10; TOT = T0 + NB * BRS + 12
n = int((TOT + 3) * SR); L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=.5, wet=.2):
    i0 = int(at * SR)
    if i0 >= n or i0 < 0: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
def nb(d, lo, hi, dec=None, env=None):
    m = int(d * SR); tt = np.arange(m) / SR; z = rng.standard_normal(m).astype(np.float32); x = _lp(z, hi) - _lp(z, lo)
    if dec: x = x * np.exp(-tt / dec)
    if env is not None: x = x * env(tt / d)
    return (x * np.minimum(1, tt / .005)).astype(np.float32)
def riser(d):
    m = int(d * SR); tt = np.arange(m) / SR; u = tt / d; z = rng.standard_normal(m).astype(np.float32)
    x = (_lp(z, 9000) - _lp(z, 2500)) * u ** 2 * .6 + (_lp(z, 2500) - _lp(z, 500)) * u * .4
    f = 200 * 2 ** (3 * u); x += .25 * np.sin(2 * np.pi * np.cumsum(f) / SR) * u ** 2
    return x.astype(np.float32)
def whoosh(): return nb(.35, 600, 6000, env=lambda u: np.sin(np.pi * u) ** 2)
def boom():
    m = int(2.2 * SR); tt = np.arange(m) / SR; f = 38 + 60 * np.exp(-tt / .08)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .9)).astype(np.float32)
def pad(notes, d):
    m = int(d * SR); tt = np.arange(m) / SR; x = np.zeros(m, np.float32)
    for q, s in enumerate(notes): f = nf(s); x += (np.sin(2 * np.pi * f * tt + q) + .35 * np.sin(2 * np.pi * f * 2.004 * tt) + .2 * np.sign(np.sin(2 * np.pi * f * tt)) * .3).astype(np.float32)
    return (_lp(x, 2200) * np.minimum(1, tt / .4) * np.clip((d - tt) / .6, 0, 1) / len(notes)).astype(np.float32)
def pluck(f, d=.6):
    m = int(d * SR); tt = np.arange(m) / SR
    x = sum((.6 ** (h - 1)) * np.sin(2 * np.pi * f * h * tt) * np.exp(-tt * (3 + h * 2)) for h in range(1, 7))
    return (x * np.minimum(1, tt / .002)).astype(np.float32)
def whistle():
    d = .5; m = int(d * SR); tt = np.arange(m) / SR; f = 5200 + 1800 * np.sin(np.pi * tt / d) - 1200 * tt / d
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 2).astype(np.float32)
def gull():
    d = .5; m = int(d * SR); tt = np.arange(m) / SR; f = 1500 - 700 * (tt / d) + 120 * np.sin(2 * np.pi * 9 * tt)
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)
    return (_lp(x.astype(np.float32), 4000) * np.sin(np.pi * tt / d) ** .6).astype(np.float32)
CH_IN, CH_HOLD, CH_OUT = [["B2", "F#3", "B3", "D4", "F#4"], ["G2", "D3", "G3", "B3", "D4"]], ["A2", "E3", "A3", "D4", "E4"], [["D3", "A3", "D4", "F#4", "A4"], ["A2", "E3", "A3", "C#4", "E4"], ["G2", "D3", "G3", "B3", "D4"]]
ROOT = {"B2": "B1", "G2": "G1", "A2": "A1", "D3": "D2"}
PENT = ["D5", "E5", "F#5", "A5", "B5", "D6", "E6"]
MEL = [[0, 2, 3, 4], [3, 2, 0, 1], [4, 5, 4, 2], [2, 1, 0, 1], [5, 4, 3, 2], [3, 4, 5, 6], [4, 3, 2, 0], [1, 2, 3, 2], [0, 1, 2, 0], [5, 4, 2, 0]]
# 開場：往上的 riser＋和弦重擊
put(riser(4), 0, .25, .5, .3); put(nb(4, 200, 3000, env=lambda u: u), 0, .06, .5, .1)
for q, s in enumerate(["D3", "A3", "D4", "F#4", "A4"]): put(piano(nf(s), 2, .9), 0.02, .05, .5, .4)
for b in range(NB):
    s0 = T0 + b * BRS
    # ── 吸 4：鼓全開 ──
    for i in range(32):
        t = s0 + i * .125; beat = i // 4; sub = i % 4
        if sub == 0: put(kick(), t, .5, .5, .02)
        if sub == 0 and beat % 2 == 1: put(snare(), t, .26, .52, .14)
        put(hat(sub == 2), t, .05 if sub % 2 else .035, .62, .05)
    for k, ch in enumerate(CH_IN):
        put(pad(ch, 2.2), s0 + k * 2, .09, .5, .35)
        for off in (0, .75, 1.5): put(bass(nf(ROOT[ch[0]]), .4), s0 + k * 2 + off, .3, .5, 0)
    for k in range(8): put(pluck(nf(PENT[(k + b) % 7]), .3), s0 + k * .5, .045, .3 + .05 * (k % 4), .3)   # 琶音
    put(riser(4), s0, .18, .5, .25)
    for k in (1, 2, 3): put(whoosh(), s0 + k - .12, .14, .5, .15)
    put(sig_in(4), s0, .38, .5, .15)
    if b in (0, 1, 2, 3, 9): put(nb(4, 300, 4000, env=lambda u: .4 + .6 * u), s0, .07, .5, .05)      # 穿越機風切
    if b == 4:
        for k in range(5): put(whistle(), s0 + .4 + k * .7, .03, .3 + .1 * k, .4)                          # 水下海豚哨音
    # ── 停 2：鼓全停，低音咚＋光亮泛音 ──
    put(boom(), s0 + 4, .5, .5, .3); put(pad(CH_HOLD, 2.4), s0 + 4, .11, .5, .6)
    for q, s in enumerate(["A5", "D6", "E6", "A6"]): put(glass(nf(s), 2.4), s0 + 4 + q * .08, .07, .35 + .1 * q, .7)
    # ── 吐 6：半速律動＋旋律 ──
    for k, ch in enumerate(CH_OUT):
        t = s0 + 6 + k * 2; put(pad(ch, 2.3), t, .08, .5, .4); put(bass(nf(ROOT.get(ch[0], "D2")), .9), t, .28, .5, 0)
        put(kick(), t, .42, .5, .02); put(snare(), t + 1, .2, .52, .2)
        for h in range(4): put(hat(), t + h * .5, .03, .62, .05)
    for k, idx in enumerate(MEL[b]): put(pluck(nf(PENT[idx]), .9), s0 + 6 + k * 1.5, .09, .58, .35); put(piano(nf(PENT[idx]) / 2, 1.2, .5), s0 + 6 + k * 1.5, .03, .55, .35)
    put(sig_out(6), s0 + 6, .38, .5, .15)
    if b in (1, 5, 6, 7): put(nb(6, 150, 1200, env=lambda u: .5 + .5 * np.sin(np.pi * u)), s0 + 6, .07, .4, .2)  # 海浪
    if b == 4: put(nb(1.4, 300, 6000, dec=.4), s0 + 6, .22, .5, .4)                                           # 飛旋落水
    if b == 5:
        for k in range(7): put(nb(.35, 400, 5000, env=lambda u: np.sin(np.pi * u)), s0 + 6 + k * .06, .06, .3 + .06 * k, .3)   # 噴氣
    if b in (6, 7): put(nb(3, 1200, 7000, env=lambda u: np.sin(np.pi * u)), s0 + 6, .08, .55, .2)              # 衝浪板劃水
    if b == 8:
        for q, s in enumerate(["D4", "F#4", "A4", "D5", "F#5"]): put(glass(nf(s), 3), s0 + 6 + q * .12, .06, .3 + .1 * q, .5)  # 家族一起吐
    if b == 9:
        for k, t in enumerate((s0 + 1.2, s0 + 7.5, s0 + 9.4)): put(gull(), t, .05, .3 + .2 * k, .4)
# 片尾：大和弦＋慢慢散開
E0 = T0 + NB * BRS
put(boom(), E0, .4, .5, .4)
for q, s in enumerate(["D2", "D3", "A3", "D4", "F#4", "A4", "E5"]): put(piano(nf(s), 7, .8), E0 + .05 + q * .03, .07, .5, .55)
put(pad(["D3", "A3", "D4", "F#4", "A4"], 11), E0, .1, .5, .6)
for k, idx in enumerate([0, 2, 4, 5, 4, 2]): put(pluck(nf(PENT[idx]), 1.2), E0 + 1 + k * 1.3, .07, .45 + .03 * k, .5)
ir_n = int(2.0 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / .6); ir = _lp(ir.astype(np.float32), 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * .3
t_ = np.arange(n) / SR; fade = np.clip((TOT - t_) / 2, 0, 1) * np.minimum(1, t_ / .2)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 500)) * fade], 1); st *= .85 / np.abs(st).max(); st = st[: int(TOT * SR)]
out = os.path.normpath(f"{A}/../完成檔/breathmv/影片/_music.wav")
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 1), "秒")
