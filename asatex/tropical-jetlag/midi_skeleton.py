"""《熱帶時差》MIDI 骨架：照 熱帶時差_和弦譜.md 產生 2:40 的編曲骨架（不含主唱旋律）。

用法：python3 midi_skeleton.py 熱帶時差_骨架.mid
拖進 GarageBand／Logic 就能聽，每個軌道可以自己換音色。

軌道：0 段落標記＋拍號＋調號＋歌詞 / 1 Pad / 2 貝斯 3-3-2 / 3 單音 Riff（主歌1木琴→主歌2尼龍吉他）/ 4 銅管短音（最後副歌）/ 5 鼓 Dembow（ch10）
規則：Pad 只在副歌、Post-Chorus、Bridge、Outro（第 21 條：主歌給主唱空間）；和弦提前半拍換（第 8 條，停頓後那一小節除外）；
      Pre-Chorus 第 4 拍全停、B♭maj7 那小節只打一下就全停（第 3、16 條）；Outro 最後一拍全停。
"""
import struct
import sys

TPB = 480            # ticks per beat
BPM = 98
S16 = TPB // 4

# ---------- 和弦表：Pad 音（MIDI）、貝斯根音 ----------
CH = {
    'Am9': ([57, 60, 64, 67, 71], 45), 'Am': ([57, 60, 64], 45), 'Am/C': ([57, 60, 64], 48),
    'Fmaj7': ([53, 57, 60, 64], 41), 'F': ([53, 57, 60], 41), 'Fmaj7#11': ([53, 57, 59, 64], 41),
    'C': ([55, 60, 64, 67], 48), 'C/E': ([52, 55, 60, 64], 40),
    'G': ([55, 59, 62, 67], 43), 'Gsus4': ([55, 60, 62, 67], 43),
    'Dm9': ([50, 53, 57, 60, 64], 50), 'Dm7': ([50, 53, 57, 60], 50),
    'E7(b9)': ([52, 56, 59, 62, 65], 40), 'E7sus4': ([52, 57, 59, 62], 40), 'E7': ([52, 56, 59, 62], 40),
    'Em7': ([52, 55, 59, 62], 40), 'Bbmaj7': ([58, 62, 65, 69], 46),
    'F#7sus4': ([54, 59, 61, 64], 42), 'F#7': ([54, 58, 61, 64], 42),
    'Bm': ([59, 62, 66], 47), 'Bm9': ([59, 62, 66, 69, 73], 47), 'D': ([57, 62, 66], 50), 'A': ([57, 61, 64], 45),
}

# ---------- 段落：每小節 = (和弦清單[(名稱, 拍數)], 拍數) ----------
def bars(*names):
    out = []
    for n in names:
        if isinstance(n, tuple):          # 一小節兩個和弦，各 2 拍
            out.append(([(n[0], 2), (n[1], 2)], 4))
        else:
            out.append(([(n, 4)], 4))
    return out

VERSE = bars('Am9', 'Fmaj7', 'C', 'G', 'Am9', 'Fmaj7', 'C/E', ('Gsus4', 'G'))
PRE = bars('Dm9', 'E7(b9)')
CHORUS = bars('Am', 'F', 'C', 'G', 'Am', 'F', 'Dm7', ('E7sus4', 'E7'))
POST = bars('Am9', 'F', 'C', 'G')
BRIDGE = bars('Fmaj7#11', 'Em7', 'Dm9', 'Am/C', 'Fmaj7#11', 'Em7') + [([('Bbmaj7', 2)], 2)] + bars(('F#7sus4', 'F#7'))
FINAL = bars('Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em7', ('F#7sus4', 'F#7'))
OUTRO = bars('Bm9', 'G', 'D', 'A')

