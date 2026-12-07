"""章魚樂園背景音樂（EP2 起）：程式合成，免版權。

設計：
- 3/4 圓舞曲、72 BPM → 一小節 2.5 秒；5-5 一口氣 10 秒＝4 小節（吸 2 小節往上、吐 2 小節往下）。
- 音色：音樂盒（鐘琴）旋律＋柔和墊音＋低音，夜裡越來越稀、越來越輕。
- 呼吸段：和弦每口氣換一次（C → Am → F → G），旋律吸氣上行、吐氣下行，聽得出吸吐。
- 非呼吸段（走路、休息）：一段輕快的樂園圓舞曲主題。

用法：
  from park_music import music
  m = music(T, breath_spans=[(t0, n_breaths), ...], night=lambda t: 0..1)   # 回傳 float32 單聲道 48k
  python3 park_music.py demo   → park/music_demo.wav（60 秒試聽）
"""
import sys
import numpy as np

SR = 48000
BEAT = 60 / 72          # 0.833 秒
BAR = 3 * BEAT          # 2.5 秒

def hz(m):  # MIDI → Hz
    return 440.0 * 2 ** ((m - 69) / 12)

def env(n, a, d):
    """a 秒起音、之後以 d 秒時間常數衰減"""
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

def bell(m, L=2.2, amp=1.0):
    """音樂盒／鐘琴：基音＋不諧和泛音，快起音慢衰減"""
    n = int(L * SR); t = np.arange(n) / SR; f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 3) + 0.18 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6)
    return (x * env(n, 0.004, 0.7) * amp).astype(np.float32)

