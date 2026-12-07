"""FeelFul 呼吸電玩一鍵流程（2026-10-28 起，新片一律用）。

用法：python3 asatex/breath/make_breath.py <集 id> <步驟> [參數]
  vo [id…]        台詞 → Fish／say 一句一檔（只做新句或改過的句；指定 id 就只重錄那幾句）→ Whisper 聽寫標疑似念錯 → 檢查重疊
  review [--all]  產生手機試聽頁（只放待檢查／需重錄）→ 傳給用戶逐句聽
  pass id…|all-checked   用戶說對的句子標「通過」（all-checked＝試聽頁上全部 ✅ 時用）
  redo id…        用戶說錯的句子標「需重錄」，接著 vo 會只重錄這幾句
  status          每句狀態一覽
  sounds          numpy 合成音效床（心跳跟著遊戲 BPM、光束、命中…）→ public/feelful/<id>/bed_<ver>.wav
  frames [秒…]    從正式程式抽靜態畫面拼總表（不需要配音）
  render [--draft] [short|long]  有句子沒通過就擋（--draft 只限內部預覽，檔名標「草稿」）
  check           成片抽 12 格總表、片長、音量峰值
  captions        從時間軸直接出 zh-TW／en／es 三語 SRT
  thumbs          每支截 3 格候選封面
  meta            三語標題說明（11/11 起：用途呼吸開頭＝睡前／焦慮／減壓／提神呼吸，不寫「呼吸練習電玩」）＋長片章節
  pack            整理 完成檔/<id>/ 上傳資料夾＋檢查表
  all [--draft]   sounds → render → check → captions → thumbs → meta → pack
資料：asatex/ad/src/levels/<id>.json（唯一來源）。時間公式與 ad/src/kit/BreathKit.tsx 一致，改一邊要改另一邊。
"""
import difflib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
import wave

import numpy as np

ROOT = "/Volumes/Crucial X6/claudecode/2025TRIP"
A = f"{ROOT}/asatex"
AD = f"{A}/ad"
WS = os.path.expanduser("~/.cache/feelful-render")          # APFS 固定渲染區（外接碟 exFAT 裝不了 node_modules）
WHISPER = "/Volumes/Crucial X6/Siliux4/models/ggml-small.bin"
FPS, SR = 30, 48000
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
SYSFX = "highpass=f=120,aecho=0.8:0.35:24:0.22"

if len(sys.argv) < 3:
    sys.exit(__doc__)
EP, STEP, ARGS = sys.argv[1], sys.argv[2], sys.argv[3:]
D = json.load(open(f"{AD}/src/levels/{EP}.json", encoding="utf-8"))
PUB = f"{AD}/public/feelful/{EP}"
OUTDIR = f"{A}/完成檔/{EP}"
LJ = f"{PUB}/lines.json"
DURS = f"{AD}/src/levels/{EP}.durs.json"
LANGS = ["zh", "en"]
COMP = {("short", "zh"): "Boss01Short", ("short", "en"): "Boss01ShortEN", ("long", "zh"): "Boss01Long", ("long", "en"): "Boss01LongEN"} if EP == "boss01" else {}
if EP.startswith("skate"):  # 呼吸滑板系列：skate01 → Skate01／Skate01EN
    COMP = {("long", "zh"): f"Skate{EP[5:]}", ("long", "en"): f"Skate{EP[5:]}EN"}
if EP.startswith("surf"):   # 呼吸衝浪系列：surf01 → Surf01／Surf01EN
    COMP = {("long", "zh"): f"Surf{EP[4:]}", ("long", "en"): f"Surf{EP[4:]}EN"}
if EP.startswith("zoom"):   # EP7 吐一口氣世界大十倍（11/09 自由發揮）：zoom07 → Zoom07／Zoom07EN／Zoom07Short／Zoom07ShortEN
    COMP = {("long", "zh"): "Zoom07", ("long", "en"): "Zoom07EN", ("short", "zh"): "Zoom07Short", ("short", "en"): "Zoom07ShortEN"}
if EP.startswith("park"):   # 章魚樂園系列：park01 → Park01／Park01EN（11/07）
    COMP = {("long", "zh"): f"Park{EP[4:]}", ("long", "en"): f"Park{EP[4:]}EN"}
NAME = {("short", "zh"): "Shorts-中文", ("short", "en"): "Shorts-EN", ("long", "zh"): "長片-中文", ("long", "en"): "長片-EN"}
os.makedirs(PUB, exist_ok=True)


# ── 時間公式（＝BreathKit.tsx）──
def ease(x): u = max(0.0, min(1.0, x)); return 0.5 - 0.5 * math.cos(math.pi * u)
def cyc(v): return sum(d for _, d in v["steps"])
def play_end(v): return v["intro"] + v["rounds"] * cyc(v)
def total(v): return v.get("total") or play_end(v) + v["end"]   # 11/07 park01 有休息段，用 json 的 total
def seg_start(v, n, step):
    off = 0
    for p, d in v["steps"]:
        if p == step: break
        off += d
    return v["intro"] + n * cyc(v) + off
def line_at(v, l):
    if "at" in l: return l["at"]
    p, n = l["cue"].split(":"); return seg_start(v, int(n), p) + 0.15
def pw(keys, x):
    if x <= keys[0][0]: return keys[0][1]
    for (x0, y0), (x1, y1) in zip(keys, keys[1:]):
        if x < x1: return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return keys[-1][1]
def clock(t, v):
    pe = play_end(v)
    if t < v["intro"]: return "intro", -1, t / v["intro"]
    if t >= pe: return "end", v["rounds"], (t - pe) / v["end"]
    u = t - v["intro"]; n = int(u // cyc(v)); w = u - n * cyc(v)
    for p, d in v["steps"]:
        if w < d: return p, n, w / d
        w -= d
    return "end", v["rounds"], 0
def bpm_at(t, v):
    ph, n, k = clock(t, v)
    if ph == "intro": return pw(v["bpm_intro"], t)
    if ph == "end": return pw(v["bpm_plan"], v["rounds"]) + (v["bpm_end"] - pw(v["bpm_plan"], v["rounds"])) * ease((t - play_end(v)) / 3)
    b0, b1 = pw(v["bpm_plan"], n), pw(v["bpm_plan"], n + 1)
    if ph == "in": return b0 + 2 * ease(k)
    if ph == "hold": return b0 + 2
    return b0 + 2 + (b1 - b0 - 2) * ease(k)
def phase_name(v, n):
    name = "fight"
    for r, p in v.get("phases", [[0, "fight"]]):
        if n >= r: name = p
    return name


def sh(cmd, **kw): return subprocess.run(cmd, check=True, **kw)
def dur(path): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]))
def load_rows(): return json.load(open(LJ, encoding="utf-8")) if os.path.exists(LJ) else []
def save_rows(rows):
    json.dump(rows, open(LJ, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump({r["id"]: r.get("duration") or 0 for r in rows}, open(DURS, "w"), indent=0)
def norm(s): return re.sub(r"[\W_]+", "", s.lower())
def fish_key(): return [l.split("=", 1)[1].strip() for l in open(f"{ROOT}/.env") if l.startswith("FISH_AUDIO_API_KEY=")][0]


def tag(l, lang):
    if l.get("tag"): return l["tag"]
    if lang == "en": return ""
    if l["who"] == "sys": return "[serious] " if re.search("警告|錯誤", l["zh"]) else "[calm] "
    return {"s02": "[excited] ", "s04": "[confused] "}.get(l["id"], "[soft] ")


def tts(l, lang, out):
    say = l.get(f"{lang}_say", l[lang])
    ref = D["voices"][lang][l["who"]]
    raw = out[:-4] + "_raw"
    if ref.startswith("say:"):
        sh(["say", "-v", ref[4:], "-r", "165", "-o", raw + ".aiff", say])
        src = raw + ".aiff"
    else:
        body = json.dumps({"text": tag(l, lang) + say, "reference_id": ref, "format": "wav", "sample_rate": 44100}, ensure_ascii=False).encode()
        req = urllib.request.Request("https://api.fish.audio/v1/tts", data=body, method="POST",
                                     headers={"Authorization": f"Bearer {fish_key()}", "Content-Type": "application/json", "model": "s3-pro-free"})
        with urllib.request.urlopen(req, timeout=240) as r:
            open(raw + ".wav", "wb").write(r.read())
        src = raw + ".wav"
    af = (SYSFX + "," if l["who"] == "sys" else "") + TRIM
    sh(["ffmpeg", "-v", "error", "-y", "-i", src, "-ar", str(SR), "-ac", "1", "-af", af, out])
    os.remove(src)


def heard(path, lang):
    try:
        r = subprocess.run(["whisper-cli", "-m", WHISPER, "-l", lang, "-nt", "-np", path], capture_output=True, text=True, timeout=120)
        return r.stdout.strip().replace("\n", " ")
    except Exception:
        return ""


def step_vo():
    low = [l["id"].lower() for l in D["lines"]]
    dup = {i for i in low if low.count(i) > 1}
    if dup: sys.exit(f"⛔ 台詞 id 不分大小寫重複（外接碟會互相蓋掉檔案）：{dup}")
    rows = {r["id"]: r for r in load_rows()}
    only = set(ARGS)
    out_rows = []
    for l in D["lines"]:
        v = D["versions"][l["v"]]
        for lang in LANGS:
            rid = f"{lang}/{l['id']}"
            say = l.get(f"{lang}_say", l[lang])
            old = rows.get(rid, {})
            wav = f"{PUB}/{lang}/{l['id']}.wav"
            need = (rid in only or l["id"] in only) or not os.path.exists(wav) or old.get("say") != say or (not only and old.get("status") == "需重錄")
            os.makedirs(os.path.dirname(wav), exist_ok=True)
            if need:
                print("錄", rid, say)
                try:
                    tts(l, lang, wav)
                except Exception as e:
                    print("  ❌", e); continue
                h = heard(wav, lang)
                ratio = difflib.SequenceMatcher(None, norm(say), norm(h)).ratio() if h else 0
                old = {"status": "待檢查", "heard": h, "match": round(ratio, 2), "redo_at": old.get("redo_at")}
            row = {"id": rid, "who": "系統" if l["who"] == "sys" else "Awaluz7", "seg": f"{l['v']} {l.get('cue', '')}{'' if 'cue' in l else str(l['at']) + 's'}",
                   "sub": l[lang], "say": say, "audio": os.path.relpath(wav, AD), "duration": round(dur(wav), 2) if os.path.exists(wav) else 0,
                   "status": old.get("status", "待檢查"), "heard": old.get("heard", ""), "match": old.get("match", 0), "v": l["v"], "at": round(line_at(v, l), 2)}
            if row["match"] < 0.75 and row["heard"]:
                row["seg"] += f" · 🤖聽成「{row['heard'][:40]}」"
            out_rows.append(row)
    save_rows(out_rows)
    # 重疊／超時檢查
    for ver, v in D["versions"].items():
        for lang in LANGS:
            rs = sorted([r for r in out_rows if r["v"] == ver and r["id"].startswith(lang + "/")], key=lambda r: r["at"])
            for a, b in zip(rs, rs[1:] + [None]):
                end = a["at"] + a["duration"]
                lim = b["at"] if b else total(v)
                if end > lim - 0.1:
                    print(f"⚠ {a['id']} 結束 {end:.1f}s 撞到 {b['id'] if b else '片尾'} {lim:.1f}s（多 {end - lim + 0.1:.1f}s）")
    st = {}
    for r in out_rows: st[r["status"]] = st.get(r["status"], 0) + 1
    print("狀態：", st, "；疑似念錯：", [r["id"] for r in out_rows if r["match"] < 0.75])


def step_review():
    sh(["python3", f"{AD}/scripts/review_vo.py", LJ] + ARGS)


def step_mark(status):
    rows = load_rows()
    ids = set(ARGS)
    for r in rows:
        short = r["id"].split("/", 1)[1]
        if r["id"] in ids or short in ids or ("all-checked" in ids and r["status"] == "待檢查"):
            r["status"] = status
            if status == "需重錄": r["redo_at"] = time.strftime("%m%d-%H%M")
    save_rows(rows)
    step_status()


def step_status():
    rows = load_rows()
    for s in ("通過", "待檢查", "需重錄"):
        ids = [r["id"] for r in rows if r["status"] == s]
        print(f"{s} {len(ids)}：{' '.join(ids) if s != '通過' else ''}")


# ── 音效床（numpy 合成）──
def tone(f, d, a=1.0, decay=4.0, ph=0.0):
    t = np.arange(int(d * SR)) / SR
    return (a * np.sin(2 * np.pi * f * t + ph) * np.exp(-decay * t)).astype(np.float32)
def mx(*xs):
    n = max(len(x) for x in xs); y = np.zeros(n, np.float32)
    for x in xs: y[:len(x)] += x
    return y
def noise(d, a=1.0, lp=0.15):
    x = np.random.default_rng(7).standard_normal(int(d * SR)).astype(np.float32)
    k = max(1, int(1 / lp))  # 移動平均當低通（lp 越小越悶）
    y = np.convolve(x, np.ones(k, np.float32) / k, mode="same")
    return (a * y / (np.abs(y).max() + 1e-9)).astype(np.float32)
def put(bed, at, s, vol=1.0):
    i = int(at * SR)
    if i >= len(bed) or i < 0: return
    n = min(len(s), len(bed) - i); bed[i:i + n] += vol * s[:n]
def env(n, a=0.05, r=0.3):
    e = np.ones(n, np.float32); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def read_wav(p):
    with wave.open(p) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
    return x
def write_wav(p, x):
    x = np.clip(x, -1, 1)
    with wave.open(p, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())


def step_sounds():
    rng = np.random.default_rng(3)
    lub = mx(tone(52, 0.2, 1, 20), tone(104, 0.12, 0.3, 32))
    dub = mx(tone(72, 0.14, 0.7, 26), tone(144, 0.09, 0.2, 36))
    clang = mx(*[tone(f, 0.9, a, 5) for f, a in [(523, 0.5), (1187, 0.35), (1741, 0.25), (2630, 0.12)]], tone(60, 0.4, 0.8, 9))
    whoosh = noise(6.0, 1, 0.05)
    shimmer = (mx(tone(880, 6, 0.25, 0), tone(1320, 6, 0.15, 0))) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * np.arange(6 * SR) / SR)).astype(np.float32)
    ding = mx(tone(1568, 1.2, 0.5, 4), tone(2093, 1.0, 0.3, 5))
    dingdong = np.concatenate([tone(1319, 0.45, 0.5, 5), tone(988, 0.9, 0.5, 4)])
    boom = mx(tone(38, 1.2, 1, 3), tone(76, 0.6, 0.4, 6))
    beep = np.concatenate([np.sign(tone(880, 0.16, 1, 0)) * 0.3, np.zeros(int(0.1 * SR), np.float32), np.sign(tone(660, 0.16, 1, 0)) * 0.3, np.zeros(int(0.1 * SR), np.float32)] * 3)
    gulp = noise(1.4, 1, 0.3) * np.linspace(0.2, 1, int(1.4 * SR)).astype(np.float32) * env(int(1.4 * SR), 0.05, 0.2)
    pop = mx(tone(1200, 0.12, 0.6, 30), noise(0.12, 0.4, 0.5))
    blip = tone(660, 0.25, 0.3, 10)
    chord = mx(*[tone(f, 3.5, 0.18, 0.8) * env(int(3.5 * SR), 0.4, 1.5) for f in (261.6, 329.6, 392.0, 587.3)])
    jingle = np.concatenate([tone(f, 0.22, 0.45, 6) for f in (523, 659, 784)] + [tone(1047, 1.2, 0.5, 3)])
    inhale, exhale = read_wav(f"{AD}/public/feelful/inhale.wav"), read_wav(f"{AD}/public/feelful/exhale.wav")
    pad = read_wav(f"{AD}/public/feelful/pad.wav")
    for ver, v in D["versions"].items():
        T = total(v); N = int(T * SR) + SR; bed = np.zeros(N, np.float32)
        tf0 = play_end(v) if v["transform"] == "end" else seg_start(v, v["transform"], "in")
        # 心跳：同 Boss01.tsx 的逐格累加
        cum = 0.0
        for i in range(1, int(T * FPS) + 2):
            prev = cum; cum += bpm_at((i - 1) / FPS, v) / 60 / FPS
            if int(cum) > int(prev):
                t = i / FPS; b = bpm_at(t, v)
                vol = (0.85 if t < v["intro"] else 0.65) * (0.55 if t > tf0 else 1) * (0.6 + 0.4 * min(1, b / 120))
                if ver == "short" and t < 1.5: vol = 0.95
                put(bed, t, lub, vol); put(bed, t + 60 / b * 0.28, dub, vol)
        # 低頻嗡（緊張感），平靜就淡掉
        tt = np.arange(N) / SR
        calm = np.clip((128 - np.array([bpm_at(x, v) for x in np.arange(0, T + 1, 0.5)])) / 62, 0, 1)
        calm_s = np.interp(tt, np.arange(0, T + 1, 0.5)[:len(calm)], calm)
        bed += (0.06 * (1 - calm_s) * (np.sin(2 * np.pi * 49 * tt) + 0.5 * np.sin(2 * np.pi * 98 * tt))).astype(np.float32)
        # 底層 pad（平靜時多一點）
        reps = np.tile(pad, int(N / len(pad)) + 1)[:N]
        bed += (reps * (0.10 + 0.12 * calm_s)).astype(np.float32)
        # 每輪：吸吐聲、集氣、光束、命中、泡泡
        for n in range(v["rounds"]):
            si, so = seg_start(v, n, "in"), seg_start(v, n, "out")
            name = phase_name(v, n)
            put(bed, si, inhale, 0.32); put(bed, so, exhale, 0.32)
            if name == "fight" and so < tf0:
                sweep = np.sin(2 * np.pi * np.cumsum(np.linspace(330, 660, 4 * SR)) / SR).astype(np.float32) * env(4 * SR, 0.3, 0.4)
                put(bed, si, sweep, 0.05)
                put(bed, so, whoosh * env(6 * SR, 0.8, 1.2), 0.07); put(bed, so, shimmer * env(6 * SR, 1.0, 1.5), 0.05)
                put(bed, so + 6, clang, 0.22)
            elif name == "thoughts":
                put(bed, si, blip, 0.5); put(bed, so + 5.3, pop, 0.4)
                put(bed, so, noise(6, 1, 0.03) * env(6 * SR, 1, 2), 0.04)
        # 劇情音效
        if ver == "short":
            put(bed, 1.5, boom, 0.6); put(bed, 2.8, ding, 0.4); put(bed, 5.0, gulp, 0.25); put(bed, 6.6, beep, 0.5); put(bed, 10.6, dingdong, 0.45)
        else:
            put(bed, 0.3, boom, 0.6); put(bed, 1.0, beep, 0.45); put(bed, 22.0, dingdong, 0.4); put(bed, 30.0, ding, 0.35)
            for r in (18, 36):
                put(bed, seg_start(v, r, "in"), dingdong, 0.35)
            # 第三階段：很輕的雨聲白噪
            s3 = int(tf0 * SR); rain = noise(T - tf0, 1, 0.25) if T - tf0 > 0 else np.zeros(0, np.float32)
            bed[s3:s3 + len(rain)] += (rain * 0.035 * np.clip((tt[s3:s3 + len(rain)] - tf0) / 20, 0, 1)).astype(np.float32)
        put(bed, tf0 + 0.3, ding, 0.35); put(bed, tf0 + 0.9, tone(2637, 1.5, 0.2, 3), 0.3); put(bed, tf0 + 1.2, chord, 0.6)
        put(bed, T - (3.0 if ver == "short" else 11.0), jingle, 0.45)
        # 片尾淡出、限制峰值
        fo = int(1.5 * SR); bed[int(T * SR) - fo:int(T * SR)] *= np.linspace(1, 0, fo); bed[int(T * SR):] = 0
        bed = bed[:int(T * SR)]
        pk = np.abs(bed).max(); bed *= min(1.0, 0.8 / pk)
        write_wav(f"{PUB}/bed_{ver}.wav", bed)
        print(f"bed_{ver}.wav {T:.1f}s 峰值 {pk:.2f}")


