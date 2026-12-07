#!/bin/bash
# FeelFul CalmQuest LV.7「森林散步＋方形呼吸」配音：中文台灣女生聲（開場＋第一圈四段＋結尾）、英文 Emily (meditation)（三圈各四段）；
# Fish 免費模型，去頭尾靜音，Whisper 驗證並印秒數（每段要在 4 秒內講完；填回 Forest.tsx 的 EN_DUR）。
cd "/Volumes/Crucial X6/claudecode/2025TRIP" || exit 1
K=$(grep '^FISH_AUDIO_API_KEY=' .env | cut -d= -f2-); OUT=asatex/ad/public/feelful/forest; mkdir -p "$OUT/zh" "$OUT/en"
ZH=e855dc04a51f48549b484e41c4d4d4cc; EN=a325095a7cc049cebf39b1de9464fc73
tts(){ BODY=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[1],"reference_id":sys.argv[2],"format":"wav","sample_rate":44100}, ensure_ascii=False))' "$3" "$2"); curl -s --max-time 240 -X POST https://api.fish.audio/v1/tts -H "Authorization: Bearer $K" -H "Content-Type: application/json" -H "model: s2.1-pro-free" -d "$BODY" -o "$OUT/$1_raw.wav" -w "$1 %{http_code}\n" && ffmpeg -v error -y -i "$OUT/$1_raw.wav" -ar 48000 -ac 1 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" "$OUT/$1.wav" && rm -f "$OUT/$1_raw.wav"; }
tts zh/hook $ZH "[soft] 跟著小章魚，散步呼吸。"
tts zh/s0   $ZH "[soft] 吸氣，往上走。"
tts zh/s1   $ZH "[soft] 停一下。"
tts zh/s2   $ZH "[soft] 吐氣，往下走。"
tts zh/s3   $ZH "[soft] 再停一下。"
tts zh/end  $ZH "[soft] 三圈走完了，做得很好。"
tts en/hook $EN "A calm walk in the forest."
tts en/s0   $EN "Breathe in as you walk up."
tts en/s1   $EN "Hold, and stand still."
tts en/s2   $EN "Breathe out as you walk down."
tts en/s3   $EN "Hold, and rest."
tts en/s4   $EN "Breathe in."
tts en/s5   $EN "Hold."
tts en/s6   $EN "Breathe out."
tts en/s7   $EN "Hold."
tts en/s8   $EN "Last lap. Breathe in."
tts en/s9   $EN "Hold gently."
tts en/s10  $EN "Breathe out slowly."
tts en/s11  $EN "And rest."
tts en/end  $EN "Three calm laps. Well done."
for f in zh/hook zh/s0 zh/s1 zh/s2 zh/s3 zh/end en/hook en/s0 en/s1 en/s2 en/s3 en/s4 en/s5 en/s6 en/s7 en/s8 en/s9 en/s10 en/s11 en/end; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$f.wav"); printf "%s %.2fs | " $f "$d"
  whisper-cli -m "/Volumes/Crucial X6/SilATP/models/ggml-small.bin" -l ${f%%/*} -nt -np "$OUT/$f.wav" 2>/dev/null | tr -d '\n'; echo
done
