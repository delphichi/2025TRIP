#!/bin/bash
# FeelFul CalmQuest LV.17「釣魚」配音：中文台灣女生聲（開場＋第一輪吸／停／吐＋結尾）、英文 Emily (meditation)（三輪各吸／停／吐）；
# 只重錄某幾句：bash feelful_fishing_vo.sh zh/hook zh/s0
# Fish 免費模型，去頭尾靜音，Whisper 驗證並印秒數（填回 Fishing.tsx 的 EN_LINES）。
cd "/Volumes/Crucial X6/claudecode/2025TRIP" || exit 1
K=$(grep '^FISH_AUDIO_API_KEY=' .env | cut -d= -f2-); OUT=asatex/ad/public/feelful/fishing; mkdir -p "$OUT/zh" "$OUT/en"
ZH=e855dc04a51f48549b484e41c4d4d4cc; EN=a325095a7cc049cebf39b1de9464fc73
ONLY="$*"
tts(){ [ -n "$ONLY" ] && [[ " $ONLY " != *" $1 "* ]] && return; BODY=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[1],"reference_id":sys.argv[2],"format":"wav","sample_rate":44100}, ensure_ascii=False))' "$3" "$2"); curl -s --max-time 240 -X POST https://api.fish.audio/v1/tts -H "Authorization: Bearer $K" -H "Content-Type: application/json" -H "model: s2.1-pro-free" -d "$BODY" -o "$OUT/$1_raw.wav" -w "$1 %{http_code}\n" && ffmpeg -v error -y -i "$OUT/$1_raw.wav" -ar 48000 -ac 1 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" "$OUT/$1.wav" && rm -f "$OUT/$1_raw.wav"; }
tts zh/hook $ZH "[soft] 我們去釣魚吧！跟著呼吸，釣滿一整桶。"
tts zh/s0   $ZH "[soft] 慢慢吸氣，把釣線丟出去。"
tts zh/s1   $ZH "[soft] 停住不動，小魚上鉤了。"
tts zh/s2   $ZH "[soft] 慢慢吐氣，把魚拉上來。"
tts zh/end  $ZH "[soft] 裝滿一大桶魚，好棒！"
tts en/hook $EN "Calm fishing! Cast, wait, and reel them in."
tts en/s0   $EN "Breathe in. Cast the line."
tts en/s1   $EN "Hold. The fish are biting."
tts en/s2   $EN "Breathe out. Reel them in."
tts en/s3   $EN "Breathe in. Cast again."
tts en/s4   $EN "Hold. Stay still."
tts en/s5   $EN "Breathe out, slowly."
tts en/s6   $EN "Last one. Breathe in."
tts en/s7   $EN "Hold gently."
tts en/s8   $EN "Breathe out, all the way."
tts en/end  $EN "A full barrel. Great job!"
for f in ${ONLY:-zh/hook zh/s0 zh/s1 zh/s2 zh/end en/hook en/s0 en/s1 en/s2 en/s3 en/s4 en/s5 en/s6 en/s7 en/s8 en/end}; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$f.wav"); printf "%s %.2fs | " $f "$d"
  whisper-cli -m "/Volumes/Crucial X6/SilATP/models/ggml-small.bin" -l ${f%%/*} -nt -np "$OUT/$f.wav" 2>/dev/null | tr -d '\n'; echo
done
