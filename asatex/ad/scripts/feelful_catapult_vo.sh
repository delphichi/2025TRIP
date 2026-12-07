#!/bin/bash
# FeelFul CalmQuest LV.18「飛天章魚」配音：中文台灣女生聲（開場＋第一輪吸／停／吐＋結尾）、英文 Emily (meditation)（四輪各吸／停／吐）；
# 只重錄某幾句：bash feelful_catapult_vo.sh zh/hook zh/s0
# Fish 免費模型，去頭尾靜音，Whisper 驗證並印秒數（填回 Catapult.tsx 的 EN_LINES）。
cd "/Volumes/Crucial X6/claudecode/2025TRIP" || exit 1
K=$(grep '^FISH_AUDIO_API_KEY=' .env | cut -d= -f2-); OUT=asatex/ad/public/feelful/catapult; mkdir -p "$OUT/zh" "$OUT/en"
ZH=e855dc04a51f48549b484e41c4d4d4cc; EN=a325095a7cc049cebf39b1de9464fc73
ONLY="$*"
tts(){ [ -n "$ONLY" ] && [[ " $ONLY " != *" $1 "* ]] && return; BODY=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[1],"reference_id":sys.argv[2],"format":"wav","sample_rate":44100}, ensure_ascii=False))' "$3" "$2"); curl -s --max-time 240 -X POST https://api.fish.audio/v1/tts -H "Authorization: Bearer $K" -H "Content-Type: application/json" -H "model: s2.1-pro-free" -d "$BODY" -o "$OUT/$1_raw.wav" -w "$1 %{http_code}\n" && ffmpeg -v error -y -i "$OUT/$1_raw.wav" -ar 48000 -ac 1 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" "$OUT/$1.wav" && rm -f "$OUT/$1_raw.wav"; }
tts zh/hook $ZH "[soft] 一起來投籃！全家一起，跟著呼吸飛起來。"
tts zh/s0   $ZH "[soft] 慢慢吸氣，往下壓。"
tts zh/s1   $ZH "[soft] 停住，不要動。"
tts zh/s2   $ZH "[soft] 慢慢吐氣，飛出去！"
tts zh/end  $ZH "[soft] 全家都投進了，好棒！"
tts en/hook $EN "Octo launch! The whole family takes a shot."
tts en/s0   $EN "Breathe in. Press down."
tts en/s1   $EN "Hold. Stay still."
tts en/s2   $EN "Breathe out. Fly!"
tts en/s3   $EN "Cuttlefish's turn. Breathe in."
tts en/s4   $EN "Hold."
tts en/s5   $EN "Breathe out. Swish!"
tts en/s6   $EN "Third one. Breathe in."
tts en/s7   $EN "Hold gently."
tts en/s8   $EN "Breathe out, slowly."
tts en/s9   $EN "Last one. Baby squid. Breathe in."
tts en/s10  $EN "Hold."
tts en/s11  $EN "Breathe out, all the way."
tts en/end  $EN "The whole family scored!"
for f in ${ONLY:-zh/hook zh/s0 zh/s1 zh/s2 zh/end en/hook en/s0 en/s1 en/s2 en/s3 en/s4 en/s5 en/s6 en/s7 en/s8 en/s9 en/s10 en/s11 en/end}; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$f.wav"); printf "%s %.2fs | " $f "$d"
  whisper-cli -m "/Volumes/Crucial X6/SilATP/models/ggml-small.bin" -l ${f%%/*} -nt -np "$OUT/$f.wav" 2>/dev/null | tr -d '\n'; echo
done
