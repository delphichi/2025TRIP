# FeelFul 滑板長征（3 分鐘 16:9 長片）企劃 — 2026-10-30

**稿頂 5 行**
1. 這是什麼：教呼吸練習的電玩長片，小章魚 Awaluz7 一路往右滑滑板 3 分鐘。
2. 規則（用戶 10/30 定）：平台上＝吸氣、往下滑＝吐氣、往上衝＝停氣（閉氣）。地形決定呼吸，觀眾看地形就知道下一步。
3. 為什麼做：10/30 後台數據，滑板（CalmQuest 1,064）和衝浪（英文版兩天 588）最多人看；英語觀眾好接受 → 英文版當主力。
4. 節奏：吸 4／吐 6／停 2→3→4（一段比一段難），畫面一直往右捲，三段景色：城市早晨 → 海邊木棧道 → 夕陽山路。
5. 安全：停氣最多 4 秒（方形呼吸等級），畫面一律提示「不舒服就跳過停氣」；不做長時間憋氣。

## 時間表（180 秒）
| 段 | 秒 | 呼吸 | 景色 |
|---|---|---|---|
| 開場 | 15 | 教 3 個動作（平台吸／下坡吐／上坡停） | 起跑線 |
| 第 1 段 | 48 | 吸4 吐6 停2 ×4 | 城市早晨 |
| 第 2 段 | 52 | 吸4 吐6 停3 ×4 | 海邊木棧道 |
| 第 3 段 | 56 | 吸4 吐6 停4 ×4 | 夕陽山路 |
| 收操 | 9 | 滑進終點、自然呼吸、訂閱 | 終點拱門 |

## 畫面元素（靜態畫面 `asatex/skate-long/`，node frames.js 重出）
- 地形邊條上色：吸＝綠、吐＝藍、停＝橘；每段開頭插旗（吸／吐／停）。
- 吸：伸展姿勢、星星飛進來；吐：閉眼蹲低、泡泡往後飄；停：蹲姿、橘色光暈＋速度線衝上坡。
- 上方：呼吸字＋倒數圈（中英）；右上：3 段進度條；下方：一行字幕。
- 角色＝固定 IP awaluz7.js（LV.4 衝浪身體＋Vision Pro 面罩），滑板自畫。

## 標題草案
- EN：`Skate Forever Right with a Tiny Octopus 🛹 | 3-Min Breathing Game: Inhale 4, Exhale 6, Hold`
- 中：`呼吸練習電玩｜小章魚滑板長征 3 分鐘｜平台吸、下坡吐、上坡停`
- 搭一支 Shorts（取第 1 段 4 圈＋開場，約 55 秒）。

## 待用戶決定
- 靜態畫面 OK 嗎？說「做成影片」才寫 Remotion 場景＋配音＋渲染（照 make_breath.py 一鍵流程，新集 id 建議 skate01）。

## v2（10/30 用戶給參考：3 張圖庫插圖＋EA《skate.》試玩 0gFPOfp1eB0）
- 圖庫圖有浮水印，**只借構圖與零件、不照描**。v1 畫面移到 `skate-long/v1/`。
- ① 開場 f0：低角度站在 U 型坡邊（drop-in），「DROP IN? 先吐一口氣，再往下」＝鉤子＋封面候選。
- ② 地形換成真的滑板場：平台＋護欄＋金屬邊 → 落坡 → 樓梯扶手滑行 → 坡底 → 四分之一坡。每圈換障礙（扶手／斜坡／跳箱／碗池）。
- ③ 「停」＝衝上坡**飛出去的空中時間**，畫連續殘影當軌跡（參考半管連拍圖），鏡頭跟著往上。
- ④ 借 skate. 介面：招式名（STAR CATCH 吸／BUBBLE GRIND 吐／OCTO AIR 停）＋分數×連擊（連擊＝完成幾口呼吸）＋空中高度表。

## v3 Iquique 5K（10/30 用戶：「場景 IQUIQUE 海邊 SKATE 場地 5 公里長」「打 IQUIQUE 招牌 幫忙做一下城市宣傳」）
- 用戶說 v2 畫面很好 → v3 只換背景，玩法／介面不動。v2 存 `skate-long/v2/`。
- 背景層：天空 → 沙丘山壁（Cerro Dragón）＋**IQUIQUE 彩色立體字牌（好萊塢式立在沙丘上，CHILE · BIENVENIDOS）** → 滑翔傘 → 低矮彩色城市（港口段有鐘樓＋燈塔）→ 太平洋＋浪 → Cavancha 段棕櫚樹 → 鵜鶘。
- 三段：0–1.7 km 港口木棧道／1.7–3.4 km Cavancha 海灘／3.4–5 km Cerro Dragón 夕陽；右上進度改「x.x / 5 km」，平台上立里程牌。
- 標題（城市宣傳）：EN `Skate 5 km Along Iquique, Chile with a Tiny Octopus 🛹 | 3-Min Breathing Game`；ES 也要出（智利觀眾）；說明欄寫 Iquique 景點。
- 地標都是簡化插畫，不放店家／市政府 logo。要更像 → 請用戶給實地照片。

