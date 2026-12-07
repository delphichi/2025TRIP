# 〈你正在吸收什麼，就正在走向什麼〉聲音：讀 flowerpath.json。用法：python3 sound_flower.py 輸出.wav
# 規則：每個聲音都看得到來源；停（FOCUS）一律安靜；暫停那 6 秒完全無聲。吸／吐＝招牌聲（signature.py）。
import json, os, sys, wave, math, numpy as np
from scipy.signal import fftconvolve, butter, lfilter
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
sys.path.insert(0, f"{A}/sound"); from signature import sig_in, sig_out, _lp, SR
D = json.load(open(f"{A}/ad/src/levels/flowerpath.json")); E = D["ev"]; TOTAL = D["total"]; n = int(TOTAL * SR)
t = np.arange(n) / SR; rng = np.random.default_rng(5)
L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); verb = np.zeros(n, np.float32)
def put(x, at, amp, pan=0.5, wet=0.3):
    i0 = int(at * SR); idx = i0 + np.arange(len(x)); m = (idx >= 0) & (idx < n)
    y = (x[m] * amp).astype(np.float32); L[idx[m]] += y * math.sqrt(1 - pan); R[idx[m]] += y * math.sqrt(pan); verb[idx[m]] += y * wet
def bp(x, lo, hi):
    b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], "band"); return lfilter(b, a, x)
def env(m, att, rel):
    e = np.ones(m); a = int(att * SR); r = int(rel * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e
def seg(a, b): return np.clip((t - a) / 0.15, 0, 1) * np.clip((b - t) / 0.15, 0, 1)
HOLDS = [(b["a"], b["b"]) for b in D["breaths"] if b["kind"] == "hold"]
quiet = np.ones(n)
for a, b in HOLDS + [(27, 33.5)]: quiet *= 1 - seg(a, b)
# A 房間：電器低鳴（停住、暫停時消失）
hum = (np.sin(2 * np.pi * 100 * t) * 0.5 + _lp(rng.standard_normal(n), 300) * 3).astype(np.float32)
hum = hum / np.abs(hum).max() * seg(0, 27) * quiet
L += hum * 0.035; R += hum * 0.035
# 招牌吸／吐
for b in D["breaths"]:
    if b["kind"] == "hold": continue
    x = sig_in(b["b"] - b["a"]) if b["kind"] == "in" else sig_out(b["b"] - b["a"])
    put(x, b["a"], 0.42 if b["kind"] == "in" else 0.40, 0.5, 0.35 if b["kind"] == "out" else 0.2)
# 手機叮（右邊）
for d in E["dings"]:
    m = int(0.5 * SR); tt = np.arange(m) / SR
    x = np.sin(2 * np.pi * 1318.5 * tt) * np.exp(-tt / 0.08) * (tt < 0.12) + np.sin(2 * np.pi * 1975.5 * tt) * np.exp(-np.clip(tt - 0.12, 0, None) / 0.15) * (tt >= 0.12)
    put(x.astype(np.float32), d, 0.22, 0.72, 0.2)
# 新聞：開場音＋像講話的嘰嘰喳喳（只在螢幕播新聞時）
for a, b in E["news"]:
    m = int(0.6 * SR); tt = np.arange(m) / SR
    stab = sum(np.sin(2 * np.pi * f * tt) for f in (392, 466.2, 587.3)) * np.exp(-tt / 0.18)
    put((stab / np.abs(stab).max()).astype(np.float32), a, 0.12, 0.65, 0.2)
    m = int((b - a - 0.3) * SR); tt = np.arange(m) / SR
    syl = np.clip(np.sin(2 * np.pi * 4.6 * tt + 2 * np.sin(2 * np.pi * 0.7 * tt)), 0, 1) ** 0.6
    talk = bp(rng.standard_normal(m), 300, 2400) * syl * env(m, 0.1, 0.2)
    put((talk / np.abs(talk).max()).astype(np.float32), a + 0.3, 0.09, 0.66, 0.15)
# 線圖下跌：往下滑的兩個音（小聲、緊）
for a, b in E["drop"]:
    m = int((b - a) * SR); tt = np.arange(m) / SR; u = tt / (b - a)
    f = 440 * 2 ** (-8 / 12 * u)
    x = (np.sin(2 * np.pi * np.cumsum(f) / SR) + np.sin(2 * np.pi * np.cumsum(f * 1.012) / SR)) * env(m, 0.4, 0.8)
    put((x / np.abs(x).max()).astype(np.float32), a, 0.06, 0.6, 0.3)
# B：點一下關通知
m = int(0.06 * SR); tt = np.arange(m) / SR
put((bp(rng.standard_normal(m), 1500, 5000) * np.exp(-tt / 0.01)).astype(np.float32) * 3, E["tap"], 0.3, 0.68, 0.1)
# 拉窗簾：布料沙沙
a, b = E["curtain"]; m = int((b - a) * SR); tt = np.arange(m) / SR
sw = bp(rng.standard_normal(m), 800, 6000) * np.sin(np.pi * tt / (b - a)) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * tt))
put((sw / np.abs(sw).max()).astype(np.float32), a, 0.10, 0.3, 0.2)
# 咖啡機嘶～＋咕嚕（停住時收掉）
a, b = E["coffee"]; b = min(b, 37.5); m = int((b - a) * SR); tt = np.arange(m) / SR
hiss = bp(rng.standard_normal(m), 3000, 9000) * env(m, 0.3, 0.4)
glug = sum(np.sin(2 * np.pi * (180 + 60 * k) * tt) * np.exp(-((tt - 0.35 * k - 0.2) % 0.7) / 0.05) for k in range(3)) * env(m, 0.1, 0.3)
put((hiss / np.abs(hiss).max() * 0.7 + glug / np.abs(glug).max() * 0.4).astype(np.float32), a, 0.10, 0.55, 0.2)
# 跑步機：馬達＋腳步節奏
a, b = E["treadmill"]; b = min(b, 37.5); m = int((b - a) * SR); tt = np.arange(m) / SR
motor = np.sin(2 * np.pi * 210 * tt) * 0.3 + bp(rng.standard_normal(m), 150, 600) * 0.5
step = np.exp(-((tt * 2.6) % 1) / 0.04) * bp(rng.standard_normal(m), 60, 300)
x = (motor + step * 2) * env(m, 0.3, 0.3)
put((x / np.abs(x).max()).astype(np.float32), a, 0.09, 0.3, 0.15)
# 翻書（停住時唯一的聲音）
m = int(0.5 * SR); tt = np.arange(m) / SR
pg = bp(rng.standard_normal(m), 1200, 7000) * np.sin(np.pi * np.clip(tt / 0.45, 0, 1)) ** 3 * (1 + 0.5 * np.sin(2 * np.pi * 18 * tt))
put((pg / np.abs(pg).max()).astype(np.float32), E["page"], 0.14, 0.5, 0.3)
# 房間→公園：亮光轉場的閃光聲
a, b = E["fade"]; m = int((b - a + 0.8) * SR); tt = np.arange(m) / SR
sh = sum(np.sin(2 * np.pi * f * tt) for f in (1046.5, 1318.5, 1568, 2093)) * np.sin(np.pi * np.clip(tt / (b - a + 0.8), 0, 1)) ** 2
put((sh / np.abs(sh).max()).astype(np.float32), a, 0.07, 0.5, 0.6)
# 公園：風、樹葉、鳥（鳥一直在畫面上）
breeze = _lp(rng.standard_normal(n), 900).astype(np.float32); breeze /= np.abs(breeze).max()
breeze *= np.clip((t - 40.8) / 1.0, 0, 1) * (0.7 + 0.3 * np.sin(2 * np.pi * t / 7)) * np.clip((70 - t) / 2, 0, 1)
L += breeze * 0.04; R += np.roll(breeze, 900) * 0.04
for g in E["gusts"]:
    m = int(2.5 * SR); tt = np.arange(m) / SR
    x = bp(rng.standard_normal(m), 1500, 8000) * np.sin(np.pi * tt / 2.5) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt))
    put((x / np.abs(x).max()).astype(np.float32), g, 0.07, 0.4, 0.2)
