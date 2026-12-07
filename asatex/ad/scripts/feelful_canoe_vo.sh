#!/bin/bash
# FeelFul CalmQuest LV.8「夜晚獨木舟＋4-7-8 睡前呼吸」配音：中文台灣女生聲（開場＋第一輪吸／停／吐＋結尾）、英文 Emily (meditation)（三輪各吸／停／吐）；
# Fish 免費模型，去頭尾靜音，Whisper 驗證並印秒數（填回 Canoe.tsx 的 EN_LINES）。
cd "/Volumes/Crucial X6/claudecode/2025TRIP" || exit 1
K=$(grep '^FISH_AUDIO_API_KEY=' .env | cut -d= -f2-); OUT=asatex/ad/public/feelful/canoe; mkdir -p "$OUT/zh" "$OUT/en"
ZH=e855dc04a51f48549b484e41c4d4d4cc; EN=a325095a7cc049cebf39b1de9464fc73
tts(){ BODY=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[1],"reference_id":sys.argv[2],"format":"wav","sample_rate":44100}, ensure_ascii=False))' "$3" "$2"); curl -s --max-time 240 -X POST https://api.fish.audio/v1/tts -H "Authorization: Bearer $K" -H "Content-Type: application/json" -H "model: s2.1-pro-free" -d "$BODY" -o "$OUT/$1_raw.wav" -w "$1 %{http_code}\n" && ffmpeg -v error -y -i "$OUT/$1_raw.wav" -ar 48000 -ac 1 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" "$OUT/$1.wav" && rm -f "$OUT/$1_raw.wav"; }
tts zh/hook $ZH "[soft] 睡前四七八呼吸法。"
tts zh/s0   $ZH "[soft] 吸氣四秒，往左上浪。"
tts zh/s1   $ZH "[soft] 停住七秒，輕輕不動。"
tts zh/s2   $ZH "[soft] 慢慢吐氣八秒，往右滑。"
tts zh/end  $ZH "[soft] 三輪做完了，晚安。"
tts en/hook $EN "Four seven eight breathing, for sleep."
tts en/s0   $EN "Breathe in for four."
tts en/s1   $EN "Hold for seven. Stay still."
tts en/s2   $EN "Breathe out for eight, slowly."
tts en/s3   $EN "Breathe in."
tts en/s4   $EN "Hold."
tts en/s5   $EN "And breathe out, all the way."
tts en/s6   $EN "Last one. Breathe in."
tts en/s7   $EN "Hold gently."
tts en/s8   $EN "Long, slow breath out."
tts en/end  $EN "Three rounds. Good night."
for f in zh/hook zh/s0 zh/s1 zh/s2 zh/end en/hook en/s0 en/s1 en/s2 en/s3 en/s4 en/s5 en/s6 en/s7 en/s8 en/end; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$f.wav"); printf "%s %.2fs | " $f "$d"
  whisper-cli -m "/Volumes/Crucial X6/SilATP/models/ggml-small.bin" -l ${f%%/*} -nt -np "$OUT/$f.wav" 2>/dev/null | tr -d '\n'; echo
done
