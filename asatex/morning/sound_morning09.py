# EP9 早晨聲音：讀 morning09.json，跟畫面同一份時間表。用法：python3 sound_morning09.py 輸出.wav [起秒] [長度秒]
# 聽到的都看得到：吸＝輕風湧起（光點飄進來）｜吐＝缽聲（缽泛波紋）｜段落開頭＝大一點的缽｜第二段前 3 口＝哼聲示範（章魚身邊聲波＋「嗯～」）
# 鳥叫＝畫面上那隻鳥張嘴的同一刻（chirps 表），左右聲道照鳥的位置。底下一層很輕的風和暖和弦，越接近日出越亮。
import json, os, sys, wave, numpy as np
from scipy.signal import lfilter, fftconvolve
SR = 44100
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
D = json.load(open(f"{A}/ad/src/levels/morning09.json"))
out = sys.argv[1]; T0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0; DUR = float(sys.argv[3]) if len(sys.argv) > 3 else D["total"]
TOTAL = D["total"]; n = int(DUR * SR); t = T0 + np.arange(n) / SR; rng = np.random.default_rng(9)
ease = lambda u: 0.5 - 0.5 * np.cos(np.pi * np.clip(u, 0, 1))
def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    for _ in range(2): x = lfilter([1 - a], [1, -a], x)
    return x
def band(x, lo, hi): return lp(x, hi) - lp(x, lo)
def nrm(x): return x / (np.abs(x).max() + 1e-9)
day = ease(t / TOTAL)

# 風：很輕、慢慢起伏，越接近日出越亮
wn = rng.standard_normal(n)
wind = (nrm(lp(wn, 260)) * (0.6 - 0.25 * day) + nrm(band(wn, 400, 1600)) * 0.18 * (0.4 + 0.6 * day)) * (0.7 + 0.3 * np.sin(2 * np.pi * t / 17.3) * np.sin(2 * np.pi * t / 29.1 + 1))
# 吸氣：氣流湧起
env_in = np.zeros(n)
for s, a, e in D["breaths"]:
    i0, i1 = int((s - T0) * SR), int((s + a - T0) * SR)
    if i1 < 0 or i0 > n: continue
    k = np.arange(max(i0, 0), min(i1 + int(1.4 * SR), n)); x = (k - i0) / (i1 - i0)
    env_in[k] = np.maximum(env_in[k], np.where(x <= 1, ease(x), 1 - ease((x - 1) / 0.35)))
swell = nrm(band(rng.standard_normal(n), 300, 2200)) * env_in * 0.5

# 11/11 用戶：早晨不要頌缽 → 拇指琴（kalimba）輕快旋律，跟畫面上的拇指琴同步：吐氣第 0／2／4 秒各一個音（琴鍵震、飄音符）
# 第一段只有吐氣旋律；第二段加吸氣兩個上行音；第三段（日出後）再加木吉他撥弦低音＋多一個裝飾音 → 越來越亮、越輕快
from scipy.signal import lfilter as _lf
NOTE = lambda m: 440.0 * 2 ** ((m - 69) / 12)
_cache = {}
def kalimba(m):
    if ("k", m) in _cache: return _cache[("k", m)]
    L = int(2.2 * SR); tt = np.arange(L) / SR; f = NOTE(m)
    x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.9) + 0.35 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt / 0.35) \
        + 0.18 * np.sin(2 * np.pi * f * 5.6 * tt) * np.exp(-tt / 0.06)
    x *= np.minimum(1, tt / 0.003); x /= np.abs(x).max(); _cache[("k", m)] = x; return x
def pluck(m):   # Karplus-Strong 撥弦
    if ("p", m) in _cache: return _cache[("p", m)]
    N = int(SR / NOTE(m)); L = int(2.5 * SR); ex = np.zeros(L); ex[:N] = lp(np.random.default_rng(m).standard_normal(N), 3000)
    a = np.zeros(N + 2); a[0] = 1; a[N] = a[N + 1] = -0.497
    x = _lf([1], a, ex); x /= np.abs(x).max(); _cache[("p", m)] = x; return x
inst = np.zeros(n)
def put(x, at, amp):
    i0 = int((at - T0) * SR); idx = i0 + np.arange(len(x)); m = (idx >= 0) & (idx < n)
    if m.any(): inst[idx[m]] += x[m] * amp
# 和弦循環 C – Am – F – G（每口氣換一個），旋律用 C 大調五聲音階
CH4 = [[72, 76, 79, 84], [69, 72, 76, 81], [69, 72, 77, 81], [71, 74, 79, 83]]
ROOT = [48, 45, 41, 43]
rr = np.random.default_rng(11)
seg_first = {next(i for i, b in enumerate(D["breaths"]) if b[0] >= x) for x in (0, D["seg2"], D["seg3"])}
for i, (s, a, e) in enumerate(D["breaths"]):
    c = CH4[i % 4]; ex0 = s + a; sg = 0 if s < D["seg2"] else (1 if s < D["seg3"] else 2)
    if i in seg_first:   # 段落開頭：一串上行琶音
        for k, m in enumerate([72, 76, 79, 84, 88]): put(kalimba(m), ex0 + k * 0.16, 0.8)
        continue
    top = rr.permutation(c)[:3]; mel = sorted(top, reverse=True)          # 吐氣：三個音往下走
    for k, m in enumerate(mel): put(kalimba(int(m)), ex0 + 2 * k, 0.75 - 0.12 * k)
    if sg >= 1: put(kalimba(c[0]), s + 0.05, 0.35); put(kalimba(c[1]), s + 1.6, 0.35)   # 吸氣：兩個輕輕往上
    if sg == 2:
        put(pluck(ROOT[i % 4]), ex0, 0.55); put(pluck(ROOT[i % 4] + 7), ex0 + 3, 0.35)
        put(kalimba(c[2] + 12), ex0 + 1, 0.22)
