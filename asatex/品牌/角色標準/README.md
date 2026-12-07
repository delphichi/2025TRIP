# Awaluz7 標準造型（固定 IP，2026-10-26 用戶定案）
＝ CalmQuest LV4 衝浪的身體（`ad/src/OctoV2.tsx`）＋ 10/24 最新 Vision Pro 面罩（`品牌/logo-simple-color.svg`，畫法在 `品牌/gen_logo.js` simple 彩色版）。
- `Awaluz7-標準造型-CalmQuest-LV4.png`：身體、眼睛、觸手的參考；⚠ 圖上的白框潛水鏡是舊的，眼鏡一律換成 Vision Pro 面罩。
- 白色面罩版只用在深色背景的片尾 logo。
- 待做：合成一個 SVG 函式＋角色設定圖（吸／停／吐／休息四種表情），給所有 2D 片共用。

## 共用函式（10/26 完成）
- `awaluz7.js`：`awaluz7({ state, pose, x, y, s, f, fill, flip })` → SVG 字串；瀏覽器（<script src>）或 node（require）都能用。
- 表情 state：in 吸／hold 停／out 吐（吹氣泡）／rest 休息／happy 開心／shock 驚訝 → `Awaluz7-角色設定圖-20261026.png`
- 關鍵姿勢 pose：idle 待機／crouch 蹲下蓄力／stretch 吸飽伸展／push 推出發射／sit 坐下休息／jump 跳起／wave 揮手
- 補間：`aw7Tween('crouch','push',u)`；照時間表：`aw7PoseAt([[0,'idle'],[1.2,'crouch'],[2,'push']], t)` → `Awaluz7-關鍵姿勢與補間-20261026.png`
- 新片一律用這支；要新姿勢就加進 POSES（人定姿勢，程式補中間）。

## 雨婷／阿健（書情對談固定角色，10/27 用戶定案）
- `readingcast.js`：`castFigure({ who, view, mood, x, y, s })`、`castShot({ who, shot, mood })` → SVG；程式畫，不生圖。
- who：yuting／ajian；view：q 四分之三側臉（看鏡頭外左）／f 正面；mood：listen／think／worried／smile／calm。
- shot：S1 中近景＋左前景燈＋名字條／S2 中景＋光點／S3 大特寫／S4 正面遠景＋書桌雨窗。
- **規則：不動嘴，只做慢慢推近／拉遠。** 樣張與總表在 `asatex/reading-cast/`（`node render.js` 重出）。

## 面罩規則（11/06 用戶固定）
- Vision Pro 面罩外框**永遠白色**（粗白框＋細深紫輪廓），框內反光灰 #9a98a8。gen_logo.js 已只剩白框畫法；別再加回深色粗框。
