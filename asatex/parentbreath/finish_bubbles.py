# 親子呼吸小招 EP01〈吹泡泡〉配樂＋收尾（2026-11-28）：讀 _cues.json（渲染時存的時間點）→ _music.wav → 中英 mp4（-16 LUFS）＋三語 SRT＋YouTube 標題說明
# 前置：node ~/.cache/crucible/pbvrender.mjs zh；… en
import os, sys, json, math, wave, subprocess, numpy as np
from scipy.signal import fftconvolve
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, f"{A}/music"); sys.path.insert(0, f"{A}/sound")
from roam_taipei_bookends_music import piano, glass, nf, _lp, rng, SR
from signature import sig_in, sig_out
O = os.path.normpath(f"{A}/../完成檔/parentbreath/影片"); C = json.load(open(f"{O}/_cues.json")); cues = C["cues"]
TOT = 30.0; n = int((TOT + 2) * SR); L = np.zeros(n, np.float32); R = np.zeros(n, np.float32); V = np.zeros(n, np.float32)
def put(x, at, amp, pan=.5, wet=.25):
    i0 = int(at * SR)
    if i0 < 0 or i0 >= n: return
    e = min(n, i0 + len(x)); y = x[:e - i0] * amp; L[i0:e] += y * math.sqrt(1 - pan); R[i0:e] += y * math.sqrt(pan); V[i0:e] += y * wet
def popfx():
    d = .07; t = np.arange(int(d * SR)) / SR; f = 1800 - 9000 * t; return ((np.sin(2 * np.pi * np.cumsum(f) / SR) * .6 + rng.standard_normal(len(t)) * .3) * np.exp(-t * 60)).astype(np.float32)
def boing(f0):
    d = .5; t = np.arange(int(d * SR)) / SR; f = f0 * (1 + .25 * np.exp(-t * 8)); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5)).astype(np.float32)
