# 湖水輕拍船邊（11/10 用戶：畫面看不到浪，海浪聲聯想不起來 → 聲音改成畫面上看得到的東西）
# 11/10b 再調小：洞裡湖水，輕觸船殼，不是浪。
# 吐氣一開始：船往下一沉＋漣漪擴出 → 「啵」一聲水拍船殼，之後 2～3 下越來越小的晃水（跟畫面船晃同一個週期 SLOSH）。
# 吸氣：只剩很輕的湖面底噪，慢慢一點點湧起。沒有零星顆粒聲。
import numpy as np
from scipy.signal import lfilter, butter, sosfilt
SR = 44100; SLOSH = 1.3; DECAY = 1.5  # 畫面 Lagoon08.tsx 的船晃用同樣兩個數
def _bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], btype="band", fs=SR, output="sos"), x)
def _lp(x, fc, o=2): return sosfilt(butter(o, fc, fs=SR, output="sos"), x)
def slap(rng, amp):
    L = int(0.9 * SR); tt = np.arange(L) / SR
    # 水拍：短促濾波噪音（中低頻、悶悶的）
    nz = _bp(rng.standard_normal(L), 380 + 120 * rng.random(), 1300 + 400 * rng.random())
    env = (1 - np.exp(-tt / 0.012)) * np.exp(-tt / (0.06 + 0.04 * rng.random()))
    # 船殼共鳴：音高微微往下掉的悶響
    f = (170 + 60 * rng.random()) * (1 - 0.12 * (1 - np.exp(-tt / 0.08)))
    hull = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 - np.exp(-tt / 0.006)) * np.exp(-tt / 0.16)
    # 水退回去的細流（平滑、不顆粒）
    tr = _bp(rng.standard_normal(L), 500, 2200) * np.exp(-((tt - 0.25) / 0.18) ** 2) * 0.25
    s = nz / (np.abs(nz).max() + 1e-9) * env + hull * 0.22 + tr / (np.abs(tr).max() + 1e-9) * 0.12
    return s * amp
def lapping(breaths, T0, DUR, seed=21):
    rng = np.random.default_rng(seed); n = int(DUR * SR); out = np.zeros((2, n)); t = T0 + np.arange(n) / SR
    for s, a, e, cue in breaths:
        st = s + a  # 吐氣開始＝漣漪開始
        if st > T0 + DUR + 1 or st + 6 < T0: continue
        big = 0.45 * (0.7 + 0.3 * rng.random()) * (0.45 + 0.55 * cue); pan = (rng.random() - 0.5) * 0.4
        for j in range(3):
            dt = j * SLOSH + (rng.random() - 0.5) * 0.12 if j else 0.0
            amp = big * np.exp(-dt / DECAY) * (1 if j == 0 else 0.6)
            k0 = int((st + dt - T0) * SR); x = slap(rng, amp); p = pan + (rng.random() - 0.5) * 0.15
            for ch, g in ((0, 1 - p), (1, 1 + p)):
                a0, b0 = max(k0, 0), min(k0 + len(x), n)
                if b0 > a0: out[ch, a0:b0] += x[a0 - k0:b0 - k0] * g
    # 湖面底噪：很輕、很低，吸氣時微微湧起
    lv = np.zeros(n)
    for s, a, e, cue in breaths:
        x = (t - s) / a; m = (x > 0) & (x < 1 + e / a)
        lv[m] = np.where(x[m] <= 1, 0.5 - 0.5 * np.cos(np.pi * x[m]), 0.5 + 0.5 * np.cos(np.pi * np.clip((x[m] - 1) * a / e, 0, 1)))
    for ch in (0, 1):
        bed = _lp(np.random.default_rng(seed + ch).standard_normal(n), 380)
        bed = bed / (np.abs(bed).max() + 1e-9) * (0.12 + 0.05 * lv)
        out[ch] += bed
    return out / (np.abs(out).max() + 1e-9)
