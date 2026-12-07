# 〈章魚漫遊・台北一日集郵〉完整長片（16:9）串接（2026-11-27）
# 片頭 → 6 站街頭漫遊（16:9 版）→ 片尾；每段畫面配各自的配樂，整支 loudnorm -16 LUFS；三語 SRT 由各段 SRT 依時間位移合併；說明欄含章節時間。
# 前置：
#   片頭片尾：完成檔/stampbook/影片/_silent-{intro,outro}-{zh,en}.mp4＋_music-{intro,outro}.wav（finish_taipei_bookends.py 那批）
#   6 站 16:9：WIDE=1 VW=1920 VH=1080 PAGE=roam_walk_<id>.html node ~/.cache/crucible/lsrender.mjs zh|en 完成檔/stampbook/taipei-full/_wide-<id>-<lang>.mp4
#   6 站配樂：完成檔/stampbook/walk-<id>/_music.wav（music/roam_taipei_walk_music.py <id>）
import os, re, subprocess
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ST = os.path.normpath(f"{A}/../完成檔/stampbook"); O = f"{ST}/taipei-full"
SPOTS = [("longshan", "台北01-龍山寺", "龍山寺・早晨", "Longshan Temple · Morning"), ("ximen", "台北02-西門紅樓", "西門紅樓・上午", "Ximen Red House · Late morning"),
         ("cks", "台北03-中正紀念堂", "中正紀念堂・中午", "CKS Memorial Hall · Noon"), ("maokong", "台北04-貓空纜車", "貓空纜車・下午", "Maokong Gondola · Afternoon"),
         ("tamsui", "台北05-淡水情人橋", "淡水情人橋・夕陽", "Tamsui Lover's Bridge · Sunset"), ("t101", "台北06-台北101", "台北 101・夜景", "Taipei 101 · Night")]
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode().strip())
def pieces(lang):
    P = [(f"{ST}/影片/_silent-intro-{lang}.mp4", f"{ST}/影片/_music-intro.wav", {l: f"{ST}/影片/FeelFul-章魚漫遊-台北-片頭-{l}.srt" for l in ("zh-TW", "en", "es")}, ("片頭", "Intro"))]
    for sid, name, zh, en in SPOTS:
        P.append((f"{O}/_wide-{sid}-{lang}.mp4", f"{ST}/walk-{sid}/_music.wav", {l: f"{ST}/walk-{sid}/FeelFul-章魚漫遊-{name}-街頭漫遊-{l}.srt" for l in ("zh-TW", "en", "es")}, (zh, en)))
    P.append((f"{ST}/影片/_silent-outro-{lang}.mp4", f"{ST}/影片/_music-outro.wav", {l: f"{ST}/影片/FeelFul-章魚漫遊-台北-片尾-{l}.srt" for l in ("zh-TW", "en", "es")}, ("片尾：集滿 6 枚", "Outro: all 6 stamps")))
    return P
