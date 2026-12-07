"""空靈陶笛背景音樂（11/09 試做，EP5 候選）：用戶給的參考是 Zelda's Lullaby 陶笛版的「空靈感」。
旋律是原創（不用任天堂的旋律，有版權）。

- 3/4 慢圓舞曲、90 BPM → 一拍 0.667 秒、一小節 2 秒；一口 10 秒＝5 小節（吸 2、吐 3）。
- 樂器（macOS GM 音色，gm_render.swift）：陶笛主旋律、豎琴分解和弦、弦樂墊音、低音持續音（drone）。沒有鼓。
- 後製：陶笛單獨加大殘響（像在洞穴／大廳，尾巴約 4 秒）＋一點回音；伴奏較少殘響。
- 呼吸段：陶笛吸 4 秒（2 小節）往上、吐 6 秒（3 小節）長音往下。

用法：from ethereal_music import ethereal_music；m = ethereal_music(T, sighs, night, duck)
  python3 ethereal_music.py demo → park/ethereal_demo.wav（64 秒試聽）
"""
import sys, os, wave
import numpy as np
import scipy.signal as ss
from andes_music import Score, render, OCA, SR

HARP, STR, PAD = 46, 49, 89          # GM：豎琴、慢弦樂、溫暖墊音
BT = 2 / 3; BAR = 2.0
CHD = {"D": (38, [62, 66, 69]), "G": (43, [62, 67, 71]), "Bm": (47, [62, 66, 71]), "A": (45, [61, 64, 69]),
       "Em": (40, [59, 64, 67])}
# 原創旋律 16 小節（MIDI, 拍）
MEL = [[(74, 1), (78, 1), (81, 1)], [(83, 2), (81, 1)], [(78, 1), (76, 1), (74, 1)], [(76, 3)],
       [(74, 1), (78, 1), (81, 1)], [(86, 2), (83, 1)], [(81, 1), (78, 1), (76, 1)], [(74, 3)],
       [(79, 2), (78, 1)], [(76, 2), (74, 1)], [(78, 2), (76, 1)], [(71, 3)],
       [(74, 1), (78, 1), (81, 1)], [(83, 1), (86, 2)], [(81, 1), (78, 1), (76, 1)], [(74, 3)]]
MCH = ["D", "G", "Bm", "A", "D", "Bm", "A", "D", "G", "Em", "D", "Em", "D", "G", "A", "D"]
BREATH_CH = [["D", "G", "Bm", "G", "A"], ["D", "Em", "G", "A", "D"]]
rng = np.random.default_rng(3)
hv = lambda v: v * (0.92 + 0.16 * rng.random())


def accomp(sc, t, ch, nf, amp=1.0):
    """一小節：豎琴往上分解（6 個八分音）＋弦樂墊音"""
    root, tri = CHD[ch]; g = amp * (1 - 0.35 * nf)
    arp = [root + 12, root + 19, tri[0], tri[1], tri[2], tri[1]]
    for i, m in enumerate(arp[::2] if amp < 0.95 else arp): sc.add(t + i * BT / (1 if amp < 0.95 else 2), 1.6, HARP, m, hv(36 * g))
    for m in tri: sc.add(t, BAR + 0.1, STR, m - 12, hv(34 * g))


def theme_bar(lead, acc, t, i, nf):
    i %= 16; x = 0.0
    for m, b in MEL[i]:
        lead.add(t + x, b * BT * 0.96, OCA, m, hv(100 * (1 - 0.2 * nf))); x += b * BT
    accomp(acc, t, MCH[i], nf)


def breath_block(lead, acc, t0, k, night):
    nf = night(t0); g = 1 - 0.2 * nf
    t = t0
    for m in (74, 76, 78, 81, 83, 86):                     # 吸 4：一拍一音往上
        lead.add(t, BT * 0.97, OCA, m, hv((70 + 3 * (t - t0)) * g)); t += BT
    t = t0 + 4
    for m, b in ((86, 3), (83, 1.5), (81, 1.5), (78, 1.5), (76, 1.5)):   # 吐 6：長音往下
        lead.add(t, b * BT * 0.97, OCA, m, hv((82 - 3 * (t - t0 - 4)) * g)); t += b * BT
    for i, ch in enumerate(BREATH_CH[k % 2]):
        accomp(acc, t0 + i * BAR, ch, nf, 0.9 if i < 2 else 0.7)


