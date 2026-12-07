#!/bin/bash
# 合成：bash mux.sh 9x16 | 16x9  → 成品 mp4（音量正規化到 -14 LUFS）；9x16 另外切四支 Short
cd "$(dirname "$0")"; AR=$1; D=20261026
ffmpeg -v error -y -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 mix_norm.wav 2>/dev/null || cp mix.wav mix_norm.wav
ffmpeg -v error -y -framerate 30 -i out-$AR/f%05d.jpg -i mix_norm.wav -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "FeelFul-章魚救援隊-$AR-$D.mp4"
if [ "$AR" = "9x16" ]; then
  for s in "L1 0 55" "L2 55 65" "L3 120 65" "L4 185 60.5"; do set -- $s
    ffmpeg -v error -y -ss $2 -t $3 -i "FeelFul-章魚救援隊-9x16-$D.mp4" -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "FeelFul-章魚救援隊-Short-$1-$D.mp4"
  done
fi
ls -la *.mp4
