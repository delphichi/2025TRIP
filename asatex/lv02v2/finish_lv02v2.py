# CalmQuest LV02 2.0〈剪紙深海・吸4吐8〉配樂＋收尾（2026-11-28）
# 前置：node ~/.cache/crucible/lv02render.mjs <short|main> <zh|en> → 完成檔/lv02v2/影片/_silent-<ver>-<lang>.{mp4,json}
# 配樂讀渲染存下的 CUES：越深越悶（低通隨深度打開）、每口招牌吸4／吐8、放掉石頭「咚」＋往下沉的氣泡、黑影低鳴、鯨魚歌、破水水花＋海鷗＋大和弦
# 用法：python3 finish_lv02v2.py [short main]
import os, sys, json, math, wave, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, lfilter
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, f"{A}/music"); sys.path.insert(0, f"{A}/sound")
from roam_taipei_bookends_music import piano, glass, nf, _lp, rng, SR
from signature import sig_in, sig_out
O = os.path.normpath(f"{A}/../完成檔/lv02v2/影片")
NAME = {"short": "Short", "main": "主片"}

def env(d, a=.3, r=.6): m = int(d * SR); t = np.arange(m) / SR; return (np.minimum(1, t / a) * np.clip((d - t) / r, 0, 1)).astype(np.float32)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x).astype(np.float32)
def pad(notes, d, lp=2500):
    m = int(d * SR); t = np.arange(m) / SR; x = sum(np.sin(2 * np.pi * nf(s) * t + q) + .3 * np.sin(2 * np.pi * nf(s) * 2.003 * t) for q, s in enumerate(notes)) / len(notes)
    return (_lp(x.astype(np.float32), lp) * env(d, 1.2, 1.6)).astype(np.float32)
def thud():
    d = 1.6; t = np.arange(int(d * SR)) / SR; f = 55 + 70 * np.exp(-t / .06); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .45)).astype(np.float32)
def gurgle(d=1.4):
    out = np.zeros(int(d * SR), np.float32)
    for k in range(9):
        dd = .1; t = np.arange(int(dd * SR)) / SR; f = 900 - 500 * (k / 9) + 1400 * t / dd; b = (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28)).astype(np.float32)
        i0 = int((k * .14 + rng.random() * .05) * SR); e = min(len(out), i0 + len(b)); out[i0:e] += b[:e - i0] * (1 - k / 11)
    return out
