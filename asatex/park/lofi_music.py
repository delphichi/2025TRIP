"""陶笛 lofi 背景音樂（11/09 試做，EP5 候選）：同 EP5 原創旋律放慢、lofi 編曲。

- 120 BPM 一拍 0.5 秒、鼓打半拍速（聽起來像 60 BPM），一小節 2 秒；一口 10 秒＝5 小節（吸 2、吐 3）。
- 樂器（macOS GM 音色，gm_render.swift）：陶笛主旋律、電鋼琴 Rhodes 爵士七和弦、指彈貝斯、
  鼓（大鼓＋邊擊 rim＋搖擺 hi-hat）。
- 後製（numpy）：低通變悶、輕微磁帶抖動（wow）、黑膠沙沙聲＋偶爾劈啪。
- 呼吸段：陶笛吸 4 秒上行、吐 6 秒長音下行；鼓不停（lofi 一直有律動），吐氣時鼓變輕。

用法：from lofi_music import lofi_music；m = lofi_music(T, sighs, night, duck)
  python3 lofi_music.py demo → park/lofi_demo.wav（64 秒試聽）
"""
import sys, wave
import numpy as np
from andes_music import Score, render, OCA, SR, QA, QB, QC

EP, BASS = 4, 33                    # GM：電鋼琴 1、指彈貝斯
KICK, RIM, HAT = 36, 37, 42
B = 0.5; BAR = 2.0
# 爵士七和弦（貝斯根音, 電鋼琴 voicing）
LCH = {"Dm": (38, [53, 57, 60, 64]), "Bb": (46, [57, 62, 65, 69]), "C": (36, [55, 59, 64, 67]),
       "F": (41, [53, 57, 60, 64]), "Gm": (43, [55, 58, 62, 65]), "A": (45, [55, 61, 64, 67])}
THEME = [(m, d * 2) for m, d in QA + QB + QA + QC]          # 旋律放慢一倍 → 32 秒、16 小節
THEME_CH = ["Dm", "Bb", "C", "Dm", "F", "Dm", "Gm", "Dm", "Dm", "Bb", "C", "Dm", "Bb", "Gm", "A", "Dm"]
NADI_CH = [["Dm", "Bb", "Gm", "Gm", "A"], ["Dm", "F", "Bb", "Gm", "A"]]
rng = np.random.default_rng(11)
hv = lambda v: v * (0.88 + 0.24 * rng.random())          # 力度人味


def groove(sc, t, ch, nf, soft=1.0):
    """一小節 lofi：電鋼琴（1 拍＋3 拍半輕補）、貝斯、半拍速鼓＋搖擺 hi-hat"""
    root, voc = LCH[ch]; g = soft * (1 - 0.35 * nf)
    for i, m in enumerate(voc): sc.add(t + 0.012 * i, 1.4, EP, m, hv(58 * g))
    for m in voc[1:3]: sc.add(t + 1.75, 0.4, EP, m, hv(38 * g))
    sc.add(t, 0.9, BASS, root, hv(78 * g)); sc.add(t + 1.25, 0.5, BASS, root + 7, hv(60 * g))
    sc.add(t, 0.2, 0, KICK, hv(92 * g), 1); sc.add(t + 1.25, 0.2, 0, KICK, hv(64 * g), 1)
    sc.add(t + 1.0, 0.2, 0, RIM, hv(70 * g), 1)
    if soft > 0.6:
        for k in range(8):                                  # 八分音符 hi-hat，反拍往後拖（swing）
            sc.add(t + k * 0.25 + (0.06 if k % 2 else 0), 0.08, 0, HAT, hv((40 if k % 2 else 30) * g), 1)


def theme_bar(sc, t, i, nf, amp=1.0):
    """主題第 i 小節（循環）：旋律＋伴奏"""
    i %= 16; t0 = i * BAR; x = 0.0
    for m, d in THEME:
        if t0 <= x < t0 + BAR: sc.add(t + x - t0, d * B * 0.92, OCA, m, hv(80 * amp * (1 - 0.25 * nf)))
        x += d * B
    groove(sc, t, THEME_CH[i], nf, amp)


