"""EP4 海盜船背景音樂：陶笛吹的安地斯嘉年華風（原創旋律，不是老鷹之歌，免版權）。

v2（11/08）：用戶選 A 陶笛合奏＋加鼓（huayno 大鼓、筒鼓過門、沙鈴每半拍）。用戶說程式合成的音色怪 → 改用 macOS 內建 GM 音色庫真樂器取樣
（gm_render.swift）：陶笛 Ocarina 主旋律、尼龍吉他刷弦、鋼琴低音、輕沙鈴＋大鼓。

- 2/4 拍、120 BPM → 一小節 1 秒；huayno 節奏（長－短短）。
- 走路／休息：16 小節嘉年華主題（16 秒）。
- 生理嘆息一口 10 秒＝10 小節：吸 3 小節往上 → 補一口 1 小節（更高的音）→ 吐 6 小節慢慢往下、伴奏變稀。
- 入夜：鼓和沙鈴變少、力度變小。

用法：
  from andes_music import andes_music
  m = andes_music(T, sighs=[t0, ...], night=lambda t: 0..1, duck=[(a, b), ...])   # float32 單聲道 48k
  python3 andes_music.py demo → park/andes_demo.wav（64 秒試聽）
"""
import json, os, subprocess, sys, tempfile, wave
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
BAR = 1.0; B = BAR / 2
OCA, GTR, PNO = 79, 24, 0           # GM：陶笛、尼龍吉他、鋼琴
KICK, SHAKER, LTOM, MTOM, HTOM = 36, 70, 45, 47, 50   # 鼓組：大鼓、沙鈴、低中高筒鼓

CH = {"Am": (45, [57, 60, 64]), "C": (48, [60, 64, 67]), "G": (43, [55, 59, 62]),
      "F": (41, [53, 57, 60]), "E": (40, [56, 59, 64]), "Dm": (38, [50, 53, 57]),
      "Gm": (43, [55, 58, 62]), "A": (45, [57, 61, 64]), "Bb": (46, [58, 62, 65])}

PA = [(76, 1), (76, .5), (79, .5), (81, .5), (79, .5), (76, 1), (74, .5), (76, .25), (74, .25), (72, .5), (74, .5), (69, 2)]
PB = [(72, 1), (72, .5), (74, .5), (76, .5), (79, .5), (76, 1), (74, .5), (72, .5), (71, .5), (72, .5), (69, 2)]
PC = [(81, 1), (79, .5), (76, .5), (79, .5), (76, .5), (74, 1), (72, .5), (74, .5), (76, .5), (72, .5), (69, 2)]
THEME = PA + PB + PA + PC
THEME_CH = ["Am", "C", "G", "Am", "F", "C", "E", "Am", "Am", "C", "G", "Am", "F", "C", "E", "Am"]
# EP5 貝殼咖啡杯：另一首原創（D 小調、嘉年華小調 carnavalito 感：同音反覆＋跳上去）
QA = [(81, .5), (81, .5), (84, .5), (81, .5), (79, .5), (77, .5), (79, 1), (77, .5), (74, .5), (77, .5), (79, .5), (81, 2)]
QB = [(84, .5), (84, .5), (86, .5), (84, .5), (81, .5), (79, .5), (81, 1), (79, .5), (77, .5), (76, .5), (77, .5), (74, 2)]
QC = [(77, .5), (79, .5), (81, 1), (79, .5), (77, .5), (74, 1), (72, .5), (74, .5), (77, .5), (76, .5), (74, 2)]
SONGS = {"ep4": {"theme": THEME, "ch": THEME_CH, "fill": ("Am", "C")},
         "ep5": {"theme": QA + QB + QA + QC, "ch": ["Dm", "Bb", "C", "Dm", "F", "Dm", "Gm", "Dm", "Dm", "Bb", "C", "Dm", "Bb", "Gm", "A", "Dm"], "fill": ("Dm", "F")}}
