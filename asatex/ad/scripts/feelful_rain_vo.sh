#!/bin/bash
# FeelFul CalmQuest LV.9「雨中舞蹈」配音：快 5／慢 2／快 5／深吸／閉氣 20／恢復。中文台灣女生聲、英文 Emily (meditation)；
# Fish 免費模型，去頭尾靜音，Whisper 驗證並印秒數（每句要在該段時間內講完）。
cd "/Volumes/Crucial X6/claudecode/2025TRIP" || exit 1
K=$(grep '^FISH_AUDIO_API_KEY=' .env | cut -d= -f2-); OUT=asatex/ad/public/feelful/rain; mkdir -p "$OUT/zh" "$OUT/en"
ZH=e855dc04a51f48549b484e41c4d4d4cc; EN=a325095a7cc049cebf39b1de9464fc73
tts(){ BODY=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[1],"reference_id":sys.argv[2],"format":"wav","sample_rate":44100}, ensure_ascii=False))' "$3" "$2"); curl -s --max-time 240 -X POST https://api.fish.audio/v1/tts -H "Authorization: Bearer $K" -H "Content-Type: application/json" -H "model: s2.1-pro-free" -d "$BODY" -o "$OUT/$1_raw.wav" -w "$1 %{http_code}\n" && ffmpeg -v error -y -i "$OUT/$1_raw.wav" -ar 48000 -ac 1 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" "$OUT/$1.wav" && rm -f "$OUT/$1_raw.wav"; }
tts zh/hook    $ZH "下雨天，一起提神呼吸。"
tts zh/fastA   $ZH "快快吸，快快吐，一共五下。"
tts zh/slow    $ZH "[soft] 慢慢吸，慢慢吐。"
tts zh/fastB   $ZH "再快五次。"
tts zh/deep    $ZH "深深吸一口氣。"
tts zh/hold    $ZH "[soft] 停住呼吸，想吸隨時可以吸。"
tts zh/recover $ZH "[soft] 慢慢吐氣，放鬆。"
tts zh/end     $ZH "做得很好，精神來了！"
tts en/hook    $EN "Rainy day energy breathing."
tts en/fastA   $EN "Quick breaths. In, out. Five times."
tts en/slow    $EN "Slow breath in, and out."
tts en/fastB   $EN "Five more quick ones."
tts en/deep    $EN "Big breath in."
tts en/hold    $EN "Hold. Breathe anytime you need."
tts en/recover $EN "Slowly breathe out. Back to normal."
tts en/end     $EN "Nice work. Feel the energy."
for f in zh/hook zh/fastA zh/slow zh/fastB zh/deep zh/hold zh/recover zh/end en/hook en/fastA en/slow en/fastB en/deep en/hold en/recover en/end; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$f.wav"); printf "%s %.2fs | " $f "$d"
  whisper-cli -m "/Volumes/Crucial X6/SilATP/models/ggml-small.bin" -l ${f%%/*} -nt -np "$OUT/$f.wav" 2>/dev/null | tr -d '\n'; echo
done
