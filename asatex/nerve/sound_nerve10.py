# EP10 自律神經呼吸・家族版 聲音：讀 nerve10.json（跟畫面同一份）。用法：python3 sound_nerve10.py 輸出.wav [起秒] [長度秒]
# 聽到的都看得到：
#   主角吸氣＝輕輕的水流湧起（循環嘆息有兩段：吸＋補吸）｜主角吐氣＝低音 C＋泡泡聲（畫面冒泡）
#   每位家人吐氣＝自己的音（小烏賊 C、軟絲 E、小卷 G）＋細小泡泡，左右照牠在畫面的位置；對上拍前音短促、對上拍後音變長 → 第三段四個音同時響＝和弦
#   扇貝打開（720 秒）＝一聲小鈴。底下一層海底低頻，越後面越暗、越安靜。
import json, os, sys, wave, math, numpy as np
from scipy.signal import lfilter, fftconvolve
SR = 44100
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
D = json.load(open(f"{A}/ad/src/levels/nerve10.json"))
out = sys.argv[1]; T0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0; DUR = float(sys.argv[3]) if len(sys.argv) > 3 else D["total"]
TOTAL = D["total"]; n = int(DUR * SR); t = (T0 + np.arange(n) / SR).astype(np.float32); rng = np.random.default_rng(10)
ease = lambda u: 0.5 - 0.5 * np.cos(np.pi * np.clip(u, 0, 1))
def lp(x, fc):
    a = math.exp(-2 * math.pi * fc / SR)
    for _ in range(2): x = lfilter([1 - a], [1, -a], x)
    return x
def nrm(x): return x / (np.abs(x).max() + 1e-9)
dark = ease(t / TOTAL)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); verb = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.3):
    i0 = int((at - T0) * SR); idx = i0 + np.arange(len(x)); m = (idx >= 0) & (idx < n)
    if not m.any(): return
    y = (x[m] * amp).astype(np.float32)
    L[idx[m]] += y * math.sqrt(1 - pan); R[idx[m]] += y * math.sqrt(pan); verb[idx[m]] += y * wet

# 海底低頻：很低的水聲＋一層很輕的 C/G 持續音，越後面越暗
wn = rng.standard_normal(n).astype(np.float32)
bed = nrm(lp(wn, 160)) * (0.55 - 0.2 * dark) * (0.75 + 0.25 * np.sin(2 * np.pi * t / 23.0))
drone = (np.sin(2 * np.pi * 65.4 * t) + 0.5 * np.sin(2 * np.pi * 98.0 * t + 1)) * 0.012 * (1 - 0.4 * dark)
L += bed * 0.07 + drone; R += np.roll(bed, 300) * 0.07 + drone

# 主角吸氣：水流湧起
env = np.zeros(n, np.float32)
for s, a, e, kind in D["breaths"]:
    segs = [(s, s + 2), (s + 2, s + 3)] if kind == "sigh" else [(s, s + a)]
    for j, (u0, u1) in enumerate(segs):
        i0, i1 = int((u0 - T0) * SR), int((u1 - T0) * SR)
        if i1 < 0 or i0 > n: continue
        k = np.arange(max(i0, 0), min(i1 + int(0.8 * SR), n)); x = (k - i0) / max(1, i1 - i0)
        env[k] = np.maximum(env[k], (0.6 if j else 1.0) * np.where(x <= 1, ease(x), 1 - ease((x - 1) / 0.3)))
swell = nrm(lp(rng.standard_normal(n).astype(np.float32), 1600) - lp(rng.standard_normal(n).astype(np.float32), 250)) * env
L += swell * 0.06; R += swell * 0.06

# 音色：柔和的槌擊（像水底的鐵片琴）
NOTE = lambda m: 440.0 * 2 ** ((m - 69) / 12)
_c = {}
def mallet(m, dec):
    key = (m, dec)
    if key in _c: return _c[key]
    Ln = int((dec * 3 + 0.3) * SR); tt = np.arange(Ln) / SR; f = NOTE(m)
    x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / dec) + 0.28 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt / (dec * 0.4)) + 0.08 * np.sin(2 * np.pi * 3.9 * f * tt) * np.exp(-tt / 0.08)
    x *= np.minimum(1, tt / 0.012); x = (x / np.abs(x).max()).astype(np.float32); _c[key] = x; return x
def bubbles(at, dur, rate, amp, pan, seed):
    r = np.random.default_rng(seed); k = 0.0
    while True:
        k += r.exponential(1 / rate)
        if k > dur: break
        u = k / dur; w = min(1, u * 6, (1 - u) * 3)
        f0 = r.uniform(380, 900); Ln = int(0.05 * SR); tt = np.arange(Ln) / SR
        x = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.4 * tt / 0.05)) / SR) * np.exp(-tt / 0.012)
        put(x.astype(np.float32), at + k, amp * w * r.uniform(0.5, 1), pan + r.uniform(-0.05, 0.05), 0.15)

# 主角吐氣：低音 C＋泡泡
for i, (s, a, e, kind) in enumerate(D["breaths"]):
    put(mallet(48, 2.2), s + a, 0.55 - 0.15 * (s >= D["seg3"]), 0.5, 0.35)
    bubbles(s + a, e, 4.0, 0.05, 0.52, 1000 + i)
# 家人：自己的音＋細小泡泡；左右照位置
P0 = {"squid": 420, "reef": 1530, "mini": 1330}; P2 = {"squid": 540, "reef": 1360, "mini": 1690}
for m in D["family"]:
    for j, e0 in enumerate(m["ev"]):
        if e0 > D["free"]: break
        x = P0[m["id"]] + (P2[m["id"]] - P0[m["id"]]) * float(ease((e0 - m["join"]) / 160))
        pan = 0.15 + 0.7 * x / 1920
        synced = e0 >= m["syncAt"]
        put(mallet(m["note"], 2.6 if synced else 0.9), e0, (0.24 if synced else 0.26) * (1 if e0 >= m["join"] else 0.8), pan, 0.4 if synced else 0.25)
        nxt = m["ev"][j + 1] if j + 1 < len(m["ev"]) else e0 + 6
        bubbles(e0, (nxt - e0) * 0.55 if not synced else 6, 2.5, 0.025, pan, hash((m["id"], j)) % 100000)
# 扇貝打開：一聲小鈴（畫面左下）
Ln = int(3 * SR); tt = np.arange(Ln) / SR
bell = (np.sin(2 * np.pi * 1568 * tt) * np.exp(-tt / 0.9) + 0.4 * np.sin(2 * np.pi * 1568 * 2.76 * tt) * np.exp(-tt / 0.3)).astype(np.float32)
put(bell / np.abs(bell).max(), D["bell"], 0.18, 0.2, 0.5)

# 殘響
ir_n = int(2.2 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.7); ir = lp(ir, 3500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(verb, ir.astype(np.float32))[:n].astype(np.float32) * 0.35
fade = ease(t / 5) * (1 - ease((t - TOTAL + 4) / 4))
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1)
G = 0.85 / max(float(np.abs(st).max()), 1e-9) if not os.environ.get("GAIN") else float(os.environ["GAIN"])
print("gain", round(G, 3), "rms", round(float(np.sqrt((st ** 2).mean())) * G, 4)); st *= G
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print("→", out, f"{DUR:.0f}s")