# (名稱, 小節, pad?, riff 音色, 鼓型, 歌詞[每兩小節一句])
SECTIONS = [
    ('Intro', bars('Am9', 'Fmaj7'), True, None, 'hats', ['（人聲切片）Oh-eh-oh… 時差…']),
    ('Verse 1', VERSE, False, 12, 'dembow', ['夏夜的風 吹進了巷口', '霓虹在閃 像你的眼眸', '鼓點一下 一下敲我胸口', '別說太晚 這城市還沒睡透']),
    ('Pre-Chorus', PRE, False, 12, 'dembow', ['靠近一點 再近一點']),
    ('Chorus', CHORUS, True, 12, 'dembow', ['跟我跳 跳進熱帶時差', '你的心 跳得比我慢一下', '月光灑 落在你的頭髮', '今晚就 別急著回家']),
    ('Post-Chorus', POST, True, 12, 'dembow', ['Oh-eh-oh 時差、時差', 'Oh-eh-oh 慢一下']),
    ('Verse 2', VERSE, False, 24, 'dembow', ['你說你怕 跳錯了節奏', '我說別怕 牽著我的手', '汗水滑過 你的嘴角 溫柔', '這一秒鐘 我們都不回頭']),
    ('Pre-Chorus', PRE, False, 24, 'dembow', ['靠近一點 再近一點']),
    ('Chorus', CHORUS, True, 24, 'dembow', ['跟我跳 跳進熱帶時差', '你的心 跳得比我慢一下', '月光灑 落在你的頭髮', '今晚就 別急著回家']),
    ('Post-Chorus', POST, True, 24, 'dembow', ['Oh-eh-oh 時差、時差', 'Oh-eh-oh 慢一下']),
    ('Bridge (half-time)', BRIDGE, True, None, 'half', ['如果時間 能夠停擺', '我想留在 這個節拍', '（和聲）Oh… 停擺… 節拍…', '等一下——', '你聽 心跳 是不是 一樣快']),
    ('Final Chorus (Bm)', FINAL, True, 24, 'dembow', ['跟我跳 跳進熱帶時差', '你的心 跳得比我慢一下', '月光灑 落在你的頭髮', '今晚就 別急著回家']),
    ('Outro', OUTRO, True, 24, 'dembow', ['Oh-eh-oh 時差…（最後一拍全停，清唱「時差」）']),
]

# ---------- 事件收集 ----------
tracks = {k: [] for k in ('meta', 'pad', 'bass', 'riff', 'brass', 'drums')}
CHAN = {'pad': 0, 'bass': 1, 'riff': 2, 'brass': 3, 'drums': 9}


def note(trk, t, dur, pitch, vel, stop_at=None):
    if stop_at is not None:
        if t >= stop_at:
            return
        dur = min(dur, stop_at - t)
    if dur <= 0:
        return
    c = CHAN[trk]
    tracks[trk].append((t, 1, bytes([0x90 | c, pitch, vel])))
    tracks[trk].append((t + dur, 0, bytes([0x80 | c, pitch, 0])))


def meta(t, typ, data):
    tracks['meta'].append((t, 2, bytes([0xFF, typ]) + vlq(len(data)) + data))


def vlq(n):
    out = [n & 0x7F]
    n >>= 7
    while n:
        out.append((n & 0x7F) | 0x80)
        n >>= 7
    return bytes(reversed(out))


def prog(trk, t, p):
    tracks[trk].append((t, 0, bytes([0xC0 | CHAN[trk], p])))


