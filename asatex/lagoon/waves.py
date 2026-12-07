# 自然海浪（頻域合成）：每口氣一道浪 —— 吸氣＝浪推上來（低沉→變亮），吐氣＝退潮沙沙聲（無泡沫）。
# 每道浪大小、音色、左右位置隨機；底下一層遠方浪聲用平滑隨機起伏（不用規則正弦）。
import numpy as np
from scipy.signal import stft, istft
SR = 44100; NP = 2048; HOP = NP // 4
ease = lambda u: 0.5 - 0.5 * np.cos(np.pi * np.clip(u, 0, 1))
def smooth_rand(rng, n, per):  # 平滑隨機曲線（0..1），per＝大概幾點變一次
    k = np.interp(np.arange(n), np.arange(0, n + per, per), rng.random(n // per + 2)[: len(np.arange(0, n + per, per))])
    return k
def waves(breaths, T0, DUR, seed=11):
    rng = np.random.default_rng(seed)
    B = np.array([[b[0], b[1], b[2], b[3]] for b in breaths]); starts = B[:, 0]
    W = rng.random((len(B), 4))  # 每道浪的隨機：大小、亮度、左右、泡沫量
    n = int(DUR * SR); out = np.zeros((2, n)); CH = 30.0; OV = 1.0
    f = np.fft.rfftfreq(NP, 1 / SR); f1 = np.maximum(f, 20)
    pink = 1 / np.sqrt(f1 / 100); pink[f < 30] *= (f[f < 30] / 30)
    lp = lambda fc: 1 / np.sqrt(1 + (f1[None, :] / fc[:, None]) ** 4)
    bp = lambda fc, w: np.exp(-0.5 * (np.log(f1[None, :] / fc[:, None]) / w) ** 2)
    c0 = 0.0
    while c0 < DUR:
        c1 = min(DUR, c0 + CH + OV); m = int((c1 - c0) * SR)
        nfr = m // HOP + 3; tt = T0 + c0 + (np.arange(nfr) * HOP - NP / 2) / SR
        i = np.clip(np.searchsorted(starts, tt, side="right") - 1, 0, len(B) - 1)
        s, a, e, cue = B[i, 0], B[i, 1], B[i, 2], B[i, 3]; x = tt - s; w = W[i]
        u_in = np.clip(x / a, 0, 1) * (x >= 0); u_out = np.clip((x - a) / (e + 2.5), 0, 1); inhale = (x >= 0) & (x < a)
        size = (0.75 + 0.5 * w[:, 0]) * (0.45 + 0.55 * cue)
        # 推上來：越來越大、越來越亮
        A_in = np.where(inhale, ease(u_in) ** 1.6, 0) * size
        fc_in = 180 + (900 + 900 * w[:, 1]) * u_in ** 1.3
        # 碎浪：吸到頂的 0.6 秒寬頻一下（輕）
        brk = np.exp(-0.5 * ((x - a - 0.15) / 0.28) ** 2) * size * 0.75
        # 退潮：沙沙（高頻帶往下滑）＋身體（低頻快退）
        rec = (x >= a) & (u_out < 1)
        A_hiss = np.where(rec, (1 - u_out) ** 1.4, 0) * size * 0.8
        fc_hiss = 4200 * (1 - 0.65 * u_out); A_body = np.where(rec, (1 - u_out) ** 3, 0) * size
        # 遠方浪床
        bed = 0.32 + 0.18 * np.interp(tt, np.arange(T0 - 20, T0 + DUR + 40, 3.7), np.random.default_rng(seed + 1).random(len(np.arange(T0 - 20, T0 + DUR + 40, 3.7))))
        Mshape = (bed[:, None] * lp(np.full(nfr, 380.0)) + A_in[:, None] * lp(fc_in) + brk[:, None] * lp(np.full(nfr, 5000.0))
                  + A_body[:, None] * lp(np.full(nfr, 700.0)) + A_hiss[:, None] * bp(fc_hiss, 0.55) * 0.9) * pink[None, :]
        # （11/10 用戶：不要零星泡沫聲，已拿掉）
        pan = (w[:, 2] - 0.5) * 0.7 * (inhale | rec)
        for ch, g in ((0, 1 - pan), (1, 1 + pan)):
            M = (Mshape * g[:, None]) * np.exp(2j * np.pi * rng.random((nfr, len(f))))
            _, y = istft(M.T, fs=SR, nperseg=NP, noverlap=NP - HOP, boundary=True)
            y = y[:m] if len(y) >= m else np.pad(y, (0, m - len(y)))
            k0 = int(c0 * SR)
            fade = np.ones(m)
            if c0 > 0: fade[: int(OV * SR)] = np.linspace(0, 1, int(OV * SR))
            if c1 < DUR: fade[-int(OV * SR):] = np.linspace(1, 0, int(OV * SR))
            seg = out[ch, k0:k0 + m]; seg += (y * fade)[: len(seg)]
        c0 += CH
    return out / (np.abs(out).max() + 1e-9)
