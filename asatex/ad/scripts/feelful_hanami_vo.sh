#!/bin/bash
# FeelFul CalmQuest LV.16「富士山野餐冥想」配音：中文台灣女生聲（開場＋第一輪吸／吐＋結尾）、英文 Emily (meditation)（五輪各吸／吐）；
# 只重錄某幾句：bash feelful_hanami_vo.sh zh/hook zh/s0
# Fish 免費模型，去頭尾靜音，Whisper 驗證並印秒數（填回 Hanami.tsx 的 EN_LINES）。
cd "/Volumes/Crucial X6/claudecode/2025TRIP" || exit 1
K=$(grep '^FISH_AUDIO_API_KEY=' .env | cut -d= -f2-); OUT=asatex/ad/public/feelful/hanami; mkdir -p "$OUT/zh" "$OUT/en"
ZH=e855dc04a51f48549b484e41c4d4d4cc; EN=a325095a7cc049cebf39b1de9464fc73
ONLY="$*"
tts(){ [ -n "$ONLY" ] && [[ " $ONLY " != *" $1 "* ]] && return; BODY=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[1],"reference_id":sys.argv[2],"format":"wav","sample_rate":44100}, ensure_ascii=False))' "$3" "$2"); curl -s --max-time 240 -X POST https://api.fish.audio/v1/tts -H "Authorization: Bearer $K" -H "Content-Type: application/json" -H "model: s2.1-pro-free" -d "$BODY" -o "$OUT/$1_raw.wav" -w "$1 %{http_code}\n" && ffmpeg -v error -y -i "$OUT/$1_raw.wav" -ar 48000 -ac 1 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" "$OUT/$1.wav" && rm -f "$OUT/$1_raw.wav"; }
tts zh/hook $ZH "[soft] 春天到了，我們去野餐吧！跟著呼吸，一起放鬆。"
tts zh/s0   $ZH "[soft] 閉上眼睛，慢慢吸氣。"
tts zh/s1   $ZH "[soft] 張開眼睛，輕輕把花瓣吹出去。"
tts zh/end  $ZH "[soft] 好舒服，明年春天再來野餐吧。"
tts en/hook $EN "Cherry blossom picnic. Let's breathe together."
tts en/s0   $EN "Close your eyes. Breathe in."
tts en/s1   $EN "Open your eyes. Blow gently."
tts en/s2   $EN "Breathe in. The petals come close."
tts en/s3   $EN "Breathe out. Let them fly."
tts en/s4   $EN "Breathe in, slowly."
tts en/s5   $EN "Breathe out, softly."
tts en/s6   $EN "Breathe in."
tts en/s7   $EN "Blow them away."
tts en/s8   $EN "Last one. Breathe in."
tts en/s9   $EN "Breathe out, all the way."
tts en/end  $EN "So peaceful. See you next spring."
for f in ${ONLY:-zh/hook zh/s0 zh/s1 zh/end en/hook en/s0 en/s1 en/s2 en/s3 en/s4 en/s5 en/s6 en/s7 en/s8 en/s9 en/end}; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$f.wav"); printf "%s %.2fs | " $f "$d"
  whisper-cli -m "/Volumes/Crucial X6/SilATP/models/ggml-small.bin" -l ${f%%/*} -nt -np "$OUT/$f.wav" 2>/dev/null | tr -d '\n'; echo
done
