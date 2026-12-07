# 〈感恩呼吸 EP03・八十億分之一〉配樂＋音效（2026-11-23），讀 完成檔/感恩呼吸-EP03-八十億分之一/timeline.json 對拍。樂器沿用 EP01／02。
# 60 BPM：每口氣 10 拍＝吸 4（和弦 A、旋律往上）＋吐 6（和弦 B、旋律往下）。靜心向：沒有鼓，只有卡林巴、柔和 pad、低音。
# 招牌呼吸聲每口都放。音效只放看得到的：鳥叫（①吸）、蟋蟀（①吸、③夜晚那半邊）、風線（①吸）、土地發光、蚯蚓探頭、
# 種子舉起閃一下、種子落土、冒芽、下半部農地放種子／冒芽／花苞／開花、澆水、鏡頭拉遠到地底、喝水、水壺放下、每張「謝謝」牌一聲暖鐘。原創旋律。
import os, sys, math, wave, json, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR, sig_in, sig_out
rng = np.random.default_rng(37)
O = f"{A}/完成檔/感恩呼吸-EP03-八十億分之一"; D = json.load(open(f"{O}/timeline.json")); TT = D['T']
B0, RS, CA, TOTAL = TT['B0'], TT['RS'], TT['CA'], TT['TOTAL']
n = int((TOTAL + 0.5) * SR); L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
t_all = np.arange(n) / SR
def put(x, at, amp, pan=0.5, wet=0.2):
    i0 = int(at * SR)
    if i0 >= n or i0 < 0: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else 0); return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
def tt_(d): return np.arange(int(d * SR)) / SR
def kalimba(f, d=2.0, vel=1.0):
    t = tt_(d); x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.9) + 0.3 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.08) + 0.12 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.4)
    return (x * np.minimum(1, t / 0.003) * np.clip((d - t) / 0.2, 0, 1) * vel).astype(np.float32)
def pad(fs, d, att=1.2):
    t = tt_(d); x = np.zeros_like(t)
    for i, f in enumerate(fs):
        for det in (-0.12, 0.12): x += np.sin(2 * np.pi * (f + det) * t + i) + 0.2 * np.sin(2 * np.pi * 2 * (f + det) * t)
    env = np.minimum(1, t / att) * np.clip((d - t) / 1.0, 0, 1)
    return _lp((x * env / len(fs)).astype(np.float32), 900)
def bass(f, d):
    t = tt_(d); x = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t)
    return _lp((x * np.minimum(1, t / 0.05) * np.clip((d - t) / 0.4, 0, 1) * np.exp(-t / 3.0)).astype(np.float32), 350)
def bell(f, d=1.6):
    t = tt_(d); x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.6) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.25) + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.1)
    return (x * np.minimum(1, t / 0.002)).astype(np.float32)
def sparkle(d=0.8, n_=10, lo=1800, hi=4200):
    x = np.zeros(int(d * SR), np.float32)
    for i in range(n_):
        b = bell(lo + rng.random() * (hi - lo), 0.5) * 0.3; i0 = int(rng.random() * max(0.01, d - 0.5) * SR); x[i0:i0 + len(b)] += b[:len(x) - i0]
    return x
def tweet(f0=3200):                     # 鳥叫：快速往上滑的短音 × 2–3
    x = np.zeros(int(0.5 * SR), np.float32)
    for k in range(2 + int(rng.random() * 2)):
        d = 0.07 + rng.random() * 0.04; t = tt_(d); f = f0 * (1 + 0.5 * t / d) * (1 + 0.1 * k)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.8; i0 = int(k * 0.11 * SR); x[i0:i0 + len(y)] += y.astype(np.float32)
    return x
def cricket(d=1.2):                     # 蟋蟀：4.5 kHz 一陣一陣
    t = tt_(d); car = np.sin(2 * np.pi * 4500 * t); am = (np.sin(2 * np.pi * 30 * t) > 0.2).astype(np.float32) * (np.sin(2 * np.pi * 2.2 * t) > -0.2)
    return (car * am * np.minimum(1, t / 0.05) * np.clip((d - t) / 0.1, 0, 1)).astype(np.float32)
def breeze(d):
    t = tt_(d); nz = rng.standard_normal(len(t)).astype(np.float32); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.3
    return ((_lp(nz, 900) - _lp(nz, 200)) * env * 2.0).astype(np.float32)
def warm(f=196.0, d=2.5):               # 土地發光：低而暖的和聲
    t = tt_(d); x = sum(np.sin(2 * np.pi * f * m * t) / (i + 1) for i, m in enumerate((1, 1.5, 2, 3)))
    return _lp((x * np.minimum(1, t / 0.4) * np.exp(-t / 1.2)).astype(np.float32), 1200)
def bloop(f0=500, d=0.12, up=1.6):
    t = tt_(d); f = f0 * (1 + up * t / d); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d)).astype(np.float32)