# 音樂盒旋律（F 大調，75 BPM，八分音符）：整支輕輕走，吸吐時更安靜
MEL = ["C6", "A5", "F5", "A5", "G5", "E5", "C5", "E5", "F5", "A5", "C6", "A5", "G5", "F5", "E5", "G5"]
BASS = ["F3", "C3", "D3", "A2"]
beat = 60 / 75
for i in range(int(TOT / (beat / 2))):
    t = i * beat / 2
    calm = .55 if cues["inhale"][0] <= t < cues["exhale2"][1] else 1
    put(glass(nf(MEL[i % 16]), 1.2), t, .05 * calm, .35 + .3 * ((i % 4) / 3), .5)
    if i % 4 == 0: put(piano(nf(BASS[(i // 8) % 4]), 2.2, .6), t, .07 * calm, .5, .4)
# 小孩彈跳（0–3.2）：輕輕的 boing
for k in range(6): put(boing(320 + 40 * (k % 2)), .3 + k * .57, .08, .45 + .1 * (k % 2), .2)
# 吹太快：一串啵
for t in cues["pops"]: put(popfx(), t, .22, .5 + .3 * (rng.random() - .5), .15)
# 吸 4、吐 6（招牌呼吸聲）＋大泡泡冒出的亮音
put(sig_in(4), cues["inhale"][0], .45, .5, .2); put(sig_out(6), cues["exhale"][0], .45, .5, .2)
for i in range(7): put(glass(nf(["F6", "A6", "C7", "A6", "G6", "C7", "F7"][i]), 1.6), 15.4 + i * 5.4 / 7, .045, .55, .6)
put(sig_out(4), cues["exhale2"][0], .32, .45, .2); put(sig_out(4), cues["exhale2"][0] + .3, .22, .6, .2)
# 片尾和弦
for q, s in enumerate(["F3", "C4", "F4", "A4", "C5", "F5"]): put(piano(nf(s), 3.5, .8), 26.1 + q * .04, .06, .5, .5)
ir_n = int(1.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / .5); ir = _lp(ir.astype(np.float32), 6000); ir /= np.sqrt((ir ** 2).sum())
wet = fftconvolve(V, ir.astype(np.float32))[:n].astype(np.float32) * .3
t_ = np.arange(n) / SR; fade = np.clip((TOT - t_) / 1.0, 0, 1) * np.minimum(1, t_ / .2)
st = np.stack([(L + wet) * fade, (R + np.roll(wet, 400)) * fade], 1); st *= .88 / np.abs(st).max(); st = st[: int(TOT * SR)]
with wave.open(f"{O}/_music.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
# 三語 SRT（字幕＝畫面字卡）
ES = ["¿Tu hijo salta sin parar antes de dormir? Decirle «cálmate» no funciona", "No le digas «cálmate»: compitan soplando burbujas", "Soplar muy rápido: las burbujas revientan. Los niños lo entienden solos",
      "Primero inhala 4 segundos: la barriga se llena", "Exhala despacio: más burbujas y más grandes", "Ve tú despacio primero: tu hijo te seguirá", "Pruébalo 3 veces esta noche. Comenta: ¿edad de tu hijo? ¿la burbuja más grande?"]
EN = ["Kids bouncing at bedtime? \"Calm down\" doesn't work", "Don't say \"calm down\" — race them blowing bubbles", "Blow too fast: they pop. Kids figure it out themselves",
      "Breathe in for 4 — fill the belly", "Breathe out slowly — more bubbles, bigger bubbles", "You go slow first — your child will follow you", "Try it 3 times tonight. Comment: kid's age? Biggest bubble?"]
def ts(x): ms = int(round(x * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
caps = C["caps"]
for lang, rows in (("zh-TW", [c[2] for c in caps]), ("en", EN), ("es", ES)):
    open(f"{O}/FeelFul-親子呼吸小招-EP01-吹泡泡-{lang}.srt", "w").write("\n".join(f"{k + 1}\n{ts(c[0])} --> {ts(c[1] - .05)}\n{rows[k]}\n" for k, c in enumerate(caps)))
for lang, tag in (("zh", "中文"), ("en", "EN")):
    out = f"{O}/FeelFul-親子呼吸小招-EP01-吹泡泡-{tag}-20261128.mp4"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{O}/_silent-{lang}.mp4", "-i", f"{O}/_music.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", out], check=True)
    print("→", out)
open(f"{O}/YouTube標題說明.md", "w").write("""# 親子呼吸小招 EP01 吹泡泡 — YouTube 標題說明（2026-11-28，未上傳）

規則：先講困擾 → 用途呼吸＋呼吸法＋情境；三語各 ≤100 字；不宣稱療效；不叫小孩憋氣。上片時間台灣 20:30（UTC 12:30）。

## 中文
- 標題：小孩睡前靜不下來？親子呼吸 吸4吐6｜跟孩子比賽吹泡泡 #shorts
- 說明：不要叫他冷靜，跟他比賽吹泡泡。吹太快泡泡會破，慢慢吐氣泡泡又多又大——小孩自己吹一次就懂。先吸氣 4 秒、再慢慢吐 6 秒，大人先慢下來，孩子會跟著你。今晚試三次就好；留言告訴我孩子幾歲、最大的泡泡多大？（泡泡水不要喝，吹完洗手）

## English
- Title: Kids Won't Settle at Bedtime? 4-6 Breathing Trick | Race Them Blowing Bubbles #shorts
- Description: Don't say "calm down" — race them blowing bubbles. Blow too fast and they pop; breathe out slowly and you get more, bigger bubbles. In for 4, slowly out for 6. Go slow first and your child will follow. Try it 3 times tonight, then tell me your kid's age and how big the biggest bubble got. (Don't drink the bubble solution; wash hands after.)

## Español
- Título: ¿Tu hijo no se calma antes de dormir? Respiración 4-6 | Compitan soplando burbujas #shorts
- Descripción: No le digas «cálmate»: compitan soplando burbujas. Si soplas rápido revientan; si exhalas despacio salen más y más grandes. Inhala 4, exhala despacio 6. Ve tú despacio primero y tu hijo te seguirá. Pruébalo 3 veces esta noche y cuéntame la edad de tu hijo y qué tan grande fue la burbuja.
""")
print("→ YouTube標題說明.md")
