#!/bin/bash
# 抽查：bash sample.sh 9x16 "1 6 20 29 35" → scratchpad/s/<ar>-<t>.png ＋ 一張總覽
AR=$1; TS=$2; SP=/private/tmp/claude-501/-Users-delphichichi-outputs/2755d23f-7b00-4419-89a0-b632bb45b848/scratchpad/s
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
if [ "$AR" = "9x16" ]; then WS=1080,1920; else WS=1920,1080; fi
for t in $TS; do "$CH" --headless=new --use-angle=metal --enable-gpu --hide-scrollbars --window-size=$WS --virtual-time-budget=20000 --screenshot="$SP/$AR-$t.png" "http://localhost:8765/duck-shark/film/anim.html?ar=$AR&t=$t" 2>/dev/null; done
python3 - "$AR" "$TS" "$SP" <<'PY'
import sys
from PIL import Image, ImageDraw
ar, ts, sp = sys.argv[1], sys.argv[2].split(), sys.argv[3]
w, h = (270, 480) if ar == "9x16" else (480, 270)
cols = 6 if ar == "9x16" else 4
rows = (len(ts) + cols - 1) // cols
S = Image.new("RGB", (cols * (w + 6), rows * (h + 24)), "white"); d = ImageDraw.Draw(S)
for i, t in enumerate(ts):
    x, y = (i % cols) * (w + 6), (i // cols) * (h + 24)
    S.paste(Image.open(f"{sp}/{ar}-{t}.png").convert("RGB").resize((w, h)), (x, y)); d.text((x + 4, y + h + 4), f"t={t}", fill="black")
S.save(f"{sp}/sheet-{ar}.png")
PY
