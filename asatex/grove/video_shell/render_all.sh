#!/bin/zsh
# 全片逐格：每個場景各載一次頁面，輸出到同一個資料夾（已存在的格跳過，可續跑）
OUT="${1:-/Volumes/Crucial X6/claudecode/2025TRIP/asatex/grove/video_shell/frames}"
G="/Volumes/Crucial X6/claudecode/2025TRIP/asatex/grove"
for s in "aerial 0 9" "path 9 30" "gate 30 41" "atrium 41 52" "top 52 73" "end 73 84"; do set -- ${=s}
  node "/Volumes/Crucial X6/claudecode/2025TRIP/asatex/lowpoly/roam/render.js" "$G/shell_video.html?v=$1" $2 $3 "$OUT" || exit 1; done
echo ALLDONE
