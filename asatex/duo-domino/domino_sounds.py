"""折疊機骨牌片的音效（全部程式合成，無版權素材）。
讀 out/meta.json（anim.html 輸出的骨牌倒下時間＋時間軸），寫 out/sfx.wav。
用法（在 asatex/ 執行）：python3 duo-domino/domino_sounds.py
"""
import json
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

SR = 44100
import os, sys
OUTD = sys.argv[1] if len(sys.argv) > 1 else "duo-domino/out"
meta = json.load(open(os.path.join(OUTD, "meta.json")))
T = meta["T"]
DUR = meta["T_END"] + 0.5
mix = np.zeros((int(DUR * SR), 2))
rng = np.random.default_rng(7)


def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= len(mix):
        return
    sig = sig[: len(mix) - i] * gain
    mix[i:i + len(sig), 0] += sig * (1 - max(0, pan))
    mix[i:i + len(sig), 1] += sig * (1 + min(0, pan))


def env(n, a=0.002, d=0.08):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def bandpass(x, lo, hi):
    b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return lfilter(b, a, x)


def click(h):
    """一支折疊機倒下的「喀」：短噪音＋木質敲擊音，越高越低沉。"""
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    f = 1900 / (h ** 0.6)
    tone = np.sin(2 * np.pi * f * t) * env(n, 0.001, 0.025) + 0.5 * np.sin(2 * np.pi * f * 1.52 * t) * env(n, 0.001, 0.015)
    noise = bandpass(rng.standard_normal(n), 1500, 7000) * env(n, 0.0005, 0.008)
    return 0.55 * tone + 0.35 * noise


def thump():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * (90 * np.exp(-t * 9) + 45) * t) * env(n, 0.002, 0.12)


def whoosh(d):
    n = int(d * SR)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    for k in range(8):   # 頻帶往上掃
        s, e = k * n // 8, (k + 1) * n // 8
        out[s:e] = bandpass(x[s:e], 300 + k * 350, 900 + k * 700)
    shape = np.sin(np.pi * np.arange(n) / n) ** 2
    return out * shape


def bell(freqs, d=1.6, step=0.12):
    n = int((d + step * len(freqs)) * SR)
    out = np.zeros(n)
    for k, f in enumerate(freqs):
        m = int(d * SR)
        t = np.arange(m) / SR
        tone = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t)) * env(m, 0.003, 0.5)
        s = int(k * step * SR)
        out[s:s + m] += tone
    return out


def heartbeat(d):
    n = int(d * SR)
    out = np.zeros(n)
    for beat in np.arange(0.2, d, 0.9):
        for off, g in ((0, 1.0), (0.22, 0.7)):
            m = int(0.18 * SR)
            t = np.arange(m) / SR
            s = int((beat + off) * SR)
            if s + m < n:
                out[s:s + m] += g * np.sin(2 * np.pi * 55 * t) * env(m, 0.004, 0.06)
    return out


def pad(d):
    """很輕的底樂：F 大調和弦慢慢呼吸。"""
    n = int(d * SR)
    t = np.arange(n) / SR
    chord = [174.6, 220.0, 261.6, 349.2]
    x = sum(np.sin(2 * np.pi * f * t + i) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t + i)) for i, f in enumerate(chord))
    return x * np.minimum(1, t / 2) * np.minimum(1, (d - t) / 2)


# 底樂
add(pad(DUR), 0, 0.022)
# 踢
add(thump(), T["kick"], 0.9)
# 骨牌喀喀聲（左右聲道隨機一點，吐氣段很密）
for ft in meta["fallTimes"]:
    add(click(ft["h"]), ft["t"] + 0.05, 0.42 * rng.uniform(0.8, 1.1), pan=rng.uniform(-0.4, 0.4))
    add(click(ft["h"] * 1.05), ft["t"] + 0.13, 0.18, pan=rng.uniform(-0.4, 0.4))   # 撞到下一支的第二聲
# 翻身
add(whoosh(T["flipB"] - T["flipA"]), T["flipA"], 0.25)
add(whoosh(T["jumpB"] - T["jumpA"]), T["jumpA"], 0.25)
# 呼吸提示：吸上行、停單音、吐下行
add(bell([523.3, 659.3, 784.0]), T["inA"], 0.16)
add(bell([784.0]), T["holdA"], 0.14)
add(heartbeat(4.0), T["holdA"], 0.35)
add(bell([784.0, 659.3, 523.3]), T["outA"], 0.16)
# 落地「登登！」
add(bell([523.3, 784.0], d=1.2, step=0.16), T["jumpB"], 0.22)
add(thump(), T["jumpB"], 0.5)
# 結尾換你了：吸、吐
add(bell([523.3, 659.3, 784.0]), T["youA"], 0.16)
add(bell([784.0, 659.3, 523.3]), T["youIn"], 0.16)
# 片尾品牌：明亮和弦
if "brandA" in T:
    add(bell([523.3, 659.3, 784.0, 1046.5], d=2.2, step=0.05), T["brandA"], 0.2)

peak = np.abs(mix).max()
mix = mix / peak * 0.89 if peak > 0 else mix
wavfile.write(os.path.join(OUTD, "sfx.wav"), SR, (mix * 32767).astype(np.int16))
print(f"ok sfx.wav {DUR:.1f}s clicks={len(meta['fallTimes'])} peak_before_norm={peak:.2f}")
