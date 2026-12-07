#!/bin/bash
# FeelFul 長片 #01《10 分鐘睡前呼吸》英文配音（同一位溫柔女聲 Emily (meditation)）；Fish 免費模型，去頭尾靜音，Whisper 驗證並印秒數。
cd "/Volumes/Crucial X6/claudecode/2025TRIP/asatex/ad" || exit 1
EN=a325095a7cc049cebf39b1de9464fc73; OUT=public/feelful/sleep10/en
one(){ bash scripts/fish_one.sh "$OUT/$1.wav" $EN "$2" >/dev/null; f="$OUT/$1.wav"; ffmpeg -v error -y -i "$f" -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" "${f%.wav}_t.wav" && mv "${f%.wav}_t.wav" "$f"; printf "%s %.2fs | " $1 "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")"; whisper-cli -m "/Volumes/Crucial X6/SilATP/models/ggml-small.bin" -l en -nt -np "$f" 2>/dev/null | tr -d '\n'; echo; }
one open  "Hi, I'm Awaluz7. Tonight, let's breathe slowly together. Lie down, close your eyes, and just follow along."
one p1in1  "Breathe in for four."
one p1out1 "And out for six. Let your shoulders drop."
one p1in2  "Breathe in."
one p1out2 "And slowly out."
# ── 完整 10 分鐘版追加（2026-10-19）──
one in     "In."
one out    "Out."
one hold   "Hold."
one p2intro "Now, let's sink into the deep sea. Breathe in for four, and out for eight."
one p2in1  "Breathe in."
one p2out1 "Long, slow breath out."
one p2in2  "In."
one p2out2 "And out, all the way."
one p3intro "Last, the four, seven, eight sleep breath. In for four, hold for seven, out for eight."
one p3in1  "Breathe in."
one p3hold1 "Hold, gently."
one p3out1 "And breathe out, slowly."
one ending "Now, let your breath find its own rhythm. No more counting. Good night."
