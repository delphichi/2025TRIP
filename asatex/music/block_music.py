# 〈感恩呼吸・方塊小島 第一天〉配樂＋音效（2026-11-24），讀 完成檔/感恩呼吸-方塊小島/timeline.json 對拍。樂器沿用 EP01–03。
# 60 BPM：每口氣 10 拍＝吸 4（和弦 A、旋律往上）＋吐 6（和弦 B、旋律往下）。靜心向：沒有鼓，只有卡林巴、柔和 pad、低音。
# 招牌呼吸聲每口都放。音效只放看得到的：章魚跳格子、敲樹、敲石頭、道具彈出、合成格放材料／彈出來、小鏟子、放方塊、屋頂掉落／放回、補柱子、
# 門窗、翻土、挖水道、水灌進來、退水、撒種、冒芽、放燈、燈亮、天黑；成功往上兩聲、失敗往下兩聲（溫和）；每顆寶石一聲鈴、每張「謝謝」一聲暖鐘。原創旋律。
import os, sys, math, wave, json, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR, sig_in, sig_out
rng = np.random.default_rng(53)
O = f"{A}/完成檔/感恩呼吸-方塊小島"; D = json.load(open(f"{O}/timeline.json")); TT = D['T']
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


# ── 方塊小島音效（看得到才有）──
def knockW():                           # 敲樹：木頭悶響
    t = tt_(0.25); return (thud(120)[:len(t)] * 0.7 + 0.35 * np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.04)).astype(np.float32)
def clink():                            # 敲石頭
    t = tt_(0.25); return (np.sin(2 * np.pi * 1850 * t) * np.exp(-t / 0.05) + 0.5 * np.sin(2 * np.pi * 2900 * t) * np.exp(-t / 0.03) + soil_tap()[:len(t)] * 0.3 if len(t) <= len(soil_tap()) else np.sin(2 * np.pi * 1850 * t) * np.exp(-t / 0.05) + 0.5 * np.sin(2 * np.pi * 2900 * t) * np.exp(-t / 0.03)).astype(np.float32)
def place():                            # 放方塊：輕輕「叩」
    t = tt_(0.2); return (thud(140)[:len(t)] * 0.6 + 0.3 * np.sin(2 * np.pi * 660 * t) * np.exp(-t / 0.03)).astype(np.float32)
def boing():                            # 合成失敗：材料彈出來（柔和、不刺耳）
    t = tt_(0.45); f = 330 * (1 + 0.5 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.15)); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18)).astype(np.float32)
def gush(d=1.6):                        # 水灌進水道
    t = tt_(d); nz = rng.standard_normal(len(t)).astype(np.float32); return ((_lp(nz, 2500) - _lp(nz, 300)) * np.minimum(1, t / 0.15) * np.clip((d - t) / 0.6, 0, 1) * 1.4).astype(np.float32)
def okJingle(at):                       # 成功：往上兩聲
    for i, s in enumerate(("G5", "C6")): put(bell(nf(s), 1.2), at + i * 0.12, 0.07, 0.55, 0.4)
def failJingle(at):                     # 失敗：往下兩聲，溫和
    for i, s in enumerate(("E5", "C5")): put(kalimba(nf(s), 1.4, 0.8), at + i * 0.16, 0.1, 0.45, 0.4)

CH = {"Cmaj9": "C3 E3 G3 B3 D4", "Am7": "A2 C3 E3 G3", "Fmaj7": "F3 A3 C4 E4", "G6": "G2 B2 D3 E3", "Dm9": "D3 F3 A3 C4 E4", "Em7": "E3 G3 B3 D4"}
RT = {"Cmaj9": "C2", "Am7": "A1", "Fmaj7": "F2", "G6": "G1", "Dm9": "D2", "Em7": "E2"}
def chord(name, at, d, amp=0.1):
    put(pad([nf(s) for s in CH[name].split()], d + 1.0), at, amp, 0.5, 0.4); put(bass(nf(RT[name]), d), at, 0.15, 0.5, 0.05)
# 片頭：遊戲開始的小琶音
chord("Cmaj9", 0.1, B0 - 0.1, 0.08)
for i, s in enumerate(["C5", "E5", "G5", "C6"]): put(kalimba(nf(s), 2.0, 0.9), 0.3 + i * 0.18, 0.14, 0.35 + 0.1 * i, 0.4)
put(sparkle(1.2, 10, 1800, 4000), 1.2, 0.18, 0.5, 0.5)
PAIRS = [("Fmaj7", "Cmaj9"), ("Am7", "Fmaj7"), ("Dm9", "G6"), ("Em7", "Am7"), ("Fmaj7", "Cmaj9")]
PENT = "C4 D4 E4 G4 A4 C5 D5 E5 G5 A5 C6 D6 E6".split()
for ph in D['phases']:
    k, j, io, t0, t1 = ph['k'], ph['j'], ph['io'], ph['t0'], ph['t1']; du = t1 - t0
    ca, cb = PAIRS[k]; chord(cb if io else ca, t0, du, 0.09 if k < 4 else 0.08)
    lift = k
    if not io:
        for i, s in enumerate(PENT[lift:lift + 4]): put(kalimba(nf(s), 2.0, 0.75), t0 + i, 0.11, 0.42 + 0.05 * i, 0.4)
        put(sig_in(du), t0, 0.22, 0.5, 0.25)
    else:
        notes = [PENT[lift + 6 - q] for q in range(6)]
        for i, s in enumerate(notes): put(kalimba(nf(s), 2.4, 0.7), t0 + i, 0.1, 0.62 - 0.05 * i, 0.45)
        put(sig_out(du, seed=61 + k * 2 + j), t0, 0.22, 0.5, 0.25)