def thud(f=70):
    t = tt_(0.3); ff = f + 60 * np.exp(-t / 0.02); return (np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t / 0.08)).astype(np.float32)
def soil_tap():
    t = tt_(0.12); nz = _lp(rng.standard_normal(len(t)).astype(np.float32), 1200); return (nz * np.exp(-t / 0.025)).astype(np.float32)
def sprinkle(d):                        # 澆水：細碎水聲＋水滴
    t = tt_(d); nz = rng.standard_normal(len(t)).astype(np.float32); x = (_lp(nz, 5000) - _lp(nz, 1500)) * 0.5 * np.minimum(1, t / 0.2) * np.clip((d - t) / 0.3, 0, 1)
    for i in range(int(d * 9)):
        b = bloop(900 + rng.random() * 900, 0.05, 0.8) * 0.5; i0 = int(rng.random() * (d - 0.1) * SR); x[i0:i0 + len(b)] += b
    return x.astype(np.float32)
def swell(d=2.0):                       # 鏡頭拉遠到地底：低沉的往下滑
    t = tt_(d); f = 160 * (1 - 0.4 * t / d); nz = _lp(rng.standard_normal(len(t)).astype(np.float32), 400)
    return ((np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + nz * 0.5) * np.sin(np.pi * t / d) ** 1.5).astype(np.float32)
def gulp():
    x = np.zeros(int(0.5 * SR), np.float32); b1 = bloop(220, 0.12, -0.4); b2 = bloop(260, 0.1, -0.4); x[:len(b1)] += b1; i0 = int(0.22 * SR); x[i0:i0 + len(b2)] += b2 * 0.8; return x
def clunk():
    t = tt_(0.3); x = thud(90)[:len(t)] + 0.4 * np.sin(2 * np.pi * 820 * t) * np.exp(-t / 0.05) + 0.25 * np.sin(2 * np.pi * 1340 * t) * np.exp(-t / 0.04)
    return x.astype(np.float32)

# ── 拉霸＋人生音效（看得到才有）──
def tick(f=1400):
    t = tt_(0.05); return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.012)).astype(np.float32)
def clunkStop():
    t = tt_(0.3); return (thud(80)[:len(t)] + 0.5 * np.sin(2 * np.pi * 620 * t) * np.exp(-t / 0.05)).astype(np.float32)
def lever():
    t = tt_(0.3); nz = rng.standard_normal(len(t)).astype(np.float32); return ((_lp(nz, 1200) * np.exp(-t / 0.08)) * 0.8 + thud(70)[:len(t)] * 0.6).astype(np.float32)
def heartbeat():
    x = np.zeros(int(0.5 * SR), np.float32); a = thud(55); x[:len(a)] += a; b = thud(60) * 0.7; i0 = int(0.2 * SR); x[i0:i0 + len(b)] += b[:len(x) - i0]; return x
def whoosh_up(d=0.8):
    t = tt_(d); nz = rng.standard_normal(len(t)).astype(np.float32); env = np.sin(np.pi * t / d) ** 2; return ((_lp(nz, 5000) - _lp(nz, 1200)) * env).astype(np.float32)
def stepTap():
    t = tt_(0.08); return (bloop(300, 0.08, 0.3)[:len(t)] * 0.6).astype(np.float32)

CH = {"Cmaj9": "C3 E3 G3 B3 D4", "Am7": "A2 C3 E3 G3", "Fmaj7": "F3 A3 C4 E4", "G6": "G2 B2 D3 E3", "Dm9": "D3 F3 A3 C4 E4", "Em7": "E3 G3 B3 D4"}
RT = {"Cmaj9": "C2", "Am7": "A1", "Fmaj7": "F2", "G6": "G1", "Dm9": "D2", "Em7": "E2"}
def chord(name, at, d, amp=0.1):
    put(pad([nf(s) for s in CH[name].split()], d + 1.0), at, amp, 0.5, 0.4); put(bass(nf(RT[name]), d), at, 0.15, 0.5, 0.05)
chord("Cmaj9", 0.1, 3.0, 0.05)
put(lever(), D['lever'], 0.2, 0.85, 0.1)
# 轉輪：一開始很快，越轉越慢（間隔跟著 ease-out 拉長），每停一輪一聲
for stop, pan, f in ((D['stop1'], 0.35, 1300), (D['stop2'], 0.7, 1600)):
    tt0 = 0.45; dt = 0.05
    while tt0 < stop - 0.05: put(tick(f), tt0, 0.05, pan, 0.05); dt *= 1.06; tt0 += dt
    put(clunkStop(), stop, 0.2, pan, 0.1)
put(sparkle(1.8, 26, 1800, 4800), D['jackpot'], 0.45, 0.5, 0.5)
for i, s in enumerate(["C5", "E5", "G5", "C6", "E6", "G6", "C7"]): put(bell(nf(s), 1.2), D['jackpot'] + 0.1 + i * 0.09, 0.07, 0.3 + 0.07 * i, 0.4)
chord("Cmaj9", D['jackpot'], 2.6, 0.1)
put(whoosh_up(0.9), D['whiteout'], 0.22, 0.5, 0.3)