def ts2s(t): h, m, s = t.replace(",", ".").split(":"); return int(h) * 3600 + int(m) * 60 + float(s)
def s2ts(x): ms = int(round(x * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
def chap(x): x = int(x); return f"{x // 60}:{x % 60:02d}"
chapters = None
for lang, tag in (("zh", "中文"), ("en", "EN")):
    P = pieces(lang); durs = [dur(v) for v, *_ in P]
    args = ["ffmpeg", "-loglevel", "error", "-y"]
    for v, a, *_ in P: args += ["-i", v, "-i", a]
    fc = "".join(f"[{2 * i}:v]setsar=1,fps=30,format=yuv420p[v{i}];[{2 * i + 1}:a]aresample=48000,apad,atrim=0:{durs[i]:.3f},asetpts=N/SR/TB[a{i}];" for i in range(len(P)))
    fc += "".join(f"[v{i}][a{i}]" for i in range(len(P))) + f"concat=n={len(P)}:v=1:a=1[v][a0];[a0]loudnorm=I=-16:TP=-1.5:LRA=11[a]"
    out = f"{O}/FeelFul-章魚漫遊-台北一日集郵-完整版-{tag}-20261127.mp4"
    subprocess.run(args + ["-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", out], check=True)
    print("→", out, round(dur(out), 1), "秒")
    if chapters is None:
        offs = [sum(durs[:i]) for i in range(len(P))]; chapters = [(offs[i], P[i][3]) for i in range(len(P))]
        for l in ("zh-TW", "en", "es"):   # 合併 SRT（用中文版的段落長度；中英版段落長度一樣）
            rows, n = [], 0
            for i, (_, _, srts, _) in enumerate(P):
                for blk in open(srts[l]).read().strip().split("\n\n"):
                    lines = blk.strip().split("\n");
                    if len(lines) < 3: continue
                    a, b = [ts2s(x.strip()) for x in lines[1].split("-->")]; n += 1
                    rows.append(f"{n}\n{s2ts(a + offs[i])} --> {s2ts(b + offs[i])}\n" + "\n".join(lines[2:]) + "\n")
            open(f"{O}/FeelFul-章魚漫遊-台北一日集郵-完整版-{l}.srt", "w").write("\n".join(rows))
ch_zh = "\n".join(f"{chap(t)} {z}" for t, (z, e) in chapters); ch_en = "\n".join(f"{chap(t)} {e}" for t, (z, e) in chapters)
open(f"{O}/YouTube標題說明.md", "w").write(f"""# 章魚漫遊・台北一日集郵 完整版（16:9，約 7 分鐘）— YouTube 標題說明（2026-11-27，未上傳）

規則：長片「用途呼吸＋呼吸法＋情境」開頭、搜尋字在前；鉤子放封面；三語標題各 ≤100 字。

## 中文
- 標題：走路冥想呼吸 吸4步吐6步｜跟著章魚逛台北一天 6 站集郵（龍山寺→101）
- 說明：
從清晨的龍山寺走到夜晚的台北 101，跟著章魚 Awaluz7 在台北街頭漫遊一整天：萬華老街、西門町、自由廣場、貓空茶園、淡水夕陽、信義空橋。
吸氣走 4 步、吐氣走 6 步，每走到一個景點就蓋一枚郵戳，6 枚集滿就是一本台北郵冊。
留言你的城市，說不定下一本郵冊就是你家。

章節
{ch_zh}

## English
- Title: Walking Meditation Breath, in 4 steps out 6 | A Day in Taipei with a Tiny Octopus — 6 Stamps from Longshan Temple to Taipei 101
- Description:
From Longshan Temple at dawn to Taipei 101 at night, roam the streets of Taipei for a whole day with Awaluz7 the octopus: Wanhua's old streets, Ximending, Liberty Square, the Maokong tea hills, a Tamsui sunset and the Xinyi skywalk.
Breathe in for 4 steps, out for 6. Every landmark earns a stamp — collect all 6 to complete the Taipei stamp book.
Comment your city — the next stamp book might be yours.

Chapters
{ch_en}

## Español
- Título: Meditación caminando, inhala 4 pasos exhala 6 | Un día en Taipéi con un pulpito — 6 sellos del templo Longshan al Taipei 101
- Descripción:
Del templo Longshan al amanecer al Taipei 101 de noche, recorre las calles de Taipéi todo un día con Awaluz7 el pulpo: las calles antiguas de Wanhua, Ximending, la Plaza de la Libertad, los campos de té de Maokong, un atardecer en Tamsui y la pasarela de Xinyi.
Inhala 4 pasos, exhala 6. Cada lugar te da un sello: junta los 6 para completar el álbum de Taipéi.
Comenta tu ciudad: el próximo álbum podría ser el tuyo.

Capítulos
{ch_en}
""")
print("→ YouTube標題說明.md\n" + ch_zh)
