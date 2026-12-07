"""〈螢火蟲罐〉10 秒配樂＋音效。時間點對 drama.part.js 的 T 表。
   - 底：海浪沙沙＋溫柔音樂盒（C 大調，72 BPM），失敗段停、全亮段和弦打開
   - 小卷：用力吸（短氣流）→ 用力吹（粗氣爆）→ 閃一下（小叮）→ 失望（兩個下行音）
   - 走位：每一跳一個小 pop（Awaluz7 高、小烏賊中、軟絲是滑的只有輕刷）
   - 揮手：亮叮；小卷回應：小 boing
   - 一起吸／慢慢吐：招牌呼吸聲 sig_in / sig_out（asatex/sound/signature.py）
   - 12 隻螢火蟲：每醒一隻一顆鈴音（C 大調五聲音階往上）
   - 全亮：和弦打開＋閃光粒子＋大家跳的 boing
用法：python3 audio.py → music.wav"""
import sys, os, wave, math
import numpy as np
from scipy.signal import lfilter
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sound'))
from signature import sig_in, sig_out

SR = 44100; DUR = 10.0; N = int(SR * DUR)
T = dict(blowIn=0.5, blowOut=1.15, blowEnd=1.55, wave=5.0, inhale=6.1, exhale=7.0, lit=8.5)
rng = np.random.default_rng(3)
L = np.zeros(N); R = np.zeros(N)

def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = np.asarray(sig)[: N - i]
    L[i:i + len(sig)] += sig * gain * math.cos((pan + 1) * math.pi / 4)
    R[i:i + len(sig)] += sig * gain * math.sin((pan + 1) * math.pi / 4)
def tt(d): return np.arange(int(d * SR)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, fc):
    a = math.exp(-2 * math.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def smooth(u): u = np.clip(u, 0, 1); return u * u * (3 - 2 * u)

# ---------- 音色 ----------
def musicbox(m, d=1.6):
    t = tt(d); f = hz(m)
    x = np.sin(2*np.pi*f*t) + 0.4*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*9) + 0.15*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*16)
    return x * np.exp(-t * 2.6) * np.minimum(1, t / 0.003)
def bell(m, d=2.2):
    t = tt(d); f = hz(m)
    x = np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*2.0*t)*np.exp(-t*3) + 0.25*np.sin(2*np.pi*f*4.2*t)*np.exp(-t*7)
    return x * np.exp(-t * 1.8) * np.minimum(1, t / 0.002)
def pad(ms, d, att=0.8, rel=1.2):
    t = tt(d); x = np.zeros_like(t)
    for m in ms:
        for det in (-0.06, 0.06):
            x += np.sin(2*np.pi*hz(m + det)*t) + 0.3*np.sin(2*np.pi*hz(m + det)*2*t)
    env = smooth(t / att) * (1 - smooth((t - (d - rel)) / rel))
    return lp(x, 1600) * env / len(ms)
def pop(f0=900, d=0.09):
    t = tt(d); f = f0 * (1 + 1.2*np.exp(-t*60))
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*45)
def boing(f0=330, d=0.35, up=True):
    t = tt(d); f = f0 * (1 + (0.9 if up else -0.4) * (1 - np.exp(-t*14))) * (1 + 0.04*np.sin(2*np.pi*22*t))
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*8) * np.minimum(1, t/0.004)
def air(d, f_lo, f_hi, env):
    n = rng.standard_normal(int(d * SR)); x = lp(n, f_hi) - lp(n, f_lo); x /= np.abs(x).max() + 1e-9
    return x * env
def sparkle(t0, d, count, gain):
    for _ in range(count):
        add(bell(int(rng.choice([84, 86, 88, 91, 93, 96])), 0.6), t0 + rng.uniform(0, d), gain * rng.uniform(0.4, 1), rng.uniform(-0.8, 0.8))

# ---------- 底：海浪（一直都在）----------
n = rng.standard_normal(N); surf = lp(n, 500) - lp(n, 120)
surf /= np.abs(surf).max()
tg = np.arange(N) / SR
surf *= 0.55 + 0.45 * np.sin(2*np.pi*tg/5.2 - 1.2) ** 2
add(surf, 0, 0.10)

# ---------- 音樂盒旋律 ----------
BEAT = 60 / 72
mel_a = [(0.0, 76), (0.5, 79), (1.0, 84)]                     # 開場：規則字幕，三個音輕輕問
for b, m in mel_a: add(musicbox(m), 0.1 + b * BEAT, 0.12, 0.2)
# 失敗後：兩個下行（小卷垂頭）
add(musicbox(74, 1.4), 1.75, 0.13, 0.3); add(musicbox(71, 2.0), 2.15, 0.12, 0.3)
# 走位：輕快的跳音，跟腳步同拍感
walk_mel = [72, 76, 79, 76, 77, 81, 79, 77, 76, 79, 84, 79]
for i, m in enumerate(walk_mel): add(musicbox(m, 0.9), 2.4 + i * 0.22, 0.09, -0.3 + 0.05 * i)
add(pad([48, 55, 64], 3.0, 0.6, 1.0), 2.4, 0.05)
# 揮手到吸氣前：小問句
add(musicbox(81, 1.2), 5.35, 0.09, 0.3); add(musicbox(79, 1.2), 5.6, 0.08, 0.3)
# 呼吸段：低低的一個和弦墊著（不搶招牌聲）
add(pad([48, 55, 60, 64], 2.6, 0.9, 1.0), 6.1, 0.05)
# 全亮：和弦打開（Cmaj9），一路撐到片尾
add(pad([48, 55, 64, 71, 74], 1.7, 0.25, 0.6), 8.35, 0.11)
for i, m in enumerate([72, 76, 79, 83, 86]): add(musicbox(m, 1.6), 8.5 + i * 0.12, 0.10, -0.4 + 0.2 * i)
add(bell(96, 1.5), 9.4, 0.06, 0)

