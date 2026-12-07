# 〈CalmQuest LV01 2.0〉睡前呼吸 4-7-8 配樂（2026-11-27）。用法：python3 lv01v2_music.py short|main|long
# 讀影片渲染時存下的時間點（完成檔/lv01v2/影片/_silent-<ver>-zh.json 的 cues），所以聲音跟畫面同一組數字。
# 睡前：沒有鼓、60 BPM、柔和和弦鋪底＋偶爾一顆五聲鋼琴音。呼吸：吸 4＝招牌吸氣聲、停 7＝很輕的浮起長音、吐 8＝招牌吐氣聲＋很輕的筆刷沙沙。
# 看得到才放：星星完成（叮，一顆比一顆高）、泡泡裡的事飄走（輕啵）、流星（往下滑的玻璃音）、極光（慢慢浮出的高音泛音）。長版「自己的速度」那 30 秒只剩和弦。
import os, sys, json, math, wave, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_); sys.path.insert(0, H_); sys.path.insert(0, f"{A}/sound")
from roam_taipei_bookends_music import piano, glass, nf, _lp, rng, SR
from signature import sig_in, sig_out
VER = sys.argv[1]
O = os.path.normpath(f"{A}/../完成檔/lv01v2/影片")
J = json.load(open(f"{O}/_silent-{VER}-zh.json")); CU = J["cues"]; TOT = J["total"]
n = int((TOT + 3) * SR); L = np.zeros(n, np.float32); Rr = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.3):
    i0 = int(at * SR)
    if i0 >= n or i0 < 0: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); Rr[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
def pad(notes, d):
    m = int(d * SR); tt = np.arange(m) / SR; x = np.zeros(m, np.float32)
    for q, s in enumerate(notes):
        f = nf(s); x += (np.sin(2 * np.pi * f * tt + q) + .3 * np.sin(2 * np.pi * f * 2.003 * tt) + .15 * np.sin(2 * np.pi * f * .5 * tt)).astype(np.float32)
    env = np.minimum(1, tt / 2.5) * np.clip((d - tt) / 2.5, 0, 1)
    return (_lp(x, 1400) * env / len(notes)).astype(np.float32)
def swell(f, d):   # 停 7：很輕、慢慢浮起再落下的長音
    m = int(d * SR); tt = np.arange(m) / SR; u = tt / d
    x = np.sin(2 * np.pi * f * tt) + .4 * np.sin(2 * np.pi * f * 1.5 * tt) + .2 * np.sin(2 * np.pi * f * 2 * tt)
    return (x * np.sin(np.pi * u) ** 1.5 * (1 + .04 * np.sin(2 * np.pi * 4 * tt))).astype(np.float32)
def hush(d):       # 筆刷沙沙
    m = int(d * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    x = (_lp(nz, 5000) - _lp(nz, 1800)) * (.5 + .5 * np.sin(2 * np.pi * 2.5 * tt) ** 2) * np.sin(np.pi * tt / d)
    return x.astype(np.float32)
def pop():
    d = .18; m = int(d * SR); tt = np.arange(m) / SR; f = 700 * (1 + tt / d)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 1.5).astype(np.float32)
def gliss(d=1.6):
    m = int(d * SR); tt = np.arange(m) / SR; f = 2400 * 2 ** (-2 * tt / d)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / (d * .5)) * np.minimum(1, tt / .02)).astype(np.float32)
# 和弦鋪底（每 8 秒換一個）：Dmaj9 → Bm9 → Gmaj9 → Asus
CH = [["D3", "A3", "C#4", "E4", "F#4"], ["B2", "F#3", "A3", "C#4", "D4"], ["G2", "D3", "F#3", "A3", "B3"], ["A2", "E3", "A3", "B3", "D4"]]
q0, q1 = (CU.get("quiet") or [None, None])
for k, t in enumerate(np.arange(0, TOT, 8)):
    put(pad(CH[k % 4], 10.5), t, .16, .5, .5)
# 偶爾一顆五聲鋼琴音（安靜段不放）
PENT = ["D5", "E5", "F#5", "A5", "B5", "D6"]
for t in np.arange(6, TOT - 6, 3.0):
    if q0 is not None and q0 <= t < q1: continue
    if rng.random() < .45: put(piano(nf(PENT[int(rng.integers(0, 6))]), 3.0, .5), t + rng.uniform(0, .5), .05, .35 + .3 * rng.random(), .55)
# 呼吸（片頭說明卡示範一次）
if VER != "short": put(sig_in(4), 11, .3, .5, .2); put(sig_out(8), 15.5, .3, .5, .2)
for s in CU["breaths"]:
    put(sig_in(4), s, .36, .5, .2); put(swell(nf("A3"), 7), s + 4, .05, .5, .4); put(sig_out(8), s + 11, .36, .5, .2); put(hush(8), s + 11, .025, .6, .1)
# 星星完成：叮（一顆比一顆高，每個星座從頭）
for i, t in enumerate(CU["stars"]):
    s = PENT[i % 8 if i % 8 < 6 else 5]; put(glass(nf(s), 2.2), t, .1, .4 + .03 * (i % 8), .5)
for t in CU["flies"]: put(pop(), t + .15, .05, .3, .2)
for t in CU["shooting"]: put(gliss(), t, .07, .7, .6)
# 極光：慢慢浮出的高音泛音
fa = CU["aurora"]
for q, s in enumerate(["A5", "D6", "F#6", "A6", "C#7"]):
    m = int(12 * SR); tt = np.arange(m) / SR; x = (np.sin(2 * np.pi * nf(s) * tt) * np.sin(np.pi * tt / 12) ** 2).astype(np.float32)
    put(x, fa + q * .6, .025, .3 + .1 * q, .7)
# 片尾和弦
for s in ["D3", "A3", "D4", "F#4", "A4", "E5"]: put(piano(nf(s), 6, .6), CU["end"] + .5, .05, .5, .6)
ir_n = int(2.4 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / .8); ir = _lp(ir.astype(np.float32), 4000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * .35
t_ = np.arange(n) / SR; fade = np.clip((TOT - t_) / 3, 0, 1) * np.minimum(1, t_ / 1.5)
st = np.stack([(L + wet) * fade, (Rr + np.roll(wet, 600)) * fade], 1); st *= .85 / np.abs(st).max(); st = st[: int(TOT * SR)]
out = f"{O}/_music-{VER}.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 1), "秒")