for c in E["chirps"]:
    for k in range(3):
        m = int(0.12 * SR); tt = np.arange(m) / SR; f = 3200 + 1400 * np.sin(np.pi * tt / 0.12)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.12)
        put(x.astype(np.float32), c + k * 0.17, 0.08, 0.62, 0.3)
# 花開：小小的五聲音階亮音（41–52 秒，跟著開花）
pent = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]
for i, at in enumerate(np.linspace(41.5, 51.5, 14)):
    m = int(1.0 * SR); tt = np.arange(m) / SR; f = pent[(i * 3) % 6]
    put((np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.35)).astype(np.float32), at, 0.05, 0.3 + 0.4 * ((i * 7) % 5) / 4, 0.5)
# 開場墊音、片尾和弦＋鈴
m = int(3.2 * SR); tt = np.arange(m) / SR
pad = sum(np.sin(2 * np.pi * f * tt) for f in (220, 277.2, 329.6)) * env(m, 0.8, 0.8)
put((pad / np.abs(pad).max()).astype(np.float32), 0, 0.08, 0.5, 0.5)
m = int(8 * SR); tt = np.arange(m) / SR
chord = sum(np.sin(2 * np.pi * f * tt) for f in (261.63, 329.63, 392.0, 523.25)) * np.minimum(1, tt / 1.0) * np.exp(-tt / 4.0)
put((chord / np.abs(chord).max()).astype(np.float32), E["end"], 0.15, 0.5, 0.6)
m = int(4 * SR); tt = np.arange(m) / SR
bell = np.sin(2 * np.pi * 1568 * tt) * np.exp(-tt / 1.0) + 0.4 * np.sin(2 * np.pi * 1568 * 2.76 * tt) * np.exp(-tt / 0.3)
put((bell / np.abs(bell).max()).astype(np.float32), E["end"] + 0.1, 0.16, 0.4, 0.5)

