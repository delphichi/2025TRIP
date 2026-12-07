# 〈St. Louis Blues〉W.C. Handy 1914（美國公共財）鋼琴・靜心 lo-fi 拉丁版（11/14 用戶：配呼吸影片）。
# 旋律＝依用戶貼的公共財樂譜（低解析度）辨識＋改編，音符可能與原曲有出入；和聲與編曲是自己的，不照抄該樂譜的編曲。
# 呼吸：80 BPM，一句藍調（4 小節＝12 秒）＝一口氣 吸 4 吐 8。前奏 4 小節 → A 段 3 口 → B 探戈段 4 口 → C 段 3 口 → 尾奏。共 10 口。
# 輸出：完成檔/music/StLouisBlues-靜心lofi拉丁.wav ＋ stlouis_breaths.json（給影片對時間）
import os, sys, math, wave, json, numpy as np
from scipy.signal import fftconvolve
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import _lp, SR
rng = np.random.default_rng(14)
def nf(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]] + (1 if "#" in s else -1 if "b" in s[1:-1] else 0)
    return 261.63 * 2 ** ((k + 12 * (int(s[-1]) - 4)) / 12)
def piano(f, dur=3.0, vel=0.7, bright=1.0):
    m = int(dur * SR); tt = np.arange(m) / SR; x = np.zeros(m)
    for h in range(1, 9):
        fh = f * h * math.sqrt(1 + 0.0004 * h * h)
        if fh > 9000: break
        dec = 2.0 / (1 + 0.5 * h) * (1.4 if f < 200 else 1.0)
        x += (0.55 ** (h - 1)) * np.sin(2 * np.pi * fh * tt + h) * (0.65 * np.exp(-tt / dec) + 0.35 * np.exp(-tt / (dec * 5)))
    wob = 1 + 0.002 * np.sin(2 * np.pi * 0.6 * tt)
    x = x * wob * np.minimum(1, tt / 0.005) * np.clip((dur - tt) / 0.4, 0, 1)
    return (_lp(x.astype(np.float32), (1500 + 2200 * vel) * bright) * vel).astype(np.float32)
def pad(fs, dur):
    m = int(dur * SR); tt = np.arange(m) / SR
    x = sum(np.sin(2 * np.pi * f * tt + j) + 0.25 * np.sin(2 * np.pi * f * 2.004 * tt) for j, f in enumerate(fs))
    return _lp((x * np.minimum(1, tt / 2.0) * np.clip((dur - tt) / 2.0, 0, 1)).astype(np.float32), 800) / len(fs)
def rim():
    m = int(0.06 * SR); tt = np.arange(m) / SR
    return ((np.sin(2 * np.pi * 1700 * tt) * 0.6 + np.sin(2 * np.pi * 820 * tt)) * np.exp(-tt / 0.012)).astype(np.float32)
def shaker():
    m = int(0.08 * SR); tt = np.arange(m) / SR; nz = rng.standard_normal(m).astype(np.float32)
    return ((nz - _lp(nz, 5000)) * np.sin(np.pi * tt / 0.08) ** 2).astype(np.float32)
def bass(f, dur):
    m = int(dur * SR); tt = np.arange(m) / SR
    return _lp(((np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(4 * np.pi * f * tt)) * np.minimum(1, tt / 0.02) * np.exp(-tt / 1.2) * np.clip((dur - tt) / 0.1, 0, 1)).astype(np.float32), 450)
R_ = "R"
# ── 旋律（每小節 4 拍；音名＋拍數；Bb＝藍調音）──
A_SEC = [[("B4", 1), ("D5", .5), ("B4", .5), ("A4", 2)], [(R_, 1), ("G4", .5), ("A4", .5), ("Bb4", 1), ("A4", .5), ("G4", .5)], [("G4", 4)], [(R_, 2), ("B4", .5), ("D5", .5), ("B4", 1)],
         [("A4", 2), (R_, 1), ("G4", .5), ("A4", .5)], [("Bb4", 1), ("A4", .5), ("G4", .5), ("E4", 2)], [("G4", 4)], [(R_, 2), ("B4", .5), ("D5", 1.5)],
         [("D5", 1), ("C5", .5), ("A4", .5), ("F#4", 1), ("A4", 1)], [("C5", 1), ("A4", 1), ("D4", 2)], [("G4", 4)], [(R_, 4)]]
