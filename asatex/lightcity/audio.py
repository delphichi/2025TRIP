# 〈拾光〉聲音：原創配樂（夜＝D 小調鋼琴＋鋼片琴＋低鋪底；55 秒日出轉 D 大調、弦樂鋪底漸強）
#   ＋畫面音效（裂縫微光、街角微光的鈴、光點流進燈籠的閃爍、放光的上升音、日出的光芒）＋招牌呼吸聲＋旁白（台灣姐）
# 用法：python3 audio.py → lightcity/audio.wav
import json, math, sys, wave
import numpy as np
from scipy.signal import lfilter, resample_poly
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
sys.path.insert(0, f"{A}/sound")
from signature import sig_in, sig_out, _lp, SR
TL = json.load(open(f"{A}/lightcity/timeline.json"))
T = TL["total"]; N = int((T + 1) * SR); rng = np.random.default_rng(7)
mus = np.zeros(N, np.float32); fx = np.zeros(N, np.float32); vo = np.zeros(N, np.float32)
def put(buf, x, t, g=1.0):
    s = int(t * SR); e = min(N, s + len(x))
    if 0 <= s < N: buf[s:e] += (x[: e - s] * g).astype(np.float32)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def piano(m, vel=0.5, dur=4.0):
    f = hz(m); n = int(dur * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for h in range(1, 7):
        fh = f * h * math.sqrt(1 + 0.0004 * h * h)
        if fh > 7000: break
        dec = 2.4 / (1 + 0.5 * h)
        x += (0.5 ** (h - 1)) * np.sin(2 * np.pi * fh * tt + h) * (0.6 * np.exp(-tt / dec) + 0.4 * np.exp(-tt / (dec * 4)))
    x *= np.minimum(1, tt / 0.005) * np.clip((dur - tt) / 0.6, 0, 1)
    return (_lp(x.astype(np.float32), 1500 + 2500 * vel) * vel).astype(np.float32)
def celesta(m, dur=2.5):
    tt = np.arange(int(dur * SR)) / SR; f = hz(m)
    return ((np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 4 * tt) * np.exp(-tt / 0.15)) * np.exp(-tt / 0.7)).astype(np.float32)
def pad(ms, dur, bright=0.0):
    tt = np.arange(int(dur * SR)) / SR; x = np.zeros(len(tt))
    for m in ms:
        for d in (-0.07, 0.0, 0.07):
            f = hz(m) * 2 ** (d / 12); ph = rng.random() * 6.28
            x += np.sin(2 * np.pi * f * tt + ph) + (0.25 + 0.35 * bright) * np.sin(4 * np.pi * f * tt + ph)
    env = np.minimum(1, tt / 1.5) * np.minimum(1, (dur - tt) / 1.5)
    return (_lp((x * env).astype(np.float32), 900 + 2200 * bright) / (len(ms) * 3)).astype(np.float32)
# ── 配樂 ──（每小節 3 秒，60 BPM 3/4 感）
NIGHT = [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61]]   # Dm  Bb  Gm  A
DAY = [[50, 57, 62, 66], [55, 59, 62, 67], [47, 54, 59, 62], [52, 57, 61, 64]]     # D   G   Bm  A
SUN = 55.0
mel_n = [69, 67, 65, 64, 62, 65, 64, 62]; mel_d = [74, 73, 71, 69, 71, 73, 74, 78]
t, i = 0.0, 0
while t < T - 2:
    day = t >= SUN
    ch = (DAY if day else NIGHT)[i % 4]
    put(mus, pad([m - 12 for m in ch[:3]], 3.4, 0.8 if day else 0.0), t, 0.55 if day else 0.4)
    put(mus, piano(ch[0] - 12, 0.45, 4), t, 0.5)
    for k, m in enumerate(ch[1:]): put(mus, piano(m, 0.32, 3), t + 0.75 * (k + 1), 0.35)
    if t > 4 and (i % 2 == 0 or day):
        m = (mel_d if day else mel_n)[i % 8]; put(mus, piano(m + 12 * day * 0, 0.5, 4), t + 0.05, 0.42)
        if day: put(mus, celesta(m + 12), t + 1.5, 0.12)
    t += 3.0; i += 1
# 日出：鋪底漸強
sw = pad([62, 66, 69, 74], 14, 1.0); sw *= np.linspace(0.2, 1, len(sw)).astype(np.float32); put(mus, sw, SUN - 1, 0.5)
mus = mus / np.abs(mus).max()
# ── 音效 ──
def chime(t, base=84, g=0.1):
    for k, m in enumerate([base, base + 4, base + 7, base + 12]): put(fx, celesta(m, 2.0), t + k * 0.08, g)
def shimmer(t0, dur, g=0.05):
    for s in np.arange(t0, t0 + dur, 0.11): put(fx, celesta(int(rng.choice([86, 88, 91, 93, 95, 98])), 1.2), s + rng.uniform(0, 0.05), g * rng.uniform(0.5, 1))
chime(17.4, 84, 0.09); chime(31.9, 86, 0.09)
B = TL["breaths"]
for b in B:
    put(fx, sig_in(b["in"]), b["t0"], 0.32); put(fx, sig_out(b["out"]), b["t0"] + b["in"], 0.32)
shimmer(21.6, 3.6, 0.045); shimmer(35.6, 3.6, 0.05)          # 光點流進燈籠
# 放光：上升音（49.7→54.7）＋日出光芒
n = int(5 * SR); tt = np.arange(n) / SR; f = 300 * 2 ** (tt * 0.9)
rise = (np.sin(2 * np.pi * np.cumsum(f) / SR) * (tt / 5) ** 1.5 * 0.5 + _lp(rng.standard_normal(n).astype(np.float32), 1500) * (tt / 5) * 0.3).astype(np.float32)
put(fx, rise, 49.7, 0.12); chime(54.6, 79, 0.16); chime(54.75, 86, 0.12); shimmer(54.6, 2.5, 0.06)
shimmer(61, 8, 0.03)                                           # 顏色擴散
# ── 旁白＋壓低音樂 ──
duck = np.ones(N, np.float32)
rows = {r["id"]: r for r in json.load(open(f"{A}/ad/public/feelful/lightcity/lines.json"))}
for v in TL["vo"]:
    w = wave.open(f"{A}/ad/{rows[v['id']]['audio']}"); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
    if sr != SR: x = resample_poly(x, SR // math.gcd(SR, sr), sr // math.gcd(SR, sr)).astype(np.float32)
    put(vo, x / max(1e-6, np.abs(x).max()), v["t"], 0.85)
    s, e = int((v["t"] - 0.3) * SR), int((v["t"] + len(x) / SR + 0.4) * SR); duck[max(0, s):min(N, e)] = 0.55
duck = lfilter([0.0005], [1, -0.9995], duck).astype(np.float32)
mix = mus * 0.3 * duck + fx + vo
tt = np.arange(N) / SR
mix *= (np.minimum(1, tt / 1.0) * np.clip((T - tt) / 1.5, 0, 1)).astype(np.float32)
mix = mix / np.abs(mix).max() * 0.9
with wave.open(f"{A}/lightcity/audio.wav", "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes())
print("→ lightcity/audio.wav", f"{N / SR:.1f}s")