for k, m in enumerate([72, 76, 79, 84, 88, 91]): put(kalimba(m), TOTAL - 13 + k * 0.2, 0.8)   # 章魚張眼那一刻
bowl = inst   # 下面混音沿用 bowl 這個名字

# 哼聲示範（第二段前 3 口）：LV6 的 hum.wav
def readwav(p):
    with wave.open(p) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768; ch = w.getnchannels(); sr = w.getframerate()
    x = x.reshape(-1, ch).mean(1)
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    return x
humw = readwav(f"{A}/ad/public/feelful/park/hum.wav"); humw = humw / (np.abs(humw).max() + 1e-9)
humv = np.zeros(n)
for i in D["humDemo"]:
    s, a, e = D["breaths"][i]; i0 = int((s + a + 0.15 - T0) * SR); L = min(len(humw), int(e * SR))
    k = np.arange(L); idx = i0 + k; m = (idx >= 0) & (idx < n)
    humv[idx[m]] += (humw[:L] * np.minimum(1, (L - k) / (0.6 * SR)))[m]

# 鳥叫：合成，幾種叫法（v），左右照鳥的位置
PERCH_X = [1530, 1590, 395, 338, 1640, 1772, 190]
birdL = np.zeros(n); birdR = np.zeros(n)
def chirp_sound(v, r):
    pats = [[(3600, 4600, 0.07), (3800, 5000, 0.07)], [(5200, 3400, 0.11), (0, 0, 0.05), (5000, 3600, 0.09)],
            [(4200, 4200, 0.05), (4300, 4300, 0.05), (4400, 4400, 0.05), (3200, 5200, 0.12)], [(2800, 4200, 0.16)]]
    out = []
    for f1, f2, d in pats[v]:
        f1 *= r; f2 *= r; L = int(d * SR); tt = np.arange(L) / SR
        if f1 == 0: out.append(np.zeros(L)); continue
        f = np.linspace(f1, f2, L) + 180 * np.sin(2 * np.pi * 38 * tt); ph = 2 * np.pi * np.cumsum(f) / SR
        envc = np.sin(np.pi * np.arange(L) / L) ** 1.5
        out.append((np.sin(ph) + 0.18 * np.sin(2 * ph)) * envc); out.append(np.zeros(int(0.035 * SR)))
    return np.concatenate(out)
for c in D["chirps"]:
    i0 = int((c["t"] - T0) * SR)
    if i0 > n or i0 < -SR: continue
    r = 0.9 + 0.05 * c["b"]; snd = chirp_sound(c["v"], r) * 0.085
    idx = i0 + np.arange(len(snd)); m = (idx >= 0) & (idx < n); pan = PERCH_X[c["b"]] / 1920
    birdL[idx[m]] += snd[m] * np.sqrt(1 - pan); birdR[idx[m]] += snd[m] * np.sqrt(pan)

# 暖和弦：很輕，越亮越明顯
pad = sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in ((130.8, 1, 0), (196.0, 0.6, 1), (261.6, 0.35, 2), (329.6, 0.2 * 1, 3)))
pad = pad * 0.018 * (0.6 + 0.4 * day) * (0.85 + 0.15 * np.sin(2 * np.pi * t / 19))

dry = wind * 0.08 + swell * 0.17 + bowl * 0.075 + humv * 0.09 + pad
ir_n = int(1.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45); ir = lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(bowl * 0.075 + humv * 0.09, ir)[:n] * 0.25
bwetL = fftconvolve(birdL, ir)[:n] * 0.2; bwetR = fftconvolve(birdR, ir)[:n] * 0.2
fade = ease(t / 5) * (1 - ease((t - TOTAL + 3) / 3))
L = (dry + wet) * fade + (birdL + bwetL) * fade
R = (np.roll(dry, 260) * 0.96 + dry * 0.04 + wet) * fade + (birdR + bwetR) * fade
st = np.stack([L, R], 1)
if os.environ.get("DBG"):
    for k, v in dict(wind=wind * 0.08, swell=swell * 0.17, bowl=bowl * 0.075, hum=humv * 0.09, pad=pad, bird=birdL + birdR).items(): print(k, round(float(np.sqrt((v ** 2).mean())), 4), "peak", round(float(np.abs(v).max()), 3))
G = 0.85 / max(np.abs(st).max(), 1e-9) if not os.environ.get("GAIN") else float(os.environ["GAIN"])
print("gain", round(G, 3)); st *= G
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print("→", out, f"{DUR:.0f}s")
