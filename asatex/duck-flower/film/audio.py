"""《毒花危機》配樂＋音效＋配音＋逐字倒數混音（全程式合成，無版權素材）→ mix.wav
樂器與音效函式沿用 duck-shark/film/audio.py 的前半段（exec 進來），這裡只排本片的事件。"""
import json, wave
import numpy as np
src = open("../../duck-shark/film/audio.py", encoding="utf-8").read().split("R3 = [")[0]
exec(src)   # 帶進 SR、N、MUS/SFX/VOX、add()、各種樂器、groove()、fadeout()；DUR 依本片 lines.T_END
TL = json.load(open("timeline.json")); meta = json.load(open("vo/meta.json"))
ROUNDS, PH = TL["rounds"], TL["ph"]

# ── 配樂 ──
groove(0, 12.3, 116, [(60, "maj"), (65, "maj"), (67, "maj"), (60, "maj")], 0.8, g=0.45); fadeout(MUS, 12.25, 12.45)
add(MUS, pad([49, 56, 61], 11, a=1, r=1.5), 13.6, 0.5)                                     # 中毒：走音低墊
add(MUS, pad([48, 55, 60, 64, 67], 4, a=0.1, r=1.5), 29.3, 0.45)                            # 英雄進場和弦
groove(31, 45, 112, [(62, "min"), (58, "maj"), (60, "maj"), (57, "maj")], 0.6, g=0.38)
for k in range(10): add(MUS, tom(40) * 0.5, 45.2 + k * 0.98, 0.5)                           # 低脈動等輸入
for i, a in enumerate(ROUNDS):
    base = [57, 59, 60, 62][i]
    add(MUS, pad([base, base + 4, base + 7, base + 11], PH[0] + 0.3, a=PH[0], r=0.3), a, 0.5)          # 吸：漸強
    add(MUS, pad([base - 12, base - 5], PH[1] + 0.2, a=0.1, r=0.3), a + PH[0], 0.3)                     # 停：只剩低音
    add(MUS, pad([base, base + 4, base + 7], PH[2], a=0.2, r=PH[2] * 0.9), a + PH[0] + PH[1], 0.42)     # 吐：慢慢收
    for k in range(6): add(MUS, marimba(base + 24 - [0, 3, 5, 7, 10, 12][k], 1.2), a + PH[0] + PH[1] + k * 0.95, 0.2, pan=0.4 * ((-1) ** k))
