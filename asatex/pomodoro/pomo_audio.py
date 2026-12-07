# Pomodoro with Awaluz7 聲音（numpy 合成，免費）：原創 lofi（72 BPM，自己的和弦進行與隨機五聲旋律）＋畫面對應音效＋配音
#   專注：lofi 全編制＋翻書聲（畫面翻頁時）＋打字聲（Awaluz7 打字時）；完成：叮＋貝殼鈴＋地毯「啵」
#   休息：鼓停、只留鋪底和稀疏鋼琴＋招牌呼吸聲 sig_in／sig_out
# 用法：python3 pomo_audio.py long|short → pomodoro/audio_long.wav／audio_short.wav
import json, math, os, sys, wave
import numpy as np
from scipy.signal import lfilter, resample_poly
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
sys.path.insert(0, f"{A}/sound")
from signature import sig_in, sig_out, _lp, SR
KIND = sys.argv[1] if len(sys.argv) > 1 else "long"
P = json.load(open(f"{A}/ad/src/levels/pomo.json"))[KIND]
N = int((P["total"] + 1) * SR)
rng = np.random.default_rng(25)
mus = np.zeros(N, np.float32); fx = np.zeros(N, np.float32); vo = np.zeros(N, np.float32)
def put(buf, x, t, g=1.0):
    s = int(t * SR); e = min(N, s + len(x))
    if 0 <= s < N: buf[s:e] += (x[: e - s] * g).astype(np.float32)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
_pc = {}
def piano(m, vel=0.6, dur=3.0):
    key = (m, round(vel, 1))
    if key in _pc: return _pc[key]
    f = hz(m); n = int(dur * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for h in range(1, 8):
        fh = f * h * math.sqrt(1 + 0.0004 * h * h)
        if fh > 8000: break
        dec = 2.0 / (1 + 0.5 * h) * (1.4 if f < 200 else 1.0)
        x += (0.55 ** (h - 1)) * np.sin(2 * np.pi * fh * tt + h) * (0.65 * np.exp(-tt / dec) + 0.35 * np.exp(-tt / (dec * 5)))
    x = x * np.minimum(1, tt / 0.006) * np.clip((dur - tt) / 0.5, 0, 1) * (1 + 0.003 * np.sin(2 * np.pi * 0.5 * tt))
    _pc[key] = (_lp(x.astype(np.float32), 1400 + 1800 * vel) * vel).astype(np.float32)
    return _pc[key]
def noise(n, seed=0): return np.random.default_rng(seed).standard_normal(n).astype(np.float32)
def kick():
    n = int(0.35 * SR); tt = np.arange(n) / SR; f = 55 + 70 * np.exp(-tt / 0.04)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.12)).astype(np.float32)
def snare():
    n = int(0.25 * SR); tt = np.arange(n) / SR; x = noise(n, 3); x = x - _lp(x, 1200)
    return ((x * 0.6 + np.sin(2 * np.pi * 190 * tt) * 0.4) * np.exp(-tt / 0.06)).astype(np.float32)
def hat():
    n = int(0.08 * SR); tt = np.arange(n) / SR; x = noise(n, 5); x = x - _lp(x, 6000)
    return (x * np.exp(-tt / 0.018)).astype(np.float32)
KICK, SNARE, HAT = kick(), snare(), hat()
def bell(f0=880, L=2.5):
    tt = np.arange(int(L * SR)) / SR
    return ((np.sin(2 * np.pi * f0 * tt) + 0.4 * np.sin(2 * np.pi * f0 * 2.76 * tt) * np.exp(-tt / 0.4)) * np.exp(-tt / 0.9)).astype(np.float32)
def sparkle(t, g=0.07):
    for i, m in enumerate([84, 88, 91, 96]): put(fx, bell(hz(m), 1.6), t + i * 0.09, g)
def pop():
    n = int(0.3 * SR); tt = np.arange(n) / SR; f = 300 * np.exp(-tt / 0.05) + 90
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.08)).astype(np.float32)
def page():
    n = int(0.35 * SR); x = noise(n, 9); x = _lp(x, 3500) - _lp(x, 900); env = np.sin(np.pi * np.arange(n) / n) ** 2
    return (x / np.abs(x).max() * env).astype(np.float32)
def click(seed):
    n = int(0.03 * SR); tt = np.arange(n) / SR; x = noise(n, seed); x = x - _lp(x, 2500)
    return (x * np.exp(-tt / 0.006)).astype(np.float32)
CLICKS = [click(i) for i in range(6)]

# ── lofi ── 和弦（自己的進行）：A 段 Fmaj9 Em7 Dm9 Cmaj7／B 段 Bbmaj7 Am7 Gm7 C7sus
CH = [[53, 57, 60, 64, 67], [52, 55, 59, 62], [50, 53, 57, 60, 64], [48, 52, 55, 59],
      [46, 50, 53, 57], [45, 48, 52, 55], [43, 46, 50, 53], [48, 53, 55, 58]]
PENTA = [72, 74, 76, 79, 81, 84]
BPM = 72; beat = 60 / BPM; BAR = 4 * beat; sw = 0.58  # swing
def calm_at(t):  # 1＝全編制，0＝只留鋪底（休息／呼吸）
    if KIND == "long": return 0.0 if P["reward1"] + 1 <= t < P["break1"] else 1.0
    b = P["breath"]; return 0.0 if b["t0"] - 0.5 <= t < b["t0"] + b["in"] + b["out"] else 1.0
