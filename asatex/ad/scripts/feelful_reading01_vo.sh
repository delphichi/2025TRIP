#!/bin/bash
# FeelFul 深夜讀書 S01EP01《人生勝利組的遊戲規則》(Shinn, The Game of Life, 1925 公有領域)
# A＝讀書的人（台灣女聲 PAT）、B＝追問的朋友（台灣男聲 DOC）。Fish 免費模型，去頭尾靜音，Whisper 驗證並印秒數。
# 只重錄某幾句：bash feelful_reading01_vo.sh a03 b08
cd "/Volumes/Crucial X6/claudecode/2025TRIP" || exit 1
K=$(grep '^FISH_AUDIO_API_KEY=' .env | cut -d= -f2-); OUT=asatex/ad/public/feelful/reading01/vo; mkdir -p "$OUT"
A=e855dc04a51f48549b484e41c4d4d4cc; B=a71c7dc48a9f4dc3b69df54f63769d63
ONLY="$*"; ALL=""
tts(){ ALL="$ALL $1"; [ -n "$ONLY" ] && [[ " $ONLY " != *" $1 "* ]] && return; BODY=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[1],"reference_id":sys.argv[2],"format":"wav","sample_rate":44100}, ensure_ascii=False))' "$3" "$2"); curl -s --max-time 240 -X POST https://api.fish.audio/v1/tts -H "Authorization: Bearer $K" -H "Content-Type: application/json" -H "model: s2.1-pro-free" -d "$BODY" -o "$OUT/$1_raw.wav" -w "$1 %{http_code}\n" && ffmpeg -v error -y -i "$OUT/$1_raw.wav" -ar 48000 -ac 1 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" "$OUT/$1.wav" && rm -f "$OUT/$1_raw.wav"; }
tts b01 $B "[soft] 還沒睡？"
tts a01 $A "[soft] 嗯，在讀一本一百年前的書。"
tts b02 $B "一百年前？講什麼的？"
tts a02 $A "它說，人生勝利組，有一套遊戲規則。"
tts a03 $A "作者叫佛羅倫斯．希恩，是紐約的插畫家。一九二五年，她自己出版了這本書。第一頁就寫——"
tts a04 $A "大多數人以為，人生是一場戰鬥。其實不是，它是一場遊戲。"
tts b03 $B "遊戲總要有規則吧？"
tts a05 $A "她說，這場遊戲像回力鏢。你想的、說的、做的，遲早都會回到你身上。"
tts b04 $B "等一下。這聽起來很美。可是我認識很努力、很善良的人，日子並不好過。"
tts a06 $A "[sigh] 嗯……"
tts b05 $B "照這套說法，是他們想錯了？說錯話了？"
tts a07 $A "這是這本書最危險的地方。如果把它當成保證，沒成功的人，就會被說成：是你不夠相信。"
tts b06 $B "那它還值得讀嗎？"
tts a08 $A "值得，但要換個讀法。不是說了就會發生，而是，你說的話，會先改變你自己。"
tts b07 $B "改變你會注意到什麼。"
tts a09 $A "對。一直說我好倒楣，你就會一直找到倒楣的證據。"
tts a10 $A "比如，主管半夜傳來一句：明天來我辦公室一下。"
tts b08 $B "[laughing] 完了，那晚不用睡了。"
tts a11 $A "你開始在腦子裡排練。怎麼被罵、怎麼解釋、怎麼反擊。"
tts b09 $B "結果隔天，他只是要問下週的會。"
tts a12 $A "希恩有一章，叫做不抵抗。她寫——"
tts a13 $A "世上沒有東西，能抵擋一個完全不抵抗的人。她說，水就是這樣。"
tts b10 $B "可是不抵抗，不就是被欺負也不吭聲？"
tts a14 $A "我不這樣讀。我的理解是，先不要在腦子裡開戰。等事情真的發生了，再回應真的那件事。"
tts b11 $B "那今晚，可以怎麼試？"
tts a15 $A "下次你發現自己又在腦子裡吵架，先做一件事。"
tts a16 $A "[soft] 吸氣，四秒。吐氣，六秒。吐氣比吸氣長一點。做三次，再決定要不要回話。"
tts a16b $A "[soft] 我們現在一起試一次。"
tts b12 $B "做完三次之後呢？"
tts a17 $A "觀察一件事：你開口的第一句話，有沒有比平常柔軟一點。"
tts b13 $B "一週，記下來。"
tts a18 $A "對。不用相信它，去測試它。"
tts b14 $B "所以，人生勝利組的遊戲規則，到底是什麼？"
tts a19 $A "[soft] ……多呼吸一口氣？"
tts b15 $B "[laughing] 一百年前的書，讀到最後就這樣？"
tts a20 $A "她寫了整本書，其實都在講同一件事：在你想開戰之前，留一口氣的空隙。"
tts b16 $B "一口氣。"
tts a21 $A "[soft] 嗯，一口氣。"
tts b17 $B "[soft] 晚安。"
tts a22 $A "[soft] 晚安。"
for f in ${ONLY:-$ALL}; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$f.wav"); printf "%s %.2f | " $f "$d"
  whisper-cli -m "/Volumes/Crucial X6/SilATP/models/ggml-small.bin" -l zh -nt -np "$OUT/$f.wav" 2>/dev/null | tr -d '\n'; echo
done
