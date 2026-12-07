# 纏繞畫呼吸 EP02 聲音：底＝「小星星每小節倒・60 BPM 靜心 lo-fi 拉丁」（完成檔/music/，時間軸已對齊），
# 上面輕輕疊招牌吸／吐聲、筆尖沙沙＋小腳步（動作音）、跳到下一瓣的「啵」。用法：python3 sound_doodle02.py 輸出.wav
import json, os, sys, wave, math, numpy as np
H_ = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H_)
sys.path.insert(0, f"{A}/sound"); from signature import sig_in, sig_out, _lp, SR
JN = sys.argv[2] if len(sys.argv) > 2 else "doodle02"; D = json.load(open(f"{A}/ad/src/levels/{JN}.json")); TOTAL = D["total"]; n = int(TOTAL * SR)
with wave.open(f"{A}/完成檔/music/{D['music']}") as f:
    mus = np.frombuffer(f.readframes(f.getnframes()), np.int16).reshape(-1, 2).astype(np.float32) / 32767
st = np.zeros((n, 2), np.float32); m = min(n, len(mus)); st[:m] = mus[:m]
rng = np.random.default_rng(21)
def put(x, at, amp, pan=0.5):
    i0 = int(at * SR); e = min(n, i0 + len(x)); y = x[:e - i0] * amp; st[i0:e, 0] += y * math.sqrt(1 - pan); st[i0:e, 1] += y * math.sqrt(pan)
def scratch(dur, seed):
    k = int(dur * SR); tt = np.arange(k) / SR; r = np.random.default_rng(seed); nz = r.standard_normal(k).astype(np.float32)
    band = _lp(nz, 5000) - _lp(nz, 1400); wob = 0.65 + 0.35 * np.sin(2 * np.pi * (2.3 + r.random()) * tt)
    x = band * wob * np.minimum(1, tt / 0.1) * np.clip((dur - tt) / 0.2, 0, 1); return (x / (np.abs(x).max() + 1e-9)).astype(np.float32)
def step():
    k = int(0.05 * SR); tt = np.arange(k) / SR; f = rng.uniform(380, 520)
    return (np.sin(2 * np.pi * f * tt * (1 - tt * 4)) * np.exp(-tt / 0.012)).astype(np.float32)
for b in D["breaths"]:
    put(sig_in(b["m"] - b["a"]), b["a"], 0.16); put(sig_out(b["b"] - b["m"]), b["m"], 0.2)
    put(scratch(b["b"] - b["m"] - 0.3, 50 + b["i"]), b["m"] + 0.1, 0.035, 0.45)
    for k in range(int((b["b"] - b["m"]) / 0.36)): put(step(), b["m"] + 0.2 + k * 0.36, 0.014, 0.4 + 0.2 * (k % 2))
    k = int(0.12 * SR); tt = np.arange(k) / SR; put((np.sin(2 * np.pi * (500 + 900 * tt / 0.12) * tt) * np.exp(-tt / 0.04)).astype(np.float32), b["a"] + 0.1, 0.03)
st *= 0.85 / np.abs(st).max()
for a, bb, nm in [(1, D["intro"] - 0.5, "前奏"), (D["breaths"][0]["a"], D["breaths"][0]["m"], "吸"), (D["breaths"][0]["m"], D["breaths"][0]["b"], "吐"), (D["reveal"], D["end"], "揭曉")]:
    s_ = st[int(a * SR):int(bb * SR)]; print(nm, round(20 * math.log10(np.sqrt((s_ ** 2).mean()) + 1e-9), 1), "dB")
with wave.open(sys.argv[1], "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print("→", sys.argv[1])