# ---------- 小卷失敗 ----------
d = T['blowOut'] - T['blowIn']; e = smooth(tt(d + 0.1) / d) * (1 - smooth((tt(d + 0.1) - d) / 0.1))
add(air(d + 0.1, 800, 3500, e), T['blowIn'], 0.10, 0.35)                   # 急吸一大口
d = T['blowEnd'] - T['blowOut'] + 0.15; t = tt(d)
add(air(d, 200, 2200, np.minimum(1, t / 0.02) * np.exp(-t * 3.5)), T['blowOut'], 0.32, 0.35)   # 「呼——」用力吹
add(bell(91, 0.5), 1.42, 0.07, 0.4)                                        # 閃一下
t = tt(0.5); add(np.sin(2*np.pi*np.cumsum(hz(79) * (1 - 0.3*t/0.5))/SR) * np.exp(-t*7), 1.6, 0.06, 0.4)   # 熄掉的小下滑

# ---------- 走位腳步 ----------
def hops(t0, t1, hzz, f0, gain, pan0, pan1):
    k = 1
    while True:
        tt0 = t0 + (k - 0.5) / hzz                                        # |sin| 最高點＝離地；落地在整數相位
        tl = t0 + k / hzz
        if tl >= t1: break
        p = pan0 + (pan1 - pan0) * (tl - t0) / (t1 - t0)
        add(pop(f0 * rng.uniform(0.95, 1.05)), tl, gain, p); k += 1
hops(2.3, 5.0, 2.4, 1000, 0.10, -0.9, -0.1)       # Awaluz7
hops(2.6, 5.3, 2.0, 700, 0.08, -0.95, -0.3)       # 小烏賊（delay 0）
for k in range(6):                                 # 軟絲：滑的，只有輕刷
    tt0 = 2.9 + 0.45 * k; t = tt(0.3)
    add(air(0.3, 1500, 5000, np.sin(np.pi * t / 0.3) ** 2), tt0, 0.03, -0.9 + 0.12 * k)

# ---------- 互動 ----------
add(bell(88, 1.0), T['wave'] + 0.05, 0.09, 0.0); add(bell(93, 1.0), T['wave'] + 0.2, 0.06, 0.0)   # 揮手
add(boing(390, 0.35), 5.3, 0.10, 0.35)                                                           # 小卷跳回應

# ---------- 一起吸／慢慢吐（招牌聲）----------
din = T['exhale'] - T['inhale']; add(sig_in(din), T['inhale'], 0.30)
dout = T['lit'] - T['exhale']; add(sig_out(dout), T['exhale'], 0.32)

# ---------- 12 隻螢火蟲一隻一顆鈴 ----------
# litCount = 12*smooth((t-exhale)/(lit-exhale)) → 第 i 隻在 smooth(u)=(i+0.5)/12 時亮
penta = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98]
for i in range(12):
    target = (i + 0.5) / 12; lo, hi = 0.0, 1.0
    for _ in range(40):
        mid = (lo + hi) / 2
        if mid * mid * (3 - 2 * mid) < target: lo = mid
        else: hi = mid
    tl = T['exhale'] + lo * (T['lit'] - T['exhale'])
    add(bell(penta[i], 1.6), tl, 0.07, -0.5 + i / 11)

# ---------- 全亮：大家跳 ----------
for delay, f0, h, pan in [(0.1, 330, 0.10, -0.2), (0.2, 260, 0.08, -0.4), (0.0, 420, 0.12, 0.35), (0.2 + 0.25, 290, 0.07, -0.6)]:
    for j in range(2):
        add(boing(f0, 0.35), T['lit'] + delay + j * 0.45, h * (1 if j == 0 else 0.6), pan)
sparkle(8.5, 1.4, 14, 0.04)

# ---------- 收尾：最後 0.6 秒淡出 ----------
fade = np.ones(N); k = int(0.6 * SR); fade[-k:] = np.linspace(1, 0, k) ** 2
L *= fade; R *= fade
# 小殘響
def verb(x):
    y = np.zeros_like(x)
    for dly, g in ((0.031, 0.5), (0.047, 0.4), (0.071, 0.3), (0.113, 0.22), (0.167, 0.15)):
        i = int(dly * SR); y[i:] += x[:-i] * g
    return lp(y, 3000)
L, R = L + verb(R) * 0.25, R + verb(L) * 0.25
peak = max(np.abs(L).max(), np.abs(R).max()); L *= 0.89 / peak; R *= 0.89 / peak
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'music.wav')
with wave.open(out, 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes())
print('→', out, f'peak was {peak:.2f}')