# ── 配樂版（python3 sound_flower.py 輸出.wav music）──
# A：沒有旋律，只有比呼吸快的滴答＋A 小調低音（第二輪更快、更大聲）；停住、暫停時消失。
# B：窗簾拉開那一刻進來的 C 大調卡林巴＋暖墊音，吸氣往上爬、吐氣往下解開；停住時一起停。
if len(sys.argv) > 2 and sys.argv[2] == "music":
    def nf(name):
        k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[name[0]]; o = int(name[-1]); return 261.63 * 2 ** ((k + 12 * (o - 4)) / 12)
    # A 滴答
    for a, b, bpm, amp in [(3, 27, 100, 0.05), (15, 27, 112, 0.0)]:
        pass
    for a, b, bpm, amp in [(3, 15, 100, 0.045), (15, 27, 112, 0.065)]:
        x = a
        while x < b:
            if not any(h0 - 0.05 <= x < h1 for h0, h1 in HOLDS):
                m = int(0.05 * SR); tt = np.arange(m) / SR
                tk = (np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt / 0.012) + bp(rng.standard_normal(m), 3000, 8000) * np.exp(-tt / 0.006) * 0.6)
                put(tk.astype(np.float32), x, amp, 0.45 + 0.1 * (int(x * bpm / 60) % 2), 0.05)
            x += 60 / bpm
    # A 低音：A2＋E3，加一點 Bb2 的拍頻（不舒服但不嚇人）
    dr = (np.sin(2 * np.pi * 110 * t) + 0.6 * np.sin(2 * np.pi * 164.8 * t) + 0.25 * np.sin(2 * np.pi * 116.5 * t)) * (0.8 + 0.2 * np.sin(2 * np.pi * t / 5))
    dgain = seg(3, 27) * quiet * np.where(t < 15, 0.035, 0.05)
    L += (dr * dgain).astype(np.float32); R += (dr * dgain).astype(np.float32)
    # B 卡林巴
    def kal(f, dur=1.6):
        m = int(dur * SR); tt = np.arange(m) / SR
        x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.6) + 0.25 * np.sin(2 * np.pi * f * 5.9 * tt) * np.exp(-tt / 0.08) + 0.1 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt / 0.3)
        return (x * np.minimum(1, tt / 0.003)).astype(np.float32)
    SEQ = [  # (開始, 結束, 和弦音, 間隔, 方向)
        (34.4, 37.4, ["C4", "E4", "G4", "C5", "E5"], 0.55, 1),
        (39.5, 42.5, ["A5", "F5", "C5", "A4", "F4"], 0.75, -1),
        (42.5, 45.5, ["G5", "E5", "C5", "G4", "C4"], 0.75, -1),
        (45.5, 47.75, ["A4", "C5", "E5", "C5"], 0.75, 1),
        (47.75, 50.0, ["G4", "B4", "D5", "B4"], 0.75, 1),
        (50.0, 53.9, ["C4", "E4", "G4", "C5", "E5", "G5"], 0.6, 1),
        (56.0, 59.0, ["A5", "F5", "C5", "A4", "F4"], 0.75, -1),
        (59.0, 62.0, ["G5", "E5", "C5", "G4", "C4"], 0.75, -1),
    ]
    for a, b, notes, gap, _ in SEQ:
        x, i = a, 0
        while x < b - 0.05:
            put(kal(nf(notes[i % len(notes)])), x, 0.085, 0.35 + 0.3 * (i % 2), 0.45); x += gap; i += 1
    # B 暖墊音（C3＋G3＋E4），停住時退掉
    pad = (np.sin(2 * np.pi * nf("C3") * t) + 0.7 * np.sin(2 * np.pi * nf("G3") * t) + 0.35 * np.sin(2 * np.pi * nf("E4") * t)) * (0.85 + 0.15 * np.sin(2 * np.pi * t / 6))
    pg_ = np.clip((t - 34.4) / 2.0, 0, 1) * np.clip((62.5 - t) / 1.0, 0, 1) * quiet * 0.03
    L += (pad * pg_).astype(np.float32); R += (pad * pg_).astype(np.float32)
# 殘響＋暫停時整體靜音＋頭尾淡入淡出
ir_n = int(1.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.5); ir = _lp(ir, 3500); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(verb, ir.astype(np.float32))[:n].astype(np.float32) * 0.3
freeze = (1 - seg(27.05, 33.5)) * (1 - 0.85 * seg(7.1, 9)) * (1 - 0.85 * seg(19.1, 21))
fade = np.minimum(1, t / 0.4) * np.clip((TOTAL - t) / 1.5, 0, 1) * freeze
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= 0.85 / np.abs(st).max()
for a, b, name in [(3, 7, "A吸"), (7, 9, "A停"), (9, 15, "A吐"), (27.5, 33, "暫停"), (33.5, 37.5, "B吸"), (37.5, 39.5, "B停"), (39.5, 45.5, "B吐"), (50, 62, "觀眾")]:
    s_ = st[int(a * SR):int(b * SR)]; print(name, round(20 * math.log10(np.sqrt((s_ ** 2).mean()) + 1e-9), 1), "dB")
with wave.open(sys.argv[1], "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print("→", sys.argv[1])
