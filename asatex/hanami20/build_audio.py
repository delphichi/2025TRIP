# 20 分鐘呼吸挑戰 聲音（numpy 合成，免費）：讀 levels/hanami20.json
#   招牌呼吸聲 sig_in／sig_out（全頻道統一）＋古箏都節音階配樂（越後面越稀疏）＋低音墊
#   吐氣＝花瓣被吹走的輕風、過關＝一聲碗鐘、最後一口花開＝玻璃小鈴（畫面有閃光）
#   配音：ad/public/feelful/hanami20/vo/*.wav，旁白時配樂壓低
# 用法：python3 build_audio.py [es] → hanami20/audio.wav（西文 audio_es.wav）
import json, math, os, sys, wave
import numpy as np
from scipy.signal import lfilter, resample_poly
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
sys.path.insert(0, f"{A}/sound")
from signature import sig_in, sig_out, SR
TL = json.load(open(f"{A}/ad/src/levels/hanami20.json"))
LANG = sys.argv[1] if len(sys.argv) > 1 else "en"
VOD = f"{A}/ad/public/feelful/hanami20/vo" if LANG == "en" else f"{A}/ad/public/feelful/hanami20/{LANG}/vo"
N = int((TL["total"] + 1) * SR)
rng = np.random.default_rng(20)
bgm = np.zeros(N, np.float32); fx = np.zeros(N, np.float32); vo = np.zeros(N, np.float32)
def put(buf, x, t, g=1.0):
    s = int(t * SR); e = min(N, s + len(x))
    if s < N: buf[s:e] += (x[: e - s] * g).astype(np.float32)

# ── 古箏（Karplus-Strong）──
def pluck(freq, L=3.0):
    n = int(SR * L); p = int(SR / freq); buf = rng.uniform(-1, 1, p); y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % p]; buf[i % p] = 0.996 * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return (y / np.abs(y).max()).astype(np.float32)
note = lambda m: 440 * 2 ** ((m - 69) / 12)
SCALE = [52, 53, 57, 59, 60, 64, 65, 69, 71, 72, 76]  # 都節 E F A B C
cache = {}
def P(m):
    if m not in cache: cache[m] = pluck(note(m))
    return cache[m]
# 每關的密度（每拍出聲機率）與音域：暖身較活、第 2 關平穩、Boss／夜很稀、收操最少
DENS = {0: 0.55, 1: 0.4, 2: 0.22, 3: 0.15}
def stage_at(t):
    for i, s in enumerate(TL["stages"]):
        if t < s["t1"]: return i
    return 3
beat, idx, t = 0.9, 5, 1.0
while t < TL["total"] - 3:
    si = stage_at(t)
    if rng.random() < DENS[si]:
        idx = int(np.clip(idx + rng.choice([-2, -1, -1, 1, 1, 2]), 2 if si >= 2 else 3, 8 if si >= 2 else 10))
        put(bgm, P(SCALE[idx]), t, 0.5)
        if rng.random() < 0.12: put(bgm, P(SCALE[idx] - 12), t, 0.3)
    t += beat
# 低音墊（E2＋B2，慢慢呼吸）
tt = np.arange(N) / SR
pad = (np.sin(2 * np.pi * 82.41 * tt) + 0.6 * np.sin(2 * np.pi * 123.47 * tt) + 0.25 * np.sin(2 * np.pi * 164.8 * tt)) * (0.75 + 0.25 * np.sin(2 * np.pi * tt / 23))
bgm += (pad / 1.85 * 0.12).astype(np.float32)
bgm *= np.minimum(1, tt / 2).astype(np.float32)

# ── 呼吸聲＋吐氣輕風 ──
def wind(dur):
    n = int(dur * SR); x = lfilter([0.05], [1, -0.95], rng.standard_normal(n)); x /= np.abs(x).max()
    return (x * np.sin(np.pi * np.arange(n) / n) ** 1.5).astype(np.float32)
for b in TL["breaths"]:
    put(fx, sig_in(b["in"]), b["t0"], 0.32)
    o = b["t0"] + b["in"] + b["hold"]
    put(fx, sig_out(b["out"]), o, 0.32)
    put(fx, wind(b["out"]), o, 0.06)
# ── 過關碗鐘 ──
def bowl(f0=196.0, L=6.0):
    t_ = np.arange(int(L * SR)) / SR
    x = (np.sin(2 * np.pi * f0 * t_) + 0.5 * np.sin(2 * np.pi * f0 * 2.76 * t_) * np.exp(-t_ / 1.2) + 0.2 * np.sin(2 * np.pi * f0 * 5.4 * t_) * np.exp(-t_ / 0.5)) * np.exp(-t_ / 2.2)
    return (x * np.minimum(1, t_ / 0.01) / 1.7).astype(np.float32)
for g in TL["segs"]:
    if g["type"] == "gap": put(fx, bowl(), g["t0"] + 0.1, 0.35)
# ── 花開玻璃小鈴（最後一口吐氣）──
last = TL["breaths"][-1]; lo = last["t0"] + last["in"] + last["hold"]
for i, m in enumerate([76, 79, 83, 88, 91]):
    t_ = np.arange(int(2.5 * SR)) / SR; fq = note(m)
    put(fx, ((np.sin(2 * np.pi * fq * t_) + 0.3 * np.sin(2 * np.pi * fq * 2.76 * t_)) * np.exp(-t_ / 0.7)).astype(np.float32), lo + 0.3 + i * 0.18, 0.08)
# ── 配音＋壓低配樂 ──
duck = np.ones(N, np.float32)
for v in TL["vo"]:
    p = f"{VOD}/{v['id']}.wav"
    w = wave.open(p); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
    if sr != SR: x = resample_poly(x, SR // math.gcd(SR, sr), sr // math.gcd(SR, sr)).astype(np.float32)
    put(vo, x / max(1e-6, np.abs(x).max()), v["t"], 0.85)
    s, e = int((v["t"] - 0.3) * SR), int((v["t"] + len(x) / SR + 0.4) * SR); duck[max(0, s):min(N, e)] = 0.55
duck = lfilter([0.0005], [1, -0.9995], duck).astype(np.float32) / 1.0  # 平滑（約 50 ms）
mix = bgm * 0.5 * duck + fx + vo
fade = np.clip((TL["total"] - tt) / 2.5, 0, 1).astype(np.float32); mix *= fade
mix = mix / np.abs(mix).max() * 0.9
out = f"{A}/hanami20/audio.wav" if LANG == "en" else f"{A}/hanami20/audio_{LANG}.wav"
with wave.open(out, "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes())
print("→", out, f"{N / SR:.1f}s")
