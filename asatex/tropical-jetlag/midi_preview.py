"""把 MIDI 骨架讀回來、用 numpy 簡單合成成 WAV 試聽（順便驗證 .mid 結構）。用法：python3 midi_preview.py in.mid out.wav"""
import struct, sys, wave
import numpy as np
raw = open(sys.argv[1], 'rb').read()
assert raw[:4] == b'MThd'
fmt, ntrk, tpb = struct.unpack('>HHH', raw[8:14])
pos, notes, tempo = 14, [], 60 / 98
for _ in range(ntrk):
    assert raw[pos:pos + 4] == b'MTrk'
    ln = struct.unpack('>I', raw[pos + 4:pos + 8])[0]; p, end, t, on, run = pos + 8, pos + 8 + ln, 0, {}, 0
    eot = False
    while p < end:
        d = 0
        while True:
            b = raw[p]; p += 1; d = (d << 7) | (b & 0x7F)
            if b < 0x80: break
        t += d; st = raw[p]
        if st == 0xFF:
            typ = raw[p + 1]; p += 2; l = 0
            while True:
                b = raw[p]; p += 1; l = (l << 7) | (b & 0x7F)
                if b < 0x80: break
            if typ == 0x2F: eot = True
            p += l; continue
        p += 1; hi, ch = st & 0xF0, st & 0x0F
        if hi == 0xC0: p += 1; continue
        k, v = raw[p], raw[p + 1]; p += 2
        if hi == 0x90 and v: on[(ch, k)] = (t, v)
        elif hi in (0x80, 0x90) and (ch, k) in on:
            t0, v0 = on.pop((ch, k)); notes.append((ch, k, t0, t, v0))
    assert eot and not on, 'track not closed cleanly'
    pos = end
SR = 32000; spt = tempo / tpb
N = int((max(n[3] for n in notes) * spt + 1) * SR); L = np.zeros(N)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
for ch, k, t0, t1, v in notes:
    i = int(t0 * spt * SR); d = max(int((t1 - t0) * spt * SR), 1); tt = np.arange(d + int(0.05 * SR)) / SR; a = v / 127
    if ch == 9:
        if k == 36: s = np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-tt * 28)) / SR) * np.exp(-tt * 8)
        elif k == 38: s = np.random.default_rng(k).standard_normal(len(tt)) * np.exp(-tt * 25) * 0.5
        else: s = np.random.default_rng(k).standard_normal(len(tt)) * np.exp(-tt * (80 if k == 42 else 15)) * 0.12
    else:
        f = hz(k); env = np.minimum(1, tt / 0.01) * np.minimum(1, np.maximum(0, (d / SR + 0.05 - tt) / 0.05))
        if ch == 0: s = (2 * ((tt * f) % 1) - 1) * 0.06 * env
        elif ch == 1: s = np.tanh(np.sin(2 * np.pi * f * tt) * 1.5) * 0.4 * env
        elif ch == 2: s = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 6) * 0.25 * env
        else: s = (2 * ((tt * f) % 1) - 1) * 0.08 * env
    s = s * a; L[i:i + len(s)] += s[:N - i]
L /= np.abs(L).max() / 0.9
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((L * 32767).astype(np.int16).tobytes())
print(f'{ntrk} tracks, {len(notes)} notes, {N / SR:.1f}s → {sys.argv[2]}')
