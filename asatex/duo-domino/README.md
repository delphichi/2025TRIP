# Awaluz7 × 折疊手機骨牌（2026-10-24 起）

用戶點子：Awaluz7 踢倒第一支折疊手機（參考 iPhone Duo）→ 像骨牌一路倒下 → Awaluz7 在手機頂端跑，骨牌在後面追。先出靜態示意，用戶確認後再做影片。

- 程式 `index.html`（`?shot=kick` 片頭、`?shot=chase` 追逐、`?shot=end` 結尾；舊長條版備份 `index-v1-長條.html`）（Three.js r170＋景深 BokehPass，模組在 `../evolution/vendor/`）；示意圖 `frame-chase.png`
- 渲染：在 asatex/ 開 `python3 -m http.server 8765`，headless Chrome `--use-angle=metal --enable-gpu` 截 `http://localhost:8765/duo-domino/index.html`（`?wave=38` 調浪頭位置）
- 手機＝長得像的折疊機：**闔上是接近方形的 D 形**（寬:高≈0.8，轉軸邊直、另一邊大圓角；用戶 10/24 糾正：不是長條手機）；攤開像小 iPad（2:1.25）；白／淡紫／粉紅背殼、橫向雙鏡頭；**不放 Apple 標誌與 iPhone 字樣**
- Awaluz7＝品牌版（Vision Pro 風透亮面罩＋星星眼），慌張「喔」嘴＋汗滴，觸手舉高
- 骨牌傾角：浪頭剛撞 34°，往後每支多 9°，最平 82°（互相靠著）

## 外觀細節（用戶 10/24 給實拍照片後）
- 闔上看得到**上下兩層**、各一圈**拋光鏡面銀邊**，直邊有金屬轉軸
- **大鏡頭模組**：白色圓角凸台（0.64×0.32），兩顆大鏡頭、鏡片帶紫紅色，旁邊閃光燈
- 主色奶油米白，夾淡紫、粉紅
- 金屬要亮必須有環境光：`RoomEnvironment`＋PMREM（在 `../evolution/vendor/addons/environments/`）；但 Awaluz7 的粉紅要 `envMapIntensity: 0.25`，不然會被洗白

## 踩過的坑
- 景深 aperture 0.0035 太強整張糊 → 0.0012／maxblur 0.007
- 頭帶整圈 torus 會從臉前面穿過 → 只畫 1.15π 的弧，轉到後腦
- 鏡頭要放在鏈子側前方、看向她身後，骨牌才會斜斜延伸到遠方

## 片頭（用戶 10/24 補）
Awaluz7 在第一支後面伸觸手踢（撞擊星芒），第一支開始倒 → 她翻身跳上第 2 支頂端（殘影＋虛線弧）。示意 `frame-kick.png`。

## 結尾（用戶 10/24 定）
骨牌全倒 → Awaluz7 從最後一支頂端翻身旋轉落地（示意圖用 3 個半透明殘影＋虛線弧表示）→ 站在攤開的折疊機旁，螢幕放 FeelFul logo＋「深呼吸，用遊戲學習」；**螢幕上 logo 用白色眼鏡版** `品牌/logo-simple-color-whitevisor.svg`（gen_logo.js 的 whiteVisor 選項；品牌主 logo 不變）。示意 `frame-end.png`。

## 四向度計畫＋中間一輪呼吸（10/24）
- 高度：借熱點讓新觀眾認識 Awaluz7，目標＝觀看數超過最佳 Shorts（996）＋帶來訂閱；結尾螢幕變呼吸圈「換你了」
- 深度：動工前先查 iPhone Duo 搜尋熱度；重押標題／封面／第 1 秒；骨牌速度照物理；不放商標
- 廣度：編劇、動畫、音效（喀喀聲越來越密）、發布（三語、直式＋橫式）、數據（第 3／7 天）、紅隊
- 節奏 ≈30 秒：片頭 3（踢＋翻上去）→ 追逐 5 → **吸 4＝骨牌變高成階梯、她往上爬；停 4＝頂端子彈時間、鏡頭繞一圈、浪停在半空；吐 6＝浪衝來、從高處一路倒下她滑下** → 結尾 6（落地＋螢幕呼吸圈）
- 待畫：「爬階梯」「子彈時間」兩張示意

