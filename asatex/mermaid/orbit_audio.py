# 〈美人魚〉180° 繞圈的聲音（2026-11-28）：海浪（看得到浪）＋鏡頭繞過去的一聲風＋停在背面時一聲輕亮音；用法 python3 orbit_audio.py
import numpy as np, wave, subprocess, os
from scipy.signal import butter, lfilter
SR = 48000; T = 5.2; n = int(SR * T); t = np.arange(n) / SR; rng = np.random.default_rng(3)
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
# 海浪：低頻雜訊，兩道浪起伏
waves = bp(rng.standard_normal(n), 120, 1500) * (.5 + .5 * np.sin(2 * np.pi * t / 4.2 - 1) ** 2) * .5 + bp(rng.standard_normal(n), 2000, 7000) * .08 * (np.sin(2 * np.pi * t / 4.2) ** 8)
# 繞圈的風：0.6→4.6 秒，音高跟速度一起升降
u = np.clip((t - .6) / 4, 0, 1); spd = np.sin(np.pi * u); whoosh = bp(rng.standard_normal(n), 400, 4000) * spd ** 1.5 * .35
# 停在背面：一聲亮音
chime = np.zeros(n); i0 = int(4.6 * SR); tt = np.arange(n - i0) / SR
for f in (880, 1318.5, 1760): chime[i0:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 2.2) * .08
mono = waves + whoosh + chime; pan = .5 + .35 * np.sin(np.pi * u)   # 風聲從左掃到右
L = mono * np.sqrt(1 - pan) * 1.2; R = mono * np.sqrt(pan) * 1.2
fade = np.minimum(1, t / .3) * np.clip((T - t) / .5, 0, 1); st = np.stack([L * fade, R * fade], 1); st *= .9 / np.abs(st).max()
O = "/Volumes/Crucial X6/claudecode/2025TRIP/完成檔/mermaid/影片"
with wave.open(f"{O}/_orbit.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
out = f"{O}/FeelFul-美人魚-180度繞圈-20261128.mp4"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{O}/_silent-orbit.mp4", "-i", f"{O}/_orbit.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", out], check=True)
print("→", out)