def step_sounds_skate():
    """滑板長征音效床：海浪＋pad 底、每圈吸吐聲、落坡呼嘯、扶手摩擦、衝坡風聲、落地、收星星、換段鈴、片尾樂句。時間軸＝skate01course.ts。"""
    INTRO, END, IN, OUT = 15, 9, 4, 6
    HOLDS = [2] * 4 + [3] * 4 + [4] * 4
    LOOP = EP == "skate02"                     # EP2 大迴圈：吐 8、11 圈，停＝繞迴圈（前 62%）＋爬回平台
    if LOOP: OUT, HOLDS = 8, [2] * 4 + [3] * 4 + [4] * 3
    BOX = EP == "skate03"                      # EP3 碗池方塊呼吸：吸4 停4 吐4 停4，10 圈
    if BOX: OUT, HOLDS = 4, [8] * 10           # 每圈 16 秒；HOLDS 只拿來算圈長（停4＋停4）
    CS = [INTRO]
    for h in HOLDS: CS.append(CS[-1] + IN + OUT + h)
    T = CS[-1] + END; N = int(T * SR) + SR; bed = np.zeros(N, np.float32); tt = np.arange(N) / SR
    inhale, exhale, pad = read_wav(f"{AD}/public/feelful/inhale.wav"), read_wav(f"{AD}/public/feelful/exhale.wav"), read_wav(f"{AD}/public/feelful/pad.wav")
    bed += (np.tile(pad, int(N / len(pad)) + 1)[:N] * 0.13).astype(np.float32)
    waves = noise(T + 1, 1, 0.02)[:N] * (0.55 + 0.45 * np.sin(2 * np.pi * tt / 7.5)).astype(np.float32)
    bed += (waves * 0.06).astype(np.float32)
    ding = mx(tone(1568, 1.2, 0.5, 4), tone(2093, 1.0, 0.3, 5))
    star = mx(tone(2093, 0.5, 0.35, 8), tone(2637, 0.4, 0.25, 9))
    dingdong = np.concatenate([tone(1319, 0.45, 0.5, 5), tone(988, 0.9, 0.5, 4)])
    thud = mx(tone(70, 0.35, 1, 14), noise(0.2, 0.5, 0.2))
    jingle = np.concatenate([tone(f, 0.22, 0.45, 6) for f in (523, 659, 784)] + [tone(1047, 1.2, 0.5, 3)])
    roll = noise(1.0, 1, 0.08)
    for c, h in enumerate(HOLDS):
        si, so, sh_ = CS[c], CS[c] + IN, CS[c] + IN + OUT
        if BOX:                                  # 順序：吸 si → 停 si+4 → 吐 si+8 → 停 si+12
            h1, so, h2 = si + 4, si + 8, si + 12
            put(bed, si, inhale, 0.32); put(bed, so, exhale, 0.32)
            put(bed, si + 0.2, star, 0.25); put(bed, si + 1.6, star, 0.2); put(bed, si + 3.0, star, 0.18)
            put(bed, h1 - 0.1, thud, 0.22)                                                  # 板尾卡上 coping
            n_ = int(4 * SR); swing = noise(4, 1, 0.3) * np.sin(np.pi * np.arange(n_) / n_).astype(np.float32)
            put(bed, so, swing, 0.1)                                                        # 碗池裡擺盪，碗底最響
            put(bed, h2, thud, 0.28)                                                        # 到對面邊緣
            put(bed, h2 + 3.5, roll * env(SR, 0.2, 0.6), 0.03)                              # 滾上下一個平台
            for k in range(4): put(bed, si + k + 0.5, roll * env(SR, 0.3, 0.6), 0.015)
            continue
        put(bed, si, inhale, 0.32); put(bed, so, exhale, 0.32)
        put(bed, si + 0.2, star, 0.25); put(bed, si + 1.6, star, 0.2); put(bed, si + 3.0, star, 0.18)
        put(bed, so, noise(OUT, 1, 0.05) * env(int(OUT * SR), 0.6, 1.5), 0.08)            # 落坡呼嘯
        if LOOP:
            lp = 0.62 * h; n_ = int(lp * SR)
            rumble = noise(lp, 1, 0.4) * env(n_, 0.2, 0.3) * (0.6 + 0.4 * np.sin(np.pi * np.arange(n_) / n_)).astype(np.float32)
            put(bed, sh_, rumble, 0.09)                                                    # 迴圈裡的輪子轟鳴
            put(bed, sh_ + 0.31 * h, star, 0.22)                                           # 倒過來的頂端
            put(bed, sh_ + lp, thud, 0.25)                                                 # 出迴圈
            put(bed, sh_ + 0.97 * h, thud, 0.2)                                            # 上平台
        else:
            grind = noise(3.6, 1, 0.6) * env(int(3.6 * SR), 0.15, 0.4) * (0.7 + 0.3 * np.sin(2 * np.pi * 31 * np.arange(int(3.6 * SR)) / SR)).astype(np.float32)
            put(bed, so + 1.1, grind, 0.05)                                                # 扶手摩擦
            put(bed, sh_, noise(h, 1, 0.03) * env(int(h * SR), 0.3, 0.3), 0.07)           # 衝坡＋空中風聲
            put(bed, sh_ + 0.84 * h, thud, 0.35)                                           # 落到下一個平台
        for k in range(int(IN + OUT)): put(bed, si + k + 0.5, roll * env(SR, 0.3, 0.6), 0.015)  # 輪子滾動
    put(bed, 0.3, ding, 0.35)
    for c in ((4, 7) if BOX else (4, 8)): put(bed, CS[c], dingdong, 0.4)
    put(bed, CS[-1] + 0.3, jingle, 0.5)
    fo = int(1.5 * SR); bed[int(T * SR) - fo:int(T * SR)] *= np.linspace(1, 0, fo); bed = bed[:int(T * SR)]
    pk = np.abs(bed).max(); bed *= min(1.0, 0.8 / pk)
    write_wav(f"{PUB}/bed_long.wav", bed); print(f"bed_long.wav {T:.1f}s 峰值 {pk:.2f}")


