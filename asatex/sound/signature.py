# FeelFul 招牌呼吸聲（11/13 定稿 v1）：全頻道每支片的吸氣／吐氣都用這兩個聲音，只隨秒數伸縮、音色不變。
#   吸＝往上升的氣流（高頻慢慢打開）＋一顆往上滑的玻璃音（G5→D6）
#   吐＝一聲溫暖的低音碗（C3，泛音 2.76×、5.4×）＋往下落的氣流
# 用法：from signature import sig_in, sig_out → numpy float32 單聲道 44.1k，峰值 1；自己乘音量。
#       python3 signature.py → 輸出試聽檔 ad/public/feelful/sig_in.wav（4 秒）、sig_out.wav（8 秒）
import math, numpy as np
from scipy.signal import lfilter
SR = 44100
def _lp(x, fc):
    a = math.exp(-2 * math.pi * fc / SR)
    for _ in range(2): x = lfilter([1 - a], [1, -a], x)
    return x
def _ease(u): return 0.5 - 0.5 * np.cos(np.pi * np.clip(u, 0, 1))
def _noise(n, seed): return np.random.default_rng(seed).standard_normal(n).astype(np.float32)
def sig_in(dur, seed=7):
    n = int((dur + 0.6) * SR); tt = np.arange(n) / SR; u = tt / dur
    lo = _lp(_noise(n, seed), 700); hi = _lp(_noise(n, seed + 1), 2600) - _lp(_noise(n, seed + 1), 900)
    lo /= np.abs(lo).max(); hi /= np.abs(hi).max()
    env = np.where(u <= 1, _ease(u) ** 1.3, 1 - _ease((tt - dur) / 0.5))
    air = (lo * (1 - 0.7 * _ease(u)) + hi * _ease(u)) * env
    f = 784 * 2 ** (7 / 12 * _ease(u))  # G5 → D6
    glass = np.sin(2 * np.pi * np.cumsum(f) / SR) * env * 0.18 * (1 + 0.15 * np.sin(2 * np.pi * 5 * tt))
    x = air * 0.8 + glass
    return (x / np.abs(x).max()).astype(np.float32)
def sig_out(dur, seed=11):
    n = int((dur + 2.5) * SR); tt = np.arange(n) / SR; u = tt / dur
    f0 = 130.81
    dec = max(1.5, dur * 0.7)
    bowl = (np.sin(2 * np.pi * f0 * tt) + 0.35 * np.sin(2 * np.pi * f0 * 2.76 * tt) * np.exp(-tt / (dec * 0.4)) + 0.12 * np.sin(2 * np.pi * f0 * 5.4 * tt) * np.exp(-tt / (dec * 0.2))) * np.exp(-tt / dec)
    bowl *= np.minimum(1, tt / 0.03) * (1 + 0.06 * np.sin(2 * np.pi * 4.2 * tt))
    hi = _lp(_noise(n, seed), 1800) - _lp(_noise(n, seed), 600); lo = _lp(_noise(n, seed + 1), 450)
    hi /= np.abs(hi).max(); lo /= np.abs(lo).max()
    env = np.where(u <= 1, np.minimum(1, tt / 0.25) * (1 - 0.6 * _ease(u)), (0.4) * (1 - _ease((tt - dur) / 0.6)))
    env = np.clip(env, 0, None)
    air = (hi * (1 - _ease(u)) + lo * _ease(u)) * env
    x = bowl * 0.7 + air * 0.45
    return (x / np.abs(x).max()).astype(np.float32)
if __name__ == "__main__":
    import os, wave
    A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for name, x in (("sig_in", sig_in(4)), ("sig_out", sig_out(8))):
        p = f"{A}/ad/public/feelful/{name}.wav"
        with wave.open(p, "wb") as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 0.8 * 32767).astype(np.int16).tobytes())
        print("→", p, f"{len(x) / SR:.1f}s")
