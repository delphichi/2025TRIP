# FeelFul 素材庫（索引，2026-10-26 盤點）

> 用法：**開新一集先查這份，有的直接用；沒有的才做，做完補進來。**（學 night-market-runner：素材只做一次、之後程式組合 → 精緻又一致、不用每集花錢）
> 路徑都以 `asatex/` 為根。只列可重複用的東西；每集的配音檔（`ad/public/feelful/<集名>/`）不算素材。

## 一、角色

| 角色 | 用哪個（標準） | 能做什麼 | 用過 |
|---|---|---|---|
| **Awaluz7**（章魚，固定 IP） | `品牌/角色標準/awaluz7.js` | 6 表情（吸／停／吐／休息／開心／驚訝）＋7 姿勢＋補間 `aw7Tween`／`aw7PoseAt`；瀏覽器或 node 都能用 | 毒花危機、字塊對決關鍵畫面 |
| Awaluz7（Remotion 版） | `ad/src/OctoV2.tsx`（`OctoV2`）；書情對談用 `ReadingKit.tsx` 的 `BookOcto`（從書後探頭） | 呼吸鼓脹、吸／吐表情 | Feel呼 LV 系列、書情對談 EP01–03 |
| **雨婷、阿健**（書情對談，固定角色） | `品牌/角色標準/readingcast.js` | 5 表情 × 鏡頭 S1 中近景／S2 中景／S3 大特寫／S4 遠景＋雙人 T1／過肩 O1、O2；阿健精修、雨婷扁平；面對面；不動嘴、只推拉；★場景參數 set（窗外 雨夜／晴天早上／城市夜景＋燈色＋8 種桌上道具） | 10/27 樣張 `reading-cast/` |
| 小鴨（Microduck 造型） | `duck-flower/kf.html` 的 `duck()`；獨立檔 `wordbattle/duck.js`（已補 INK 色） | happy／dizzy／down／recover | 毒花危機、字塊對決 |
| 白色法鬥鳥人 | `ad/public/mascots/birddog-v2-精緻版.png`＋`ad/src/BirdDogV2.tsx` | — | Gatchaman 系列 |
| 粉紅瓜皮帽章魚 | `mascots/capocto-向量版.png`＋`ad/src/CapOcto.tsx` | — | 同上 |
| 小盆栽俠 | `mascots/potman-向量版.png`＋`ad/src/PotMan.tsx` | — | 同上 |
| 瓶瓶罐罐小飛俠 | `mascots/happybottles-v2.png`、`happybottles-wings.png`＋`ad/src/HappyBottles.tsx` | — | 故事大綱 1018 |
| 披風英雄、蜂蜜罐 | `mascots/herocape-向量版.png`、`jarhero-蜂蜜罐.png`＋`ad/src/HeroCape.tsx` | — | — |

⚠ `duck-shark/_awaluz.js` 是舊版 Awaluz7，新片一律用 `品牌/角色標準/awaluz7.js`。

## 二、品牌

| 素材 | 檔案 | 什麼時候用 |
|---|---|---|
| 正式 logo（Vision Pro 面罩） | `品牌/logo-simple-color.svg` | 封面角落、片中 |
| 片尾白色面罩版 | `品牌/logo-simple-color-whitevisor.svg` | 深色背景片尾 |
| 產生器 | `品牌/gen_logo.js`、`品牌/LogoLockup.tsx` | 要改尺寸／組合 |
| 橫式組合（深呼吸，用遊戲學習） | `品牌/FeelFul-橫式組合-定稿-20261023.png` | 橫幅、頻道圖 |
| 呼吸圈 | `品牌/breathring/` | — |

## 三、場景