def step_sounds_surf():
    """呼吸衝浪音效床：海浪＋pad 底、每口吸吐聲、吸氣時浪往上推的嘩聲、吐氣時板子切水、海豚叫、換段鈴、片尾樂句。時間軸＝surf01course.ts（共振 5-5）。"""
    INTRO, END, IN, OUT, ROUNDS = 15, 9, 5, 5, 16
    CS = [INTRO + i * (IN + OUT) for i in range(ROUNDS + 1)]
    T = CS[-1] + END; N = int(T * SR) + SR; bed = np.zeros(N, np.float32); tt = np.arange(N) / SR
    inhale, exhale, pad = read_wav(f"{AD}/public/feelful/inhale.wav"), read_wav(f"{AD}/public/feelful/exhale.wav"), read_wav(f"{AD}/public/feelful/pad.wav")
    bed += (np.tile(pad, int(N / len(pad)) + 1)[:N] * 0.12).astype(np.float32)
    ocean = noise(T + 1, 1, 0.03)[:N] * (0.5 + 0.5 * np.sin(2 * np.pi * tt / (IN + OUT) - np.pi / 2)).astype(np.float32)  # 海浪聲跟著呼吸起伏
    bed += (ocean * 0.08).astype(np.float32)
    ding = mx(tone(1568, 1.2, 0.5, 4), tone(2093, 1.0, 0.3, 5))
    star = mx(tone(2093, 0.5, 0.35, 8), tone(2637, 0.4, 0.25, 9))
    dingdong = np.concatenate([tone(1319, 0.45, 0.5, 5), tone(988, 0.9, 0.5, 4)])
    jingle = np.concatenate([tone(f, 0.22, 0.45, 6) for f in (523, 659, 784)] + [tone(1047, 1.2, 0.5, 3)])
    n5 = int(IN * SR)
    for c in range(ROUNDS):
        si, so = CS[c], CS[c] + IN
        put(bed, si, inhale, 0.32); put(bed, so, exhale, 0.32)
        put(bed, si + 0.3, star, 0.2); put(bed, si + 2.2, star, 0.16); put(bed, si + 4.0, star, 0.14)
        put(bed, si, noise(IN, 1, 0.08) * (np.linspace(0, 1, n5) ** 2).astype(np.float32), 0.07)          # 爬上浪頂：浪聲越來越大
        put(bed, so, noise(OUT, 1, 0.3) * env(int(OUT * SR), 0.2, 2.5), 0.06)                               # 滑下來：板子切水
    for a in (CS[2] + 2, CS[8] + 2, CS[13] + 2):                                                           # 海豚叫兩聲
        for k in range(2):
            f0 = 1800 + 600 * k; n_ = int(0.25 * SR); fr = f0 + 900 * np.sin(np.pi * np.arange(n_) / n_)
            put(bed, a + 0.4 + k * 0.35, (np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(n_, 0.03, 0.08)).astype(np.float32), 0.12)
    put(bed, 0.3, ding, 0.35)
    for c in (6, 11): put(bed, CS[c], dingdong, 0.4)
    put(bed, CS[-1] + 0.3, jingle, 0.5)
    fo = int(1.5 * SR); bed[int(T * SR) - fo:int(T * SR)] *= np.linspace(1, 0, fo); bed = bed[:int(T * SR)]
    pk = np.abs(bed).max(); bed *= min(1.0, 0.8 / pk)
    write_wav(f"{PUB}/bed_long.wav", bed); print(f"bed_long.wav {T:.1f}s 峰值 {pk:.2f}")


def step_sounds_park01():
    """章魚樂園 EP1 雲霄飛車音效床：時間軸＝levels/park01.json（三趟×4 輪 4-7-8）。
    吸＝爬坡咔咔聲；停＝頂點的風；吐＝衝下呼嘯；每輪吐完點亮一段＝叮；第二趟燈暗（降音）→回來（升音）；夜裡蟲鳴；潮池水聲＋海豹。"""
    v = D["versions"]["long"]; T = v["total"]; TRS = v["trips"]; R = 19
    N = int(T * SR) + SR; bed = np.zeros(N, np.float32); tt = np.arange(N) / SR
    inhale, exhale, pad = read_wav(f"{AD}/public/feelful/inhale.wav"), read_wav(f"{AD}/public/feelful/exhale.wav"), read_wav(f"{AD}/public/feelful/pad.wav")
    bed += (np.tile(pad, int(N / len(pad)) + 1)[:N] * 0.10).astype(np.float32)
    nightf = np.clip((tt - 290) / 60, 0, 1)
    bed += (noise(T + 1, 1, 0.03)[:N] * 0.035 * (1 - 0.7 * nightf)).astype(np.float32)               # 園區人聲底（晚上變少）
    rng = np.random.default_rng(5)
    ding = mx(tone(1568, 1.2, 0.5, 4), tone(2093, 1.0, 0.3, 5))
    dingdong = np.concatenate([tone(1319, 0.45, 0.5, 5), tone(988, 0.9, 0.5, 4)])
    jingle = np.concatenate([tone(f, 0.22, 0.45, 6) for f in (523, 659, 784)] + [tone(1047, 1.2, 0.5, 3)])
    click = mx(noise(0.03, 1, 0.8), tone(2200, 0.03, 0.5, 60))
    def clicks(a, b, vol, rate=5.0):
        x = a
        while x < b: put(bed, x, click, vol); x += 1 / rate
    def wind(a, d, vol): put(bed, a, noise(d, 1, 0.02) * env(int(d * SR), 0.8, 1.2), vol)
    def rush(a, d, vol):
        n = int(d * SR); put(bed, a, noise(d, 1, 0.35) * (np.exp(-np.arange(n) / SR * 0.45)).astype(np.float32) * env(n, 0.05, 1.5), vol)
    # 走路時遠方的爬坡聲 → 第一次亂坐
    clicks(64, 76, 0.05, 4); clicks(91, 103.5, 0.16, 5); wind(103.5, 2.8, 0.10); rush(106.3, 7.7, 0.22)
    put(bed, 0.3, jingle, 0.4); put(bed, 39.0, dingdong, 0.35); put(bed, 45.5, ding, 0.3)
    for s0 in TRS:
        clicks(s0 - 5, s0, 0.06, 3)
        for n in range(4):
            si = s0 + n * R; sh_, so = si + 4, si + 11
            put(bed, si, inhale, 0.30); put(bed, so, exhale, 0.32)
            clicks(si, sh_, 0.12, 5); wind(sh_, 7, 0.08); rush(so, 8, 0.16)
            put(bed, si + R, ding, 0.35)                                                                 # 點亮一段
        put(bed, s0 + 4 * R + 0.3, jingle, 0.45)
    sw = lambda f0, f1, d: (np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, int(d * SR))) / SR) * env(int(d * SR), 0.05, 0.4)).astype(np.float32)
    put(bed, 296.5, sw(660, 160, 1.2), 0.12); put(bed, 307.8, sw(330, 1320, 1.0), 0.12)                 # 燈暗／燈回來
    for k in range(260):                                                                                # 夜裡蟲鳴
        a = 350 + rng.random() * (T - 352); put(bed, a, tone(4200 + 600 * rng.random(), 0.06, 0.4, 30), 0.03)
    put(bed, 354.5, dingdong, 0.3)                                                                      # 摩天輪亮燈
    put(bed, 468, noise(30, 1, 0.1) * env(30 * SR, 3, 4), 0.05)                                       # 潮池水聲
    for a in (472.6, 486.0):
        bark = tone(320, 0.35, 0.6, 3) * (1 + 0.5 * np.sin(2 * np.pi * 9 * np.arange(int(0.35 * SR)) / SR)).astype(np.float32); put(bed, a, bark, 0.25)
    for a in (481.6, 485.6): put(bed, a, noise(0.4, 1, 0.5) * env(int(0.4 * SR), 0.01, 0.3), 0.12)    # 魚落水
    put(bed, 504.5, jingle, 0.45); put(bed, 521.0, ding, 0.3)
    fo = int(2.5 * SR); bed[int(T * SR) - fo:int(T * SR)] *= np.linspace(1, 0, fo); bed = bed[:int(T * SR)]
    pk = np.abs(bed).max(); bed *= min(1.0, 0.8 / pk)
    write_wav(f"{PUB}/bed_long.wav", bed); print(f"bed_long.wav {T:.1f}s 峰值 {pk:.2f}")


def step_sounds_park02():
    """章魚樂園 EP2 摩天輪音效床（共振 5-5）：時間軸＝levels/park02.json（三趟×8 口）。
    ★EP2 起加背景音樂（用戶 11/07）：asatex/park/park_music.py，圓舞曲 72 BPM、一口氣＝4 小節、說話時壓低。
    其他：吸吐氣聲、輪子輕輕嘎吱、每送一顆星＝叮（大泡泡那顆更亮）、卡在頂點＝喀噹停＋低鳴→重新開動、夜裡蟲鳴、潮池水聲＋海龜划水＋丟魚。"""
    sys.path.insert(0, f"{AD}/../park"); from park_music import music
    v = D["versions"]["long"]; T = v["total"]; TRS = v["trips"]; RL = 10
    N = int(T * SR) + SR; bed = np.zeros(N, np.float32); tt = np.arange(N) / SR
    inhale, exhale, pad = read_wav(f"{AD}/public/feelful/inhale.wav"), read_wav(f"{AD}/public/feelful/exhale.wav"), read_wav(f"{AD}/public/feelful/pad.wav")
    bed += (np.tile(pad, int(N / len(pad)) + 1)[:N] * 0.06).astype(np.float32)
    nightf = np.clip((tt - 240) / 75, 0, 1)
    bed += (noise(T + 1, 1, 0.03)[:N] * 0.03 * (1 - 0.7 * nightf)).astype(np.float32)               # 園區人聲底（晚上變少）
    # 背景音樂：說話時段壓低
    lines = [l for l in D["lines"] if l.get("v") == "long"]
    dur = json.load(open(DURS)) if os.path.exists(DURS) else {}
    duck = [(l["at"], l["at"] + max(dur.get(f"zh/{l['id']}", 2), dur.get(f"en/{l['id']}", 2))) for l in lines]
    m = music(T, [(s0, 8) for s0 in TRS], night=lambda t: min(1, max(0, (t - 240) / 75)), duck=duck)
    put(bed, 0, m[:N], 0.55)
    rng = np.random.default_rng(7)
    ding = mx(tone(1568, 1.2, 0.5, 4), tone(2093, 1.0, 0.3, 5))
    bigding = mx(tone(1047, 2.4, 0.5, 1.5), tone(1568, 2.0, 0.4, 2), tone(2093, 1.8, 0.3, 2.5))
    dingdong = np.concatenate([tone(1319, 0.45, 0.5, 5), tone(988, 0.9, 0.5, 4)])
    jingle = np.concatenate([tone(f, 0.22, 0.45, 6) for f in (523, 659, 784)] + [tone(1047, 1.2, 0.5, 3)])
    pop = mx(tone(880, 0.12, 0.5, 25), noise(0.05, 0.4, 0.6))
    def creak(a, b, vol):                                                                          # 輪子轉動的輕嘎吱
        x = a
        while x < b: put(bed, x, tone(180 + 40 * rng.random(), 0.25, 0.5, 8) * (1 + 0.3 * np.sin(np.arange(int(0.25 * SR)) / SR * 2 * np.pi * 23)).astype(np.float32), vol); x += 2.2 + rng.random()
    put(bed, 0.3, jingle, 0.4); put(bed, 39.0, dingdong, 0.35); put(bed, 45.5, ding, 0.3)
    creak(86, 135, 0.05)
    for a in (96.5, 101.5, 107.0, 107.25, 107.5): put(bed, a, pop, 0.25)                           # 念頭冒出來
    for s0 in TRS:
        creak(s0, s0 + 80, 0.035)
        for n in range(8):
            si = s0 + n * RL; idx = TRS.index(s0) * 8 + n
            put(bed, si, inhale, 0.24); put(bed, si + 5, exhale, 0.26)
            put(bed, si + RL, bigding if idx == 14 else ding, 0.45 if idx == 14 else 0.28)          # 送上天一顆星
        put(bed, s0 + 80.3, jingle, 0.45)
    # 卡在頂點：喀噹＋低鳴 → 重新開動
    put(bed, 295.0, mx(tone(110, 0.5, 0.8, 6), noise(0.2, 0.6, 0.3)), 0.35)
    put(bed, 296.5, (tone(98, 8.5, 0.5, 0.15) * env(int(8.5 * SR), 1.0, 2.5)).astype(np.float32), 0.10)
    sw = lambda f0, f1, d: (np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, int(d * SR))) / SR) * env(int(d * SR), 0.05, 0.4)).astype(np.float32)
    put(bed, 315.0, sw(220, 660, 1.2), 0.12)
    for k in range(300):                                                                           # 夜裡蟲鳴
        a = 300 + rng.random() * (T - 302); put(bed, a, tone(4200 + 600 * rng.random(), 0.06, 0.4, 30), 0.025)
    put(bed, 465.3, bigding, 0.4)                                                                  # 章魚座完成
    put(bed, 480, noise(36, 1, 0.1) * env(36 * SR, 3, 4), 0.05)                                   # 潮池水聲
    for a in np.arange(492, 506, 0.9): put(bed, a, noise(0.25, 1, 0.4) * env(int(0.25 * SR), 0.02, 0.2), 0.04 * max(0, (506 - a) / 14))   # 海龜划水（越來越慢）
    for a in (497.1, 502.1): put(bed, a, noise(0.4, 1, 0.5) * env(int(0.4 * SR), 0.01, 0.3), 0.12)    # 魚落水
    put(bed, 521.0, jingle, 0.45); put(bed, 521.3, ding, 0.3)
    fo = int(2.5 * SR); bed[int(T * SR) - fo:int(T * SR)] *= np.linspace(1, 0, fo); bed = bed[:int(T * SR)]
    pk = np.abs(bed).max(); bed *= min(1.0, 0.8 / pk)
    write_wav(f"{PUB}/bed_long.wav", bed); print(f"bed_long.wav {T:.1f}s 峰值 {pk:.2f}")