def reverb(x, tail=4.0, wet=0.5, pre=0.03):
    n = int(tail * SR); t = np.arange(n) / SR
    r = np.random.default_rng(9)
    ir = r.standard_normal(n) * np.exp(-t / (tail / 6.9))
    ir = ss.lfilter([0.3], [1, -0.7], ir)                  # 高頻衰減快 → 溫暖
    ir = np.concatenate([np.zeros(int(pre * SR)), ir]); ir /= np.sqrt((ir ** 2).sum())
    y = ss.fftconvolve(x, ir)[:len(x)]
    return ((1 - wet) * x + wet * y * 3.0).astype(np.float32)


def echo(x, d=0.5, fb=0.3, n=3):
    y = x.copy(); k = int(d * SR)
    for i in range(1, n + 1): y[k * i:] += x[:-k * i] * (fb ** i)
    return y


def stream(T, seed=21):
    """小溪流水聲：濾過的噪音（水流）＋隨機小氣泡（上滑的短音）"""
    N = int(T * SR) + SR; r = np.random.default_rng(seed)
    x = r.standard_normal(N).astype(np.float32)
    bb, ab = ss.butter(2, [250 / (SR / 2), 1600 / (SR / 2)], "band"); x = ss.lfilter(bb, ab, x).astype(np.float32)
    lfo = ss.lfilter([0.0005], [1, -0.9995], r.standard_normal(N)).astype(np.float32)   # 慢慢起伏
    lfo = 0.7 + 0.3 * lfo / (np.abs(lfo).max() or 1)
    x *= lfo; x /= np.abs(x).max() or 1
    bub = np.zeros(N, np.float32)
    for t0 in np.sort(r.uniform(0, T, int(T * 14))):
        d = r.uniform(0.015, 0.05); n = int(d * SR); tt = np.arange(n) / SR
        f0 = r.uniform(500, 1600); f = f0 * (1 + 2.5 * tt / d)
        g = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / (d / 3)) * r.uniform(0.2, 1.0)
        i = int(t0 * SR); bub[i:i + n] += g[:max(0, min(n, N - i))]
    bub /= np.abs(bub).max() or 1
    return (0.6 * x + 0.35 * bub).astype(np.float32)


def ethereal_music(T, sighs, night=lambda t: 0.0, duck=None, BLK=10.0, water=0.0):
    """water＞0：加小溪流水聲（相對音樂的量，0.12 左右剛好在背景）"""
    lead, acc = Score(), Score()
    for k, t0 in enumerate(sighs): breath_block(lead, acc, t0, k, night)
    gaps, cur = [], 0.0
    for t0 in sorted(sighs):
        if t0 - cur > 1.5: gaps.append((cur, t0))
        cur = max(cur, t0 + BLK)
    if T - cur > 1.5: gaps.append((cur, T))
    bar = 0
    for a, b in gaps:
        t = a
        while t + BAR <= b + 0.05: theme_bar(lead, acc, t, bar, night(t)); t += BAR; bar += 1
    root = 38                                               # 低音持續音：整首 D（墊音）
    for t in np.arange(0, T, 8.0): acc.add(float(t), 8.4, PAD, root + 12, 30); acc.add(float(t), 8.4, PAD, root + 19, 22)
    # v2（用戶：聽起來不像陶笛）→ 陶笛乾一點、殘響短一點、伴奏小很多，讓陶笛本身的音色出來
    L = reverb(echo(render(lead, T), 0.667 * 1.5, 0.15, 2), 2.5, 0.28)
    Ac = reverb(render(acc, T), 2.5, 0.3)
    buf = L / (np.abs(L).max() or 1) + 0.38 * Ac / (np.abs(Ac).max() or 1)   # ★EP5 定案＝v2（11/09 用戶：v2 就好、不加水聲、音量小 50%）
    if water: w = stream(T); buf = buf + water * reverb(w[:len(buf)], 1.2, 0.2)
    N = len(buf); tt = np.arange(N) / SR
    g = np.ones(N, np.float32)
    for a, b in (duck or []):
        w = np.clip(np.minimum((tt - a + 0.3) / 0.3, (b + 0.5 - tt) / 0.5), 0, 1)
        g = np.minimum(g, 1 - 0.45 * w)
    buf = buf * g * np.minimum(1, np.minimum(tt / 2, (T - tt) / 3)).clip(0, 1)
    pk = np.abs(buf).max()
    return (buf / pk * 0.35).astype(np.float32) if pk > 0 else buf


if __name__ == "__main__" and sys.argv[1:2] == ["demo"]:
    T = 64
    m = ethereal_music(T, [16, 26, 36], night=lambda t: min(1, max(0, (t - 44) / 15)), water=float(sys.argv[2]) if len(sys.argv) > 2 else 0.0)
    pcm = (np.clip(m / np.abs(m).max() * 0.9, -1, 1) * 32767).astype(np.int16)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ethereal_demo.wav")
    with wave.open(out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print("→", out)