| 場景 | 在哪 | 用過 |
|---|---|---|
| **深夜書房**（雨窗＋檯燈＋書＋馬克杯，燈色可變） | `ReadingKit.tsx` 的 `Scene` | 書情對談 EP01–03 |
| 深夜書房靜態圖（失焦背景用） | `ad/public/feelful/reading05/night_bg.png` | EP03 反應鏡頭、封面 |
| 紙感白板 | `ReadingBoard.tsx` 的 `Whiteboard`（資料驅動） | EP03 |
| 沙漠夕陽＋乾溝＋巨人影子 | `wordbattle/kf1.html` | 字塊對決關鍵畫面 |
| 13 個藝術時代（2D） | `arthistory/` | 一口氣穿越藝術史 |
| 13 個地質年代（3D Three.js） | `evolution/era3d.html` | 章魚祖先演化史 |
| 各關遊戲場景（衝浪、森林、萬聖節、獨木舟、披薩、釣魚、櫻花…） | `ad/src/<關卡>.tsx` 各自畫 | Feel呼 LV 系列 |

## 四、道具（A 反應鏡頭）

`ReadingBoard.tsx` 的 `ReactionShot`，`kind` 選一個：
- `phone`：手機群組（可改訊息）＋房貸單＋計算機＋馬克杯（熱氣可停）
- `chair`：空椅子＋收據
- `hands`：手停在書頁上（只畫手）
- `window`：雨窗＋遠處一盞燈（慢推）

## 五、介面元件（書情對談）

`ReadingKit.tsx`：`QuoteCard`（英文原句）、`BookCard`（跨書對照）、`VerdictCard`（燈色判決）、`TitleCard`、`ListCard`、`PrincipleCard`、`Chip`、`EndCard`、`Header`（時鐘＋書架）、`Subtitle`、`BreathFx`（吸星星／吐泡泡）、`lampAt`（燈色）
`ReadingBoard.tsx`：`Whiteboard`、`MiniMap`（本章地圖小格）、`MapReveal`（片尾地圖）— 語法見 `FeelFul-書情對談-白板動畫語法.md`

## 六、聲音

| 類 | 檔案 |
|---|---|
| 呼吸 | `ad/public/feelful/inhale.wav`、`exhale.wav`、`in.wav`、`out.wav`、`rain/qin.wav`、`rain/qout.wav` |
| 環境 | `feelful/rain/rain.wav`（書情對談雨聲 0.12）、`feelful/pad.wav`（底墊 0.06） |
| 提示 | `feelful/coin.wav`、`ring.wav`、`hook.wav` |
| 音效庫 | `ad/public/sfx/`：beep、birds、cash、club_beat、club_muffled、crowd、ding、doorbell、dundun、flatline、mall、pluck、snore、sparkle、tick、whoosh |

### ★ 招牌呼吸聲（11/13 用戶規則）
**吸氣一個固定聲音、吐氣一個固定聲音，全頻道每支片都用同一組** → 觀眾一聽就知道是 FeelFul（識別性），聽久了身體自己跟著吸、跟著吐（習慣性）。
- 每集可以換場景音（海、雨、公園），但**吸／吐那兩個聲音不換**；長度跟著秒數伸縮，音色不變。
- 現況：EP8/9/10、一口氣系列各自合成（水流湧起、低音 C 槌擊、泡泡…），**還沒統一**。下一支新片起先定一組，做成共用檔＋共用函式（舊片不重做）。
- ✅ **v1 定稿（11/13，燈泡回燈塔第一次用）**：產生器 `asatex/sound/signature.py`（`sig_in(秒)`、`sig_out(秒)`）；試聽檔 `ad/public/feelful/sig_in.wav`（4 秒）、`sig_out.wav`（8 秒）。吸＝往上升的氣流＋往上滑的玻璃音（G5→D6）；吐＝溫暖低音碗 C3＋往下落的氣流。音量：吸 0.42、吐 0.55；全家同一口只放一聲。

**配音員（Fish）**：雨婷 `e855dc04a51f48549b484e41c4d4d4cc`、阿健 `a71c7dc48a9f4dc3b69df54f63769d63`、旁白「台灣姐」`fdbbf544b0ff431d8048e1c07b69c35c`。多音字表 `ad/scripts/polyphones.json`。

## 七、字型