def step_sounds_park03():
    """章魚樂園 EP3 海馬旋轉木馬音效床（箱式 4-4-4-4）：時間軸＝levels/park03.json（三趟×5 口，心跳曲線 hr）。
    背景音樂 park_music.box_music：呼吸段一口＝4 小節；非呼吸段主題速度＝心跳（慌＝快、平靜＝慢）。
    其他：心跳聲（開場／亂坐／煙火後最大聲）、四個角各一聲木魚、吸吐氣聲、亂喘、海馬彈簧、失控警報、煙火（碰！→ 之後變漂亮）、河豚洩氣、夜裡蟲鳴。"""
    sys.path.insert(0, f"{AD}/../park"); from park_music import box_music
    v = D["versions"]["long"]; T = v["total"]; TRS = v["trips"]; HR = v["hr"]; BL = 16
    hr = lambda t: float(np.interp(t, [a for a, _ in HR], [b for _, b in HR]))
    N = int(T * SR) + SR; bed = np.zeros(N, np.float32); tt = np.arange(N) / SR
    inhale, exhale, pad = read_wav(f"{AD}/public/feelful/inhale.wav"), read_wav(f"{AD}/public/feelful/exhale.wav"), read_wav(f"{AD}/public/feelful/pad.wav")
    bed += (np.tile(pad, int(N / len(pad)) + 1)[:N] * 0.05).astype(np.float32)
    nightf = np.clip((tt - 230) / 70, 0, 1)
    bed += (noise(T + 1, 1, 0.03)[:N] * 0.03 * (1 - 0.7 * nightf)).astype(np.float32)
    lines = [l for l in D["lines"] if l.get("v") == "long"]
    dur = json.load(open(DURS)) if os.path.exists(DURS) else {}
    duck = [(l["at"], l["at"] + max(dur.get(f"zh/{l['id']}", 2), dur.get(f"en/{l['id']}", 2))) for l in lines]
    boxes = [s0 + k * BL for s0 in TRS for k in range(5)] + [143]          # 143＝教學示範那口
    m = box_music(T, boxes, hr, night=lambda t: min(1, max(0, (t - 230) / 70)), duck=duck)
    put(bed, 0, m[:N], 0.55)
    rng = np.random.default_rng(3)
    ding = mx(tone(1568, 1.2, 0.5, 4), tone(2093, 1.0, 0.3, 5))
    bigding = mx(tone(1047, 2.4, 0.5, 1.5), tone(1568, 2.0, 0.4, 2), tone(2093, 1.8, 0.3, 2.5))
    dingdong = np.concatenate([tone(1319, 0.45, 0.5, 5), tone(988, 0.9, 0.5, 4)])
    jingle = np.concatenate([tone(f, 0.22, 0.45, 6) for f in (523, 659, 784)] + [tone(1047, 1.2, 0.5, 3)])
    block = mx(tone(1200, 0.09, 0.6, 40), tone(760, 0.12, 0.4, 30))                                  # 四個角：木魚「叩」
    # 心跳：lub-dub（低頻）
    lub = (tone(55, 0.16, 1, 18) + noise(0.16, 0.4, 0.15) * env(int(0.16 * SR), 0.003, 0.05)).astype(np.float32)
    dub = (tone(70, 0.12, 0.8, 22)).astype(np.float32)
    def hbvol(t):
        if t < 24: return 0.55 * (1 - max(0, (t - 21) / 3))
        if 88 <= t < 125: return 0.45 * min(1, (t - 88) / 2) * (1 - max(0, (t - 119) / 6))
        if 308 <= t < 332: return 0.6 * (1 - max(0, (t - 315) / 17))
        if 464 <= t < 476: return 0.35 * min(1, (t - 464) / 1.5) * (1 - max(0, (t - 473.5) / 2.5))
        if 165 <= t < 465: return 0.06
        return 0.0
    t = 0.0
    while t < T:
        g = hbvol(t)
        if g > 0: put(bed, t, lub, g); put(bed, t + 0.22, dub, g * 0.7)
        t += 60 / hr(t)
    # 呼吸：吸、吐氣聲＋每個角一聲
    for s0 in boxes:
        put(bed, s0, inhale, 0.22); put(bed, s0 + 8, exhale, 0.24)
        for c in range(4): put(bed, s0 + 4 * c, block, 0.18)
    for s0 in TRS: put(bed, s0 + 80.3, jingle, 0.45)
    put(bed, 0.3, jingle, 0.35); put(bed, 39.0, dingdong, 0.35); put(bed, 45.5, ding, 0.3)
    # 亂坐：亂喘、海馬彈簧、失控警報
    for a in np.arange(101.0, 106.0, 0.42): put(bed, a, (noise(0.3, 1, 0.5) * env(int(0.3 * SR), 0.02, 0.12)).astype(np.float32), 0.10)
    sw = lambda f0, f1, d: (np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, int(d * SR))) / SR) * env(int(d * SR), 0.01, 0.25)).astype(np.float32)
    for a in np.arange(100.0, 118.0, 0.55): put(bed, a, sw(240, 520, 0.3), 0.05)
    for a in (106.5, 107.3, 108.1, 108.9): put(bed, a, mx(tone(880, 0.3, 0.5, 2), tone(660, 0.3, 0.3, 2)), 0.12)
    put(bed, 113.5, sw(700, 200, 1.2), 0.08)                                                           # 暈
    # 煙火：碰！（大）→ 之後的漂亮煙火（小聲）
    def rnd(i): x = np.sin(i * 127.1 + 311.7) * 43758.5453; return x - np.floor(x)
    BANG = 308.0
    FW = [(BANG, 1.5), (BANG + 0.35, 1.15), (BANG + 0.8, 0.9)] + [(t0, 0.8) for t0 in (326, 334, 342, 350)] \
         + [(356 + i * 1.6 + rnd(i + 40) * 0.8, 0.75 + 0.55 * rnd(i + 50)) for i in range(18)] + [(t0, 0.6) for t0 in (392, 410, 428)]
    boom = (tone(42, 1.6, 1, 2.5) + noise(1.6, 1, 0.25) * env(int(1.6 * SR), 0.002, 0.35)).astype(np.float32)
    for k, (t0, sz) in enumerate(FW):
        big = t0 < BANG + 1
        g = 0.45 if big else 0.10 + 0.06 * sz
        put(bed, t0 - 0.6, sw(900, 2400, 0.6) * 0.3, 0.05 if not big else 0.12)                     # 咻
        put(bed, t0, boom, g)
        for c in range(14 if big else 8): put(bed, t0 + 0.3 + rng.random() * 1.4, (noise(0.05, 1, 0.8) * env(int(0.05 * SR), 0.001, 0.02)).astype(np.float32), g * 0.5)   # 劈啪
    put(bed, 465.3, bigding, 0.4)
    for k in range(260):                                                                               # 夜裡蟲鳴
        a = 290 + rng.random() * (T - 292); put(bed, a, tone(4200 + 600 * rng.random(), 0.06, 0.4, 30), 0.025)
    put(bed, 480, noise(36, 1, 0.1) * env(36 * SR, 3, 4), 0.05)                                       # 潮池水聲
    hiss = (noise(11, 1, 0.6) * np.linspace(1, 0.1, int(11 * SR)) * env(int(11 * SR), 0.4, 6)).astype(np.float32)
    put(bed, 495.5, hiss, 0.05)                                                                        # 河豚慢慢洩氣
    put(bed, 506.5, sw(500, 260, 0.6), 0.05)
    for a in (496.1, 501.1): put(bed, a, noise(0.4, 1, 0.5) * env(int(0.4 * SR), 0.01, 0.3), 0.12)   # 飼料落水
    put(bed, 521.0, jingle, 0.45); put(bed, 521.3, ding, 0.3)
    fo = int(2.5 * SR); bed[int(T * SR) - fo:int(T * SR)] *= np.linspace(1, 0, fo); bed = bed[:int(T * SR)]
    pk = np.abs(bed).max(); bed = (0.8 * np.tanh(bed / 0.8)).astype(np.float32)   # 軟限幅：只壓煙火那聲，其他段落音量不動
    write_wav(f"{PUB}/bed_long.wav", bed); print(f"bed_long.wav {T:.1f}s 原峰值 {pk:.2f}（軟限幅）")


