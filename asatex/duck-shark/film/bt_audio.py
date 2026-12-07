"""子彈時間片段音效（全程式合成）＋系統播報（macOS Daniel）→ bt_mix.wav（48k 立體聲 15 秒）
0–4 吸：海底底噪＋輕柔和弦、2.4 蹲（彈簧聲）、3.0 起跳（風聲上揚）
4–8 停：凍結重低音後幾乎無聲，只剩慢心跳、高頻晶瑩聲、跟著鏡頭繞一圈的風聲（左→右→左）
8–15 吐：時間恢復（反向上揚聲）、和弦回來、12.2 落地咚＋馬林巴琶音"""
import subprocess, wave, os
import numpy as np
SR = 48000; DUR = 15.0; N = int(SR * DUR); rng = np.random.default_rng(7)
OUT = np.zeros((N, 2))
tt = lambda n: np.arange(n) / SR
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def add(sig, t, g=1.0, pan=0.0):
    i = int(t * SR); sig = sig[: N - i] * g
    if np.ndim(pan) == 0: pan = np.full(len(sig), pan)
    a = (pan[: len(sig)] + 1) * np.pi / 4; OUT[i:i + len(sig), 0] += sig * np.cos(a) * 1.414; OUT[i:i + len(sig), 1] += sig * np.sin(a) * 1.414
def env(n, a=0.005, d=0.3): e = np.exp(-tt(n) / d); k = max(1, int(a * SR)); e[:k] *= np.linspace(0, 1, k); return e
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * ((f >= lo) & (f <= hi)), len(x))
def lp(x, cut): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / cut) ** 4), len(x))
def sweep(f0, f1, d, shape=np.sin): n = int(d * SR); f = np.geomspace(f0, f1, n); return shape(2 * np.pi * np.cumsum(f) / SR)
def fade(n, a, r): e = np.ones(n); ka, kr = int(a * SR), int(r * SR); e[:ka] = np.linspace(0, 1, ka); e[n - kr:] *= np.linspace(1, 0, kr); return e
def pad(ms, d, a=1.0, r=1.5):
    n = int(d * SR); x = tt(n); s = sum(np.sin(2 * np.pi * hz(m) * x + 0.3 * np.sin(2 * np.pi * 0.2 * x)) + 0.3 * np.sin(2 * np.pi * hz(m) * 2.003 * x) for m in ms)
    return lp(s, 1800) * fade(n, a, r) / len(ms)
def marimba(m, d=0.8): n = int(d * SR); x = tt(n); f = hz(m); return (np.sin(2 * np.pi * f * x) * np.exp(-x / 0.3) + 0.3 * np.sin(2 * np.pi * f * 3.93 * x) * np.exp(-x / 0.05))

# 海底底噪：0–4、8–15，停住時抽掉
bed = lp(rng.standard_normal(N), 300) * 0.5; m = np.ones(N); x = tt(N)
m *= np.clip((4.0 - x) / 0.08, 0, 1) + np.clip((x - 8.0) / 0.6, 0, 1); bed *= np.clip(m, 0, 1) * np.clip(x / 0.8, 0, 1)
OUT[:, 0] += bed * 0.35; OUT[:, 1] += bed * 0.35
# 和弦：吸 / 吐
add(pad([57, 64, 69, 72], 4.1, 1.2, 0.1), 0.0, 0.22)
add(pad([53, 60, 65, 69], 3.5, 0.6, 1.2), 8.3, 0.2); add(pad([55, 62, 67, 71], 3.4, 1.0, 2.2), 11.6, 0.2)
# 2.4 蹲：彈簧；3.0 起跳：風聲上揚
add(sweep(180, 520, 0.35) * env(int(0.35 * SR), 0.005, 0.2) * (1 + 0.4 * np.sin(2 * np.pi * 28 * tt(int(0.35 * SR)))), 2.5, 0.35)
n = int(0.9 * SR); add(bp(rng.standard_normal(n), 500, 4000) * np.sin(np.linspace(0, np.pi, n)) ** 2, 2.95, 0.35, np.linspace(0.3, -0.3, n))
# 3.4–4.0 反向吸氣聲，接 4.0 凍結重低音
n = int(0.6 * SR); add(bp(rng.standard_normal(n), 1500, 9000) * np.linspace(0, 1, n) ** 3, 3.4, 0.4)
n = int(1.8 * SR); add(sweep(140, 32, 1.8) * env(n, 0.002, 0.7), 4.0, 0.9)
add(np.sin(2 * np.pi * 1760 * tt(int(1.5 * SR))) * env(int(1.5 * SR), 0.001, 0.5), 4.0, 0.12)
# 停：慢心跳＋高頻晶瑩＋繞圈風聲
for b in [4.5, 5.5, 6.5, 7.5]:
    for k, dt in enumerate([0, 0.22]): n = int(0.3 * SR); add(np.sin(2 * np.pi * (58 if k == 0 else 50) * tt(n)) * env(n, 0.004, 0.09), b + dt, 0.55 if k == 0 else 0.35)