meta(0, 0x51, (60_000_000 // BPM).to_bytes(3, 'big'))
meta(0, 0x03, '熱帶時差 骨架'.encode())
prog('pad', 0, 89)      # Warm Pad
prog('bass', 0, 38)     # Synth Bass 1
prog('riff', 0, 12)     # Marimba
prog('brass', 0, 61)    # Brass Section

t = 0
cur_ts = None
cur_key = None
riff_prog = 12
prev_stopped = True     # 開頭和停頓後不搶拍
section_times = []
for name, blist, pad_on, rprog, drum, lyrics in SECTIONS:
    section_times.append((name, t))
    meta(t, 0x06, name.encode())
    key = (2, 1) if 'Bm' in name or name == 'Outro' else (0, 1)
    if key != cur_key:
        meta(t, 0x59, bytes([key[0] & 0xFF, key[1]]))
        cur_key = key
    if rprog is not None and rprog != riff_prog:
        prog('riff', t, rprog)
        riff_prog = rprog
    for bi, (chords, beats) in enumerate(blist):
        if (beats, 4) != cur_ts:
            meta(t, 0x58, bytes([beats, 2, 24, 8]))
            cur_ts = (beats, 4)
        if bi % 2 == 0 and bi // 2 < len(lyrics):
            meta(t, 0x05, lyrics[bi // 2].encode())
        bar_len = beats * TPB
        last_bar = bi == len(blist) - 1
        # 停頓：Pre-Chorus 第 2 小節第 4 拍、B♭maj7 小節（只打第一下）、Outro 最後一拍
        stop_at = None
        if name.startswith('Pre') and last_bar:
            stop_at = t + 3 * TPB
        if chords[0][0] == 'Bbmaj7':
            stop_at = t + TPB // 2
        if name == 'Outro' and last_bar:
            stop_at = t + 3 * TPB
        ct = t
        for ci, (cname, cbeats) in enumerate(chords):
            pitches, root = CH[cname]
            if name.startswith('Final') or name == 'Outro':
                pass  # 和弦表已直接寫 Bm 調的和弦，不另外移調
            start = ct - (TPB // 2 if ci == 0 and not prev_stopped else 0)  # 提前半拍換和弦
            dur = ct + cbeats * TPB - start
            if pad_on:
                for p in pitches:
                    note('pad', start, dur - 10, p, 62, stop_at)
            ct += cbeats * TPB
        prev_stopped = stop_at is not None and stop_at < t + bar_len
        # 貝斯 3-3-2（第 0、6、12 個十六分音符），跟著當下的和弦根音
        if drum != 'hats':
            hits = ((0, 5), (6, 5), (12, 3)) if drum != 'half' else ((0, 7), (8, 7))
            for s16, d16 in hits:
                if s16 * S16 >= bar_len:
                    continue
                pos = s16 * S16
                acc = 0
                for cname, cbeats in chords:
                    if pos < acc + cbeats * TPB:
                        break
                    acc += cbeats * TPB
                note('bass', t + pos, d16 * S16 - 20, CH[cname][1] - 12, 100, stop_at)
        # 單音 Riff：和弦音 3-3-2 分解
        if rprog is not None:
            for k, s16 in enumerate((0, 3, 6, 10, 12)):
                pos = s16 * S16
                if pos >= bar_len:
                    continue
                acc = 0
                for cname, cbeats in chords:
                    if pos < acc + cbeats * TPB:
                        break
                    acc += cbeats * TPB
                ps = CH[cname][0]
                note('riff', t + pos, S16 * 2, ps[k % len(ps)] + 12, 84 if k in (0, 2) else 66, stop_at)
        # 最後副歌：銅管反拍短音（第 18 條）
        if name.startswith('Final'):
            for s16 in (2, 6, 10, 14):
                pos = s16 * S16
                acc = 0
                for cname, cbeats in chords:
                    if pos < acc + cbeats * TPB:
                        break
                    acc += cbeats * TPB
                for p in CH[cname][0][:3]:
                    note('brass', t + pos, S16, p + 12, 90, stop_at)
        # 鼓
        for s in range(beats * 4):
            pos = t + s * S16
            if s % 2 == 0:
                note('drums', pos, S16, 42, 70 if drum != 'hats' else 45, stop_at)
            if drum == 'dembow':
                if s % 4 == 0:
                    note('drums', pos, S16, 36, 112, stop_at)
                if s in (3, 6, 11, 14):
                    note('drums', pos, S16, 38, 96, stop_at)
                if s == 15:
                    note('drums', pos, S16, 46, 70, stop_at)
            elif drum == 'half':
                if s == 0:
                    note('drums', pos, S16, 36, 105, stop_at)
                if s == 8:
                    note('drums', pos, S16, 38, 92, stop_at)
        t += bar_len

meta(t, 0x06, b'End')
END = t

# ---------- 寫檔（SMF type 1）----------
def track_chunk(evts):
    evts = sorted(evts, key=lambda e: (e[0], e[1]))
    out, last = bytearray(), 0
    for tt, _, data in evts:
        out += vlq(tt - last) + data
        last = tt
    out += vlq(max(0, END - last)) + b'\xFF\x2F\x00'
    return b'MTrk' + struct.pack('>I', len(out)) + bytes(out)


names = {'pad': 'Pad（副歌才進）', 'bass': 'Bass 3-3-2', 'riff': 'Riff 木琴→尼龍吉他', 'brass': 'Brass 最後副歌', 'drums': 'Drums Dembow'}
for k, n in names.items():
    tracks[k].append((0, -1, b'\xFF\x03' + vlq(len(n.encode())) + n.encode()))
order = ['meta', 'pad', 'bass', 'riff', 'brass', 'drums']
data = b'MThd' + struct.pack('>IHHH', 6, 1, len(order), TPB) + b''.join(track_chunk(tracks[k]) for k in order)
with open(sys.argv[1], 'wb') as f:
    f.write(data)

sec = 60 / BPM / TPB
for name, tt in section_times:
    m, s = divmod(tt * sec, 60)
    print(f'{int(m)}:{s:05.2f}  {name}')
m, s = divmod(END * sec, 60)
print(f'{int(m)}:{s:05.2f}  End  → {sys.argv[1]}')