def step_sounds_zoom07():
    """EP7 吐一口氣世界大十倍（11/09 自由發揮）：長片＋Shorts 兩條音效床。
    音樂＝macOS GM 真樂器（gm_render.swift）：弦樂＋溫暖音墊和弦（每口換和弦）、吸氣豎琴往上、吐氣鋼片琴往下＋合唱漸強；宇宙邊緣大和弦；回程快速下行。
    環境音跟著尺度 z：體內（心跳＋低鳴）→ 海浪 → 高空風 → 太空低頻。"""
    sys.path.insert(0, f"{AD}/../park"); from andes_music import Score, render
    from ethereal_music import reverb
    import scipy.signal as ss
    HARP, CEL, STR, PAD, CHO = 46, 8, 49, 89, 52
    CH = [(50, [62, 66, 69, 73]), (47, [62, 66, 69, 71]), (43, [62, 66, 71, 74]), (45, [61, 64, 69, 71]), (40, [59, 62, 67, 71]), (42, [61, 64, 69, 73])]
    def zfun(ver, t):
        v = D["versions"][ver]; T0, BL, NB = v["out"]
        if ver == "short":
            st = 31 / NB
            if t < T0: return -3.75 + 0.15 * min(1, t / T0)
            if t < T0 + BL * NB: b = int((t - T0) // BL); w = t - T0 - b * BL; return -3.6 + st * b + (st * ease((w - 3) / 5) if w >= 3 else 0)
            return 27.4
        if t < T0: return -3.75 + 0.15 * t / T0
        if t < T0 + BL * NB: b = int((t - T0) // BL); w = t - T0 - b * BL; return -3.6 + b + (ease((w - 4) / 6) if w >= 4 else 0)
        if t < v["edge"][1]: return 27.3
        H0, HB, HN = v["home"]
        if t < H0 + HB * HN: b = int((t - H0) // HB); w = t - H0 - b * HB; st = 27.25 / HN; return 27.25 - st * b - (st * ease((w - 4) / 6) if w >= 4 else 0)
        return -0.2
    for ver in ("long", "short"):
        v = D["versions"][ver]; T = v["total"]; T0, BL, NB = v["out"]; IN = v["steps"][0][1]
        N = int(T * SR) + SR; bed = np.zeros(N, np.float32); tt = np.arange(N) / SR
        rng = np.random.default_rng(7)
        breaths = [T0 + BL * b for b in range(NB)]
        if ver == "long": H0, HB, HN = v["home"]; homes = [H0 + HB * b for b in range(HN)]
        else: homes = []
        sc = Score()
        # 和弦墊：開場、每口一個和弦、邊緣、回程、片尾
        segs = [(0, T0, 0)] + [(b, b + BL, i + 1) for i, b in enumerate(breaths)]
        if ver == "long": segs += [(v["edge"][0], v["edge"][1], 99)] + [(h, h + HB, 50 + i) for i, h in enumerate(homes)] + [(homes[-1] + HB, T, 0)]
        else: segs += [(T0 + BL * NB, T, 99)]
        for a, b, k in segs:
            if k == 99:
                for m in (38, 50, 57, 62, 66, 69, 74, 78): sc.add(a, b - a + 1, STR, m, 70); sc.add(a, b - a + 1, CHO, m, 62 if m > 55 else 0)
                for m in (50, 57, 62): sc.add(a, b - a + 1, PAD, m, 60)
                continue
            root, tri = CH[k % len(CH)]; d = b - a + 0.6; prog = min(1, k / 31) if k < 50 else 0.5
            sc.add(a, d, PAD, root, 52); sc.add(a, d, PAD, root + 12, 40)
            for m in tri: sc.add(a, d, STR, m - 12, 38 + 18 * prog)
            if k >= 8 and k < 50: sc.add(a + IN, BL - IN + 0.5, CHO, tri[0], int(30 + 40 * prog)); sc.add(a + IN, BL - IN + 0.5, CHO, tri[2], int(26 + 36 * prog))
        # 吸氣：豎琴往上；吐氣：鋼片琴往下
        for i, b in enumerate(breaths + homes):
            root, tri = CH[(i + 1) % len(CH)] if b not in homes else CH[(50 + homes.index(b)) % len(CH)]
            up = [tri[0], tri[1], tri[2], tri[3], tri[0] + 12, tri[1] + 12]
            for j, m in enumerate(up): sc.add(b + j * IN / 6, 2.2, HARP, m, 62)
            dn = [tri[3] + 12, tri[2] + 12, tri[0] + 12, tri[3]] if b not in homes else [tri[3] + 24, tri[2] + 12, tri[1] + 12, tri[0] + 12, tri[3], tri[2], tri[0]]
            step = (BL - IN) / (len(dn) + 1)
            for j, m in enumerate(dn): sc.add(b + IN + 0.2 + j * step, 2.5, CEL, m, 58)
        mus = render(sc, T); mus = reverb(mus, 4.5, 0.45); mus = mus / (np.abs(mus).max() or 1)
        lines = [l for l in D["lines"] if l.get("v") == ver]
        dur = json.load(open(DURS)) if os.path.exists(DURS) else {}
        g = np.ones(N, np.float32)
        for l in lines:
            a, b = l["at"], l["at"] + max(dur.get(f"zh/{l['id']}", 2.5), dur.get(f"en/{l['id']}", 2.5))
            w = np.clip(np.minimum((tt - a + 0.3) / 0.3, (b + 0.6 - tt) / 0.6), 0, 1); g = np.minimum(g, 1 - 0.4 * w)
        bed += mus[:N] * g * 0.30
        # 尺度環境音
        zt = np.array([zfun(ver, x) for x in np.arange(0, T + 1, 0.05)]); z = np.interp(tt, np.arange(0, T + 1, 0.05), zt)
        k_body = np.clip((-1.6 - z) / 0.6, 0, 1); k_sea = np.clip((z + 1.6) / 0.6, 0, 1) * np.clip((6.4 - z) / 0.8, 0, 1)
        k_wind = np.clip((z - 3.6) / 0.8, 0, 1) * np.clip((7.4 - z) / 0.8, 0, 1); k_space = np.clip((z - 6.6) / 1.0, 0, 1)
        w = rng.standard_normal(N).astype(np.float32)
        sea = ss.lfilter(*ss.butter(2, 700 / (SR / 2)), w).astype(np.float32); sea /= np.abs(sea).max(); sea *= (0.55 + 0.45 * np.sin(2 * np.pi * tt / 7.5)).astype(np.float32)
        wind = ss.lfilter(*ss.butter(2, [300 / (SR / 2), 1800 / (SR / 2)], "band"), w).astype(np.float32); wind /= np.abs(wind).max(); wind *= (0.6 + 0.4 * np.sin(2 * np.pi * tt / 11)).astype(np.float32)
        space = (np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82.5 * tt + 1) + 0.3 * np.sin(2 * np.pi * 110.3 * tt)).astype(np.float32) * (0.7 + 0.3 * np.sin(2 * np.pi * tt / 13)).astype(np.float32)
        body = ss.lfilter(*ss.butter(2, 200 / (SR / 2)), w).astype(np.float32); body /= np.abs(body).max()
        bed += sea * k_sea * 0.10 + wind * k_wind * 0.05 + space * k_space * 0.025 + body * k_body * 0.06
        thump = (np.sin(2 * np.pi * np.cumsum(np.linspace(70, 40, int(0.18 * SR))) / SR) * np.exp(-np.arange(int(0.18 * SR)) / SR * 18)).astype(np.float32)
        x = 0.4
        while x < T:
            kb = float(np.interp(x, tt[::480], k_body[::480]))
            if kb > 0.02: put(bed, x, thump, 0.25 * kb); put(bed, x + 0.32, thump, 0.15 * kb)
            x += 1.0
        # 呼吸聲＋吐氣時的風切
        inhale, exhale = read_wav(f"{AD}/public/feelful/inhale.wav"), read_wav(f"{AD}/public/feelful/exhale.wav")
        for b in breaths + homes:
            put(bed, b, inhale, 0.16); put(bed, b + IN, exhale, 0.18)
            d = BL - IN; n = int(d * SR); sw = ss.lfilter(*ss.butter(2, [400 / (SR / 2), 3000 / (SR / 2)], "band"), rng.standard_normal(n)).astype(np.float32)
            put(bed, b + IN, sw / np.abs(sw).max() * np.sin(np.pi * np.arange(n) / n) ** 2, 0.035 if b not in homes else 0.07)
        fo = int(2.0 * SR); bed[int(T * SR) - fo:int(T * SR)] *= np.linspace(1, 0, fo); bed = bed[:int(T * SR)]
        bed *= 2.0   # 11/09：配樂比口白低 16 dB → 拉高 6 dB
        pk = np.abs(bed).max(); bed = (0.8 * np.tanh(bed / 0.8)).astype(np.float32)
        write_wav(f"{PUB}/bed_{ver}.wav", bed); print(f"bed_{ver}.wav {T:.1f}s 原峰值 {pk:.2f}")


def step_sounds_park06():
    """章魚樂園 EP6 激流泛舟音效床（蜂鳴呼吸 4 吸＋8 哼，11/09 自由發揮版）：時間軸＝levels/park06.json（breaths／zones／noise）。
    河聲（急流大、山洞小＋滴水回聲）、急流段鼓（140 BPM 手鼓）、其他段空靈陶笛 ethereal_music（增益 0.12）、
    ★導引哼聲（130 Hz 鼻音「嗯」，觀眾可以跟著哼；山洞加殘響、回音洞第 3 口起加五度＋八度和聲＝山洞回答）、
    雜音飛蟲嗡嗡聲（音量＝雜音計，哼的時候變小）、回音反彈、大聲哼的破音＋咳嗽、每口點亮的叮鈴、跳魚、瀑布轟聲、慢動作墜落、落水大水花、螢光湖。"""
    sys.path.insert(0, f"{AD}/../park"); from ethereal_music import ethereal_music, reverb
    v = D["versions"]["long"]; T = v["total"]; BR = v["breaths"]; DEMO = v["demo"]; NK = v["noise"]; BLK = 12
    N = int(T * SR) + SR; bed = np.zeros(N, np.float32); tt = np.arange(N) / SR
    rng = np.random.default_rng(6)
    def zk(a, b, fi=1.5, fo=1.5): return (np.clip((tt - a) / fi, 0, 1) * np.clip((b - tt) / fo, 0, 1)).astype(np.float32)
    rap = zk(0, 13) + zk(123, 150) + zk(226, 248); cav = zk(58, 123) + zk(150, 226); lag = np.clip((tt - 300) / 2, 0, 1)
    # 河聲：低通噪音（急流大聲＋高頻多）
    import scipy.signal as ss
    w = rng.standard_normal(N).astype(np.float32)
    lo = ss.lfilter(*ss.butter(2, 500 / (SR / 2)), w).astype(np.float32); hi = ss.lfilter(*ss.butter(2, [800 / (SR / 2), 4000 / (SR / 2)], "band"), w).astype(np.float32)
    lo /= np.abs(lo).max(); hi /= np.abs(hi).max()
    bed += lo * (0.05 + 0.18 * rap + 0.02 * cav) * (1 - 0.6 * lag) + hi * (0.012 + 0.07 * rap)
    # 瀑布轟聲：226 起變大、到邊緣最大、落下時最大、湖裡退成遠方
    roar = ss.lfilter(*ss.butter(2, 220 / (SR / 2)), rng.standard_normal(N)).astype(np.float32); roar /= np.abs(roar).max()
    rg = np.clip((tt - 226) / 20, 0, 1) * (0.25 + 0.75 * np.clip((tt - 246) / 46, 0, 1)) * (1 - 0.75 * np.clip((tt - 250) / 30, 0, 1) * (tt < 292)) 
    rg = np.where(tt >= 292, 0.9 * (1 - np.clip((tt - 300) / 6, 0, 1)) + 0.12, rg)
    bed += roar * rg * 0.22
    # 山洞滴水
    plink = lambda f: mx(tone(f, 0.35, 0.5, 9), tone(f * 1.5, 0.25, 0.25, 12))
    for a, b in ((58, 123), (150, 226), (300, T)):
        for x in rng.uniform(a, b, int((b - a) * 0.9)): put(bed, x, plink(rng.uniform(900, 1800)), 0.035)
    lines = [l for l in D["lines"] if l.get("v") == "long"]
    dur = json.load(open(DURS)) if os.path.exists(DURS) else {}
    duck = [(l["at"], l["at"] + max(dur.get(f"zh/{l['id']}", 2), dur.get(f"en/{l['id']}", 2))) for l in lines]
    # 音樂：空靈陶笛（急流段淡出）＋急流手鼓
    m = ethereal_music(T, [DEMO] + BR, night=lambda t: min(1, max(0, (t - 160) / 80)), duck=duck, BLK=BLK)[:N]
    m = np.pad(m, (0, max(0, N - len(m))))
    bed += m * 0.12 * (1 - np.clip(rap, 0, 1) * 0.85)
    bt = 60 / 140
    kick = (np.sin(2 * np.pi * np.cumsum(np.linspace(120, 50, int(0.25 * SR))) / SR) * np.exp(-np.arange(int(0.25 * SR)) / SR * 14)).astype(np.float32)
    slap = (noise(0.08, 1, 0.6) * env(int(0.08 * SR), 0.002, 0.07)).astype(np.float32)
    tom = lambda f: (np.sin(2 * np.pi * np.cumsum(np.linspace(f, f * 0.7, int(0.3 * SR))) / SR) * np.exp(-np.arange(int(0.3 * SR)) / SR * 10)).astype(np.float32)
    for a, b in ((0.3, 12.5), (123.5, 149), (226.5, 247.5)):
        x = a; i = 0
        while x < b:
            g = min(1, (x - a) / 1.0, (b - x) / 1.5)
            if i % 4 in (0, 2): put(bed, x, kick, 0.30 * g)
            if i % 4 in (1, 3): put(bed, x, slap, 0.10 * g)
            if i % 8 == 7: put(bed, x + bt / 2, tom(180), 0.12 * g)
            if i % 2: put(bed, x + bt / 2, slap, 0.05 * g)
            x += bt; i += 1
    # 雜音飛蟲：嗡嗡（鋸齒波 AM），音量＝雜音計；哼的時候小一半
    nz = np.interp(tt, [a for a, _ in NK] + [T], [b for _, b in NK] + [NK[-1][1]]) / 100
    hum_on = np.zeros(N, np.float32)
    for s0 in [DEMO] + BR:
        a, b = int((s0 + 4) * SR), int(min(T, s0 + BLK) * SR); hum_on[a:b] = 1
    hum_on = np.convolve(hum_on, np.ones(int(0.3 * SR)) / int(0.3 * SR), mode="same").astype(np.float32)
    ph = np.cumsum(210 + 25 * np.sin(2 * np.pi * 3.1 * tt) + 15 * np.sin(2 * np.pi * 7.3 * tt)) / SR
    buzz = (2 * (ph % 1) - 1).astype(np.float32) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * tt)).astype(np.float32)
    buzz = ss.lfilter(*ss.butter(2, [150 / (SR / 2), 2500 / (SR / 2)], "band"), buzz).astype(np.float32)
    bed += buzz / (np.abs(buzz).max() or 1) * nz * (1 - 0.6 * hum_on) * (tt < 300.5) * 0.045
    # ★導引哼聲：130 Hz 鼻音
    def hum(d, f0=130.0, bright=1.0):
        n = int(d * SR); x = np.arange(n) / SR
        f = f0 * (1 + 0.006 * np.sin(2 * np.pi * 5.2 * x)); p = 2 * np.pi * np.cumsum(f) / SR
        y = sum((1 / k ** 1.3) * np.sin(k * p) * (1.4 if k in (2, 3) else 1) for k in range(1, 9))
        y = ss.lfilter(*ss.butter(2, [100 / (SR / 2), 1200 * bright / (SR / 2)], "band"), y)
        e = np.minimum(1, x / 0.35) * np.minimum(1, (d - x) / 0.8)
        return (y / np.abs(y).max() * e).astype(np.float32)
    inhale = read_wav(f"{AD}/public/feelful/inhale.wav")
    cave_t = lambda t: 58 <= t < 123 or 150 <= t < 226
    chime = np.concatenate([tone(f, 0.18, 0.4, 6) for f in (1319, 1568, 1976)] + [tone(2637, 0.8, 0.35, 3)])
    for i, s0 in enumerate([DEMO] + BR):
        put(bed, s0, inhale, 0.24)
        hd = 7.6 if s0 + 4 + 7.6 <= T else T - s0 - 4
        h = hum(hd)
        if cave_t(s0 + 4): r_ = reverb(h, 2.2, 0.45); h = (r_ * (np.sqrt((h ** 2).mean()) / (np.sqrt((r_ ** 2).mean()) + 1e-9))).astype(np.float32)
        put(bed, s0 + 4.1, h, 0.16)
        ci = i - 6   # 回音洞第 k 口（BR 索引 5..9 → i 6..10）
        if 0 <= ci - 2 <= 2 and 6 <= i <= 10 and ci >= 2:
            ch = mx(hum(hd - 0.6, 195.0, 0.9), hum(hd - 0.6, 260.0, 0.8) * 0.7, hum(hd - 0.6, 97.5, 1.2) * 0.6)
            rc = reverb(ch, 3.5, 0.6); put(bed, s0 + 4.7, rc * (np.sqrt((ch ** 2).mean()) / (np.sqrt((rc ** 2).mean()) + 1e-9)), 0.09)
        if 1 <= i <= 10: put(bed, s0 + 11.5, chime, 0.12)                                     # 每口點亮
    # 回音反彈（152.5）：念頭字的回聲 ping
    for k in range(6): put(bed, 152.5 + k * 0.45, mx(tone(700 - 40 * k, 0.4, 0.5, 5), tone(1050 - 60 * k, 0.3, 0.3, 6)), 0.10 * (1 - k / 8))
    # 大聲哼（156–158.8）：破音＋回聲更大；咳嗽
    loud = hum(2.8, 150.0, 2.5); loud = np.tanh(loud * 4).astype(np.float32); put(bed, 156.0, loud, 0.07)
    for k in range(3): put(bed, 156.6 + k * 0.7, loud[:int(0.6 * SR)] * env(int(0.6 * SR), 0.01, 0.3), 0.08 / (k + 1))
    cough = (noise(0.22, 1, 0.5) * env(int(0.22 * SR), 0.005, 0.15)).astype(np.float32)
    put(bed, 158.75, cough, 0.25); put(bed, 159.15, cough, 0.20)
    put(bed, 160.6, mx(tone(1568, 1.2, 0.5, 4), tone(2093, 1.0, 0.3, 5)), 0.25)
    # 片名、冷知識、任務卡、過關、警告、存檔
    jingle = np.concatenate([tone(f, 0.22, 0.45, 6) for f in (523, 659, 784)] + [tone(1047, 1.2, 0.5, 3)])
    ding = mx(tone(1568, 1.2, 0.5, 4), tone(2093, 1.0, 0.3, 5))
    put(bed, 8.2, jingle, 0.35); put(bed, 14.3, ding, 0.3); put(bed, 56.2, ding, 0.25)
    for a in (122.3, 225.3, 305.5): put(bed, a, jingle, 0.42)
    for k in range(9): put(bed, 235 + k, mx(tone(880, 0.25, 0.5, 6), tone(660, 0.25, 0.3, 6)), 0.08)
    put(bed, 339.8, jingle, 0.3); put(bed, 334.0, mx(tone(1319, 0.4, 0.5, 5), tone(1760, 0.6, 0.4, 4)), 0.25)
    # 跳魚
    plop = (np.sin(2 * np.pi * np.cumsum(np.linspace(400, 900, int(0.12 * SR))) / SR) * env(int(0.12 * SR), 0.003, 0.08)).astype(np.float32)
    put(bed, 131.0, plop, 0.18); put(bed, 132.3, plop, 0.2); put(bed, 132.35, noise(0.4, 1, 0.5) * env(int(0.4 * SR), 0.01, 0.3), 0.12)
    # 慢動作墜落：下滑音＋低頻轟；落水大水花；螢光湖亮起來的閃光
    swoop = (np.sin(2 * np.pi * np.cumsum(np.linspace(300, 70, int(8 * SR))) / SR) * env(int(8 * SR), 0.5, 1.0)).astype(np.float32)
    put(bed, 292.0, swoop, 0.06)
    sp = (noise(2.5, 1, 0.4) * np.exp(-np.arange(int(2.5 * SR)) / SR * 2.2)).astype(np.float32)
    put(bed, 300.0, sp, 0.55); put(bed, 300.0, kick, 0.5)
    for i in range(14): put(bed, 300.6 + i * 0.5, tone(1568 * 2 ** (i / 12 * 2 % 2), 0.9, 0.35, 3), 0.05)
    put(bed, STAMP_T if False else 309.6, jingle, 0.4)
    for k in range(240):                                                                              # 夜裡蟲鳴（湖）
        a = 300 + rng.random() * (T - 302); put(bed, a, tone(4200 + 600 * rng.random(), 0.06, 0.4, 30), 0.02)
    fo = int(2.5 * SR); bed[int(T * SR) - fo:int(T * SR)] *= np.linspace(1, 0, fo); bed = bed[:int(T * SR)]
    pk = np.abs(bed).max(); bed = (0.8 * np.tanh(bed / 0.8)).astype(np.float32)
    write_wav(f"{PUB}/bed_long.wav", bed); print(f"bed_long.wav {T:.1f}s 原峰值 {pk:.2f}（軟限幅）")


