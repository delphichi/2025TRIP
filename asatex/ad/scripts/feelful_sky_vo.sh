#!/bin/bash
# FeelFul CalmQuest LV.3「天空賽道」配音：中文台灣女生聲、英文 Emily (meditation)；Fish 免費模型，去頭尾靜音，Whisper 驗證並印秒數（填回 SkyRace.tsx 的 EN_DUR）。
cd "/Volumes/Crucial X6/claudecode/2025TRIP" || exit 1
K=$(grep '^FISH_AUDIO_API_KEY=' .env | cut -d= -f2-); OUT=asatex/ad/public/feelful/sky; mkdir -p "$OUT/zh" "$OUT/en"
ZH=e855dc04a51f48549b484e41c4d4d4cc; EN=a325095a7cc049cebf39b1de9464fc73
tts(){ BODY=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[1],"reference_id":sys.argv[2],"format":"wav","sample_rate":44100}, ensure_ascii=False))' "$3" "$2"); curl -s --max-time 240 -X POST https://api.fish.audio/v1/tts -H "Authorization: Bearer $K" -H "Content-Type: application/json" -H "model: s2.1-pro-free" -d "$BODY" -o "$OUT/$1_raw.wav" -w "$1 %{http_code}\n" && ffmpeg -v error -y -i "$OUT/$1_raw.wav" -ar 48000 -ac 1 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" "$OUT/$1.wav" && rm -f "$OUT/$1_raw.wav"; }
tts zh/hook $ZH "[soft] 吸氣往左，吐氣往右。"
tts zh/in   $ZH "[soft] 慢慢吸氣，往左邊開。"
tts zh/out  $ZH "[soft] 慢慢吐氣，往右邊滑過去。"
tts zh/end  $ZH "[soft] 你已經爬到三千公尺了，做得很好。"
tts en/hook $EN "Inhale left. Exhale right."
tts en/in1  $EN "Breathe in, and steer left."
tts en/out1 $EN "Breathe out slowly, and glide right."
tts en/in2  $EN "Breathe in. Grab the stars."
tts en/out2 $EN "Breathe out. Easy on the curve."
tts en/in3  $EN "Gently in."
tts en/out3 $EN "And out. Enjoy the view."
tts en/in4  $EN "Fill up softly."
tts en/out4 $EN "Let it all go."
tts en/in5  $EN "One last breath in."
tts en/out5 $EN "And all the way out."
tts en/end  $EN "Three thousand meters up. Well done."
for f in zh/hook zh/in zh/out zh/end en/hook en/in1 en/out1 en/in2 en/out2 en/in3 en/out3 en/in4 en/out4 en/in5 en/out5 en/end; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$f.wav"); printf "%s %.2fs | " $f "$d"
  whisper-cli -m "/Volumes/Crucial X6/SilATP/models/ggml-small.bin" -l ${f%%/*} -nt -np "$OUT/$f.wav" 2>/dev/null | tr -d '\n'; echo
done