groove(67.5, 77.8, 104, [(65, "maj"), (62, "min")], 0.5, drums=False, g=0.35)
groove(95, 105, 120, [(60, "maj"), (67, "maj"), (65, "maj"), (60, "maj")], 0.9, g=0.42)
beat = 60 / 100
for k in range(int(17.5 / beat)):                                                              # 瞄準：緊張低音
    tb = 105 + k * beat; add(MUS, bass(40 + [0, 0, 3, 5][(k // 2) % 4], beat * 0.9), tb, 0.38)
    if k % 2 == 0: add(MUS, tom(41), tb, 0.3)
groove(144, 164.8, 100, [(65, "maj"), (60, "maj"), (62, "min"), (58, "maj")], 0.5, drums=False, g=0.35)
groove(188.3, 196, 132, [(60, "maj"), (65, "maj"), (67, "maj"), (60, "maj")], 1.2, g=0.5)    # 勝利
groove(196, 205, 92, [(65, "maj"), (60, "maj")], 0.5, drums=False, g=0.35)
add(MUS, pad([53, 60, 65, 69], 14, a=2, r=6), 205, 0.38)                                       # 冷卻：柔和長音，之後只剩風
add(MUS, pad([53, 60, 64, 69, 72], 8.5, a=0.6, r=2), 232, 0.45)
for k, m in enumerate([72, 76, 79, 76, 81, 79, 84, 79]): add(MUS, pluck(m, 0.35), 240.6 + k * 0.36, 0.3, pan=0.3 * ((-1) ** k))
fadeout(MUS, 250.2, 250.5)

# ── 音效 ──
for k in range(12): add(SFX, whoosh(0.45, 2000, 8000), 0.2 + k * 0.45, 0.14)                  # 溜冰
for tc in (2.0, 2.9, 3.8): add(SFX, chime([84, 91], 0.05, 0.5), tc, 0.5)                       # 金幣
add(SFX, chime([72, 76, 79, 84], 0.06, 0.8), 6.3, 0.5)                                         # ITEM FOUND
add(SFX, chime([91, 96, 98], 0.08, 0.7), 10.4, 0.35)                                           # 紫花閃
add(SFX, clap() * 1.4, 12.4, 0.8); add(SFX, bloop(70), 12.45, 0.8)                             # NOM!
add(SFX, sweep(84, 50, 1.2, "sq", 0.12), 13.6, 1)                                              # 失真
add(SFX, alarm(2.0), 15.3, 0.55)
for k in range(6): add(SFX, sweep(64, 70, 0.3, "sq", 0.1), 19.4 + k * 0.6, 1)                  # 伺服亂轉
add(SFX, tom(36), 24.1, 0.9); add(SFX, sweep(72, 40, 1.0, "sin", 0.25), 24.2, 1)               # 倒地、斷電
add(SFX, whoosh(1.4, 300, 4000), 27.2, 0.8)
add(SFX, sweep(60, 84, 0.3, "sq", 0.15), 35.0, 1)                                              # 任務視窗
add(SFX, chime([79, 84, 88], 0.07, 0.8), 39.5, 0.5)                                            # 解鎖
for k in range(4): add(SFX, chip(88, 0.1), 40.4 + k * 0.5, 0.25)                               # 標記
for i, a in enumerate(ROUNDS):
    add(SFX, sweep(55, 79, PH[0], "sin", 0.12), a, 1)                                          # 吸：能量上升
    add(SFX, chime([84 + i * 2, 91 + i * 2], 0.05, 0.6), a + PH[0], 0.4)                        # 停：鎖定
    add(SFX, sweep(79, 60, PH[2] * 0.8, "sin", 0.08), a + PH[0] + PH[1], 1)                     # 吐：下行
add(SFX, chime([72, 79, 84], 0.08, 0.8), 67.3, 0.45); add(SFX, sweep(67, 55, 0.5, "sin", 0.2), 68.2, 1)   # 35% 洩氣
add(SFX, chime([79, 83, 86], 0.08, 0.8), 75.6, 0.4)
add(SFX, chime([72, 76, 79, 84, 88, 91], 0.07, 1.2), 90.3, 0.6)                                # 能量滿
for k in range(6): add(SFX, sweep(60, 96, 0.9, "sin", 0.08), 105.6 + k * 1.1, 1)               # 掃描
add(SFX, sweep(72, 40, 0.9, "sin", 0.3), 122.8, 1)                                             # 子彈時間
add(SFX, tom(55) * 0.6, 128.05, 1); add(SFX, chime([88, 95], 0.05, 0.5), 128.1, 0.5)            # 鎖定喀
add(SFX, whoosh(5.5, 300, 5000), 130.1, 0.6); add(SFX, boom()[: int(0.7 * SR)], 130.1, 0.35)    # 發射
add(SFX, chime([76, 79, 84, 88, 91], 0.06, 1.0), 135.6, 0.55)                                  # 命中
for tc in (137.5, 140.1): add(SFX, chime([84, 88], 0.06, 0.5), tc, 0.4)                        # 25% 確認音
add(SFX, chime([72, 77, 81, 84, 89, 93], 0.08, 1.4), 177.3, 0.6)                               # 修復完成
add(SFX, sweep(48, 84, 0.8, "sq", 0.12), 182.3, 1)                                             # 開機
add(SFX, boing(), 191.4, 0.7); add(SFX, chime([79, 84, 88, 91, 96], 0.05, 1.2), 193.2, 0.55)
add(SFX, chime([84, 88, 91], 0.07, 1.0), 199.5, 0.5)
x = np.arange(int(46 * SR)) / SR
add(SFX, bp(noise(46), 300, 2500) * (0.10 + 0.05 * np.sin(2 * np.pi * x / 9)), 205, 0.9, pan=0.2)  # 風
add(SFX, clap() * 1.2, 225.7, 0.8); add(SFX, chime([72, 77, 81, 84, 89], 0.1, 1.5), 226.0, 0.6) # 擊掌、存檔
add(SFX, alarm(0.8), 243.4, 0.4); add(SFX, sweep(55, 62, 0.8, "sq", 0.1), 244.8, 1)            # 秘密警報、轉盆
add(SFX, chime([96, 100, 103], 0.05, 0.8), 249.0, 0.7)                                         # DING
fadeout(SFX, 250.3, 250.5)

# ── 配音＋逐字倒數 ──
vo_on = np.zeros(N)
def place(fn, t, spk):
    with wave.open(fn) as w: a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
    add(VOX, a, t, 0.85 if spk == "sys" else 1.0, pan={"duck": 0.15, "awa": -0.15, "sys": 0}[spk])
    j0, j1 = int((t - 0.1) * SR), int((t + len(a) / SR + 0.2) * SR); vo_on[max(0, j0):min(N, j1)] = 1
for L in TL["lines"]: place(f"vo/{L['id']}.wav", L["t"], L["spk"])
for (t, n) in TL["digits"]: place(f"vo/cd{n}.wav", t, "awa")
k = int(0.15 * SR); duckv = 1 - 0.55 * np.convolve(vo_on, np.ones(k) / k, mode="same")
mix = MUS * duckv[:, None] * 0.8 + SFX * 0.75 + VOX * 1.15
mix /= max(1e-9, np.abs(mix).max() / 0.89)
with wave.open("mix.wav", "w") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mix.wav", round(DUR, 1), "s")