## 封面＋標題（10/30，套 fOx 封面公式：節目名＋場景＋證據條＋≤8 字矛盾句）
- 封面 `skate-long/cover_zh.png`、`cover_en.png`（node frames.js cover_zh cover_en）：左上 FeelFul 徽章｜場景＝小章魚飛出坡頂＋殘影（放大 1.35 倍）｜右上 IQUIQUE 字牌｜證據條「吸4→吐6→停4 ×12 口｜3 分鐘」｜大字「滑5公里｜一口不喘」「SKATE 5 KM｜ZERO PANIC」（前半白字、後半橘色塊）。
- 標題（動作／數字在前、明說呼吸電玩、帶地名做城市宣傳，皆 ≤100 字元）：
  - EN：`Skate 5 km in Iquique, Chile with a Tiny Octopus 🛹 | 3-Min Breathing Game: Inhale, Exhale, Hold`
  - 中：`滑 5 公里一口不喘？跟小章魚在智利 Iquique 海邊溜滑板｜3 分鐘呼吸練習電玩 · FeelFul`
  - ES：`Skate 5 km en Iquique, Chile con un pulpito 🛹 | Juego de respiración de 3 minutos · FeelFul`
- **10/30 用戶改封面大字：「急速滑行｜平衡能量」**（英文 FULL SPEED｜CALM ENERGY）。標題跟著改：
  - 中：`急速滑行 5 公里，平衡能量｜跟小章魚在智利 Iquique 海邊做呼吸練習電玩 · FeelFul`
  - EN：`Full Speed, Calm Energy 🛹 Skate 5 km in Iquique, Chile with a Tiny Octopus | 3-Min Breathing Game`
  - ES：`A toda velocidad, energía en calma 🛹 Skate 5 km en Iquique con un pulpito | Juego de respiración · FeelFul`
- 10/30 用戶：「左上角 LOGO 眼鏡太粗太黑」→ 封面徽章改用 awaluz7() 頭像（happy），只在徽章把面罩邊框改細改淺（#8a6cc0 3px）；logo-simple-color.svg 本身沒改。
- 10/30 用戶：封面中間 Awaluz7 要開心 → cover() 強制 FACE=happy（笑眼＋微笑），影片內表情照呼吸狀態不變。封面規則：角色一律開心。

## 配音（10/30 用戶：「先配音 一句一句聽完 等確定再合成」）
- 資料 `ad/src/levels/skate01.json`（22 句、全用 at 絕對秒；stages 記三段停氣 2/3/4）。聲音同心跳魔王：系統＝阿健／Daniel，Awaluz7＝雨婷／Emily。
- `make_breath.py skate01 vo` 已錄 44 檔，試聽頁 `完成檔/配音試聽-skate01-1030-1037.html` 已傳。機器標可疑：zh/a1h「停」只有 0.26 秒、zh/a2h、zh/b2o、zh/b2i、zh/b1i（卡萬查）。
- 下一步：用戶回結果 → pass／redo → vo → 全通過才做動畫＋合成（make_breath.py 的 COMP 還只有 boss01，渲染前要加 skate01 的 Remotion 場景）。

