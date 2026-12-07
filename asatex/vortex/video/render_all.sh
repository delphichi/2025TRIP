#!/bin/bash
# 六款同時逐格渲染（可中斷續跑）
cd "$(dirname "$0")"
for k in 01 02 03 04 05 06; do T=$(python3 -c "import json;print(json.load(open('tl_$k.json'))['total'])"); node render9.js "vid.html?k=$k" 0 $T "frames_$k" > "log_$k.txt" 2>&1 & done; wait; echo ALL DONE
