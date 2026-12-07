#!/bin/bash
# 從直式完整版切 Shorts，頭尾各淡入淡出 0.5 秒。
# 用法：bash cut_shorts.sh 來源.mp4 輸出前綴 "名稱|開始秒|結束秒" ...
SRC="$1"; PRE="$2"; shift 2; i=1
for spec in "$@"; do
  IFS='|' read -r name a b <<< "$spec"; d=$(python3 -c "print(round($b-$a,2))"); fo=$(python3 -c "print(round($b-$a-0.5,2))")
  ffmpeg -v error -y -ss "$a" -i "$SRC" -t "$d" -vf "fade=t=in:st=0:d=0.5,fade=t=out:st=$fo:d=0.5" -af "afade=t=in:st=0:d=0.5,afade=t=out:st=$fo:d=0.5" -c:v libx264 -crf 20 -preset medium -c:a aac -b:a 192k -movflags +faststart "${PRE}-short${i}-${name}-9x16-$(date +%Y%m%d).mp4" && echo "short$i $name ${d}s"
  i=$((i+1))
done