bar_i, t = 0, 0.6
mel_i = 2
while t < P["total"] - 1:
    sec = (bar_i // 16) % 2  # 每 16 小節換 A／B 段
    ch = CH[sec * 4 + bar_i % 4]
    full = calm_at(t)
    # 鋼琴和弦：第 1 拍＋第 2 拍後半（swing）
    for k, m in enumerate(ch): put(mus, piano(m, 0.45), t + k * 0.012, 0.5)
    if full: [put(mus, piano(m, 0.3), t + beat + sw * beat + k * 0.01, 0.35) for k, m in enumerate(ch[1:])]
    put(mus, piano(ch[0] - 12, 0.5, 3.5), t, 0.55)  # 低音
    # 旋律：五聲音階隨機漫步、每 8 小節最後兩小節休息
    if full and bar_i % 8 < 6:
        for e in range(8):
            if rng.random() < 0.28:
                mel_i = int(np.clip(mel_i + rng.choice([-2, -1, 1, 1, 2]), 0, len(PENTA) - 1))
                put(mus, piano(PENTA[mel_i], 0.4), t + (e // 2) * beat + (e % 2) * sw * beat, 0.4)
    if full:
        for b in range(4):
            if b in (0,): put(mus, KICK, t + b * beat, 0.5)
            if b == 2: put(mus, KICK, t + b * beat + sw * beat, 0.4)
            if b in (1, 3): put(mus, SNARE, t + b * beat, 0.22)
            put(mus, HAT, t + b * beat, 0.08); put(mus, HAT, t + b * beat + sw * beat, 0.05)
    t += BAR; bar_i += 1
# 黑膠沙沙聲
crack = np.zeros(N, np.float32); idx = rng.integers(0, N, int(P["total"] * 6)); crack[idx] = rng.uniform(-1, 1, len(idx)).astype(np.float32)
crack = _lp(crack, 3000) * 1.2 + _lp(noise(N, 11), 400) * 0.004
mus = _lp(mus, 4200) + crack
mus *= np.minimum(1, np.arange(N) / SR / 2).astype(np.float32)

# ── 畫面對應音效 ──
if KIND == "long":
    f0, f1 = P["focus0"], P["focus1"]
    put(fx, pop(), 2.0, 0.15); put(fx, pop(), 4.0, 0.25)  # 跳起、落椅
    for s in np.arange(f0, f1):  # 翻書（看書時段每 15 秒一次）／打字（每分鐘 45–60 秒）
        rel = (s - f0) % 60
        if rel <= 45 and abs((s % 15) - 13.95) < 0.5: put(fx, page(), s, 0.05)
    for m0 in np.arange(f0, f1, 60):
        for s in np.arange(m0 + 45, min(m0 + 60, f1), 0.13):
            if rng.random() < 0.75: put(fx, CLICKS[rng.integers(0, 6)], s + rng.uniform(0, 0.05), 0.05)
    put(fx, bell(1046, 2.5), P["half"], 0.06)
    put(fx, bell(1318, 3.0), f1, 0.12); put(fx, bell(1046, 3.0), f1 + 0.15, 0.1)
    sparkle(f1 + 0.6); put(fx, pop(), f1 + 3.6, 0.3); sparkle(f1 + 3.7, 0.05)
    for b in P["breaths"]: put(fx, sig_in(b["in"]), b["t0"], 0.3); put(fx, sig_out(b["out"]), b["t0"] + b["in"], 0.3)
    VOD = f"{A}/ad/public/feelful/pomo/long"
else:
    for i, r in enumerate(P["rounds"]):
        for s in np.arange(r["t0"], r["t0"] + r["race"], 0.09):
            if rng.random() < 0.7: put(fx, CLICKS[rng.integers(0, 6)], s, 0.04)
        at = r["t0"] + r["race"]
        put(fx, bell(1318, 2.0), at, 0.12); sparkle(at + 0.2); put(fx, pop(), at + 0.3, 0.3)
    b = P["breath"]; put(fx, sig_in(b["in"]), b["t0"], 0.32); put(fx, sig_out(b["out"]), b["t0"] + b["in"], 0.32)
    sparkle(P["end0"], 0.08)
    VOD = f"{A}/ad/public/feelful/pomo/short"
# ── 配音＋壓低音樂 ──
duck = np.ones(N, np.float32)
for v in P["vo"]:
    w = wave.open(f"{VOD}/{v['id']}.wav"); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
    if sr != SR: x = resample_poly(x, SR // math.gcd(SR, sr), sr // math.gcd(SR, sr)).astype(np.float32)
    put(vo, x / max(1e-6, np.abs(x).max()), v["t"], 0.85)
    s, e = int((v["t"] - 0.3) * SR), int((v["t"] + len(x) / SR + 0.4) * SR); duck[max(0, s):min(N, e)] = 0.5
duck = lfilter([0.0005], [1, -0.9995], duck).astype(np.float32)
mus = mus / np.abs(mus).max()
mix = mus * 0.32 * duck + fx + vo
tt = np.arange(N) / SR
mix *= np.clip((P["total"] - tt) / 2.0, 0, 1).astype(np.float32)
mix = mix / np.abs(mix).max() * 0.9
out = f"{A}/pomodoro/audio_{KIND}.wav"
with wave.open(out, "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes())
print("→", out, f"{N / SR:.1f}s")