def step_sounds_park05():
    """章魚樂園 EP5 貝殼咖啡杯音效床（交替鼻孔 4-6）：時間軸＝levels/park05.json（三趟×8 口，波紋曲線 wave）。
    背景音樂 ethereal_music（11/09 用戶定案：空靈陶笛 v2、不加水聲），增益 0.15（比 EP4 的 0.30 小 50%）。
    其他：開場兩個小聲音、轉盤／杯子轉動、貝殼精啾啾（左粉高音、右藍低音）、亂坐狂轉呼呼聲＋暈「咚咿～」、
    炸雞滋滋聲、兩邊按住的錯誤音、波紋每降一次的水滴聲、月亮倒影閃光、月光杯章、小螃蟹腳步、夜裡蟲鳴。"""
    sys.path.insert(0, f"{AD}/../park"); from ethereal_music import ethereal_music
    v = D["versions"]["long"]; T = v["total"]; TRS = v["trips"]; WAVE = v["wave"]; BL = 10
    N = int(T * SR) + SR; bed = np.zeros(N, np.float32); tt = np.arange(N) / SR
    inhale, exhale, pad = read_wav(f"{AD}/public/feelful/inhale.wav"), read_wav(f"{AD}/public/feelful/exhale.wav"), read_wav(f"{AD}/public/feelful/pad.wav")
    bed += (np.tile(pad, int(N / len(pad)) + 1)[:N] * 0.04).astype(np.float32)
    nightf = np.clip((tt - 230) / 70, 0, 1)
    bed += (noise(T + 1, 1, 0.03)[:N] * 0.03 * (1 - 0.5 * nightf)).astype(np.float32)                   # 風
    lines = [l for l in D["lines"] if l.get("v") == "long"]
    dur = json.load(open(DURS)) if os.path.exists(DURS) else {}
    duck = [(l["at"], l["at"] + max(dur.get(f"zh/{l['id']}", 2), dur.get(f"en/{l['id']}", 2))) for l in lines]
    breaths = [s0 + k * BL for s0 in TRS for k in range(8)]
    m = ethereal_music(T, breaths + [145], night=lambda t: min(1, max(0, (t - 230) / 70)), duck=duck)
    put(bed, 0, m[:N], 0.15)   # 11/09 用戶：v2 當背景音樂、音量小 50%
    rng = np.random.default_rng(5)
    ding = mx(tone(1568, 1.2, 0.5, 4), tone(2093, 1.0, 0.3, 5))
    bigding = mx(tone(1047, 2.4, 0.5, 1.5), tone(1568, 2.0, 0.4, 2), tone(2093, 1.8, 0.3, 2.5))
    dingdong = np.concatenate([tone(1319, 0.45, 0.5, 5), tone(988, 0.9, 0.5, 4)])
    jingle = np.concatenate([tone(f, 0.22, 0.45, 6) for f in (523, 659, 784)] + [tone(1047, 1.2, 0.5, 3)])
    sw = lambda f0, f1, d: (np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, int(d * SR))) / SR) * env(int(d * SR), min(0.01, d * 0.2), min(0.25, d * 0.5))).astype(np.float32)
    def chirp(side, n=3):   # 貝殼精說話：幾個短音節，左粉高、右藍低
        f = 2200 if side == "L" else 1450; out = []
        for i in range(n):
            d = 0.07 + 0.04 * rng.random(); a = f * (0.9 + 0.25 * rng.random())
            out.append(sw(a, a * (1.25 if i % 2 else 0.85), d)); out.append(np.zeros(int(0.03 * SR), np.float32))
        return np.concatenate(out)
    whoosh = lambda d: (noise(d, 1, 0.25) * env(int(d * SR), d * 0.4, d * 0.5)).astype(np.float32)
    # 開場：兩個小聲音左右輪流（越來越快）
    a, i = 0.8, 0
    while a < 13.6: put(bed, a, chirp("R" if i % 2 else "L", 2), 0.10); a += max(0.45, 1.25 - i * 0.07); i += 1
    put(bed, 0.3, jingle, 0.3); put(bed, 39.0, dingdong, 0.35); put(bed, 45.5, ding, 0.3)
    # 看到咖啡杯：兩隻貝殼在吵
    for k, a in enumerate(np.arange(80, 90, 1.1)): put(bed, a, chirp("L" if k % 2 == 0 else "R"), 0.12)
    # 亂坐：狂轉呼呼聲（越轉越高）＋貝殼越喊越大聲＋暈＋警告＋放開轉盤
    n = int(41 * SR); x = np.arange(n) / SR
    spd = np.clip((x - 1) / 7, 0, 1) * np.clip((41 - x) / 5, 0, 1)
    whir = (noise(41, 1, 0.2)[:n] * (0.3 + 0.7 * spd) * (0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(0.5 + 6 * spd) / SR))).astype(np.float32)
    put(bed, 90, whir, 0.07)
    for k, a in enumerate(np.arange(90.5, 130, 0.6)): put(bed, a, chirp("L" if k % 2 == 0 else "R", 2), 0.10 + 0.06 * min(1, (a - 92) / 14))
    put(bed, 108.2, sw(900, 300, 0.8), 0.10); put(bed, 109.0, sw(300, 700, 0.6), 0.06)                       # 暈：咚咿～
    for a in (106.5, 107.3, 108.1, 108.9): put(bed, a, mx(tone(880, 0.3, 0.5, 2), tone(660, 0.3, 0.3, 2)), 0.10)
    put(bed, 131.0, sw(500, 200, 1.2), 0.06)                                                                 # 轉盤慢下來
    # 呼吸：吸（鼻子）＋吐；杯子轉過去／轉回來的輕輕呼聲；吸那邊的貝殼小聲啾一下
    WV = {round(t, 1): w for t, w in WAVE}
    for k, s0 in enumerate(breaths + [145]):
        put(bed, s0, inhale, 0.22); put(bed, s0 + 4.0, exhale, 0.26)
        put(bed, s0 + 0.3, whoosh(3.2), 0.035); put(bed, s0 + 4.5, whoosh(5.0), 0.03)
        side = "L" if (k % 8) % 2 == 0 else "R"
        if k < 24 and k != 10: put(bed, s0 + 0.6, chirp(side, 2), 0.04 + 0.06 * (1 - k / 24))
    plink = mx(tone(1320, 0.5, 0.4, 7), tone(1980, 0.4, 0.2, 9))
    for i in range(1, len(WAVE)):
        if WAVE[i][1] < WAVE[i - 1][1]: put(bed, WAVE[i][0], plink, 0.07)                                 # 波紋降一點：水滴
    for s0 in TRS: put(bed, s0 + 80.3, jingle, 0.45)
    # 反轉：炸雞滋滋聲 → 兩隻一起吵 → 兩邊都按住（吸吸吸、錯誤音）→ 提示叮
    SM = TRS[1] + 9 * BL + 4.6; PAN = TRS[1] + 10 * BL
    sizzle = (noise(PAN + 4 - (SM - 1.5), 1, 0.9) * (rng.random(int((PAN + 4 - SM + 1.5) * SR)) > 0.6)).astype(np.float32)
    sizzle *= env(len(sizzle), 1.0, 1.5); put(bed, SM - 1.5, sizzle, 0.05)
    for k, a in enumerate(np.arange(SM, PAN + 7.4, 0.35)): put(bed, a, chirp("L" if k % 2 == 0 else "R", 2), 0.12)
    sniff = (noise(0.35, 1, 0.6) * env(int(0.35 * SR), 0.03, 0.12)).astype(np.float32)
    for i in range(3): put(bed, PAN + 0.3 + i * 0.8, sniff, 0.18)
    put(bed, PAN + 4.2, mx(tone(220, 0.5, 0.6, 3), tone(233, 0.5, 0.5, 3)), 0.14)                         # 吸不到氣
    put(bed, PAN + 6.9, ding, 0.25)
    # 波紋歸零 → 月亮倒影 → 月光杯章 → 兩隻貝殼睡
    REF = TRS[2] + 80.6; OPN = TRS[2] + 83.3
    put(bed, TRS[2] + 80.3, bigding, 0.4)
    for i in range(10): put(bed, REF + i * 0.15, tone(1568 * 2 ** (i / 12 * 2), 0.8, 0.35, 3), 0.06)
    put(bed, OPN, jingle, 0.35)
    for k in range(260):                                                                                 # 夜裡蟲鳴
        a = 290 + rng.random() * (T - 292); put(bed, a, tone(4200 + 600 * rng.random(), 0.06, 0.4, 30), 0.025)
    put(bed, 480, noise(36, 1, 0.1) * env(36 * SR, 3, 4), 0.05)                                         # 潮池水聲
    tap = mx(tone(2400, 0.04, 0.5, 80), tone(3100, 0.03, 0.3, 90))
    for a in np.arange(494, 507, 0.33): put(bed, a, tap, 0.05 * max(0.2, 1 - (a - 495) / 11))               # 小螃蟹橫走
    for a in (496.1, 501.1): put(bed, a, noise(0.4, 1, 0.5) * env(int(0.4 * SR), 0.01, 0.3), 0.12)
    put(bed, 521.0, jingle, 0.45); put(bed, 521.3, ding, 0.3)
    fo = int(2.5 * SR); bed[int(T * SR) - fo:int(T * SR)] *= np.linspace(1, 0, fo); bed = bed[:int(T * SR)]
    pk = np.abs(bed).max(); bed = (0.8 * np.tanh(bed / 0.8)).astype(np.float32)
    write_wav(f"{PUB}/bed_long.wav", bed); print(f"bed_long.wav {T:.1f}s 原峰值 {pk:.2f}（軟限幅）")


