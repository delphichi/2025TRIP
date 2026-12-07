# EP8 聲音：讀 lagoon08.json，跟畫面同一份時間表。用法：python3 sound_lagoon08.py 輸出.wav [起秒] [長度秒]
# 水聲（一直在）＋吸氣時水聲湧起＋吐氣一開始敲一下頌缽（餘音拖完整口吐氣）＋很低的持續音。沒有人聲。
import json, os, sys, numpy as np, wave
SR = 44100
D = json.load(open(os.path.join(os.path.dirname(__file__), "../ad/src/levels/lagoon08.json")))
out = sys.argv[1]; T0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0; DUR = float(sys.argv[3]) if len(sys.argv) > 3 else D["total"]
n = int(DUR * SR); t = T0 + np.arange(n) / SR; rng = np.random.default_rng(8)
def lp(x, fc):  # 一階低通（跑兩次）
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for _ in range(2):
        from scipy.signal import lfilter
        x = lfilter([1 - a], [1, -a], x)
    return x
def band(x, lo, hi): return lp(x, hi) - lp(x, lo)
ease = lambda u: 0.5 - 0.5 * np.cos(np.pi * np.clip(u, 0, 1))
# 水：低沉的流水＋緩慢拍岸
w = np.cumsum(rng.standard_normal(n)); w -= lp(w, 0.5); w /= np.abs(w).max() + 1e-9
lap = 0.6 + 0.4 * np.sin(2 * np.pi * t / 7.3) * np.sin(2 * np.pi * t / 11.9 + 1)
water = lp(w, 700) * lap * 0.9 + band(rng.standard_normal(n), 900, 3000) * 0.012 * (0.5 + 0.5 * np.sin(2 * np.pi * t / 5.1))
# 吸氣湧起 env
env_in = np.zeros(n); bowl = np.zeros(n)
P = [(1.0, 1.0, 5.5), (2.76, 0.45, 3.2), (5.40, 0.22, 2.0), (8.93, 0.10, 1.2)]
for s, a, e, cue in D["breaths"]:
    i0, i1 = int((s - T0) * SR), int((s + a - T0) * SR)
    if i1 < 0 or i0 > n: continue
    k = np.arange(max(i0, 0), min(i1 + int(1.2 * SR), n)); x = (k - i0) / (i1 - i0)
    env_in[k] = np.maximum(env_in[k], np.where(x <= 1, ease(x), 1 - ease((x - 1) / 0.27)) * (0.35 + 0.65 * cue))
    # 頌缽：吐氣一開始敲；餘音約等於吐氣長
    L = int((e + 3) * SR); k = np.arange(L); tt = k / SR; idx = i1 + k; m = (idx >= 0) & (idx < n)
    if not m.any(): continue
    f0 = 146.8; ring = np.zeros(L)
    for r, amp, tau in P:
        tau = tau * e / 6
        for dt in (-0.6, 0.6):
            ring += amp * np.sin(2 * np.pi * (f0 * r + dt * r) * tt + r) * np.exp(-tt / tau)
    ring *= np.minimum(1, tt / 0.03) ** 2 * (0.25 + 0.75 * cue)
    bowl[idx[m]] += ring[m]
breath_noise = band(rng.standard_normal(n), 250, 1400)
swell = breath_noise / (np.abs(breath_noise).max() + 1e-9) * env_in * 0.22 + lp(w, 300) * env_in * 0.35
drone = 0.035 * (np.sin(2 * np.pi * 73.4 * t) + 0.6 * np.sin(2 * np.pi * 110.1 * t + 1)) * (0.8 + 0.2 * np.sin(2 * np.pi * t / 23))
from lapping import lapping as _lap  # 11/10 改：湖水拍船（海浪版 waves.py 留著不用）
WV = _lap(D["breaths"], T0, DUR)
mix = bowl * 0.11 + drone  # 水聲改由 waves.py（自然海浪、每口一道浪），舊的 water/swell 不用了
if os.environ.get("DBG"): print({k: round(float(np.sqrt((v ** 2).mean())), 4) for k, v in dict(water=water * 0.45, swell=swell, bowl=bowl * 0.13, drone=drone).items()}, "bowl peak", round(float(np.abs(bowl * 0.13).max()), 3), "water peak", round(float(np.abs(water * 0.45).max()), 3))
# 簡單殘響（洞穴）
ir_n = int(3.2 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.9); ir = lp(ir, 3500); ir /= np.sqrt((ir ** 2).sum())
from scipy.signal import fftconvolve
wet = fftconvolve(mix, ir)[:n]
y = mix * 0.75 + wet * 0.35
# 頭尾淡入淡出（整片）
tot = D["total"] if not os.environ.get("NOENDFADE") else 1e9  # 3 小時版：前段不淡出，接夜間循環
y *= ease(t / 6) * (1 - ease((t - tot + 6) / 6))

wv = WV * 0.5 * (ease(t / 6) * (1 - ease((t - tot + 6) / 6)))[None, :]
wv_wet = np.stack([fftconvolve(wv[c], ir)[:n] for c in (0, 1)]) * 0.18
L = y + wv[0] + wv_wet[0]; R = np.roll(y, 300) * 0.96 + y * 0.04 + wv[1] + wv_wet[1]
pk = max(np.abs(L).max(), np.abs(R).max()); st = np.stack([L, R], 1) / pk * 0.85
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print("→", out, f"{DUR:.0f}s")