def nadi_block(sc, t0, k, night):
    nf = night(t0); g = 1 - 0.25 * nf
    t = t0
    for m in (69, 72, 74, 77, 79, 81, 84, 86):            # 吸 4：一拍一音往上
        sc.add(t, B * 0.95, OCA, m, hv((70 + 2.5 * (t - t0)) * g)); t += B
    t = t0 + 4
    for m, b in ((86, 2), (84, 2), (81, 2), (79, 2), (77, 1), (76, 1), (74, 2)):   # 吐 6：長音往下
        sc.add(t, b * B * 0.95, OCA, m, hv((80 - 3 * (t - t0 - 4)) * g)); t += b * B
    for i, ch in enumerate(NADI_CH[k % 2]):
        groove(sc, t0 + i * BAR, ch, nf, 0.85 if i < 2 else 0.55)


def post(x, T):
    """lofi 後製：低通、磁帶抖動、黑膠聲"""
    N = len(x); t = np.arange(N) / SR
    idx = np.clip(np.arange(N) + 0.0015 * SR * np.sin(2 * np.pi * 0.45 * t), 0, N - 1)   # wow
    x = np.interp(idx, np.arange(N), x).astype(np.float32)
    a = np.exp(-2 * np.pi * 3200 / SR); y = np.zeros_like(x); s = 0.0                    # 一階低通 ×2
    for _ in range(2):
        y = np.empty_like(x); s = 0.0
        import scipy.signal as ss
        y = ss.lfilter([1 - a], [1, -a], x).astype(np.float32); x = y
    r = np.random.default_rng(5)
    hiss = ss.lfilter([1 - 0.7], [1, -0.7], r.standard_normal(N)).astype(np.float32) * 0.006
    clicks = np.zeros(N, np.float32); pos = r.integers(0, N, int(T * 3))
    clicks[pos] = r.choice([-1, 1], len(pos)) * r.uniform(0.02, 0.08, len(pos))
    clicks = ss.lfilter([1], [1, -0.6], clicks).astype(np.float32)
    pk = np.abs(x).max() or 1
    return x / pk + hiss + clicks


def lofi_music(T, sighs, night=lambda t: 0.0, duck=None, BLK=10.0):
    sc = Score()
    for k, t0 in enumerate(sighs): nadi_block(sc, t0, k, night)
    gaps, cur = [], 0.0
    for t0 in sorted(sighs):
        if t0 - cur > 1.5: gaps.append((cur, t0))
        cur = max(cur, t0 + BLK)
    if T - cur > 1.5: gaps.append((cur, T))
    bar = 0
    for a, b in gaps:                                      # 主題接著上次停的小節繼續
        t = a
        while t + BAR <= b + 0.05: theme_bar(sc, t, bar, night(t)); t += BAR; bar += 1
    buf = post(render(sc, T), T)
    N = len(buf); tt = np.arange(N) / SR
    g = np.ones(N, np.float32)
    for a, b in (duck or []):
        w = np.clip(np.minimum((tt - a + 0.3) / 0.3, (b + 0.5 - tt) / 0.5), 0, 1)
        g = np.minimum(g, 1 - 0.45 * w)
    buf *= g
    buf *= np.minimum(1, np.minimum(tt / 2, (T - tt) / 3)).clip(0, 1)
    pk = np.abs(buf).max()
    return (buf / pk * 0.35).astype(np.float32) if pk > 0 else buf


if __name__ == "__main__" and sys.argv[1:2] == ["demo"]:
    import os
    T = 64
    m = lofi_music(T, [16, 26, 36], night=lambda t: min(1, max(0, (t - 44) / 15)))
    pcm = (np.clip(m / np.abs(m).max() * 0.9, -1, 1) * 32767).astype(np.int16)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lofi_demo.wav")
    with wave.open(out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print("→", out)