def step_sounds_park04():
    """章魚樂園 EP4 海盜船音效床（生理嘆息 3-1-6）：時間軸＝levels/park04.json（三趟×8 口，箱數曲線 box）。
    背景音樂 andes_music（11/08 用戶選 A2：陶笛合奏加鼓，安地斯嘉年華風原創，macOS 內建 GM 真樂器音色）：一口 10 秒＝吸 3 小節上行、補一口高音、吐 6 小節下行。
    其他：開場通知叮叮、憋氣悶哼、船身嘎吱＋風聲、鼻子吸兩下＋嘴巴長吐、木箱落水「咚」、海鷗叫＋三箱砸下、慌的錯誤音、寶箱閃光、寄居蟹放下東西、夜裡蟲鳴。"""
    sys.path.insert(0, f"{AD}/../park"); from andes_music import andes_music
    v = D["versions"]["long"]; T = v["total"]; TRS = v["trips"]; BOX = v["box"]; BL = 10
    N = int(T * SR) + SR; bed = np.zeros(N, np.float32); tt = np.arange(N) / SR
    inhale, exhale, pad = read_wav(f"{AD}/public/feelful/inhale.wav"), read_wav(f"{AD}/public/feelful/exhale.wav"), read_wav(f"{AD}/public/feelful/pad.wav")
    bed += (np.tile(pad, int(N / len(pad)) + 1)[:N] * 0.05).astype(np.float32)
    nightf = np.clip((tt - 230) / 70, 0, 1)
    bed += (noise(T + 1, 1, 0.03)[:N] * 0.035 * (1 - 0.5 * nightf)).astype(np.float32)                  # 風
    ride = ((tt > 86) & (tt < 476)).astype(np.float32)
    bed += (noise(T + 1, 1, 0.01)[:N] * 0.05 * ride * (0.6 + 0.4 * np.sin(tt * 0.63))).astype(np.float32)   # 海浪
    lines = [l for l in D["lines"] if l.get("v") == "long"]
    dur = json.load(open(DURS)) if os.path.exists(DURS) else {}
    duck = [(l["at"], l["at"] + max(dur.get(f"zh/{l['id']}", 2), dur.get(f"en/{l['id']}", 2))) for l in lines]
    sighs = [s0 + k * BL for s0 in TRS for k in range(8)]
    m = andes_music(T, sighs + [145], night=lambda t: min(1, max(0, (t - 230) / 70)), duck=duck)
    put(bed, 0, m[:N], 0.30)   # 11/08 用戶：音樂小聲一點 → 0.42 再降到 0.30（約 -3 dB）
    rng = np.random.default_rng(4)
    ding = mx(tone(1568, 1.2, 0.5, 4), tone(2093, 1.0, 0.3, 5))
    bigding = mx(tone(1047, 2.4, 0.5, 1.5), tone(1568, 2.0, 0.4, 2), tone(2093, 1.8, 0.3, 2.5))
    dingdong = np.concatenate([tone(1319, 0.45, 0.5, 5), tone(988, 0.9, 0.5, 4)])
    jingle = np.concatenate([tone(f, 0.22, 0.45, 6) for f in (523, 659, 784)] + [tone(1047, 1.2, 0.5, 3)])
    sw = lambda f0, f1, d: (np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, int(d * SR))) / SR) * env(int(d * SR), 0.01, 0.25)).astype(np.float32)
    ping = mx(tone(1760, 0.25, 0.5, 12), tone(2637, 0.2, 0.3, 14))
    for i in range(9): put(bed, 0.8 + i * 1.35, ping, 0.16)                                               # 開場通知
    def creak(d=0.7):
        n = int(d * SR); ph = np.cumsum(140 + 60 * np.sin(np.linspace(0, 9, n)) + rng.random(n) * 30) / SR
        return (np.sign(np.sin(2 * np.pi * ph)) * 0.3 * env(n, 0.05, d * 0.5) * (0.5 + 0.5 * np.sin(np.linspace(0, 30, n)))).astype(np.float32)
    sniff = (noise(0.35, 1, 0.6) * env(int(0.35 * SR), 0.03, 0.12)).astype(np.float32)
    for s0 in sighs + [145]:
        put(bed, s0, inhale, 0.22); put(bed, s0 + 3.0, sniff, 0.16); put(bed, s0 + 4.0, exhale, 0.26)
        put(bed, s0 + 2.6, creak(), 0.05); put(bed, s0 + 7.0, creak(0.9), 0.05)
    for s0 in TRS: put(bed, s0 + 80.3, jingle, 0.45)
    put(bed, 0.3, jingle, 0.3); put(bed, 39.0, dingdong, 0.35); put(bed, 45.5, ding, 0.3)
    # 亂坐：憋氣悶哼、船卡卡、超重警報、第一口大吐
    hum = (tone(120, 1.0, 1, 50) * 0 ).astype(np.float32)
    for a in np.arange(94.5, 126.0, 1.6): put(bed, a, (np.sin(2 * np.pi * 150 * np.arange(int(1.2 * SR)) / SR) * env(int(1.2 * SR), 0.2, 0.5) * (0.6 + 0.4 * np.sin(np.arange(int(1.2 * SR)) / SR * 40))).astype(np.float32), 0.05)
    for a in np.arange(92.0, 128.0, 2.3): put(bed, a, creak(1.0), 0.07)
    for a in (106.5, 107.3, 108.1, 108.9): put(bed, a, mx(tone(880, 0.3, 0.5, 2), tone(660, 0.3, 0.3, 2)), 0.12)
    put(bed, 129.6, (noise(3.0, 1, 0.4) * env(int(3.0 * SR), 0.15, 1.2)).astype(np.float32), 0.14)       # 呼————
    # 木箱落水：飛出去 → 咚 → 水花
    thud = mx(tone(70, 0.4, 1, 10), tone(110, 0.3, 0.5, 14))
    splash = (noise(0.8, 1, 0.5) * env(int(0.8 * SR), 0.005, 0.25)).astype(np.float32)
    drops = [BOX[i][0] for i in range(1, len(BOX)) if BOX[i][1] < BOX[i - 1][1]]
    for a in drops: put(bed, a - 0.1, sw(500, 900, 0.3), 0.04); put(bed, a + 1.0, thud, 0.22); put(bed, a + 1.05, splash, 0.10)
    # 海鷗：叫聲 → 三箱砸下來 → 慌的那口錯誤音
    SEAG = TRS[1] + 9 * BL + 5.0; PAN = TRS[1] + 10 * BL
    caw = lambda: (sw(1300, 800, 0.35) * (0.6 + 0.4 * np.sin(np.arange(int(0.35 * SR)) / SR * 220))).astype(np.float32)
    for a in (SEAG - 3.5, SEAG - 2.6, SEAG - 0.4, SEAG + 2.8): put(bed, a, caw(), 0.10)
    for i in range(3): put(bed, SEAG + 0.6 + i * 0.18, thud, 0.25); put(bed, SEAG + 0.6 + i * 0.18, (noise(0.2, 1, 0.6) * env(int(0.2 * SR), 0.002, 0.06)).astype(np.float32), 0.12)
    for i in range(3): put(bed, PAN + 0.3 + i * 1.0, sniff, 0.22)
    put(bed, PAN + 4.6, mx(tone(220, 0.5, 0.6, 3), tone(233, 0.5, 0.5, 3)), 0.14)                       # 一箱都沒丟
    put(bed, PAN + 7.4, ding, 0.25)
    # 寶箱
    put(bed, 465.3, bigding, 0.4)
    for i in range(8): put(bed, 469.5 + i * 0.12, tone(1568 * 2 ** (i / 12 * 2), 0.6, 0.4, 4), 0.08)
    put(bed, 469.5, creak(0.5), 0.06)
    for k in range(260):                                                                               # 夜裡蟲鳴
        a = 290 + rng.random() * (T - 292); put(bed, a, tone(4200 + 600 * rng.random(), 0.06, 0.4, 30), 0.025)
    put(bed, 480, noise(36, 1, 0.1) * env(36 * SR, 3, 4), 0.05)                                       # 潮池水聲
    for a in (497.9, 500.9, 503.9): put(bed, a, noise(0.3, 1, 0.5) * env(int(0.3 * SR), 0.01, 0.2), 0.10); put(bed, a, tone(330, 0.2, 0.5, 20), 0.06)   # 寄居蟹放下東西
    put(bed, 505.5, sw(400, 900, 0.25), 0.06)                                                          # 換小殼「啵」
    for a in (496.1, 501.1): put(bed, a, noise(0.4, 1, 0.5) * env(int(0.4 * SR), 0.01, 0.3), 0.12)
    put(bed, 521.0, jingle, 0.45); put(bed, 521.3, ding, 0.3)
    fo = int(2.5 * SR); bed[int(T * SR) - fo:int(T * SR)] *= np.linspace(1, 0, fo); bed = bed[:int(T * SR)]
    pk = np.abs(bed).max(); bed = (0.8 * np.tanh(bed / 0.8)).astype(np.float32)
    write_wav(f"{PUB}/bed_long.wav", bed); print(f"bed_long.wav {T:.1f}s 原峰值 {pk:.2f}（軟限幅）")


def step_sounds_surf02():
    """衝浪 EP2 Tahiti 管浪音效床（4-7-8）：時間軸＝surf02course.ts。吸＝浪推高嘩聲；停＝浪管低鳴＋滴水；吐＝衝出噴霧＋白浪沖刷；座頭鯨噴氣＋落水；換段鈴 c3/c6。"""
    INTRO, END, IN, HOLD, OUT, ROUNDS = 15, 9, 4, 7, 8, 9
    R = IN + HOLD + OUT
    CS = [INTRO + i * R for i in range(ROUNDS + 1)]
    T = CS[-1] + END; N = int(T * SR) + SR; bed = np.zeros(N, np.float32); tt = np.arange(N) / SR
    inhale, exhale, pad = read_wav(f"{AD}/public/feelful/inhale.wav"), read_wav(f"{AD}/public/feelful/exhale.wav"), read_wav(f"{AD}/public/feelful/pad.wav")
    bed += (np.tile(pad, int(N / len(pad)) + 1)[:N] * 0.11).astype(np.float32)
    bed += (noise(T + 1, 1, 0.03)[:N] * 0.05).astype(np.float32)                                         # 遠方海浪底
    rng = np.random.default_rng(11)
    ding = mx(tone(1568, 1.2, 0.5, 4), tone(2093, 1.0, 0.3, 5))
    dingdong = np.concatenate([tone(1319, 0.45, 0.5, 5), tone(988, 0.9, 0.5, 4)])
    jingle = np.concatenate([tone(f, 0.22, 0.45, 6) for f in (523, 659, 784)] + [tone(1047, 1.2, 0.5, 3)])
    nI, nH, nO = int(IN * SR), int(HOLD * SR), int(OUT * SR)
    rumble = (noise(HOLD, 1, 0.012) + 0.5 * tone(46, HOLD, 1, 0)) * env(nH, 0.6, 1.2)                     # 浪管裡的低鳴
    for c in range(ROUNDS):
        si, sh_, so = CS[c], CS[c] + IN, CS[c] + IN + HOLD
        put(bed, si, inhale, 0.32); put(bed, so, exhale, 0.34)
        put(bed, si, noise(IN, 1, 0.08) * (np.linspace(0, 1, nI) ** 2).astype(np.float32), 0.08)           # 浪推高：越來越大
        put(bed, sh_, rumble, 0.09)
        for k in range(5):                                                                              # 浪唇滴水
            put(bed, sh_ + 0.8 + k * 1.2 + rng.random() * 0.4, tone(1400 + 900 * rng.random(), 0.18, 0.5, 22), 0.08)
        put(bed, so, noise(1.6, 1, 0.6) * env(int(1.6 * SR), 0.02, 1.4), 0.16)                          # 衝出浪管：噴霧
        put(bed, so + 0.2, noise(OUT - 0.2, 1, 0.25) * env(int((OUT - 0.2) * SR), 0.3, 4), 0.07)        # 白浪沖刷
    for a in (CS[1] + IN + HOLD + 2, CS[4] + IN + HOLD + 2, CS[7] + IN + HOLD + 2):                     # 座頭鯨：噴氣→落水
        put(bed, a + 0.2, noise(0.9, 1, 0.4) * env(int(0.9 * SR), 0.05, 0.6), 0.12)
        put(bed, a + 1.6, mx(tone(40, 1.4, 1, 3), noise(1.5, 0.6, 0.1) * env(int(1.5 * SR), 0.01, 1.2)), 0.2)
    put(bed, 0.3, ding, 0.35)
    for c in (3, 6): put(bed, CS[c], dingdong, 0.4)
    put(bed, CS[-1] + 0.3, jingle, 0.5)
    fo = int(1.5 * SR); bed[int(T * SR) - fo:int(T * SR)] *= np.linspace(1, 0, fo); bed = bed[:int(T * SR)]
    pk = np.abs(bed).max(); bed *= min(1.0, 0.8 / pk)
    write_wav(f"{PUB}/bed_long.wav", bed); print(f"bed_long.wav {T:.1f}s 峰值 {pk:.2f}")


# ── 渲染 ──
def sync():
    if not os.path.isdir(f"{WS}/node_modules"):
        old = [p for p in subprocess.run(["bash", "-c", "ls -d /private/tmp/claude-501/*/*/scratchpad/render/node_modules 2>/dev/null"], capture_output=True, text=True).stdout.split()]
        os.makedirs(WS, exist_ok=True)
        if old:
            print("複製 node_modules（第一次）…"); sh(["rsync", "-a", old[0], WS + "/"])
        for fn in ("package.json", "tsconfig.json", "remotion.config.ts"):
            shutil.copy(f"{AD}/{fn}", WS)
        if not old: sh(["npm", "install"], cwd=WS)
    shutil.copy(f"{A}/品牌/角色標準/awaluz7.js", f"{AD}/src/kit/awaluz7.gen.js")
    sh(["node", f"{AD}/src/kit/check_awaluz7.js"])  # 11/10：面罩白框＋框線等比例，不過就不渲染
    os.makedirs(f"{AD}/public/feelful/kit", exist_ok=True)
    shutil.copy(f"{A}/品牌/logo-simple-color-whitevisor.svg", f"{AD}/public/feelful/kit/logo-whitevisor.svg")
    sh(["rsync", "-a", "--delete", "--exclude", "._*", f"{AD}/src/", f"{WS}/src/"])
    sh(["rsync", "-a", "--exclude", "._*", f"{AD}/public/", f"{WS}/public/"])
    shutil.copy(f"{AD}/remotion.config.ts", WS)


def gate(draft):
    rows = load_rows()
    bad = [r["id"] for r in rows if r["status"] != "通過"]
    if not rows: bad = ["（還沒配音）"]
    if bad and not draft:
        sys.exit(f"⛔ 還有 {len(bad)} 句沒通過：{' '.join(bad[:20])}…\n   先 review → 用戶聽 → pass／redo。只想看畫面加 --draft。")
    return bad


def env_node():
    e = dict(os.environ); e["NODE_OPTIONS"] = ""; return e


def step_frames():
    sync()
    os.makedirs(OUTDIR, exist_ok=True)
    picks = {"short": [3, 7.2, 9, 11.5, 15, 21, 29, 48, 54, 58], "long": [3, 12, 33, 60, 240, 420, 560, 590]}
    if EP == "skate01": picks = {"long": [3, 9, 17, 22, 26, 70, 128, 175]}
    if EP == "skate02": picks = {"long": [3, 9, 17, 24, 28, 77, 141, 184]}
    if EP == "skate03": picks = {"long": [3, 17, 21, 25, 41, 86, 150, 181]}
    if EP == "surf01": picks = {"long": [3, 17, 20, 38, 80, 130, 160, 181]}
    if EP == "surf02": picks = {"long": [3, 20, 28, 48, 100, 120, 143, 190]}
    if EP == "park01": picks = {"long": [5, 26, 33, 47, 54, 80, 100, 108, 140, 167, 172, 180, 245, 298, 350, 400, 470, 483, 510, 527]}
    if ARGS and all(re.match(r"^[\d.]+$", a) for a in ARGS): picks = {"long": [float(a) for a in ARGS]}
    for ver, ts in picks.items():
        if ARGS and ver not in ARGS and not ARGS[0][0].isdigit(): continue
        pngs = []
        for t in ts:
            p = f"{WS}/out/{EP}_{ver}_{t}.png"
            sh(["npx", "remotion", "still", "src/index.ts", COMP[(ver, "zh")], p, f"--frame={int(t * FPS)}", "--log=error"], cwd=WS, env=env_node())
            pngs.append(p)
        cols = 5 if ver == "short" else 4
        if ver not in D["versions"]: continue
        out = f"{OUTDIR}/靜態總表-{ver}.png"
        ins = sum([["-i", p] for p in pngs], [])
        w = 360 if ver == "short" else 480
        flt = "".join(f"[{i}]scale={w}:-1[s{i}];" for i in range(len(pngs))) + "".join(f"[s{i}]" for i in range(len(pngs))) + f"xstack=inputs={len(pngs)}:layout=" + "|".join(
            f"{'+'.join(['w0'] * (i % cols)) or '0'}_{'+'.join(['h0'] * (i // cols)) or '0'}" for i in range(len(pngs)))
        sh(["ffmpeg", "-v", "error", "-y"] + ins + ["-filter_complex", flt, out])
        print("→", out)


