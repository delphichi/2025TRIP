#!/bin/bash
# FeelFul CalmQuest LV.5「滑板」配音：中文台灣女生聲、英文 Emily (meditation)；Fish 免費模型，去頭尾靜音，Whisper 驗證並印秒數（填回 Skate.tsx 的 EN_DUR）。
cd "/Volumes/Crucial X6/claudecode/2025TRIP" || exit 1
K=$(grep '^FISH_AUDIO_API_KEY=' .env | cut -d= -f2-); OUT=asatex/ad/public/feelful/skate; mkdir -p "$OUT/zh" "$OUT/en"
ZH=e855dc04a51f48549b484e41c4d4d4cc; EN=a325095a7cc049cebf39b1de9464fc73
tts(){ BODY=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[1],"reference_id":sys.argv[2],"format":"wav","sample_rate":44100}, ensure_ascii=False))' "$3" "$2"); curl -s --max-time 240 -X POST https://api.fish.audio/v1/tts -H "Authorization: Bearer $K" -H "Content-Type: application/json" -H "model: s2.1-pro-free" -d "$BODY" -o "$OUT/$1_raw.wav" -w "$1 %{http_code}\n" && ffmpeg -v error -y -i "$OUT/$1_raw.wav" -ar 48000 -ac 1 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" "$OUT/$1.wav" && rm -f "$OUT/$1_raw.wav"; }
tts zh/hook $ZH "[soft] 跟著呼吸，一起溜滑板。"
tts zh/in   $ZH "[soft] 慢慢吸氣，滑上坡頂。"
tts zh/out  $ZH "[soft] 慢慢地吐氣，滑下來。"
tts zh/end  $ZH "[soft] 五次都滑上去了，做得很好。"
tts en/hook $EN "Breathe and roll."
tts en/in1  $EN "Breathe in, and roll up the ramp."
tts en/out1 $EN "Breathe out slowly. Roll back down."
tts en/in2  $EN "Breathe in. Grab the stars."
tts en/out2 $EN "Breathe out. Easy and smooth."
tts en/in3  $EN "Gently in."
tts en/out3 $EN "And out. Nice and slow."
tts en/in4  $EN "Rise softly."
tts en/out4 $EN "Let it all go."
tts en/in5  $EN "One last ride. Breathe in."
tts en/out5 $EN "And all the way out."
tts en/end  $EN "Five smooth rides. Well done."
for f in zh/hook zh/in zh/out zh/end en/hook en/in1 en/out1 en/in2 en/out2 en/in3 en/out3 en/in4 en/out4 en/in5 en/out5 en/end; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$f.wav"); printf "%s %.2fs | " $f "$d"
  whisper-cli -m "/Volumes/Crucial X6/SilATP/models/ggml-small.bin" -l ${f%%/*} -nt -np "$OUT/$f.wav" 2>/dev/null | tr -d '\n'; echo
done