n = int(4.0 * SR); xs = tt(n); add((np.sin(2 * np.pi * 2093 * xs) + 0.5 * np.sin(2 * np.pi * 3136 * xs)) * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * xs)) * fade(n, 0.6, 0.5), 4.1, 0.025)
u = np.clip(xs / 4.0, 0, 1); ang = 2 * np.pi * (u * u * (3 - 2 * u)); spd = np.gradient(ang) * SR
wind = bp(rng.standard_normal(n), 300, 2500) * (spd / spd.max()) * fade(n, 0.3, 0.3)
add(wind, 4.0, 0.35, np.sin(ang))
# 8.0 時間恢復：反向上揚＋下落風聲
n = int(0.7 * SR); add(sweep(40, 260, 0.7) * np.linspace(0.2, 1, n) * fade(n, 0.05, 0.15), 7.55, 0.5)
n = int(4.0 * SR); add(bp(rng.standard_normal(n), 250, 1800) * np.sin(np.linspace(0, np.pi, n)) ** 2, 8.2, 0.18, np.linspace(0, -0.5, n))
# 12.2 落地：咚＋水聲；12.45 馬林巴琶音
n = int(0.6 * SR); add(sweep(110, 55, 0.6) * env(n, 0.002, 0.15), 12.2, 0.8, -0.3)
n = int(0.35 * SR); add(bp(rng.standard_normal(n), 400, 3000) * env(n, 0.002, 0.08), 12.2, 0.25, -0.3)
for i, mm in enumerate([72, 76, 79, 84]): add(marimba(mm), 12.45 + i * 0.09, 0.32, -0.3 + i * 0.2)

# 手機翻開：轉軸聲（起跳時一小段、落下時一長段）＋攤平「喀」
def whir(d): n = int(d * SR); x = tt(n); return bp(rng.standard_normal(n), 900, 2600) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * x)) * fade(n, 0.15, 0.3)
add(whir(1.0), 3.0, 0.07, 0.2); add(whir(3.8), 8.2, 0.08, 0.35)
n = int(0.12 * SR); add(bp(rng.standard_normal(n), 2000, 8000) * env(n, 0.001, 0.015) + np.sin(2 * np.pi * 1400 * tt(n)) * env(n, 0.001, 0.03), 12.0, 0.5, 0.35)
# 系統播報（同 vo.py 的機器感處理）
def say(text, path):
    subprocess.run(["say", "-v", "Daniel", "-r", "150", "-o", path + ".aiff", text], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path + ".aiff", "-ar", "48000", "-ac", "1", "-af", "highpass=f=120,aecho=0.8:0.4:22:0.25", path + ".wav"], check=True)
    with wave.open(path + ".wav") as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.0
os.makedirs("vo", exist_ok=True)
add(say("Bullet time.", "vo/bt1"), 4.15, 0.9); add(say("Perfect landing!", "vo/bt2"), 12.55, 0.9)

OUT *= 0.89 / np.abs(OUT).max()
with wave.open("bt_mix.wav", "w") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((OUT * 32767).astype(np.int16).tobytes())
print("bt_mix.wav ok")
