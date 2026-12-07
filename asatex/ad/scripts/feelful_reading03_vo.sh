#!/bin/bash
# FeelFul 深夜讀書 S01EP01 v3《給予與接收》（金字塔版：結論→理由→風險與作法→停下來）配音
# 稿：asatex/FeelFul-深夜讀書-S01EP01-給予與接收-v3腳本.md
# ★語速放慢 6%（atempo=0.94，音高不變），深夜對話要慢；8 分鐘門檻見企劃檔。
# A＝雨婷（台灣女聲）、B＝阿健（台灣男聲）、N＝旁白（「台灣姐」中年平穩女聲，只在片頭）。Fish 免費模型，去頭尾靜音，Whisper 驗證並印秒數。
# ★多音字：這裡是「念的稿」，用同音字避開（沉默＝沉沒、環給＝還給、孩＝還(hái)、岔＝差、學掌＝學長、寄帳＝記帳、三曾＝三層、一航＝一行）；字幕正確字在 src/Reading03.tsx。
# 只重錄某幾句：bash feelful_reading03_vo.sh a19 b16
cd "/Volumes/Crucial X6/claudecode/2025TRIP" || exit 1
K=$(grep '^FISH_AUDIO_API_KEY=' .env | cut -d= -f2-); OUT=asatex/ad/public/feelful/reading03/vo; mkdir -p "$OUT"
A=e855dc04a51f48549b484e41c4d4d4cc; B=a71c7dc48a9f4dc3b69df54f63769d63; N=fdbbf544b0ff431d8048e1c07b69c35c
ONLY="$*"; ALL=""
tts(){ ALL="$ALL $1"; [ -n "$ONLY" ] && [[ " $ONLY " != *" $1 "* ]] && return; BODY=$(python3 -c 'import json,sys; print(json.dumps({"text":sys.argv[1],"reference_id":sys.argv[2],"format":"wav","sample_rate":44100}, ensure_ascii=False))' "$3" "$2"); curl -s --max-time 240 -X POST https://api.fish.audio/v1/tts -H "Authorization: Bearer $K" -H "Content-Type: application/json" -H "model: s2.1-pro-free" -d "$BODY" -o "$OUT/$1_raw.wav" -w "$1 %{http_code}\n" && ffmpeg -v error -y -i "$OUT/$1_raw.wav" -ar 48000 -ac 1 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo=0.94" "$OUT/$1.wav" && rm -f "$OUT/$1_raw.wav"; }
# 段 0 片頭旁白
tts n01 $N "[calm] 凌晨一點多，台風天，窗外下著雨。"
tts n02 $N "[calm] 臥室裡，雨婷在讀一本一百年前的書。一九二五年，美國作家希恩寫的，人生這場遊戲，怎麼玩。"
# 段 1 委屈
tts a01 $A "[soft] 還沒睡？"
tts b01 $B "[soft] 睡不著。你在看什麼？"
tts a02 $A "[soft] 那本一百年前的書啊。"
tts b02 $B "講什麼的？"
tts a03 $A "她說人生是一場遊戲。"
tts b03 $B "人生是遊戲喔。"
tts a04 $A "嗯。作者說人生有遊戲規則，懂規則的人，就玩得好。"
tts b04 $B "[sigh] 那我大概是玩輸了。"
tts a05 $A "[soft] 怎麼了？"
tts b05 $B "我幫小陳扛了一個月的案子，今天升職名單出來，是他。"
tts a06 $A "[soft] ……上面沒有你。"
tts b06 $B "沒有。客戶的簡報是我做的，報價是我算的，連他跟客戶吵架，都是我去道歉。"
tts b07 $B "今天主管在會議上恭喜他，他連看都沒看我一眼。"
# 段 2 書裡的答案
tts a07 $A "書上第一句就說，大部分人把人生當成一場戰鬥。可是它不是戰鬥，是一場遊戲。"
tts a08 $A "遊戲的第一條規則是：你給出去的，會回到你身上。你給出去的是愛，回來的就是愛。"
tts b08 $B "戰鬥跟遊戲，岔在哪？"
tts a09 $A "戰鬥是你死我活，所以每一分都要算清楚。遊戲不一樣，是照規則玩，規則對了，大家都能玩下去。"
tts b09 $B "那我給了一個月，回來的是別人升職。這遊戲壞掉了吧。"
# 段 3 為什麼會怨
tts a10 $A "[soft] 我問你一件事。你幫他的時候，有沒有在寄帳？"
tts b10 $B "……寄帳喔？"
tts b11 $B "[soft] 有。週一幫他改簡報，記一筆。週三陪他加班到十點，再記一筆。"
tts b12 $B "他每次說謝啦，我心裡都在想，這句謝謝不夠，孩岔得遠。"
tts b13 $B "我心裡有一本帳，每一頁都寫著：他欠我。"
tts b14 $B "所以我不是在幫他，我是在投資。投資沒回本，我才躺在這裡生悶氣。"
tts a11 $A "[soft] 嗯。"
# 段 4 理由一：愛默生
tts a12 $A "一百多年前，有個作家叫愛默生，寫過一篇，補償。他也說，給出去的會回來。"
tts a13 $A "可是他多講了一句：你收到的好，要環給某個人。不一定是環給當初幫你的那個人。"
tts b15 $B "[soft] 環給某個人……"
tts b16 $B "我剛進公司的時候，有個學掌每天留下來教我寫報價單，教了半年。後來他離職了，我連一頓飯都沒請他。"
tts a14 $A "那你欠他。"
tts b17 $B "欠啊。可是我這一個月教小陳的，就是學掌當年教我的那一套。"
tts b18 $B "所以我其實是在，環學掌的人情。好處會回來，可是不一定從原路回來。"
tts b19 $B "那我一直盯著他環給我的那條路？"
tts a15 $A "[soft] 路那麼多條，你站在一個路口等。"
tts b20 $B "等到天亮他也不會走過來。他根本不知道自己欠我。那張借據，從頭到尾只有我簽名。"
tts a42 $A "[soft] 那學掌呢？他知道你在環他嗎？"
tts b53 $B "不知道。可是我教小陳的時候，心裡是舒服的。是開始寄帳以後，才不舒服。"
# 段 5 理由二：格蘭特
tts a16 $A "孩有一本書，作者叫格蘭特，在大學專門研究上班族。"
tts a17 $A "他發現，公司裡表現最岔的那群人，很多是愛幫忙的人。可是表現最好的那群，也是愛幫忙的人。"
tts b21 $B "兩頭都是？那岔在哪裡？"
tts a18 $A "岔在有沒有顧到自己。最底下那群，是幫到把自己的事都賠進去。"
tts b22 $B "[soft] ……那我是底下那群。"
tts b23 $B "這個月我自己的提案，延了兩次。主管問我進度，我說快好了。其實我根本沒時間碰。"
tts b24 $B "案子是我扛的，報告上寫的是他的名字，我一句話都沒講。我以為不講，叫做大方。"
tts a19 $A "[soft] 顧自己，不是自私。是幫完人，自己孩站得住。"
tts b25 $B "[sigh] 嗯。我這個月是跪著在幫。"
# 段 6 風險
tts a20 $A "升職這件事，本來就不公平。你做的事，應該被看見。"
tts b26 $B "可是我怕。不記帳的話，我是不是就變成濫好人？誰來找我，我都說好，最後，被人當成提款機。"
# 段 7 阿健的決定
tts b27 $B "你不是常常笑我，買股票嗎？買股票的人，講兩種成本。"
tts b28 $B "幫之前，先算機會成本。就是我為了幫他，放掉了什麼。像這個月，我放掉的是自己的提案，孩有好幾個可以早點回家的晚上。"
tts a21 $A "你算過嗎？這個月放掉的。"
tts b29 $B "[soft] 剛剛躺著的時候算了。二十幾個晚上，一個提案，孩有……你生日那天，我也在公司。"
tts a22 $A "[soft] ……嗯，那筆我有記。"
tts b30 $B "你看，你也在寄帳。"
tts a23 $A "[soft] 我那本，是紀念策。"
tts b31 $B "幫完之後，就當沉默成本。就是花掉了、拿不回來的錢。"
tts b32 $B "股票賠了，你一直盯著買進價看，只會更痛。拿不回來，就別一直回頭看。"
tts a40 $A "那你這個月，最常回頭看的是哪一筆？"
tts b50 $B "週三那晚。我十點還在改他的簡報，他十點半傳訊息說：謝啦，我先去吃宵夜。"
tts b51 $B "那一筆，我回頭看了二十次。每看一次，就生氣一次。"
tts a41 $A "[soft] 股票賠了，看二十次，也不會漲回來。"
tts b52 $B "對。看二十次，只是賠二十次。"
tts a24 $A "那升職呢？"
tts b33 $B "那筆不跟小陳討。明天我自己去找主管，講清楚這個案子我做了哪些。順便說，我的提案下週交。"
tts b34 $B "這是顧自己，不是討帳。"
tts a25 $A "[soft] 嗯。這樣聽起來，就不悶了。"
# 段 8 呼吸
tts a26 $A "[soft] 明天的事明天再說。那本帳，我們先放下。"
tts a27 $A "[soft] 吸氣，四秒。"
tts a28 $A "[soft] 吐氣，六秒。把那本帳，慢慢放掉。"
tts b35 $B "[soft] ……吐的比吸的長。"
tts a29 $A "[soft] 嗯。放掉的，要比抓進來的多一點。"
# 段 9 帶走一個行動
tts b36 $B "那我給自己一個功課，試一週。"
tts b37 $B "每次幫人之前先問自己：這次的付出，如果一毛都收不回來，變成沉默成本，我孩願意做嗎？"
tts a30 $A "願意的話呢？"
tts b38 $B "就真心去做，當作祝福，做完就不看了。不願意，就把條件講出來，或者說不。"
tts b39 $B "像明天，小陳要是又叫我幫他算報價。我就先問：這次收不回來，我孩願意嗎？"
tts b40 $B "願意，我就教他怎麼算，教完不記。不願意，我就跟他說：我今天要交自己的提案，你先自己算，我下午幫你看一遍。"
tts a31 $A "[soft] 這樣，也算是在幫他。"
tts b41 $B "對，只是我也有算到自己。"
tts b42 $B "每次在手機記一航：願意孩是不願意，放掉了什麼。"
tts a32 $A "一個禮拜後，給我看。"
tts b43 $B "給你看幹嘛？"
tts a33 $A "看你記的是帳，孩是紀錄。"
# 段 10 笑聲結尾
tts b44 $B "好，現在就記第一筆。"
tts b45 $B "關燈。沉默成本。願意。"
tts a34 $A "你看，又在寄帳了。"
tts b46 $B "這是紀錄，不是寄帳。"
tts a35 $A "[soft] 嗯哼。"
tts b47 $B "[soft] ……明天早餐我買。"
tts a36 $A "那這一筆，你要不要記？"
tts b48 $B "[soft] ……沉默。"
tts a37 $A "[laughing] 呵呵呵。"
# 段 11 原則＋下集鋪梗
tts a38 $A "[soft] 對了，書上說，人的心孩分成三曾。"
tts b49 $B "[soft] 三曾？"
tts a39 $A "[soft] 下次再說。睡覺。"
for f in ${ONLY:-$ALL}; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$f.wav"); printf "%s %.2f | " $f "$d"
  whisper-cli -m "/Volumes/Crucial X6/SilATP/models/ggml-small.bin" -l zh -nt -np "$OUT/$f.wav" 2>/dev/null | tr -d '\n'; echo
done