def pad(ms, L, amp=1.0):
    """柔和墊音：幾個略為走音的正弦疊起來，慢起慢收"""
    n = int(L * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in ms:
        for det in (-0.12, 0.0, 0.12):
            x += np.sin(2 * np.pi * hz(m + det) * t + det * 7)
    e = np.minimum(1, np.minimum(t / 1.2, (L - t) / 1.2)).clip(0, 1)
    return (x / (3 * len(ms)) * e * amp).astype(np.float32)

def bass(m, L=1.6, amp=1.0):
    n = int(L * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * hz(m) * t) + 0.25 * np.sin(2 * np.pi * hz(m) * 2 * t)
    return (x * env(n, 0.01, 0.6) * amp).astype(np.float32)

def put(buf, t, x, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(x) <= 0: return
    j = min(len(buf), i + len(x)); s = max(0, -i)
    buf[max(0, i):j] += x[s:j - i] * g

# 和弦：根音＋三和弦（C 大調）
CH = {"C": (48, [60, 64, 67]), "Am": (45, [57, 60, 64]), "F": (41, [53, 57, 60]), "G": (43, [55, 59, 62]), "Em": (40, [55, 59, 64]), "Dm": (38, [50, 53, 57])}
PROG = ["C", "Am", "F", "G"]

def breath_block(buf, t0, k, night):
    """一口氣（10 秒）：吸 2 小節上行、吐 2 小節下行"""
    root, tri = CH[PROG[k % len(PROG)]]
    nf = night(t0)
    put(buf, t0, pad([m + 12 for m in tri] if k % 2 else tri, 10.4), 0.20 * (1 - 0.3 * nf))
    hi = [m + 12 for m in tri] + [tri[0] + 24]          # 往上爬的四個音
    up = [tri[0], tri[1], tri[2], hi[0], hi[1], hi[2]]   # 吸：每拍一音、慢慢往上
    for i, m in enumerate(up):
        put(buf, t0 + i * BEAT, bell(m + 12, 2.0), 0.22 * (1 - 0.4 * nf) * (0.7 + 0.06 * i))
    down = list(reversed(up))                             # 吐：同樣的音往下，最後一拍留白
    for i, m in enumerate(down[:5]):
        put(buf, t0 + 5 + i * BEAT, bell(m + 12, 2.4), 0.20 * (1 - 0.4 * nf) * (1 - 0.1 * i))
    for b in (0, 2):                                      # 低音：每小節第一拍（吸、吐各兩下）
        put(buf, t0 + b * BAR, bass(root, 2.0), 0.28 * (1 - 0.5 * nf))

# 樂園圓舞曲主題（8 小節，20 秒）：旋律（MIDI, 拍數）
THEME = [(72, 1), (76, 1), (79, 1), (84, 2), (79, 1), (81, 1), (79, 1), (76, 1), (72, 3),
         (74, 1), (77, 1), (81, 1), (79, 2), (77, 1), (76, 1), (74, 1), (72, 1), (74, 3)]
THEME_CH = ["C", "C", "Am", "Am", "F", "F", "G", "G"]

def theme_block(buf, t0, night, amp=1.0, beat=BEAT):
    """主題 24 拍；beat＝一拍幾秒（EP3 跟著心跳變快變慢）。回傳長度（秒）"""
    nf = night(t0); g = amp * (1 - 0.5 * nf)
    t = t0
    for m, b in THEME:
        put(buf, t, bell(m + 12, 1.6 + 0.4 * b), 0.20 * g); t += b * beat
    for i, c in enumerate(THEME_CH):                      # 圓舞曲伴奏：碰－恰－恰
        root, tri = CH[c]; tb = t0 + i * 3 * beat
        put(buf, tb, bass(root, 1.4), 0.26 * g)
        for j in (1, 2):
            for m in tri: put(buf, tb + j * beat, bell(m, 0.6, 0.5), 0.07 * g)
    return 24 * beat

def music(T, breath_spans, night=lambda t: 0.0, theme_spans=None, duck=None):
    """breath_spans: [(起點秒, 幾口氣)]；theme_spans: [(起, 迄)] 放圓舞曲主題（預設＝呼吸以外的時間）；
    duck: [(起, 迄)] 有人說話的時段，音樂壓到 55%。"""
    N = int(T * SR) + SR; buf = np.zeros(N, np.float32)
    k = 0
    for t0, n in breath_spans:
        for i in range(n): breath_block(buf, t0 + i * 10, k, night); k += 1
    if theme_spans is None:
        theme_spans, cur = [], 0.0
        for t0, n in sorted(breath_spans):
            if t0 - cur > 6: theme_spans.append((cur, t0 - 1))
            cur = t0 + n * 10 + 1
        if T - cur > 6: theme_spans.append((cur, T))
    for a, b in theme_spans:                               # 主題一段 20 秒，放得下幾段就放幾段，最後一段淡出
        t = a
        while t + 20 <= b + 4:
            theme_block(buf, t, night); t += 20
    tt = np.arange(N) / SR
    g = np.ones(N, np.float32)
    for a, b in (duck or []):
        w = np.clip(np.minimum((tt - a + 0.3) / 0.3, (b + 0.5 - tt) / 0.5), 0, 1)
        g = np.minimum(g, 1 - 0.45 * w)
    buf *= g
    buf *= np.minimum(1, np.minimum(tt / 2, (T - tt) / 3)).clip(0, 1)
    pk = np.abs(buf).max()
    return (buf / pk * 0.35).astype(np.float32) if pk > 0 else buf

# ── EP3 箱式 4-4-4-4：一口 16 秒＝4 小節 4/4（一拍 1 秒）；非呼吸段的主題速度＝心跳 ──
def box_block(buf, t0, k, night):
    """吸：四個音往上；停：高音延長＋墊音；吐：同樣四個音往下；停：只剩低音輕輕一下"""
    root, tri = CH[PROG[k % len(PROG)]]
    nf = night(t0); g = 1 - 0.4 * nf
    put(buf, t0, pad(tri, 16.4), 0.18 * (1 - 0.3 * nf))
    up = [tri[0], tri[1], tri[2], tri[0] + 12]
    for i, m in enumerate(up): put(buf, t0 + i, bell(m + 12, 2.0), 0.22 * g * (0.75 + 0.08 * i))   # 吸 4
    put(buf, t0 + 4, bell(up[-1] + 12, 4.2, 0.9), 0.16 * g); put(buf, t0 + 4, pad([m + 12 for m in tri], 4.2), 0.10 * g)   # 停 4
    for i, m in enumerate(reversed(up)): put(buf, t0 + 8 + i, bell(m + 12, 2.2), 0.20 * g * (1 - 0.1 * i))   # 吐 4
    put(buf, t0, bass(root, 2.4), 0.28 * (1 - 0.5 * nf)); put(buf, t0 + 8, bass(root, 2.4), 0.24 * (1 - 0.5 * nf)); put(buf, t0 + 12, bass(root - 12, 3.5, 0.6), 0.18 * (1 - 0.5 * nf))   # 停 4：低音

def box_music(T, boxes, hr, night=lambda t: 0.0, duck=None):
    """boxes：每口箱式呼吸起點（秒）；hr(t)：心跳 BPM，非呼吸段的主題一拍＝60/hr 秒（心跳快→音樂快）"""
    N = int(T * SR) + SR; buf = np.zeros(N, np.float32)
    for k, t0 in enumerate(boxes): box_block(buf, t0, k, night)
    B = sorted(boxes); gaps, cur = [], 0.0
    for t0 in B:
        if t0 - cur > 6: gaps.append((cur, t0 - 0.5))
        cur = max(cur, t0 + 16.5)
    if T - cur > 6: gaps.append((cur, T))
    for a, b in gaps:
        t = a
        while True:
            beat = 60 / max(50, hr(t)); L = 24 * beat
            if t + L > b + 2: break
            t += theme_block(buf, t, night, beat=beat)
        if b - t > 3:                                     # 剩下的時間：輕輕的墊音接上
            put(buf, t, pad(CH["C"][1], b - t + 1.0), 0.12)
    tt = np.arange(N) / SR
    g = np.ones(N, np.float32)
    for a, b in (duck or []):
        w = np.clip(np.minimum((tt - a + 0.3) / 0.3, (b + 0.5 - tt) / 0.5), 0, 1)
        g = np.minimum(g, 1 - 0.45 * w)
    buf *= g
    buf *= np.minimum(1, np.minimum(tt / 2, (T - tt) / 3)).clip(0, 1)
    pk = np.abs(buf).max()
    return (buf / pk * 0.35).astype(np.float32) if pk > 0 else buf

# ── EP4 生理嘆息：一口 10 秒（吸 3、補一口 1、吐 6）；非呼吸段放圓舞曲主題 ──
def sigh_block(buf, t0, k, night):
    """吸：三個音往上（一拍一音）；補一口：短短一個更高的音；吐：六個音慢慢往下＋墊音拉長"""
    root, tri = CH[PROG[k % len(PROG)]]
    nf = night(t0); g = 1 - 0.4 * nf
    put(buf, t0, pad(tri, 10.4), 0.16 * (1 - 0.3 * nf))
    up = [tri[0], tri[1], tri[2]]
    for i, m in enumerate(up): put(buf, t0 + i, bell(m + 12, 2.0), 0.22 * g * (0.75 + 0.1 * i))          # 吸 3
    put(buf, t0 + 3, bell(tri[0] + 24, 1.4), 0.20 * g); put(buf, t0 + 3.5, bell(tri[1] + 24, 1.2, 0.6), 0.12 * g)   # 補一口
    down = [tri[0] + 24, tri[2] + 12, tri[1] + 12, tri[0] + 12, tri[2], tri[1]]
    for i, m in enumerate(down): put(buf, t0 + 4 + i, bell(m + 12, 2.6), 0.19 * g * (1 - 0.08 * i))      # 吐 6
    put(buf, t0 + 4, pad([m + 12 for m in tri], 6.4), 0.10 * g)
    put(buf, t0, bass(root, 2.6), 0.28 * (1 - 0.5 * nf)); put(buf, t0 + 4, bass(root - 12, 5.0, 0.7), 0.24 * (1 - 0.5 * nf))

def sigh_music(T, sighs, night=lambda t: 0.0, duck=None, BLK=10.0):
    """sighs：每口嘆息起點（秒）；其餘時間放主題"""
    N = int(T * SR) + SR; buf = np.zeros(N, np.float32)
    for k, t0 in enumerate(sighs): sigh_block(buf, t0, k, night)
    gaps, cur = [], 0.0
    for t0 in sorted(sighs):
        if t0 - cur > 6: gaps.append((cur, t0 - 0.5))
        cur = max(cur, t0 + BLK + 0.5)
    if T - cur > 6: gaps.append((cur, T))
    for a, b in gaps:
        t = a
        while t + 20 <= b + 2: t += theme_block(buf, t, night)
        if b - t > 3: put(buf, t, pad(CH["C"][1], b - t + 1.0), 0.12)
    tt = np.arange(N) / SR
    g = np.ones(N, np.float32)
    for a, b in (duck or []):
        w = np.clip(np.minimum((tt - a + 0.3) / 0.3, (b + 0.5 - tt) / 0.5), 0, 1)
        g = np.minimum(g, 1 - 0.45 * w)
    buf *= g
    buf *= np.minimum(1, np.minimum(tt / 2, (T - tt) / 3)).clip(0, 1)
    pk = np.abs(buf).max()
    return (buf / pk * 0.35).astype(np.float32) if pk > 0 else buf

if __name__ == "__main__" and sys.argv[1:] == ["demo"]:
    import wave
    T = 60
    # 0–20 走路主題、20–60 四口 5-5（第 3 口起入夜）
    m = music(T, [(20, 4)], night=lambda t: min(1, max(0, (t - 40) / 15)))
    # 試聽加一點吸吐提示聲（之後正式版由音效床負責）
    pcm = (np.clip(m, -1, 1) * 32767).astype(np.int16)
    out = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex/park/music_demo.wav"
    with wave.open(out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print("→", out)