HAB = lambda a, b, c, d, e: [(a, .75), (b, .25), (c, .5), (d, .5), (e, 2)]  # 哈巴奈拉節奏
B_SEC = [[("D5", .75), ("D5", .25), ("C5", .5), ("Bb4", .5), ("C5", 1), ("D5", 1)], [("D5", 4)], [("C5", .75), ("C5", .25), ("Bb4", .5), ("A4", .5), ("Bb4", 1), ("C5", 1)], [("A4", 4)],
         [("A4", .75), ("A4", .25), ("C5", .5), ("A4", .5), ("F#4", 1), ("A4", 1)], [("C5", 2), ("A4", 2)], [("Bb4", .75), ("A4", .25), ("G4", 1), ("Bb4", 1), ("D5", 1)], [("G4", 4)],
         [("D5", .75), ("D5", .25), ("C5", .5), ("Bb4", .5), ("C5", 1), ("D5", 1)], [("D5", 4)], [("C5", .75), ("C5", .25), ("Bb4", .5), ("A4", .5), ("Bb4", 1), ("C5", 1)], [("A4", 4)],
         [("A4", .75), ("A4", .25), ("C5", .5), ("A4", .5), ("F#4", 1), ("A4", 1)], [("C5", 1), ("D5", 1), ("C5", 1), ("A4", 1)], [("Bb4", 2), ("A4", 2)], [("D5", 4)]]
C_SEC = [[("A#4", .5), ("B4", .5), ("A#4", .5), ("B4", 1), ("A#4", .5), ("B4", 1)], [("G4", .5), ("A#4", .5), ("B4", 1), ("A#4", .5), ("B4", .5), ("A#4", .5), ("B4", .5)], [("G4", 2), (R_, 1), ("A#4", .5), ("B4", .5)], [("G4", 4)],
         [("C5", 1), ("A4", .5), ("G4", .5), ("E4", 1), ("G4", 1)], [("A4", .5), ("G4", .5), ("E4", .5), ("G4", .5), ("A4", 2)], [("G4", 4)], [(R_, 2), ("B4", .5), ("D5", 1.5)],
         [("D5", 1), ("C5", .5), ("A4", .5), ("F#4", 1), ("A4", 1)], [("C5", 1), ("B4", .5), ("A4", .5), ("D4", 2)], [("G4", 4)], [(R_, 4)]]