PAIRS = [("Fmaj7", "Cmaj9"), ("Am7", "Fmaj7"), ("Dm9", "G6"), ("Em7", "Am7"), ("Fmaj7", "Cmaj9")]
PENT = "C4 D4 E4 G4 A4 C5 D5 E5 G5 A5 C6 D6 E6".split()
for ph in D['phases']:
    k, j, io, t0, t1 = ph['k'], ph['j'], ph['io'], ph['t0'], ph['t1']; du = t1 - t0
    ca, cb = PAIRS[k]; chord(cb if io else ca, t0, du)
    lift = [0, 1, 2, 3, 4][k]
    if not io:
        for i, s in enumerate(PENT[lift:lift + 4]): put(kalimba(nf(s), 2.0, 0.75), t0 + i, 0.12, 0.42 + 0.05 * i, 0.4)
        put(sig_in(du), t0, 0.22, 0.5, 0.25)
    else:
        notes = [PENT[lift + 6], PENT[lift + 5], PENT[lift + 4], PENT[lift + 3], PENT[lift + 2], PENT[lift + 1]]
        for i, s in enumerate(notes): put(kalimba(nf(s), 2.4, 0.7), t0 + i, 0.11, 0.62 - 0.05 * i, 0.45)
        put(sig_out(du, seed=41 + k * 2 + j), t0, 0.22, 0.5, 0.25)
for tc in D['heartbeat']: put(heartbeat(), tc, 0.22, 0.45, 0.1)
BN = [nf(s) * 2 for s in "C5 D5 E5 G5 A5".split()]
for i, tc in enumerate(D['births']): put(bell(BN[i % 5], 0.6), tc, 0.018, 0.55 + 0.35 * ((i * 7) % 5) / 4, 0.5)   # 每盞窗燈＝一個寶寶，很輕
put(sparkle(1.4, 14, 1800, 3800), D['light'], 0.3, 0.6, 0.5); put(bell(nf("E6"), 1.6), D['light'], 0.06, 0.6, 0.5)
put(bloop(420, 0.15, 1.0), D['sereno'], 0.07, 0.4, 0.2)
put(sparkle(0.6, 5, 2500, 4000), D['chalk'], 0.06, 0.2, 0.2)
put(whoosh_up(1.2)[::-1].copy(), D['kite'], 0.12, 0.75, 0.2); put(soil_tap(), D['kite'] + 1.4, 0.15, 0.75, 0.1)
t_b = tt_(0.15); nzb = rng.standard_normal(len(t_b)).astype(np.float32); put(((nzb - _lp(nzb, 2000)) * np.exp(-t_b / 0.03) * 0.6).astype(np.float32), D['band'], 0.1, 0.85, 0.1)
for tc in D['family']:
    for q in range(5): put(stepTap(), tc + q * 0.32, 0.08, 0.4, 0.1)
for tc in D['section']: put(swell(2.0), tc, 0.16, 0.5, 0.3); put(sparkle(4.5, 24, 2000, 4800), tc + 1.0, 0.13, 0.5, 0.5)
for tc in D['selfHeart']: put(heartbeat(), tc, 0.12, 0.5, 0.1); put(heartbeat(), tc + 1.0, 0.1, 0.5, 0.1)
put(sparkle(2.0, 16, 1500, 3200), D['dusk'], 0.16, 0.5, 0.5)
for i, tc in enumerate(D['cells']): put(bell(nf(PENT[5 + i % 5]) * 2, 0.9), tc, 0.04, 0.2 + 0.6 * (i // 2) / 4, 0.5)
for tc in D['thanks']: put(bell(nf("C6"), 1.6), tc, 0.06, 0.5, 0.6); put(bell(nf("G6"), 1.4), tc + 0.12, 0.04, 0.55, 0.6)
chord("Cmaj9", RS, CA - RS + 0.5, 0.12)
put(sparkle(2.0, 24, 1800, 4500), RS + 0.2, 0.4, 0.5, 0.5)
for i, s in enumerate(["C5", "E5", "G5", "C6", "E6", "G6"]): put(kalimba(nf(s), 2.4, 1.0), RS + 0.2 + i * 0.16, 0.16, 0.3 + 0.08 * i, 0.4)
for s in ["C3", "G3", "E4", "B4", "D5", "G5"]: put(kalimba(nf(s), 3.4, 0.7), CA + 0.05, 0.1, 0.5, 0.5)
chord("Fmaj7", CA, TOTAL - CA, 0.07)
ir_n = int(2.0 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.6); ir = _lp(ir, 4500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
fade = np.clip((TOTAL + 0.3 - t_all) / 1.2, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 450)) * fade], 1); st *= 0.85 / np.abs(st).max()
out = f"{O}/配樂-八十億分之一.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 1), "秒")
