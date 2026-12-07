# 依配音檔長度產生 src/readingNNDurs.ts。用法：python3 reading_durs.py 03
import json, subprocess, sys, pathlib
nn = sys.argv[1]
root = pathlib.Path(__file__).resolve().parent.parent
vo = root / f"public/feelful/reading{nn}/vo"
# ★ 合併關卡（10/27）：每句都「通過」才准合併；--draft 只給預覽用，會大聲警告
lj = root / f"public/feelful/reading{nn}/lines.json"
if lj.exists():
    bad = [r["id"] for r in json.loads(lj.read_text(encoding="utf-8")) if r["status"] != "通過"]
    if bad and "--draft" not in sys.argv:
        sys.exit(f"✋ 還有 {len(bad)} 句沒通過，不合併：{' '.join(bad)}\n先 review_vo.py {nn} 試聽；只做預覽可加 --draft")
    if bad:
        print(f"⚠ 預覽用（--draft）：{len(bad)} 句還沒通過，不能當正式版：{' '.join(bad)}")
d = {}
for w in sorted(vo.glob("*.wav")):
    if w.name.startswith("._") or w.stem.endswith("_raw"): continue
    s = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(w)], capture_output=True, text=True).stdout.strip()
    d[w.stem] = round(float(s), 3)
out = root / f"src/reading{nn}Durs.ts"
out.write_text("// 由配音檔自動產生（重錄後重跑 scripts/reading_durs.py）\nexport const DURS: Record<string, number> = " + json.dumps(d) + ";\n")
print(len(d), "lines,", round(sum(d.values()), 1), "s speech")