## 2.5D 試驗（10/30 用戶：「他的 3D 很漂亮，我們影片地形可以用 3D？Awaluz7 還是 2D」）
- 靈感：韋哥 iPAS 工作流島的低多邊形 3D。
- `skate-long/gen3d.js` → test3d_deck／rail／air.png（＋test3d_總表.png）：Three.js r170（evolution/vendor）低多邊形、平面著色、柔和陰影＋霧；跑道＝把 2D 地形輪廓擠出成立體（同一套 riderAt／groundAt，2D 3D 共用）；扶手、護欄、金屬邊、海浪、沙灘、彩色方塊城市、棕櫚樹、沙丘山、IQUIQUE 字牌（canvas 貼圖）。
- Awaluz7 仍是 2D（awaluz7.js），把 3D 位置投影到螢幕後疊上去，大小跟著遠近縮放；介面（倒數圈、招式分數）也是 2D 疊層。
- 出圖：node gen3d.js（自己開 port 8766 伺服器，Chrome headless --use-angle=metal）。
- 做成影片：用 Remotion ＋ @remotion/three（ad/ 已裝 three 0.170、@remotion/three），3D 場景一個元件、2D 角色＋HUD 一層；渲染會比純 2D 慢（預估 3 分鐘片 20–40 分鐘，未實測）。
- **★10/30 用戶定案：2.5D**（3D 地形＋2D Awaluz7）。同日補細節：房子窗戶貼圖、港口段鐘樓（白色、藍尖頂）＋紅白燈塔、滑翔傘三頂、IQUIQUE 字牌固定在沙丘前（每 60 單位一塊）。
- 合成順序不變：配音逐句聽完通過 → 才寫 Remotion（@remotion/three 3D 層＋2D 角色／HUD 層）＋渲染。
- 待補（做成影片時）：每圈換障礙（斜坡／跳箱／碗池）、Cavancha 段海灘與鵜鶘、夕陽段沙丘更近更大、鏡頭在空中時側轉。
- 10/30 用戶：「畫面好繽紛但很雜，滑翔傘改大中小放左上角」→ 三頂（紅大近、黃中、綠小遠）用螢幕位置反推 3D 位置，固定在左上（徽章下方、倒數圈左邊）。坑：unproject 前要 cam.updateMatrixWorld()。
- 10/30 減雜三項（用戶「都做」）：①房子每段同色系淡色（港口淡藍白／Cavancha 淡沙杏／夕陽淡紫），窗戶改淡灰透明 ②前景棕櫚樹全拿掉 ③IQUIQUE 字牌間距 80 單位，一個畫面最多一塊。坑重犯：行內 // 註解吃掉同一行後面的程式，3D 整層消失 → 註解一律用 /* */ 或另起一行。

## ★10/30 做成影片（用戶：「一鍵流程 做成影片」→ 視為 44 句配音全部通過）
- Remotion：`ad/src/levels/Skate01.tsx`（ThreeCanvas 3D 世界只建一次＋每格設鏡頭；2D Awaluz7／介面用同一台鏡頭投影疊上）＋`skate01course.ts`（地形＋時間軸：角色 x 由呼吸時間決定 → 平台／下坡／上坡永遠對齊呼吸）。Root：Skate01／Skate01EN。
- make_breath.py 已支援 skate01：COMP、檔名用 json series/name、只出 long、`sounds` 走 step_sounds_skate（海浪、pad、吸吐聲、收星星、落坡呼嘯、扶手摩擦、空中風聲、落地、換段鈴、片尾樂句）、frames／thumbs 時間點、meta 讀 json 的 titles／desc（含章節 0:15／1:03／1:55／2:51）。
- 坑：①SVG 屬性 font-family 裡不能有雙引號字型名（會截斷 → 細明體），一律用單引號 ②遠處（z=-40）字牌可見寬度約 60 單位，間距 80 幾乎每格都有，改 170。
- ★10/30 標題改搜尋型（用戶：「標題照建議改 記進標題規則」）：EN `3-Minute Breathing Exercise for Stress 🛹 Skate 5 km in Iquique, Chile with a Tiny Octopus`／中 `3 分鐘呼吸練習｜減壓放鬆 🛹 跟小章魚在智利 Iquique 海邊滑板 5 公里 · 呼吸電玩 FeelFul`／ES `Ejercicio de respiración de 3 min para el estrés 🛹 Skate 5 km en Iquique con un pulpito · FeelFul`（skate01.json titles）。封面大字不變。
- ★10/30 成片完成：`完成檔/skate01/` 中／英 1080p 各 180 秒（渲染 15／18 分鐘）、540p 預覽已傳、三語 SRT、封面-中文／EN.png、YouTube標題說明.md（新搜尋型標題）、上傳檢查表.md。
- 坑：英文配音偏小聲（平均 -28 dB vs 中文 -22）→ 成片後用 ffmpeg loudnorm I=-16 TP=-1.5 只重做聲音（-c:v copy）。⚠ 這步還沒寫進 make_breath.py，下一支要加在 render 之後。
- 待用戶：看預覽 → 手動上傳（未審核專案會被鎖私人）。

## 10/30 用戶看完成片
- 「這版完成，可以上傳」。指出：說過每圈換障礙但 EP1 沒做到（12 圈同一種）。
- 新規則（記憶 project_skate_series）：地名只在片頭片尾；滑翔傘偶爾出現；每月一支、每支不同障礙。