def whale_song(d=4.5):
    t = np.arange(int(d * SR)) / SR; f = 220 * 2 ** ((np.sin(2 * np.pi * t / d * 1.5) * 7 + 4 * t / d) / 12) * (1 + .006 * np.sin(2 * np.pi * 5 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return (_lp(x.astype(np.float32), 1800) * np.sin(np.pi * t / d) ** 1.5).astype(np.float32)
def gull():
    d = .5; t = np.arange(int(d * SR)) / SR; f = 1500 - 700 * (t / d) + 120 * np.sin(2 * np.pi * 9 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return (_lp((np.sin(ph) + .5 * np.sin(2 * ph)).astype(np.float32), 4000) * np.sin(np.pi * t / d) ** .6).astype(np.float32)
def pluck(f, d=.9):
    m = int(d * SR); t = np.arange(m) / SR; x = sum((.6 ** (h - 1)) * np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3 + h * 2)) for h in range(1, 7)); return (x * np.minimum(1, t / .002)).astype(np.float32)

def depth_at(segs, t):   # 跟畫面一樣的「浮到第幾層」（0＝海溝底，8＝海面）
    for k, a, b in segs:
        if a <= t < b:
            if k == 'br':
                i = sum(1 for s in segs if s[0] == 'br' and s[1] < a); lt = t - a
                return i + (0 if lt < 4 else (lambda u: u * u * (3 - 2 * u))(min(1, (lt - 4) / 8)))
            if k == 'rise': u = min(1, (t - a) / 4); return 2 + 6 * u * u * (3 - 2 * u)
            if k in ('surf', 'free', 'end', 'endS', 'logo'): return 8
            return 0
    return 8

def build(ver):
    J = json.load(open(f"{O}/_silent-{ver}-zh.json")); TOT = J["TOTAL"]; C = J["CUES"]; segs = C["segs"]
    n = int((TOT + 2) * SR); deep = np.zeros((2, n), np.float32); dry = np.zeros((2, n), np.float32); V = np.zeros(n, np.float32)
    def put(x, at, amp, pan=.5, wet=.25, filt=True):
        i0 = int(at * SR)
        if i0 < 0 or i0 >= n: return
        e = min(n, i0 + len(x)); y = x[:e - i0] * amp; tgt = deep if filt else dry
        tgt[0, i0:e] += y * math.sqrt(1 - pan); tgt[1, i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
    # 底：海水低鳴＋和弦（D 小調往 D 大調走），每 8 秒換一個
    put(bp(noise(TOT), 60, 500) * .5, 0, .35, .5, .1)
    PROG = [["D3", "A3", "D4", "F4"], ["A#2", "F3", "A#3", "D4"], ["C3", "G3", "C4", "E4"], ["A2", "E3", "A3", "C#4"]]
    BRIGHT = [["D3", "A3", "D4", "F#4", "A4"], ["G2", "D3", "G3", "B3", "D4"], ["A2", "E3", "A3", "C#4", "E4"], ["B2", "F#3", "B3", "D4", "F#4"]]
    for k in range(int(TOT // 8) + 1):
        t = k * 8; L = depth_at(segs, t); ch = (BRIGHT if L >= 6 else PROG)[k % 4]; put(pad(ch, 9.5), t, .14, .5, .5)
    # 每口氣：招牌吸4／吐8＋吐氣時一顆一顆往上的撥弦
    for a, i_, o_ in C["breaths"]:
        put(sig_in(i_), a, .42, .5, .15, False); put(sig_out(o_), a + i_, .42, .5, .15, False)
        L = depth_at(segs, a + i_ + .1)
        for j in range(4): put(pluck(nf(["D5", "F#5" if L >= 5 else "F5", "A5", "D6"][j])), a + i_ + .4 + j * 1.8, .05, .35 + .1 * j, .5)
    for r in C["releases"]: put(thud(), r, .5, .5, .3); put(gurgle(), r + .1, .09, .45, .4)
    if C.get("shadow"): put(_lp(noise(6), 140) * env(6, 2, 2) * 3, C["shadow"], .25, .5, .4)
    if C.get("whale"):
        w = C["whale"]
        for k in range(3): put(whale_song(4.5), w + .5 + k * 5.5, .16, .3 + .2 * k, .7)
    if C.get("surface"):
        s = C["surface"]; put(bp(noise(1.6), 300, 8000) * np.exp(-np.arange(int(1.6 * SR)) / SR / .4).astype(np.float32), s, .4, .5, .4, False)
        for q, nt in enumerate(["D3", "A3", "D4", "F#4", "A4", "D5", "E5"]): put(piano(nf(nt), 5, .9), s + .2 + q * .04, .07, .5, .55, False)
        for k in range(4): put(gull(), s + 1 + k * 2.3, .05, .3 + .15 * k, .4, False)
    # 片尾：溫暖的鋼琴小旋律＋結束和弦
    for k, a, b in segs:
        if k in ('end', 'endS'):
            for j, nt in enumerate(["F#5", "A5", "B5", "A5", "F#5", "E5", "D5", "A4"][: int((b - a) / 1.2)]): put(piano(nf(nt), 1.8, .8), a + .3 + j * 1.2, .06, .45 + .02 * j, .45, False)
        if k == 'logo':
            for q, nt in enumerate(["D2", "D3", "A3", "D4", "F#4", "A4"]): put(piano(nf(nt), 5, .9), a + .1 + q * .03, .07, .5, .55, False)
    # 越深越悶：每 1024 個樣本依深度換低通截止頻率（保留濾波器狀態）
    B = 1024; out = np.zeros_like(deep); zi = [None, None]
    for i0 in range(0, n, B):
        L = depth_at(segs, i0 / SR); fc = min(14000, 380 * 2 ** (L * .62)); b, a = butter(2, fc / (SR / 2))
        for c in range(2):
            if zi[c] is None: zi[c] = np.zeros(max(len(a), len(b)) - 1)
            out[c, i0:i0 + B], zi[c] = lfilter(b, a, deep[c, i0:i0 + B], zi=zi[c])
    mixd = out + dry
    ir_n = int(2.2 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / .7); ir = _lp(ir.astype(np.float32), 5000); ir /= np.sqrt((ir ** 2).sum())
    wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * .3
    t_ = np.arange(n) / SR; fade = np.clip((TOT - t_) / 1.5, 0, 1) * np.minimum(1, t_ / .4)
    st = np.stack([(mixd[0] + wet) * fade, (mixd[1] + np.roll(wet, 500)) * fade], 1); st *= .88 / np.abs(st).max(); st = st[: int(TOT * SR)]
    path = f"{O}/_music-{ver}.wav"
    with wave.open(path, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
    return path

ES = {"q": "¿Te suena? Las metas de ventas te aplastan y los hombros se te suben a las orejas…", "up": "Inhala 4 · sube los hombros hasta las orejas", "down": "Exhala 8 · bájalos despacio",
      "hook": "¿Las metas de ventas te aplastan?", "wide": "8 respiraciones · de vuelta a la superficie · cada vez que bajas los hombros, sueltas una piedra", "in": "Inhala 4 · sube los hombros",
      "out": "Exhala 8 · baja los hombros · suelta «%»", "whale": "Una ballena: sube conmigo", "surf": "Llegamos arriba · 0 m", "free": "A tu ritmo, 3 más (puedes cerrar los ojos)",
      "end": "La próxima vez que las metas se acumulen: ponte de pie · sube los hombros 4 · bájalos 8 · 3 veces"}
ES_LABEL = ["Fecha límite", "Correo", "Avisos", "Pendientes", "Preocupación", "Dinero", "Palabras duras", "Cansancio"]
def ts(x): ms = int(round(x * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
for ver in (sys.argv[1:] or ["short", "main"]):
    music = build(ver); print("♪", music)
    caps = {l: json.load(open(f"{O}/_silent-{ver}-{l}.json"))["CAPS"] for l in ("zh", "en")}
    es = [ES["out"].replace("%", ES_LABEL[int(c[2][3:])]) if c[2].startswith("out") else ES.get(c[2], c[3]) for c in caps["en"]]
    for lang, rows in (("zh-TW", [c[3] for c in caps["zh"]]), ("en", [c[3] for c in caps["en"]]), ("es", es)):
        open(f"{O}/FeelFul-CalmQuest-LV02-2.0-剪紙深海4-8-{NAME[ver]}-{lang}.srt", "w").write("\n".join(f"{k + 1}\n{ts(c[0])} --> {ts(c[1] - .05)}\n{rows[k]}\n" for k, c in enumerate(caps["zh"])))
    for lang, tag in (("zh", "中文"), ("en", "EN")):
        out = f"{O}/FeelFul-CalmQuest-LV02-2.0-剪紙深海4-8-{NAME[ver]}-{tag}-20261128.mp4"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{O}/_silent-{ver}-{lang}.mp4", "-i", music, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", out], check=True)
        print("→", out)
open(f"{O}/YouTube標題說明.md", "w").write("""# CalmQuest LV02 2.0 剪紙深海 吸4吐8 — YouTube 標題說明（2026-11-28，未上傳）

規則：先講觀眾的困擾 → 一個動作（聳肩吸 4、放下吐 8）→ 呼吸法；三語各 ≤100 字；不宣稱療效；不憋氣。上片時間台灣 20:30（UTC 12:30）。原版 LV.2 保留，說明欄互相連結。

## 主片（16:9，約 3 分鐘）
- 中：業績壓得喘不過氣？減壓呼吸 吸4吐8｜聳肩吸氣、放下吐氣 浮上一層海
- EN: Sales Targets Crushing You? 4-8 Breathing | Shrug In, Drop Out, Float Up One Ocean Layer
- ES: ¿Las metas de ventas te aplastan? Respiración 4-8 | Sube los hombros, suéltalos, sube una capa del mar
- 說明（中）：業績壓得喘不過氣、肩膀緊到快聳到耳朵？先做一個動作：吸 4 秒把肩膀聳到耳朵，吐 8 秒慢慢放下來。每放下一次，海底的小章魚 Awaluz7 就放掉一顆壓力石、往上浮一層海，8 口氣浮回日出的海面。不用吐到底，吐不到 8 就吐短一點。下次業績又壓上來：站起來，聳肩吸 4、放下吐 8，做 3 次。留言你放掉了幾顆石頭、從幾分緊降到幾分？

## Short（9:16，40 秒）
- 中：業績壓得喘不過氣？聳肩吸4、放下吐8 #shorts
- EN: Sales targets crushing you? Shrug in 4, drop out 8 #shorts
- ES: ¿Las metas te aplastan? Sube los hombros 4, bájalos 8 #shorts
- 說明：完整 8 口氣在主片（說明欄放主片連結）。
""")
print("→ YouTube標題說明.md")