# 和弦（每小節一個；藍調的屬七改柔：6、9、m7）
CH_A = ["G6", "C9", "G6", "G6", "C9", "C9", "G6", "G6", "D9", "D9", "G6", "D9"]
CH_B = ["Gm7", "Gm7", "D7", "D7", "D7", "D7", "Gm7", "Gm7", "Gm7", "Gm7", "D7", "D7", "D7", "D7", "Gm6", "D7"]
CH_C = CH_A[:-1] + ["G6"]
INTRO = [None, None, None, None]; CH_I = ["G6", "C9", "G6", "D9"]
VO = {"G6": "G2 D3 B3 E4", "C9": "C3 E3 Bb3 D4", "D9": "D3 F#3 C4 E4", "Gm7": "G2 D3 F3 Bb3", "Gm6": "G2 D3 E3 Bb3", "D7": "D3 F#3 C4 A3"}
BPM = 80; beat = 60 / BPM; BAR = 4 * beat
# 長版（11/14）：第一個參數 long → A B C 走兩輪（20 口氣），第二輪主旋律高八度、輕一點（像音樂盒）
LONG = len(sys.argv) > 1 and sys.argv[1] == "long"
body = [(m, c, "A") for m, c in zip(A_SEC, CH_A)] + [(m, c, "B") for m, c in zip(B_SEC, CH_B)] + [(m, c, "C") for m, c in zip(C_SEC, CH_C)]
bars = [(None, c, "A", 0) for c in CH_I] + [b + (0,) for b in body] + ([b + (1,) for b in body] if LONG else [])
t0 = 0.5; total = t0 + len(bars) * BAR + 7; n = int(total * SR)
L = np.zeros(n, np.float32); Rr = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.3):
    i0 = int(at * SR); e = min(n, i0 + len(x)); y = x[:e - i0] * amp
    L[i0:e] += y * math.sqrt(1 - pan); Rr[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
for j, (mel, ch, sec, rnd_) in enumerate(bars):
    bt = t0 + j * BAR; ns = VO[ch].split()
    put(pad([nf(x) for x in ns[1:]], BAR + 2), bt - 0.3, 0.045, 0.5, 0.3)
    # 左手：探戈段用哈巴奈拉低音（咚—恰咚恰），藍調段每小節兩下
    if sec == "B":
        for off, ln, note in ((0, .75, ns[0]), (.75, .25, ns[1]), (1, 1, ns[1]), (2, .75, ns[0]), (2.75, .25, ns[1]), (3, 1, ns[1])):
            put(bass(nf(note) / (2 if note == ns[0] else 1) * (0.5 if note != ns[0] else 1), ln * beat + 0.2), bt + off * beat, 0.2, 0.5, 0.05)
    else:
        put(bass(nf(ns[0]) / 2, 2 * beat), bt, 0.2, 0.5, 0.05); put(bass(nf(ns[0]) / 2 * 1.5, 2 * beat), bt + 2 * beat, 0.16, 0.5, 0.05)
    # 鋼琴和弦：慢慢分解（第 1 拍、第 2.5 拍）
    for k, s in enumerate(ns[1:]): put(piano(nf(s), 3.5, 0.45), bt + 0.05 + k * 0.12, 0.05, 0.35 + 0.05 * k, 0.4)
    for k, s in enumerate(ns[1:][::-1]): put(piano(nf(s), 2.5, 0.35), bt + 2.5 * beat + k * 0.1, 0.035, 0.55 - 0.05 * k, 0.4)
    # 打擊：輕木頭敲哈巴奈拉（3+3+2 的影子）、沙鈴 8 分音符
    for off in ((0.75, 1.5, 2.75, 3.5) if sec == "B" else (1.5, 3.5)): put(rim(), bt + off * beat, 0.05, 0.4, 0.15)
    for k in range(8): put(shaker(), bt + k * 0.5 * beat + rng.normal(0, 0.006), 0.02 * (1.2 if k % 2 else 0.8), 0.65, 0.1)
    # 主旋律（鋼琴，稍微延後一點的 lo-fi 手感）
    if mel:
        b = 0
        for s, d in mel:
            if s != R_: put(piano(nf(s) * (2 if rnd_ else 1), d * beat + 1.2, 0.6 if rnd_ else 0.75, 1.1), bt + b * beat + 0.02 + rng.normal(0, 0.01), 0.11 if rnd_ else 0.15, 0.58, 0.45 if rnd_ else 0.35)
            b += d
end = t0 + len(bars) * BAR
for k, s in enumerate("G2 D3 B3 E4 A4 D5".split()): put(piano(nf(s), 6, 0.5), end + k * 0.3, 0.06, 0.4 + 0.04 * k, 0.5)
put(pad([nf(x) for x in "D3 B3 E4 A4".split()], 7), end - 0.3, 0.05, 0.5, 0.4)
ir_n = int(2.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.85); ir = _lp(ir, 4000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
t = np.arange(n) / SR; fade = np.minimum(1, t / 1.0) * np.clip((total - t) / 3, 0, 1)
st = np.stack([_lp(L + wet, 6000) * fade, _lp(Rr + np.roll(wet, 500), 6000) * fade], 1); st *= 0.8 / np.abs(st).max()
O = f"{A}/完成檔/music"; out = f"{O}/StLouisBlues-靜心lofi拉丁{'-長版' if LONG else ''}.wav"
with wave.open(out, "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((st * 32767).astype(np.int16).tobytes())
# 呼吸時間表：前奏後每 4 小節一口（吸 4 吐 8）
br = []; sec_of = lambda j: bars[j][2]
for k in range((len(bars) - 4) // 4):
    a = t0 + (4 + k * 4) * BAR; br.append({"i": k, "sec": sec_of(4 + k * 4), "a": round(a, 3), "m": round(a + 4, 3), "b": round(a + 12, 3)})
json.dump({"bpm": BPM, "total": round(total, 2), "intro": round(t0 + 4 * BAR, 3), "breaths": br}, open(f"{H_}/stlouis_breaths{'_long' if LONG else ''}.json", "w"), ensure_ascii=False, indent=1)
print(out, round(total, 1), "秒；", len(br), "口氣，前奏", round(t0 + 4 * BAR, 1), "秒")