NADI_CH = [["Dm", "Dm", "F", "C", "Bb", "Bb", "F", "F", "A", "Dm"],
           ["Dm", "Dm", "Bb", "C", "Gm", "Gm", "Dm", "Dm", "A", "Dm"]]
SIGH_CH = [["Am", "Am", "C", "G", "F", "F", "C", "C", "E", "Am"],
           ["Am", "Am", "G", "C", "F", "F", "Dm", "Dm", "E", "Am"]]


class Score:
    def __init__(s): s.n = []
    def add(s, t, d, prog, m, vel, drum=0):
        s.n.append([round(t, 4), round(d, 4), prog, int(m), int(max(1, min(127, vel))), drum])


def strum(sc, t, tri, vel, down=True):
    ns = [tri[0], tri[1], tri[2], tri[0] + 12]
    for i, m in enumerate(ns if down else ns[::-1]):
        sc.add(t + i * 0.015, 0.4, GTR, m, vel)


def accomp_bar(sc, t, ch, nf, amp=1.0, drum=True):
    root, tri = CH[ch]; g = amp * (1 - 0.4 * nf)
    strum(sc, t, tri, 62 * g); strum(sc, t + B, tri, 48 * g, False); strum(sc, t + B * 1.5, tri, 44 * g)
    sc.add(t, 0.9, PNO, root, 70 * g)
    if drum:                                                # huayno 鼓：1 拍重、2 拍後半輕＋沙鈴每半拍
        sc.add(t, 0.3, 0, KICK, 100 * g, 1)
        sc.add(t + B * 1.5, 0.2, 0, KICK, 72 * g, 1)
        sc.add(t + B, 0.2, 0, LTOM, 58 * g, 1)
        if nf < 0.75:
            for k in (0, 0.5, 1, 1.5): sc.add(t + B * k, 0.1, 0, SHAKER, (52 if k in (0.5, 1.5) else 36) * g, 1)


def theme_block(sc, t0, night, amp=1.0, song="ep4"):
    nf = night(t0); t = t0; S = SONGS[song]
    for m, b in S["theme"]:
        sc.add(t, b * B * 0.95, OCA, m, 92 * amp * (1 - 0.25 * nf)); t += b * B
    for i, ch in enumerate(S["ch"]): accomp_bar(sc, t0 + i * BAR, ch, nf, amp)
    for i in (3, 7, 11, 15):                                # 每 4 小節尾巴一段筒鼓過門
        for j, (dt, m) in enumerate(((0.5, HTOM), (0.625, HTOM), (0.75, MTOM), (0.875, LTOM))):
            sc.add(t0 + i * BAR + dt, 0.15, 0, m, (70 + 6 * j) * amp * (1 - 0.4 * nf), 1)
    return 16 * BAR


def sigh_block(sc, t0, k, night):
    nf = night(t0); g = 1 - 0.25 * nf
    t = t0
    for m in (69, 72, 74, 76, 79, 81):                      # 吸 3：每小節兩音往上爬
        sc.add(t, B * 0.97, OCA, m, (78 + 3 * (t - t0)) * g); t += B
    sc.add(t0 + 3, 0.22, OCA, 84, 92 * g); sc.add(t0 + 3.25, 0.7, OCA, 86, 84 * g)   # 補一口
    t = t0 + 4
    for m, b in ((84, 2), (81, 2), (79, 2), (76, 2), (74, 1), (72, 1), (69, 2)):    # 吐 6：長音往下
        sc.add(t, b * B * 0.97, OCA, m, (84 - 3 * (t - t0 - 4)) * g); t += b * B
    for i, ch in enumerate(SIGH_CH[k % 2]):
        if i < 4: accomp_bar(sc, t0 + i * BAR, ch, nf, 0.8)
        else:                                               # 吐：鋼琴長和弦＋輕撥，像船盪下去
            root, tri = CH[ch]
            if i % 2 == 0:
                sc.add(t0 + i, 1.9, PNO, root, 64 * g)
                for m in tri: sc.add(t0 + i + 0.03, 1.8, PNO, m + 12, 40 * g)
                sc.add(t0 + i, 0.3, 0, KICK, 80 * g * (1 - 0.4 * nf), 1); sc.add(t0 + i + B, 0.2, 0, LTOM, 45 * g * (1 - 0.4 * nf), 1)
            strum(sc, t0 + i + B, tri, 36 * g, False)


