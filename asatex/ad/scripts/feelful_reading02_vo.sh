#!/bin/bash
# FeelFul 深夜讀書 S01EP01《人生勝利組的遊戲規則 ①：給予與接收》8 分鐘版配音
# A＝雨婷（台灣女聲 PAT）、B＝阿健（台灣男聲 DOC）。Fish 免費模型，去頭尾靜音，Whisper 驗證並印秒數。
# ★多音字：這裡是「念的稿」，用同音字避開（環給＝還給、己予＝給予、岔＝差、學掌＝學長、環不瞭＝還不了）；字幕正確字在 src/reading02Timeline.ts。
# 只重錄某幾句：bash feelful_reading02_vo.sh a19 b16
cd "/Volumes/Crucial X6/claudecode/2025TRIP" || exit 1
K=$(grep '^FISH_AUDIO_API_KEY=' .env | cut -d= -f2-); OUT=asatex/ad/public/feelful/reading02/vo; mkdir -p "$OUT"
A=e855dc04a51f48549b484e41c4d4d4cc; B=a71c7dc48a9f4dc3b69df54f63769d63
ONLY="$*"; ALL=""
tts(){ ALL="$ALL $1"; [ -n "$ONLY" ] && [[ " $ONLY " != *" $1 "* ]] && return; BODY=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[1],"reference_id":sys.argv[2],"format":"wav","sample_rate":44100}, ensure_ascii=False))' "$3" "$2"); curl -s --max-time 240 -X POST https://api.fish.audio/v1/tts -H "Authorization: Bearer $K" -H "Content-Type: application/json" -H "model: s2.1-pro-free" -d "$BODY" -o "$OUT/$1_raw.wav" -w "$1 %{http_code}\n" && ffmpeg -v error -y -i "$OUT/$1_raw.wav" -ar 48000 -ac 1 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" "$OUT/$1.wav" && rm -f "$OUT/$1_raw.wav"; }
# 一、開頭
tts b01 $B "[soft] 還沒睡？"
tts a01 $A "[soft] 嗯。在讀一本一百年前的書，在講人生的遊戲規則。"
tts b02 $B "……人生勝利組的那種規則？"
tts a02 $A "岔不多。你呢？"
tts b03 $B "[sigh] 在生悶氣。我幫同事扛了一整個月的案子，加班、改稿、半夜回訊息。結果升職的是他。"
tts a03 $A "[soft] 嗯……"
tts b04 $B "我覺得人生根本是一場戰爭。你不搶，就被搶。"
tts a04 $A "那你跟這位作者剛好相反。她第一頁就寫——"
tts a05 $A "大多數人以為，人生是一場戰鬥。其實不是，它是一場遊戲。"
tts b05 $B "遊戲總要有規則吧。那人生勝利組的規則是什麼？"
tts a06 $A "她說，第一條，叫做：己雨與接收。"
# 二、書中觀念
tts a07 $A "作者叫希恩，是一百年前紐約的插畫家。她說，你送出去的每一句話、每一個行為，都會回到你身上。"
tts a08 $A "然後她舉了很直接的例子——"
tts a09 $A "給出恨，收到恨；給出愛，收到愛；給出批評，收到批評。"
tts b06 $B "聽起來很公平。可是我給了一個月，收到的是同事升職。"
tts a10 $A "她孩有一句，你可能會更不爽。她說，要先出手的，是你。"
tts b07 $B "我已經先出手了啊！我出手了一整個月！"
tts a11 $A "[laughing] 好，先記住你這句話，等一下我們回來看。"
# 三、玫瑰樹
tts a12 $A "她在第一章，講了一個自己的故事。有一年復活節，她走過花店，看到廚窗裡的玫瑰樹，心裡想：好想收到一棵。"
tts b08 $B "然後就收到了？"
tts a13 $A "然後就收到了。隔天她跟朋友道謝，朋友說——"
tts a14 $A "我送你的不是玫瑰，是百合！花店送錯了。"
tts b09 $B "[laughing] 等一下，這不就是花店出包嗎？"
tts a15 $A "她說，是因為她心裡先想要了，所以才會送錯。"
tts b10 $B "那每天被送錯的包裹，是因為有人很想要別人的包裹嗎？"
tts a16 $A "[laughing] 好，這個故事，我也沒辦法幫她辯護。"
tts b11 $B "那這本書，孩能讀嗎？"
tts a17 $A "能。只是要分清楚，哪些是故事，哪些是可以拿來測試的東西。我們繼續往下找。"
# 四、愛默生
tts a18 $A "比希恩早八十年，美國的愛默生，寫過一篇文章，叫做補償。他也說，給出去的會回來，但多了一個轉折——"
tts a19 $A "我們收到的好處，要一筆一筆環出去。但他說的是：環給某個人。"
tts b12 $B "某個人？不是環給當初給我的那個人？"
tts a20 $A "他說，大部分時候，我們根本沒辦法回報當初幫我們的人。所以只能往前傳。"
tts b13 $B "所以我幫同事一個月，回來的，不一定是他。"
tts a21 $A "對。希恩說，會回到你身上；愛默生說，會回來，但不一定從原路回來。這就是他們不一樣的地方。"
# 五、西奧迪尼
tts a22 $A "孩有一位社會心理學家，叫西奧迪尼，他寫過一本影響力。書裡有一個很有名的實驗。"
tts b14 $B "什麼實驗？"
tts a23 $A "實驗裡，有一位假扮成受試者的研究助理。休息時間，他出去一下，順便幫旁邊的人帶了一罐可樂回來。後來他請對方買抽獎券。收過可樂的人，買的張數，大約是沒收過的兩倍。"
tts b15 $B "一罐可勒，換兩倍？"
tts a24 $A "而且，就算他們不太喜歡這個人，也一樣會買。西奧迪尼說，這叫做互惠：人收到了，就會覺得欠了什麼。"
tts b16 $B "所以真正在環我的，不是宇宙，是人。"
tts a25 $A "嗯。我覺得，這是整本書最值得改寫的地方。"
# 六、格蘭特
tts b17 $B "可是，照互惠的說法，我幫了他一個月，他應該要環我啊。"
tts a26 $A "這就是第三本書要講的。華頓商學院的格蘭特，寫了一本書，叫做己雨。他研究發現，在最失拜的那群人裡，己雨者特別多。"
tts b18 $B "……你是在說我嗎？"
tts a27 $A "[laughing] 先聽完。在最成功的那群人裡，己雨者也特別多。"
tts b19 $B "同樣是給，怎麼岔這麼多？"
tts a28 $A "岔在有沒有顧到自己。一直給，給到把自己掏空、被別人一直拿的，通常在最底下。會給，但也知道保護自己的，才會爬到最上面。"
# 七、深夜追問
tts b20 $B "那我到底是哪一種？"
tts a29 $A "我問你，你幫他的時候，心裡有沒有在記帳？"
tts b21 $B "……有。我記得很清楚，哪天幾點，幫了什麼。"
tts a30 $A "那就是了。你一寄帳，己雨就變成投資。投資沒有回本，就會變成你現在，這種悶氣。"
tts b22 $B "可是不記帳，不就是讓人白拿？"
tts a31 $A "不是。格蘭特那條線就在這裡：可以給，但是要給在，不會掏空你的地方。愛默生那條線是：不要只盯著原路看。"
tts b23 $B "所以希恩那句，給出什麼就收到什麼，要怎麼改？"
tts a32 $A "我會改成：給出去的，會被回應，但不一定從原路回來。而且，只有在你沒有把自己掏空的時候，才算數。"
# 八、呼吸＋行動
tts b24 $B "那明天，可以怎麼試？"
tts a33 $A "等一下再說明天。先陪我做一件事，現在就做。你整晚都在記帳，先把帳本放下。"
tts a34 $A "[soft] 吸氣四秒，吐氣六秒，跟著小章魚就好。吸氣的時候，想起一個幫過你，你卻一直沒機會回報的人。吐氣的時候，在心裡跟他說聲謝謝。"
tts a35 $A "[soft] 吸氣……"
tts a36 $A "[soft] 吐氣……謝謝他。把帳本放下。"
tts b25 $B "……我想到我大學的學掌。他幫我改了整份履歷，我連一頓飯都沒請過他。"
tts a37 $A "愛默生說的就是這個。你環不瞭他，所以傳下去。"
tts b26 $B "傳給那個同事喔？"
tts a38 $A "[laughing] 也可以傳給比較值得的人。"
tts a39 $A "好，現在說明天。這一週，每天把一句順口的批評，換成一句具體的感謝。該說的問題照說，只換掉順口的那句。"
tts b27 $B "然後呢？"
tts a40 $A "記，兩件事：對方怎麼回應你，孩有你自己的心情，一到十分。"
tts b28 $B "不用相信它？"
tts a41 $A "去測試它。"
# 九、鋪梗
tts b29 $B "可是……我心裡孩是會一直想：他欠我。"
tts a42 $A "那就是第一章的另一半了。希恩說，你心裡反覆想像的畫面，遲早會出現在你的生活裡。她把人的心，分成三層。"
tts b30 $B "分成三曾？"
tts a43 $A "下一集再說。"
# 十、笑聲結尾
tts b31 $B "好。那我明天，先給老闆，一句感謝。"
tts a44 $A "嗯。"
tts b32 $B "然後等他環我一個加薪。"
tts a45 $A "……你看，又開始寄帳了。"
tts b33 $B "[laughing] 哈，好啦好啦。"
tts a46 $A "[laughing] 快去睡吧，晚安。"
tts b34 $B "晚安。明天先給，不記帳。"
for f in ${ONLY:-$ALL}; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$f.wav"); printf "%s %.2f | " $f "$d"
  whisper-cli -m "/Volumes/Crucial X6/SilATP/models/ggml-small.bin" -l zh -nt -np "$OUT/$f.wav" 2>/dev/null | tr -d '\n'; echo
done
