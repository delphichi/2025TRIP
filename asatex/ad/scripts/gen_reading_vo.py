"""書情對談：從腳本 md 產配音稿＋台詞資料表（每集共用）。

用法（NN＝集數程式編號，EP03＝05）：
  python3 ad/scripts/gen_reading_vo.py 05 <腳本.md>   產 feelful_readingNN_vo.sh＋lines.json（不呼叫 Fish）
  python3 ad/scripts/gen_reading_vo.py 05 --check     依音檔填 audio／duration，狀態 待配音→待檢查
  python3 ad/scripts/gen_reading_vo.py 05 --pass a01 a02   標「通過」
  python3 ad/scripts/gen_reading_vo.py 05 --redo b05       標「需重錄」
  python3 ad/scripts/gen_reading_vo.py 05 --todo      印出還沒通過的 id → bash feelful_readingNN_vo.sh $(… --todo)
  python3 ad/scripts/review_vo.py 05                  做試聽頁（傳手機一句一句聽）
★ 規則（10/27 用戶）：一句一檔、用戶逐句聽過才標通過；錯了只重錄那句；全部通過才合併（reading_durs.py 會擋）。

lines.json 每句欄位：
  id, seg, who, sub（正確字幕）, say（送進配音的字）, tag（語氣）, watch（配音後要特別聽的詞）,
  audio（音檔路徑）, duration（實際秒數）, status（待配音／待檢查／通過／需重錄）
改稿重跑時：同講者同字幕 → 沿用舊編號＋audio／duration／status；新句或改過的句 → 新編號、「待配音」。編號不重排。
多音字：共用表 ad/scripts/polyphones.json；稿裡出現沒分類的多音字 → 產稿失敗，先補表。
語氣標籤：ad/public/feelful/readingNN/tags.json（{"台詞全文": "[soft] "}，可選）。
"""
import json
import os
import re
import subprocess
import sys

A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
AD = f"{A}/ad"
SP = {"雨婷": ("a", "$A"), "阿健": ("b", "$B"), "旁白": ("n", "$N")}
SOFT_SEG = {"呼吸"}  # 段落標題含這些字 → 預設 [soft]
PH = json.load(open(f"{AD}/scripts/polyphones.json", encoding="utf-8"))


def scan(sub):
    """回傳 (say, watch, unknown)：照表換字；risky 字沒被任何清單蓋到 → unknown。"""
    covered = [False] * len(sub)
    watch = []
    for w in PH["ok"] + PH["watch"]:
        for m in re.finditer(re.escape(w), sub):
            for i in range(m.start(), m.end()):
                covered[i] = True
            if w in PH["watch"]:
                watch.append(w)
    say = sub
    for a, b in PH["replace"]:
        for m in re.finditer(re.escape(a), sub):
            for i in range(m.start(), m.end()):
                covered[i] = True
        say = say.replace(a, b)
    unknown = sorted({sub[max(0, i - 1):i + 2] for i, ch in enumerate(sub) if ch in PH["risky_chars"] and not covered[i]})
    return say.replace("「", "").replace("」", "").replace("《", "").replace("》", ""), sorted(set(watch)), unknown


def paths(nn):
    d = f"{AD}/public/feelful/reading{nn}"
    return d, f"{d}/lines.json", f"{AD}/scripts/feelful_reading{nn}_vo.sh"


