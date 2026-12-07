"""Synthesize 10s of 熱帶時差 chorus: reggaeton dembow at 98 BPM, Am-F-C-G."""
import sys
import numpy as np
import wave

SR = 44100
DUR = 10.0
BPM = 98
BEAT = 60 / BPM
BAR = 4 * BEAT
S16 = BEAT / 4
DROP = BAR  # drums enter at bar 2
STOP = 15 * BEAT  # beat 4 of bar 4: everything stops (checklist #3 Pause)
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N)
R = np.zeros(N)


def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * gain * l
    R[i:i + len(sig)] += sig * gain * r


def tt(d):
    return np.arange(int(d * SR)) / SR


def midi_hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


# ---------- drums ----------
def kick():
    t = tt(0.45)
    f = 45 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) + 0.3 * np.sin(ph) * np.exp(-t * 40)


def snare():
    t = tt(0.22)
    n = rng.standard_normal(len(t))
    n = n - lowpass(n, 1800)
    return 0.7 * n * np.exp(-t * 22) + 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)


def hat(open_=False):
    t = tt(0.25 if open_ else 0.05)
    n = rng.standard_normal(len(t))
    n = np.diff(np.diff(n, prepend=0), prepend=0)
    return n * np.exp(-t * (14 if open_ else 90)) * 0.25


K, S, H, HO = kick(), snare(), hat(), hat(True)
kick_times = []
for bar in range(5):
    for s in range(16):
        t0 = bar * BAR + s * S16
        if t0 >= STOP:
            break
        # hats on 8ths everywhere (quiet in intro)
        if s % 2 == 0:
            add(H, t0, 0.55 if t0 >= DROP else 0.3, pan=0.3 if s % 4 else -0.2)
        if t0 < DROP:
            continue
        if s % 4 == 0:
            add(K, t0, 0.95)
            kick_times.append(t0)
        if s in (3, 6, 11, 14):  # dembow
            add(S, t0, 0.55, pan=-0.05)
        if s == 14:
            add(HO, t0 + S16, 0.35, pan=0.4)

# ---------- chords (pad) with sidechain pumping ----------
CHORDS = [  # Am F C G (chorus), voicings
    [57, 60, 64, 71], [53, 57, 60, 64], [55, 60, 64, 67],
    [55, 59, 62, 67],  # G：G3 B3 D4 G4（原本寫 66 - 4 = 62，D 重複、少了上面的 G）
]
ROOTS = [45, 41, 48, 43]
pad = np.zeros(N)
t_all = np.arange(N) / SR
for bar, notes in enumerate(CHORDS):
    t0 = bar * BAR - (BEAT / 2 if bar > 0 else 0)  # anticipation on chord change
    d = BAR + 0.4
    t = tt(d)
    sig = np.zeros(len(t))
    for m in notes:
        for det in (-0.12, 0.0, 0.11):
            f = midi_hz(m + det)
            sig += 2 * ((t * f) % 1) - 1  # saw
    env = np.minimum(1, t / 0.08) * np.minimum(1, np.maximum(0, (d - t) / 0.35))
    sig = lowpass(sig * env, 1400 if bar else 900) * 0.07
    i = int(max(t0, 0) * SR)
    seg = sig[: N - i]
    pad[i:i + len(seg)] += seg
duck = np.ones(N)
for kt in kick_times:
    i = int(kt * SR)
    t = tt(BEAT)
    shape = 1 - 0.65 * np.exp(-t * 9)
    seg = shape[: N - i]
    duck[i:i + len(seg)] = np.minimum(duck[i:i + len(seg)], seg)
pad *= duck
pad[int(STOP * SR):] *= np.exp(-np.arange(N - int(STOP * SR)) / SR * 12)
L += pad * 0.9
R += np.roll(pad, 300) * 0.9  # width

# ---------- bass 3-3-2 ----------
for bar in range(1, 4):
    root = ROOTS[bar] - 12
    for s16, d16 in ((0, 5), (6, 5), (12, 3)):
        t0 = bar * BAR + s16 * S16
        if t0 >= STOP:
            continue
        t = tt(d16 * S16)
        f = midi_hz(root)
        sig = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
        sig *= np.minimum(1, t / 0.005) * np.exp(-t * 2.5) * np.minimum(1, (t[-1] - t) / 0.02)
        add(np.tanh(sig * 1.6) * 0.55, t0)

# ---------- marimba hook: 跟我跳 跳進熱帶時差 / Oh-eh-oh 時差 ----------
MEL = [  # (beat from start, midi, beats)
    (4.0, 69, .5), (4.5, 72, .5), (5.0, 76, 1.2),
    (6.5, 76, .5), (7.0, 74, .5), (7.5, 72, .5),
    (8.0, 74, .5), (8.5, 76, .5), (9.5, 69, 1.4),
    (12.0, 76, .5), (12.5, 79, .5), (13.0, 76, .8),
    (14.0, 74, .5), (14.5, 72, .45),
]
for b, m, d in MEL:
    t = tt(d * BEAT + 0.6)
    f = midi_hz(m)
    sig = (np.sin(2 * np.pi * f * t) * np.exp(-t * 5)
           + 0.35 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 18)
           + 0.15 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 40))
    add(sig * 0.32, b * BEAT, pan=0.15)
    # ping-pong echo on the dotted 8th (checklist #23)
    add(sig * 0.12, b * BEAT + 0.75 * BEAT, pan=-0.7)
    add(sig * 0.06, b * BEAT + 1.5 * BEAT, pan=0.7)

# ---------- riser into the drop + ending bell ----------
t = tt(DROP)
noise = rng.standard_normal(len(t))
rise = (noise - lowpass(noise, 200 + 6000 * (t[-1] / DROP))) * (t / DROP) ** 2.2 * 0.18
add(rise, 0, 1.0)
t = tt(DUR - STOP)
bell = sum(np.sin(2 * np.pi * midi_hz(81) * k * t) * np.exp(-t * (2 + k)) / k for k in (1, 2.76, 5.4))
add(bell * 0.25, STOP, pan=0.0)
sub = np.sin(2 * np.pi * 55 * t) * np.exp(-t * 3) * 0.5
add(sub, STOP)

# ---------- simple reverb ----------
ir_t = tt(1.1)
ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 5)
ir[0] = 0


def conv(x):
    n = len(x) + len(ir)
    y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[: len(x)]
    return y


L = L + conv(L) * 0.035
R = R + conv(R) * 0.035  # 原本這行多算一個「反轉再乘 0」的殘響，沒作用，已刪

mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) / 0.89
fade = np.minimum(1, (DUR - np.arange(N) / SR) / 0.05)[:, None]
mix *= fade
pcm = (mix * 32767).astype(np.int16)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("ok", sys.argv[1])