for tc in D['hops']:
    for q in range(3): put(stepTap(), tc + 0.3 + q * 0.42, 0.08, 0.5, 0.1)
for tc in D['knock']: put(knockW(), tc, 0.24, 0.4, 0.1)
for tc in D['taps']: put(clink(), tc, 0.09, 0.4, 0.15)
for tc in D['itemPop']: put(bloop(520, 0.14, 1.4), tc, 0.1, 0.5, 0.2)
put(bloop(700, 0.1, 0.8), D['craftPanel'], 0.06, 0.7, 0.2)
for tc in D['craftIn']: put(place(), tc, 0.12, 0.7, 0.1)
put(boing(), D['craftFail'], 0.12, 0.7, 0.2)
for q in range(3): put(soil_tap(), D['craftFail'] + 0.8 + q * 0.05, 0.1, 0.4 + 0.15 * q, 0.1)
put(sparkle(1.0, 10, 2000, 4500), D['shovel'], 0.2, 0.75, 0.5)
for i, tc in enumerate(D['blocks']): put(place(), tc + 0.22, 0.13 if i < 8 else 0.11, 0.65, 0.12)
put(whoosh_up(0.6)[::-1].copy(), D['roofFall'], 0.12, 0.75, 0.2); put(thud(70), D['roofLand'], 0.22, 0.75, 0.15)
for tc in D['pillar']: put(place(), tc, 0.15, 0.7, 0.1); put(sparkle(0.5, 4, 2500, 4000), tc, 0.08, 0.7, 0.4)
put(whoosh_up(0.5), D['roofBack'] - 0.1, 0.1, 0.7, 0.2); put(place(), D['roofBack'] + 0.35, 0.15, 0.65, 0.1)
put(bloop(380, 0.14, 0.9), D['door'], 0.1, 0.6, 0.2); put(sparkle(1.4, 12, 1800, 4200), D['door'], 0.16, 0.6, 0.5)
for tc in D['plow']: put(soil_tap(), tc, 0.16, 0.3, 0.1)
for tc in D['dig']: put(soil_tap(), tc, 0.2, 0.45, 0.1); put(soil_tap(), tc + 0.12, 0.12, 0.45, 0.1)
put(gush(2.0), D['gush'], 0.16, 0.4, 0.3)
put(sprinkle(2.0), D['recede'], 0.08, 0.35, 0.3)
for tc in D['seeds']: put(soil_tap(), tc, 0.06, 0.3, 0.1)
for i, tc in enumerate(D['sprouts']): put(bloop(500 + 60 * i, 0.1, 1.6), tc, 0.06, 0.3, 0.3)
put(place(), D['lampPost'], 0.12, 0.6, 0.1); put(clink(), D['lantern'] + 0.2, 0.06, 0.6, 0.2)
put(warm(220, 2.5), D['lampLit'], 0.18, 0.6, 0.3); put(sparkle(1.6, 14, 1600, 3600), D['lampLit'], 0.18, 0.6, 0.5)
put(swell(2.6), D['night'], 0.08, 0.5, 0.3)
for r in D['results']: (okJingle if r['ok'] else failJingle)(r['t'])
for i, tc in enumerate(D['gems']): put(bell(nf(PENT[5 + i % 5]) * (2 if D['results'][i]['ok'] else 1.5), 1.0), tc, 0.05, 0.2 + 0.6 * (i % 5) / 4, 0.5)
for tc in D['thanks']: put(bell(nf("C6"), 1.6), tc, 0.05, 0.5, 0.6); put(bell(nf("G6"), 1.4), tc + 0.12, 0.035, 0.55, 0.6)
chord("Cmaj9", RS, CA - RS + 0.5, 0.12)
put(sparkle(2.0, 24, 1800, 4500), RS + 0.2, 0.35, 0.5, 0.5)
for i, s in enumerate(["C5", "E5", "G5", "C6", "E6", "G6"]): put(kalimba(nf(s), 2.4, 1.0), RS + 0.2 + i * 0.16, 0.15, 0.3 + 0.08 * i, 0.4)
for s in ["C3", "G3", "E4", "B4", "D5", "G5"]: put(kalimba(nf(s), 3.4, 0.7), CA + 0.05, 0.1, 0.5, 0.5)
chord("Fmaj7", CA, TOTAL - CA, 0.07)
ir_n = int(2.0 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.6); ir = _lp(ir, 4500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
fade = np.clip((TOTAL + 0.3 - t_all) / 1.2, 0, 1)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 450)) * fade], 1); st *= 0.85 / np.abs(st).max()
out = f"{O}/配樂-方塊小島.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print(out, round(len(st) / SR, 1), "秒")
