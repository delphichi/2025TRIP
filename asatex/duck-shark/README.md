# 小鴨機器人落海 × 鯊魚 × Awaluz7 氣功（2026-10-25 起）

用戶點子：Microduck（熱點：Hugging Face 399 美元鴨子機器人）掉進海裡遇到鯊魚 → Awaluz7 發動氣功：吸氣集氣、吐氣發功把小鴨打出水面 → 鯊魚跳起來咬空。
情緒弧線（用戶 10/25 強調）：遭遇危機 → 找到節奏 → 克服挑戰 → 回到平靜 → 記住 FeelFul 存檔點。
規則：畫面不出現「吸氣 4 秒」這類指令，只用遊戲系統 UI；光核要有機；不強迫憋氣（停＝慢動作）；小鴨是自己設計的造型，不照抄 Microduck、不放品牌標誌。

## 關鍵畫面（靜態，待用戶確認）
`index.html?shot=fall|sync|blast|safe|save`；總覽 `關鍵畫面總覽-20261025.png`
1. fall 危機：溜冰溜出碼頭、落海（殘影＋虛線弧），水下鯊魚影子；UI「⚠ 能量同步失效」SYNC 22%
2. sync 找到節奏：海裡，Awaluz7 雙觸手舉高，光點流進光核（吸）；鯊魚逼近；UI「同步序列啟動」
3. blast 克服挑戰：光柱水柱把小鴨打出水面，鯊魚跳起來「喀！」咬空；UI「PERFECT SYNC」（停＝前一刻子彈時間，影片才有）
4. safe 回到平靜：夕陽、游泳圈，小鴨坐在 Awaluz7 頭上漂；「STAGE CLEAR／SAFE ZONE」只剩風聲海浪
5. save 存檔點：GAME PAUSED＋確認版 logo＋「深呼吸，用遊戲學習」「隨時歡迎回到這裡存檔。」

## 節奏草案（60 秒版）
0–5 危機｜5–8 同步序列啟動｜8–40 核心：吸（光核脹）→ 停（子彈時間、鯊魚張嘴凍住）→ 吐（發功）× 3 輪，鯊魚一輪比一輪近，第 3 輪吐氣才把小鴨打出水面｜40–52 Safe Zone 留白（BGM 0.3–0.5 秒淡出）｜52–60 存檔點
光核速度：先貼近自然呼吸，逐輪拉長（待實測，見 ../FeelFul-電玩敘事短片-企劃-20261025.md）

## 做法
- Three.js r170（../evolution/vendor/）；Awaluz7 程式從 duo-domino/anim.html 第 44、50–56、116–174 行複製（`_awaluz.js`，品牌版面罩＋星星眼）
- scene.js＝場景原始碼；index.html＝樣式＋_awaluz.js＋scene.js 拼起來（改 scene.js 後要重新拼）
- 截圖：asatex/ 開 `python3 -m http.server 8765` → headless Chrome `--use-angle=metal --enable-gpu --window-size=1080,1920 --screenshot`
- 海＝水族箱切面（前面一片半透明 MeshBasicMaterial），海上海裡同框

## 用戶 10/25 修正（第二版）
- **片尾 logo 一律用白色面罩版** `品牌/logo-simple-color-whitevisor.svg`（確認版 svg 的面罩是淡紫 #b9b2d6，不是片尾用的）；3D Awaluz7 面罩框也改白（metalness 0.1＋微自發光，夕陽下才不會變灰）
- 小鴨改照真的 Microduck 結構（用戶給四色實拍）：方圓頭＋側邊圓環相機眼、扁鴨嘴、黑色分節長脖子＋銀色伺服馬達、三角髖板、胖腳＋黃鞋底；本片用淺藍＋橘
- 鯊魚改可愛風（用戶參考圖有 Pngtree 浮水印，只參考風格不拿圖）：圓胖、白肚、大亮眼＋高光、笑開嘴＋粉舌頭、腮線

## 踩過的坑
- UI div 被後加的 canvas 蓋住 → #ui 要 z-index:2
- 水用 MeshPhysicalMaterial 會吃環境光變一片白霧 → 改 MeshBasicMaterial 深藍 0.42
- 半圓 torus 當浪花像欄杆 → 拿掉
- 大標題放上方會擋住落海的小鴨 → 移到下方