系統：PingFang TC（黑體）、Songti TC（宋體標題）、Georgia（英文引言）。檔案：`ad/public/fonts/PressStart2P.ttf`（像素風）、`showroom/Montserrat.ttf`、`showroom/PlexMono-Medium.ttf`、`trailer/Cinzel.ttf`。

## 八、工具（產素材／產交付）

| 工具 | 做什麼 |
|---|---|
| `ad/scripts/gen_reading_vo.py`＋`polyphones.json` | 腳本 → 配音稿＋台詞資料表 |
| `ad/scripts/gen_reading05_tsx.py` | 台詞 → 時間軸（下一集複製改名） |
| `ad/scripts/make_reading_shorts.py` | 直式完整版 → 獨立 Shorts |
| `ad/scripts/make_reading_srt.py` | 時間軸 → 三語字幕 |
| `claudecode/youtube/thumbs/make_thumbs.py` | 夜景＋章魚＋大字封面 |
| `engine/gen_episode.py`＋`FeelFul-遊戲呼吸腳本模板.md` | 遊戲呼吸片開新一集 |
| `FeelFul-腳本心法-GeorgeBlackman.md` | ★ 寫任何腳本先讀：七招＋前 30 秒公式＋配音前檢查表 |
| `claudecode/youtube/yt_*.py` | 數據、標題說明、字幕、封面上傳 |
| ★呼吸電玩一鍵流程（10/28 起新片一律用） | `breath/make_breath.py <集> vo｜review｜pass｜redo｜sounds｜frames｜render｜check｜captions｜thumbs｜meta｜pack｜all`；資料 `ad/src/levels/<集>.json`；共用骨架 `ad/src/kit/BreathKit.tsx`（計時、心跳、鏡頭、大字、橫幅、字幕、HUD、說明卡、片尾 logo、配音排程，9:16＋16:9）；渲染區 `~/.cache/feelful-render` |
| 《身體裡的魔王》EP1 心跳魔王 | 場景 `ad/src/levels/Boss01.tsx`＋畫圖函式 `boss01art.js`（心臟競技場、心跳魔王三型態、心電圖血條、光束、集氣、思緒泡泡、擁抱、夜鬼剪影） |

- 參考庫：`參考/中文動畫工作包-V3.3-繁體/完整图鉴.html`（32 畫風＋124 動效卡，知川 Kinta，10/29 存；只看不裝，見學習日誌 2026-10-29 影片工具一節）

- 呼吸引擎 BR-1（11/06，teardown 做法）：可拆的 3D 橫膈膜＋肺＋心跳網頁，原始碼 `breath/teardown-breath/`（breath.js 生理數學／body.js 零件／main.js 頁面），成品 `完成檔/呼吸引擎-BR1-橫膈膜拆解.html`。重建：先在 APFS（如 ~/.cache/teardown）`git clone github.com/elvarofficial/teardown && npm install`，再 `node <teardown>/sims/build.mjs breath/teardown-breath`。

## 八之二、鏡頭語言：七種鏡頭（2026-12-03 收錄）

> 角色、衣服、場景都不變，只換鏡頭，畫面就說出不同情緒。我們的片多半只有一個固定側面鏡頭，這是最大改進空間。
> 程式畫的片，鏡頭＝一組數字（縮放／位移／角度），不用重畫角色。**只用在新片**（做好的不要再動）。

| 鏡頭 | 它在說什麼 | 放在哪個時刻 | 程式做法 |
|---|---|---|---|
| 01 低角度 | 有力量 | 成功瞬間：LOCK ON、站到最高、打中最後一靶 | 鏡頭放低往上看：場景 `scale(1.15)`＋地面往下推、角色在畫面上 1/3 |
| 02 越肩 | 我在看著他 | 親子片：從家長（大章魚）肩後看小孩 | 前景放一個糊掉的大角色背影（family.js `back:true`），焦點在後面的小孩 |
| 03 乾淨單人 | 所有注意力在他身上 | 片尾品牌句、「④ 發現」 | 背景淡化／純色，只留 Awaluz7 胸上 |
| 04 極近特寫 | 感受情緒 | 「吐完了，感覺一下」：面罩裡的眼睛吸氣睜大、吐氣瞇起 | 放大到只剩面罩，0.5–1 秒 |
| 05 插入鏡頭 | 一個小細節說出整個故事 | 伏筆＆門檻：摸心跳的觸手、試管兩層顏色、蓋布的台座、最後一滴水 | 切到道具特寫 1–1.5 秒，不出現臉 |
| 06 主觀視角 | 你就是他 | 闖關類：準星、駕駛艙、瞄準、倒水 | 前景只露觸手／漏斗，準星在畫面中央，觀眾＝玩家 |
| 07 長焦 | 背景被拉近，人很渺小 | 結尾拉遠：小章魚＋整排彩虹試管／雪夜階梯 | 遠景層放大、角色縮小，背景壓近 |

