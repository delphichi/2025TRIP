#!/bin/bash
# 合成：bash mux.sh → 長片 mp4（-14 LUFS）＋ 720p 預覽；先把分段畫面搬進 out-16x9/
cd "$(dirname "$0")"; D=20261026; mkdir -p out-16x9
for c in out-16x9-c*; do find "$c" -name 'f*.jpg' ! -name '._*' -exec mv {} out-16x9/ \; ; done
ffmpeg -v error -y -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 mix_norm.wav
ffmpeg -v error -y -framerate 30 -i out-16x9/f%05d.jpg -i mix_norm.wav -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "FeelFul-毒花危機-16x9-$D.mp4"
ffmpeg -v error -y -i "FeelFul-毒花危機-16x9-$D.mp4" -vf scale=1280:-2 -c:v libx264 -preset medium -crf 26 -c:a aac -b:a 128k -movflags +faststart "預覽-毒花危機-720p.mp4"
ls -la *.mp4