def build(nn, src):
    d, lj, sh_path = paths(nn)
    os.makedirs(d, exist_ok=True)
    old_rows = json.load(open(lj, encoding="utf-8")) if os.path.exists(lj) else []
    # ★ 固定編號（10/27）：同一位講者、同一句字幕 → 沿用舊編號＋音檔；新句子拿新編號（不重排）
    #   這樣插入／刪除句子，其他句的音檔、字卡記號、白板、Shorts 都不會跑掉
    pool = {}
    for o in old_rows:
        pool.setdefault((o["who"], o["sub"]), []).append(o)
    top = {"a": 0, "b": 0, "n": 0}
    for o in old_rows:
        top[o["id"][0]] = max(top[o["id"][0]], int(o["id"][1:]))
    used = set()

    def take(who, sub):
        for o in pool.get((who, sub), []):
            if o["id"] not in used:
                used.add(o["id"])
                return o
        return None

    def new_id(p):
        top[p] += 1
        used.add(f"{p}{top[p]:02d}")
        return f"{p}{top[p]:02d}"
    tags = json.load(open(f"{d}/tags.json", encoding="utf-8")) if os.path.exists(f"{d}/tags.json") else {}
    body = open(src, encoding="utf-8").read().split("\n## Shorts")[0]
    seg, title, rows, out, bad = "", "", [], [], []
    for line in body.splitlines():
        m = re.match(r"^### (段 \d+)｜(.+?)(　|$)", line)
        if m:
            seg, title = m.group(1), m.group(2)
            out.append(f"# {seg} {title}")
            continue
        m = re.match(r"^(雨婷|阿健|旁白)：(.+)$", line)
        if not m:
            continue
        who, sub = m.groups()
        p, var = SP[who]
        o = take(who, sub)
        lid = o["id"] if o else new_id(p)
        say, watch, unknown = scan(sub)
        if unknown:
            bad.append((lid, unknown))
        tag = tags.get(sub) or ("[calm] " if who == "旁白" else "") or ("[soft] " if any(k in title for k in SOFT_SEG) else "")
        r = {"id": lid, "seg": seg, "who": who, "sub": sub, "say": say, "tag": tag, "watch": watch,
             "audio": None, "duration": None, "status": "待配音"}
        if o and o.get("status") and o.get("say") == say:
            r.update({k: o.get(k) for k in ("audio", "duration", "status")})
        rows.append(r)
        out.append(f'tts {lid} {var} "{tag}{say}"')
        if tags.get("__laugh_after__") == sub:  # 這句之後加雨婷笑聲
            o2 = take("雨婷", "（笑）")
            lid2 = o2["id"] if o2 else new_id("a")
            r2 = {"id": lid2, "seg": seg, "who": "雨婷", "sub": "（笑）", "say": "呵呵呵。", "tag": "[laughing] ",
                  "watch": [], "audio": None, "duration": None, "status": "待配音"}
            if o2:
                r2.update({k: o2.get(k) for k in ("audio", "duration", "status")})
            rows.append(r2)
            out.append(f'tts {lid2} $A "[laughing] 呵呵呵。"')
    if bad:
        print("❌ 有沒分類的多音字，先加進 polyphones.json 的 ok／replace／watch 再產稿：")
        for lid, u in bad:
            print("  ", lid, u)
        sys.exit(1)
    tmpl = open(f"{AD}/scripts/feelful_reading04_vo.sh", encoding="utf-8").read()
    head = re.sub(r"^# FeelFul.*$", f"# FeelFul 書情對談 reading{nn} 配音稿（由 gen_reading_vo.py 從 {os.path.basename(src)} 產生，別手改）",
                  tmpl.split("# 段 0")[0], count=1, flags=re.M)
    head = re.sub(r"^# 稿：.*$", f"# 稿：asatex/{os.path.basename(src)}", head, count=1, flags=re.M)
    head = re.sub(r"^# ★多音字：.*$", "# ★多音字：共用表 ad/scripts/polyphones.json；字幕正確字在 lines.json 的 sub", head, count=1, flags=re.M)
    head = head.replace("reading04", f"reading{nn}").replace("Reading04", f"Reading{nn}")
    tail = "\nfor f in " + tmpl.split("\nfor f in ")[1]
    open(sh_path, "w", encoding="utf-8").write(head + "\n".join(out) + tail)
    json.dump(rows, open(lj, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    gone = [o["id"] for o in old_rows if o["id"] not in {r["id"] for r in rows}]
    if gone:
        print("⚠ 這些舊句子已刪除（音檔留著不用）：", " ".join(gone))
        refs = [f"{AD}/scripts/gen_reading{nn}_tsx.py", f"{d}/whiteboard.json", f"{d}/shorts.json"]
        for f in refs:
            if os.path.exists(f):
                hit = sorted({g for g in gone if re.search(rf'"{g}"', open(f, encoding="utf-8").read())})
                if hit:
                    print(f"   ✋ {os.path.basename(f)} 還掛在已刪除的句子上，要改：", " ".join(hit))
    w = [(r["id"], r["watch"]) for r in rows if r["watch"]]
    print(f"✅ {len(rows)} 句 → {os.path.relpath(sh_path, A)}、{os.path.relpath(lj, A)}")
    print("   要特別聽：", w or "無")
    print("   狀態：", {s: sum(r['status'] == s for r in rows) for s in ('待配音', '待檢查', '通過', '需重錄')})


def edit(nn, fn):
    _, lj, _ = paths(nn)
    rows = json.load(open(lj, encoding="utf-8"))
    for r in rows:
        fn(r)
    json.dump(rows, open(lj, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return rows


def main():
    nn, args = sys.argv[1], sys.argv[2:]
    d, _, _ = paths(nn)
    if args and args[0] == "--check":
        def f(r):
            wav = f"{d}/vo/{r['id']}.wav"
            if os.path.exists(wav):
                r["audio"] = os.path.relpath(wav, AD)
                r["duration"] = round(float(subprocess.check_output(
                    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav])), 2)
                if r["status"] == "待配音" or (r["status"] == "需重錄" and os.path.getmtime(wav) > r.get("redo_at", 0)):
                    r["status"] = "待檢查"
        rows = edit(nn, f)
        print({s: sum(r['status'] == s for r in rows) for s in ('待配音', '待檢查', '通過', '需重錄')},
              "總秒", round(sum(r["duration"] or 0 for r in rows), 1))
    elif args and args[0] in ("--pass", "--redo"):
        st = "通過" if args[0] == "--pass" else "需重錄"
        import time
        extra = {"redo_at": time.time()} if st == "需重錄" else {}
        edit(nn, lambda r: r.update(status=st, **extra) if r["id"] in args[1:] else None)
        print(st, args[1:])
    elif args and args[0] == "--todo":
        _, lj, _ = paths(nn)
        print(" ".join(r["id"] for r in json.load(open(lj, encoding="utf-8")) if r["status"] in ("待配音", "需重錄")))
    else:
        build(nn, args[0])


if __name__ == "__main__":
    main()