**下一支新片最先試：** ① 06 主觀視角（水槍準星第一人稱）② 04 眼睛特寫放在「④ 發現」③ 05 插入鏡頭埋伏筆。
**守則：** 一個鏡頭至少 1 秒；鏡頭變換跟著呼吸節點走（吸氣開始／吐完）；沒旁白的片靠鏡頭說話。

## 九、不是 FeelFul 的（別混用）

ASATEX 睡衣廣告：`ad/public/` 的 ck、clinic、compras、delivery、fiesta、guantes、hosp、insomnia、noche、rosado、showroom、trailer，以及 `素材/`（CK2603L 產品頁切圖）。

- **ai-pose-gallery.pages.dev（POSE-DB-01 日本 AI 姿勢參考庫）— 10/30 看過，不用**：灰色無臉人偶線稿給 AI 生圖對姿勢用；內容多為性感／成人向姿勢、推「無審查 AI」群組，跟家庭向呼吸頻道不合；我們角色是程式畫＋自有姿勢庫（awaluz7.js POSES）用不到；授權禁批次下載與轉發。只有真人入鏡需要看身體角度時才手動參考單張。

- **NVIDIA Build（build.nvidia.com）— 10/30 看過，先不接**：免費端點限「研究／開發／測試」，上架 YouTube 的成品別用。可能有用的兩個試驗（用戶說要才做）：①配音檢查換大一點的語音辨識（Nemotron Transcribe／canary），本機 Whisper small 中文誤判多；②magpie-tts-zeroshot 試西文配音。生圖（FLUX 等）在那裡多是 Downloadable 要自備 GPU，不如現有 FAL／Draw Things；大模型不換掉 Claude。

## 十、缺什麼（有需要再做，做完補進來）
1. **遊戲場景沒有共用背景庫**：Feel呼每關在自己的 .tsx 裡畫，下一關要用森林得去別集複製。
2. **音效缺**：挖土、水流、打勾、翻頁、筆尖、熄燈（EP03 分鏡寫了但沒有檔，暫時省略）。
3. **Awaluz7 有兩套畫法**（`awaluz7.js` 與 `OctoV2.tsx`），長期該合成一套。
4. ~~角色素材沒有統一預覽圖~~ ✅ 10/26 已做：`品牌/角色標準/FeelFul-角色設定總表-20261026.png`（原始檔 `角色總表.html`，加角色改它重截）

- 一鍵流程可借的方法：`claudecode/學習日誌.md`「2026-10-29 影片工具」一節

- 🎡 章魚樂園 3D 全景（2026-11-06，企劃 FeelFul-章魚樂園-企劃-20261107.md）：`asatex/park/park3d.html` → `park/frames/panorama.png`。8 個設施各配一種呼吸法（雲霄飛車 4-7-8／摩天輪共振 5-5／海馬旋轉木馬箱式／海盜船生理嘆息／貝殼咖啡杯交替鼻孔／激流泛舟蜂鳴／燈塔自由落體／潮池餵食收尾）。重出：在 asatex 開 `python3 -m http.server 8766`，headless Chrome 截圖 `http://localhost:8766/park/park3d.html`（同 evolution/README 指令）。裡面有 3D Awaluz7（Vision Pro 面罩版）函式 awaluz7()。