def step_render():
    draft = "--draft" in ARGS
    gate(draft)
    sync()
    os.makedirs(OUTDIR, exist_ok=True)
    day = time.strftime("%Y%m%d")
    vers = [a for a in ARGS if a in ("short", "long")] or [x for x in ("short", "long") if x in D["versions"]]
    langs = [a for a in ARGS if a in ("zh", "en")] or LANGS
    for ver in vers:
        for lang in langs:
            comp = COMP[(ver, lang)]
            tmp = f"{WS}/out/{comp}.mp4"
            t0 = time.time()
            sh(["npx", "remotion", "render", "src/index.ts", comp, tmp, "--codec=h264", "--crf=18", "--log=error"], cwd=WS, env=env_node())
            ln = tmp.replace(".mp4", "-ln.mp4")  # 音量標準化（YouTube -14～-16 LUFS），畫面不重編碼
            sh(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", ln])
            os.replace(ln, tmp)
            stem = "FeelFul-身體裡的魔王-EP1-心跳魔王" if EP == "boss01" else f"FeelFul-{D['series']['zh']}-{D['name']['zh']}".replace(" ", "")
            name = f"{stem}-{NAME[(ver, lang)]}{'-草稿' if draft else ''}-{day}.mp4"
            shutil.copy(tmp, f"{OUTDIR}/{name}")
            print(f"✅ {name}（{dur(tmp):.1f}s，渲染 {time.time() - t0:.0f}s）")
            if ver == "long":  # 手機預覽：傳檔上限 30MB → 540p
                pv = f"{OUTDIR}/預覽-{NAME[(ver, lang)]}{'-草稿' if draft else ''}-540p.mp4"
                sh(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-vf", "scale=960:-2", "-c:v", "libx264", "-crf", "31", "-preset", "fast", "-c:a", "aac", "-b:a", "80k", pv])
                print("   預覽 →", pv)


def outputs():
    return sorted(p for p in os.listdir(OUTDIR) if p.endswith(".mp4") and not p.startswith("._")) if os.path.isdir(OUTDIR) else []


def step_check():
    for p in outputs():
        full = f"{OUTDIR}/{p}"; d = dur(full)
        r = subprocess.run(["ffmpeg", "-i", full, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
        mx = re.search(r"max_volume: ([-\d.]+)", r); mean = re.search(r"mean_volume: ([-\d.]+)", r)
        warn = "  ⚠ Shorts 超過 60 秒" if "Shorts" in p and d > 60 else ""
        print(f"{p}：{d:.1f}s，峰值 {mx.group(1) if mx else '?'} dB，平均 {mean.group(1) if mean else '?'} dB{warn}")
        sheet = f"{OUTDIR}/check-{p[:-4]}.jpg"
        n = 12; ts = [d * (i + 0.5) / n for i in range(n)]
        tmp = f"{WS}/out/chk"; os.makedirs(tmp, exist_ok=True)
        for i, t in enumerate(ts):
            sh(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", full, "-frames:v", "1", "-vf", "scale=320:-1", f"{tmp}/{i:02d}.jpg"])
        sh(["ffmpeg", "-v", "error", "-y", "-i", f"{tmp}/%02d.jpg", "-vf", "tile=6x2", sheet])
        print("   →", sheet)


def srt_time(s):
    ms = int(round(s * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def step_captions():
    rows = {r["id"]: r for r in load_rows()}
    os.makedirs(OUTDIR, exist_ok=True)
    for ver, v in D["versions"].items():
        ls = sorted([l for l in D["lines"] if l["v"] == ver], key=lambda l: line_at(v, l))
        for code, key, durlang in (("zh-TW", "zh", "zh"), ("en", "en", "en"), ("es", "es", "en")):
            out = []
            for i, l in enumerate(ls):
                a = line_at(v, l); d = (rows.get(f"{durlang}/{l['id']}") or {}).get("duration") or 2.5
                nxt = line_at(v, ls[i + 1]) if i + 1 < len(ls) else total(v)
                b = min(max(a + d + 0.3, a + 1.2), nxt - 0.05)
                out.append(f"{len(out) + 1}\n{srt_time(a)} --> {srt_time(b)}\n{l.get(key) or l['en']}\n")
            p = f"{OUTDIR}/{EP}-{ver}.{code}.srt"
            open(p, "w", encoding="utf-8").write("\n".join(out)); print("→", p)


def step_thumbs():
    picks = {"Shorts": [7.2, 31, 57], "長片": [3, 120, 430] if EP == "boss01" else [17, 75, 127]}
    for p in outputs():
        for i, t in enumerate(picks["Shorts" if "Shorts" in p else "長片"]):
            o = f"{OUTDIR}/thumb-{p[:-4]}-{i + 1}.jpg"
            sh(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", f"{OUTDIR}/{p}", "-frames:v", "1", "-q:v", "2", o]); print("→", o)


def mmss(s): return f"{int(s // 60)}:{int(s % 60):02d}"


def step_meta():
    if D.get("titles"):
        out = [f"# {D['name']['zh']}：YouTube 標題說明（make_breath.py meta 從 {EP}.json 的 titles 產生）", ""]
        for lang, lab in (("zh", "中文"), ("en", "EN"), ("es", "ES")):
            t = D["titles"][lang]
            out += [f"### {lab}" + (f"　⚠ 標題 {len(t)} 字，超過 100" if len(t) > 100 else ""), "**標題**", "```", t, "```", "**說明**", "```", D["desc"][lang], "```", ""]
        os.makedirs(OUTDIR, exist_ok=True); p = f"{OUTDIR}/YouTube標題說明.md"; open(p, "w", encoding="utf-8").write("\n".join(out)); print("→", p); return
    sys.path.insert(0, f"{A}/scripts")
    from youtube_meta import TECH, TECH_ES, SAFE_ZH, SAFE_EN, SAFE_ES, SUB  # noqa: E402
    tz, te, sz, se = TECH[D["tech"]]; tes, ses = TECH_ES[D["tech"]]
    M, nm, sr = D["meta"], D["name"], D["series"]
    vL = D["versions"]["long"]
    ch = [(0, "冷開場：心跳魔王回來了", "Cold open: the boss is back", "Inicio: el jefe volvió"), (30, "呼吸法說明（吸 4 吐 6）", "How to breathe (in 4, out 6)", "Cómo respirar (inhala 4, exhala 6)")]
    for r, zh_, en_, es_ in ((0, "第一階段：打下心跳", "Stage 1: bring the heartbeat down", "Etapa 1: baja el latido"), (18, "第二階段：把胡思亂想吹走", "Stage 2: blow away racing thoughts", "Etapa 2: sopla los pensamientos"), (36, "第三階段：抱住小心臟（可閉眼）", "Stage 3: hold the little heart (eyes closed OK)", "Etapa 3: abraza el corazoncito")):
        ch.append((seg_start(vL, r, "in"), zh_, en_, es_))
    ch.append((play_end(vL), "片尾：下一隻魔王", "Ending: the next boss", "Final: el próximo jefe"))
    # 11/11 用戶：標題不提「呼吸練習電玩」，改提用途呼吸（睡前／焦慮／減壓／提神呼吸）；json meta.use 可指定
    U = M.get("use", {"zh": "焦慮呼吸", "en": "Breathing for Anxiety", "es": "Respiración para la ansiedad"})
    mins = M.get("minutes", 10)
    T = {
        ("short", "zh"): f"{M['hook_short']['zh']}｜{U['zh']} {tz} · FeelFul",
        ("short", "en"): f"{M['hook_short']['en']} | {U['en']} {te} · FeelFul",
        ("short", "es"): f"{M['hook_short']['es']} | {U['es']} {tes} · FeelFul",
        ("long", "zh"): f"{U['zh']} {mins} 分鐘 {tz}｜{M['hook_long']['zh']} · {sr['zh']} EP1",
        ("long", "en"): f"{mins}-Minute {U['en']} | {M['hook_long']['en']} | {sr['en']} EP1",
        ("long", "es"): f"{U['es']} {mins} min | {M['hook_long']['es']} | {sr['es']} EP1",
    }
    def desc(ver, lang):
        steps = {"zh": sz, "en": se, "es": ses}[lang]
        head = {"zh": f"🫁 這是教呼吸練習的電玩影片。等一下要做：{steps}", "en": f"🫁 A breathing-exercise game video. What we'll do: {steps}", "es": f"🫁 Un videojuego para practicar la respiración. Haremos: {steps}"}[lang]
        body = {
            "zh": f"《{sr['zh']}》EP1〈{nm['zh']}〉：緊張時大家都說深呼吸，可是猛吸氣反而更喘。吸氣時心跳會快一點、吐氣時慢一點，所以這關的武器是：吐得比吸得長。\n畫面上的 BPM 是遊戲數字，不是你的真實心率。",
            "en": f"{sr['en']} EP1 – {nm['en']}: everyone says \"take a deep breath,\" but gulping air can make it worse. Your heart speeds up a little as you breathe in and slows as you breathe out — so the weapon here is a longer exhale.\nThe BPM on screen is a game number, not your real heart rate.",
            "es": f"{sr['es']} EP1 – {nm['es']}: todos dicen \"respira hondo\", pero tragar aire puede empeorarlo. El corazón se acelera un poco al inhalar y se frena al exhalar: aquí el arma es exhalar más largo.\nLas pulsaciones en pantalla son del juego, no tu ritmo real.",
        }[lang]
        link = {"short": {"zh": "▶ 完整 10 分鐘魔王戰：（長片連結）", "en": "▶ Full 10-minute boss fight: (long video link)", "es": "▶ Pelea completa de 10 minutos: (enlace)"},
                "long": {"zh": "▶ 1 分鐘版：（Shorts 連結）", "en": "▶ 1-minute version: (Shorts link)", "es": "▶ Versión de 1 minuto: (enlace)"}}[ver][lang]
        chap = "\n".join(f"{mmss(t)} {[z, e, s][['zh', 'en', 'es'].index(lang)]}" for t, z, e, s in ch) if ver == "long" else ""
        sub = {"zh": f"👉 訂閱 FeelFul，深呼吸，用遊戲學習：{SUB}", "en": f"👉 Subscribe to FeelFul – breathe deep, learn through play: {SUB}", "es": f"👉 Suscríbete a FeelFul: {SUB}"}[lang]
        safe = {"zh": SAFE_ZH, "en": SAFE_EN, "es": SAFE_ES}[lang]
        tags = {"zh": "#呼吸練習 #呼吸遊戲 #放鬆 #FeelFul #CalmQuest", "en": "#breathingexercise #breathinggame #calm #FeelFul #CalmQuest", "es": "#respiracion #calma #FeelFul #CalmQuest"}[lang] + (" #shorts" if ver == "short" else "")
        return "\n\n".join(x for x in [head, body, link, chap, sub, safe, tags] if x)
    out = [f"# {sr['zh']} EP1 {nm['zh']}：YouTube 標題說明（make_breath.py meta 產生）", ""]
    for ver in ("short", "long"):
        out.append(f"## {'Shorts' if ver == 'short' else '長片 16:9'}")
        for lang, lab in (("zh", "中文"), ("en", "EN"), ("es", "ES")):
            t = T[(ver, lang)]
            out += [f"### {lab}" + (f"　⚠ 標題 {len(t)} 字，超過 100" if len(t) > 100 else ""), "**標題**", "```", t, "```", "**說明**", "```", desc(ver, lang), "```", ""]
    os.makedirs(OUTDIR, exist_ok=True)
    p = f"{OUTDIR}/YouTube標題說明.md"; open(p, "w", encoding="utf-8").write("\n".join(out)); print("→", p)


def step_pack():
    files = sorted(f for f in os.listdir(OUTDIR) if not f.startswith("._"))
    rows = load_rows()
    ok = rows and all(r["status"] == "通過" for r in rows)
    lines = [f"# {EP} 上傳檢查表（{time.strftime('%Y-%m-%d %H:%M')}）", "",
             f"- 配音：{'✅ 全部通過' if ok else '⚠ 有句子沒通過（成片是草稿）'}",
             "- 上傳（手動，專案未審核會被鎖私人）：Shorts 中文／EN、長片中文／EN；額度：上傳 1,600、字幕 400／檔、一天 10,000",
             "- 每支：標題說明照 YouTube標題說明.md、字幕上傳 SRT（zh-TW／en／es）、封面從 thumb-* 挑一張",
             "- Shorts 說明欄補長片連結、長片說明欄補 Shorts 連結；Shorts 掛「相關影片」＝長片", "", "## 檔案"] + [f"- {f}" for f in files]
    p = f"{OUTDIR}/上傳檢查表.md"; open(p, "w", encoding="utf-8").write("\n".join(lines)); print("→", p)


STEPS = {"vo": step_vo, "review": step_review, "pass": lambda: step_mark("通過"), "redo": lambda: step_mark("需重錄"), "status": step_status,
         "sounds": step_sounds_zoom07 if EP == "zoom07" else step_sounds_park06 if EP == "park06" else step_sounds_park05 if EP == "park05" else step_sounds_park04 if EP == "park04" else step_sounds_park01 if EP == "park01" else step_sounds_park02 if EP == "park02" else step_sounds_park03 if EP == "park03" else step_sounds_skate if EP.startswith("skate") else step_sounds_surf02 if EP == "surf02" else step_sounds_surf if EP.startswith("surf") else step_sounds, "frames": step_frames, "render": step_render, "check": step_check, "captions": step_captions,
         "thumbs": step_thumbs, "meta": step_meta, "pack": step_pack}
if STEP == "all":
    for s in ("sounds", "render", "check", "captions", "thumbs", "meta", "pack"):
        print(f"\n━━ {s} ━━"); STEPS[s]()
elif STEP in STEPS:
    STEPS[STEP]()
else:
    sys.exit(__doc__)
