"""〈浪之試煉〉STAGE 2 朝日划槳 72 秒配樂＋音效（時間軸同 surf_video.html：片頭 4 秒、6 口氣×10 秒、抵達 8 秒）
   - 底：海浪（中段浪大時跟著大聲）＋淡淡的和弦墊
   - 樂：五聲音階的撥弦（Karplus-Strong，像古箏），吸氣往上撥、吐氣往下落
   - 吸：招牌 sig_in(4)＋槳葉離水滴答；吐：招牌 sig_out(6)＋兩支槳入水嘩一聲
   - 抵達：撥弦往上刷＋鈴音和弦＋彩帶小亮點
用法：python3 audio.py → music.wav"""
import sys, os, wave, math
import numpy as np
from scipy.signal import lfilter
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sound'))
from signature import sig_in, sig_out

SR = 44100; TITLE, NB, TIN, TOUT = 4, 6, 4, 6; CYC = TIN + TOUT; ARRIVE = TITLE + NB * CYC; DUR = ARRIVE + 8
N = int(SR * DUR); rng = np.random.default_rng(5)
L = np.zeros(N); R = np.zeros(N)
def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = np.asarray(sig)[: N - i]
    L[i:i + len(sig)] += sig * gain * math.cos((pan + 1) * math.pi / 4)
    R[i:i + len(sig)] += sig * gain * math.sin((pan + 1) * math.pi / 4)
def tt(d): return np.arange(int(d * SR)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, fc): a = math.exp(-2 * math.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
def smooth(u): u = np.clip(u, 0, 1); return u * u * (3 - 2 * u)

def koto(m, d=2.5, bright=0.5):
    f = hz(m); p = int(SR / f); n = int(d * SR)
    buf = rng.uniform(-1, 1, p); buf = lp(np.concatenate([buf, buf]), 2000 + 5000 * bright)[:p]
    out = np.zeros(n); k = 0.996
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = k * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out * np.minimum(1, np.arange(n) / 40)
def bell(m, d=2.5):
    t = tt(d); f = hz(m)
    return (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*2*t)*np.exp(-t*3) + 0.25*np.sin(2*np.pi*f*4.2*t)*np.exp(-t*7)) * np.exp(-t*1.6) * np.minimum(1, t/0.002)
def pad(ms, d, att=1.5, rel=2.0):
    t = tt(d); x = np.zeros_like(t)
    for m in ms:
        for det in (-0.07, 0.07): x += np.sin(2*np.pi*hz(m+det)*t) + 0.25*np.sin(2*np.pi*hz(m+det)*2*t)
    return lp(x, 1400) * smooth(t/att) * (1 - smooth((t-(d-rel))/rel)) / len(ms)
def splash(d=0.9):
    n = rng.standard_normal(int(d*SR)); x = lp(n, 5000) - lp(n, 700); x /= np.abs(x).max()
    t = tt(d); return x * np.minimum(1, t/0.01) * np.exp(-t*4.5)
def drip(f0):
    t = tt(0.12); f = f0 * (1 + 0.8*t/0.12)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*40)

# 海浪：中段大浪時較大聲（跟畫面 SEA 一樣 0→1→0）
n = rng.standard_normal(N); surf = lp(n, 600) - lp(n, 110); surf /= np.abs(surf).max()
tg = np.arange(N) / SR
prog = np.clip((tg - TITLE) / (NB * CYC), 0, 1); sea = np.sin(np.pi * np.minimum(1, prog / 0.85))
surf *= (0.45 + 0.55 * np.sin(2*np.pi*tg/6.5) ** 2) * (0.6 + 0.8 * sea) * np.minimum(1, tg / 1.5)
add(surf, 0, 0.09)

# 五聲音階（D 大調五聲：D E F# A B）
PENT = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86]
# 片頭動機
for i, m in enumerate([74, 76, 81, 78, 74]): add(koto(m, 2.5), 0.4 + i * 0.42, 0.22, -0.2 + 0.1 * i)
add(pad([50, 57, 62, 66], 4.5), 0, 0.05)
CH = [[50, 57, 62, 66], [47, 54, 62, 66], [55, 62, 66, 71], [52, 59, 62, 69], [50, 57, 64, 69], [55, 62, 67, 71]]
for b in range(NB):
    t0 = TITLE + b * CYC
    add(pad(CH[b], CYC + 1.0), t0, 0.06)
    add(sig_in(TIN), t0, 0.32)
    add(sig_out(TOUT), t0 + TIN, 0.30)
    # 吸：撥弦往上走 4 顆（一秒一顆），槳葉離水滴答
    up = PENT[b % 3: b % 3 + 4]
    for i, m in enumerate(up): add(koto(m, 2.2, 0.4), t0 + 0.05 + i * 1.0, 0.14, -0.3 + 0.2 * i)
    for i in range(6): add(drip(rng.uniform(1400, 2400)), t0 + 0.4 + i * 0.55 + rng.uniform(0, 0.2), 0.05, rng.choice([-0.6, 0.6]))
    # 吐：兩支槳入水（左右各一聲）＋撥弦往下落 3 顆，慢慢滑
    add(splash(), t0 + TIN + 0.02, 0.22, -0.55); add(splash(), t0 + TIN + 0.06, 0.22, 0.55)
    down = PENT[b % 3 + 6: b % 3 + 3: -1]
    for i, m in enumerate(down): add(koto(m, 3.0, 0.3), t0 + TIN + 0.3 + i * 1.6, 0.13, 0.25 - 0.2 * i)

# 抵達：撥弦往上刷＋鈴音和弦＋彩帶亮點
for i, m in enumerate(PENT): add(koto(m, 3.0, 0.7), ARRIVE + 0.5 + i * 0.07, 0.12, -0.6 + 0.12 * i)
for m in (74, 78, 81, 86): add(bell(m, 4.0), ARRIVE + 1.3, 0.07)
add(pad([50, 57, 62, 66, 69], 7.0, 1.0, 3.0), ARRIVE + 0.8, 0.08)
for _ in range(16): add(bell(int(rng.choice([86, 88, 90, 93, 95])), 0.7), ARRIVE + 1.6 + rng.uniform(0, 4.5), 0.03, rng.uniform(-0.8, 0.8))

# 收尾淡出＋標準化
fade = np.ones(N); k = int(1.5 * SR); fade[-k:] = np.linspace(1, 0, k)
L *= fade; R *= fade
pk = max(np.abs(L).max(), np.abs(R).max()); L /= pk / 0.89; R /= pk / 0.89
st = np.stack([L, R], 1)
with wave.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'music.wav'), 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
print('music.wav', DUR, 's')