## 4 分鐘長片版（10/26）
腳本：`腳本-4分鐘版-20261026.md`（4 段 × 約 55 秒，每段可單獨當 Short；第 3 段接摺疊機骨牌橋，第 4 段鯊魚其實是來還冰刀的）
- **v2（10/26，目前主版）**：`腳本-4分鐘版-v2-合併-20261026.md`，用戶貼的《章魚救援隊：鯊魚來了！》＋v1 合併；第二個機關改海底摺疊機
- **v2.1（10/26，正式製作文件）**：`企劃-章魚救援隊-v2.1-20261026.md`（用戶整理的 23 鏡完整版；開頭有與現有造型的差異註記）
- **v2.1 關鍵畫面（10/26）**：新增 shot＝dock／cave／shield／maze／fold／rock（`v21-*.png`），總覽 `關鍵畫面總覽-v2.1-20261026.png`（8 格，含沿用的 fall、save）；摺疊機 foldDev(t)：t=0 立起擋路、t=1 攤平成地板；fold 鏡頭要放低（從高處看，立著的機器只剩一條線）
- **v2.2（10/26）**：摺疊機改用 duo-domino 折疊機模型；UI／對白改電玩感；新增 egg 彩蛋 shot；總覽 `關鍵畫面總覽-v2.2-20261026.png`（9 格）

## ✅ 影片 v1（2026-10-26）— film/
- 成品：`film/FeelFul-章魚救援隊-16x9-20261026.mp4`（長片 4:05）、`film/FeelFul-章魚救援隊-9x16-20261026.mp4`、四支 Short `film/FeelFul-章魚救援隊-Short-L1~L4-20261026.mp4`（55／65／65／60 秒）
- 流程（在 film/）：`lines.py`（唯一台詞時間表，三語）→ `python3 vo.py`（小鴨＝阿健、Awaluz7＝雨婷，Fish 免費模型；系統＝macOS Daniel；只重錄：`python3 vo.py d05`）→ `python3 build.py`（組 anim.html＋timeline.json，會跑 node --check 用的檔）→ 抽查 `bash sample.sh 9x16 "1 30 60"` → `python3 render.py 9x16`／`16x9`（約 3 分鐘）→ `python3 audio.py`（配樂＋音效＋配音，全程式合成）→ `python3 captions.py`（三語 SRT：full＋L1–L4）→ `bash mux.sh 9x16`／`16x9`
- edge-tts 10/26 被微軟擋（403），改用書情對談同一套 Fish 聲音
- 重跑 render 前要把 out-<ar>/ 改名（看到 DONE 會拒跑）
- 標題說明：`film/YouTube標題說明.md`

## 子彈時間片段（2026-10-26）
- 只放 Awaluz7＋iPhone Duo 兩個物件（用戶：物件太多分散注意力）；15 秒綁 4-4-6：吸＝起跳翻身、停＝倒立凍住鏡頭繞 360°、吐＝落地。
- 程式：film/bt.js → `python3 build_bt.py` 組成 bt.html；抽查 `bt.html?ar=16x9&t=5`；渲染 `python3 render_bt.py 16x9|9x16`（out-bt-<ar>/）；音效 `python3 bt_audio.py` → bt_mix.wav；ffmpeg 合成（loudnorm -14）。
- 防穿模：落地路線先往左飄再下落，離手機邊緣最近約 2（觸手半徑約 1），改路線後要重算。
- 成品：film/FeelFul-子彈時間-16x9|9x16-20261026.mp4
- v2（同日）：用戶要「翻身跳下時 Duo 慢慢翻開變平板」→ duoOpen(t) 起跳開 30%、子彈時間只再開 6%、落下時開到全平（立著不躺下）；duoRy(t) 同時轉半圈，開頭鏡頭面朝前、結尾大螢幕朝鏡頭、往右攤開不擋落地點。螢幕改漸層＋光點（不用迷宮箭頭）。直式結尾鏡頭要退到 D+9 才裝得下平板＋Awaluz7。舊格存在 out-bt-*-v1/v2。
- v3（同日）：攤開後的平板＝FeelFul 廣告（用戶要求）。bt.js 畫一張 1200×800 深藍底廣告（左：白色面罩版徽章；右：FeelFul 粉紫漸層字＋深呼吸，用遊戲學習＋BREATHE IN · DREAM OUT），左右兩片螢幕各貼一半；貼圖不轉 180°（轉了會上下顛倒）。
- v4（同日）：用戶說攤開後「兩個 D 很怪，應該像 iPad mini」→ 不再用 foldPhone，bt.js 自做 duoHalf()：每半只有外側兩角圓角、轉軸側直角，攤開拼成一個圓角長方形＋細黑框＋連續廣告；A 半往前翻（闔起蓋在 B 前、螢幕朝內），雙鏡頭在 A 背面 → 闔起時在正面左上角。不再轉身。