## ✅ 影片 v1（2026-10-24）
- 成品 `FeelFul-折疊機骨牌-v1-9x16-20261024.mp4`（1080×1920、30fps、34.2 秒、含程式合成音效）
- 熱度查證：iPhone Duo 9/9 發表、10/16 預購、10/23 開賣（預購秒排到 2027/1）→ 正熱
- 流程：在 asatex/ 開 `python3 duo-domino/frame_server.py 8766 duo-domino/out` → 抽查 `anim.html?t=秒數` → `python3 duo-domino/render_run.py`（整支輸出 1027 格，M1 約 35 秒）→ `python3 duo-domino/domino_sounds.py`（讀 out/meta.json 的骨牌倒下時間）→ ffmpeg 合成
- 時間軸：踢 0.8 → 翻上 0.95–2.6 → 追逐 → 吸 8–12（骨牌 12–21 變高成階梯）→ 停 12–16（子彈時間，浪凍住，鏡頭在她前方擺動）→ 吐 16–22（浪 3.9 支/秒衝下）→ 翻身落地 21.4–23 → 螢幕「換你了」吸 24.2–28.2、吐 28.2–34.2
- 坑：行內註解把後面程式吃掉（第二次！）→ 改完一定先 `node --check`；抽查截圖全黑＝程式錯，看 console
- 重跑前要把 out/ 改名（render_run 看到 DONE 會拒跑）

## 待改／下一步
- 用戶看過再改；三語標題說明（yt_update.py）、封面、16:9 版

三段：① 踢倒第一支 ② 骨牌一路倒、她在頂端跑（鏡頭跟拍）③ 結尾（最後一支倒下、她跳開／或手機打開變大螢幕顯示呼吸圈）

## ✅ 影片 v2（2026-10-24，用戶：少了最後一幕 logo）
- 成品 `FeelFul-折疊機骨牌-v2-9x16-20261024.mp4`（38.6 秒）；v1 保留，程式備份 `anim-v1.html`
- 新增片尾 34.2–38.6 秒：鏡頭推近攤開的折疊機，螢幕＝`品牌/FeelFul-橫式組合-深呼吸用遊戲學習-20261023.png` **只裁上方淺底版**（原圖上下有淺、深兩版；淺底在 x223–1376、y80–459）＋明亮和弦
- 輸出到 `out2/`：`RENDER_OUT=duo-domino/out2 python3 duo-domino/render_run.py`；音效 `python3 duo-domino/domino_sounds.py duo-domino/out2`
- ⚠ 片尾橫式組合裡的 logo 還是舊潛水鏡版；要換確認版需重做橫式組合圖
- ⚠ 行內註解吃掉程式第三次 → 註解一律用 /* */ 放在程式前，改完必跑 node --check

## ✅ 已上架（2026-10-24）
- https://youtube.com/shorts/veUa8pEawVU （公開、非兒童內容）
- 三語標題說明已套用（zh-TW 預設＋en＋es），原始標題備份 `claudecode/youtube/backup_veUa8pEawVU.json`；套用指令 `DUO_ID=veUa8pEawVU python3 yt_update.py --apply veUa8pEawVU`
- 待：第 3 天（10/27）、第 7 天（10/31）用 yt_stats.py 看觀看數、看完率，決定要不要做骨牌系列
- 10/24 用戶改標題：「一腳踢倒一整排 iPhone Duo，跟 Awaluz7 做呼吸練習 · FeelFul」＋英西同義；hashtag 加 #iPhoneDuo；舊文案 `YouTube標題說明-v1.md`
- ⚠ 修 bug：yt_update.py 的 block() 原本從標頭「開頭」找 ```，說明會抓到標題那一框 → 10/23 的書情對談 EP01 英文說明、10/24 本片第一次套用的三語說明都變成只有一行標題。已修（從標頭之後找），兩支都重新寫入並向 YouTube 驗證（說明 12／26／16 行）