def nadi_block(sc, t0, k, night):
    """EP5 交替鼻孔一口 10 小節：吸 4 小節往上（每拍一音）→ 吐 6 小節長音往下、伴奏變稀"""
    nf = night(t0); g = 1 - 0.25 * nf
    t = t0
    for m in (69, 72, 74, 77, 79, 81, 84, 86):
        sc.add(t, B * 0.97, OCA, m, (76 + 2.5 * (t - t0)) * g); t += B
    t = t0 + 4
    for m, b in ((86, 2), (84, 2), (81, 2), (79, 2), (77, 1), (76, 1), (74, 2)):
        sc.add(t, b * B * 0.97, OCA, m, (86 - 3 * (t - t0 - 4)) * g); t += b * B
    for i, ch in enumerate(NADI_CH[k % 2]):
        if i < 4: accomp_bar(sc, t0 + i * BAR, ch, nf, 0.8)
        else:
            root, tri = CH[ch]
            if i % 2 == 0:
                sc.add(t0 + i, 1.9, PNO, root, 64 * g)
                for m in tri: sc.add(t0 + i + 0.03, 1.8, PNO, m + 12, 40 * g)
                sc.add(t0 + i, 0.3, 0, KICK, 80 * g * (1 - 0.4 * nf), 1); sc.add(t0 + i + B, 0.2, 0, LTOM, 45 * g * (1 - 0.4 * nf), 1)
            strum(sc, t0 + i + B, tri, 36 * g, False)


def render(sc, T):
    d = tempfile.mkdtemp()
    js, wv = f"{d}/n.json", f"{d}/o.wav"
    json.dump({"sr": SR, "T": T, "notes": sc.n}, open(js, "w"))
    subprocess.run(["swift", f"{HERE}/gm_render.swift", js, wv], check=True, capture_output=True)
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", wv, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32).copy()
    N = int(T * SR) + SR
    return np.pad(x, (0, max(0, N - len(x))))[:N]


def andes_music(T, sighs, night=lambda t: 0.0, duck=None, BLK=10.0, song="ep4"):
    """song="ep4"：生理嘆息 3-1-6＋嘉年華主題 A；"ep5"：交替鼻孔 4-6＋另一首主題"""
    sc = Score(); blk = nadi_block if song == "ep5" else sigh_block
    for k, t0 in enumerate(sighs): blk(sc, t0, k, night)
    gaps, cur = [], 0.0
    for t0 in sorted(sighs):
        if t0 - cur > 4: gaps.append((cur, t0))
        cur = max(cur, t0 + BLK)
    if T - cur > 4: gaps.append((cur, T))
    for a, b in gaps:
        t = a
        while t + 16 <= b + 0.5: t += theme_block(sc, t, night, song=song)
        fa, fb = SONGS[song]["fill"]
        while t + 1 <= b + 0.2: accomp_bar(sc, t, fa if int(t) % 2 == 0 else fb, night(t), 0.6); t += BAR
    buf = render(sc, T)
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
    song = sys.argv[2] if len(sys.argv) > 2 else "ep4"
    T = 64   # 0–16 主題、16–46 三口呼吸、46–64 主題（入夜）
    m = andes_music(T, [16, 26, 36], night=lambda t: min(1, max(0, (t - 44) / 15)), song=song)
    pcm = (np.clip(m / np.abs(m).max() * 0.9, -1, 1) * 32767).astype(np.int16)
    out = f"{HERE}/andes_demo{'' if song == 'ep4' else '_' + song}.wav"
    with wave.open(out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print("→", out)
