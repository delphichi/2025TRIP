# 呼吸滑板 EP2：巨型坡道 Miami（11 月）— 2026-10-30

**稿頂 5 行**
1. 這是什麼：每月一支的「呼吸滑板」第 2 集，2.5D（3D 地形＋2D Awaluz7），長片約 3 分 08 秒（188 秒）。
2. 障礙（用戶選）：巨型坡道 —— 高塔平台（吸 4）→ 長滑坡衝下來（吐 8，長吐氣）→ 跳台衝上去飛很遠（停 2→3→4）→ 落到下一座塔。
3. 城市（用戶選）：Miami。MIAMI 字牌只在片頭、片尾出現（規則）；拖布條小飛機每段飛過一次（取代滑翔傘，偶爾出現）。
4. 三段：South Beach 白天（粉色系）→ Ocean Drive 夕陽（杏色系）→ Biscayne 海灣夜色（淡紫）；遠方淡色高樓、救生員小屋、棕櫚樹。
5. 封面大字（用戶定）：「跟著呼吸｜滑走壓力」／EN「BREATHE IN SYNC｜SKATE OFF STRESS」；證據條「吸 4 → 吐 8 → 停 ×11 跳｜長吐氣」。

## 檔案
- 地形＋時間軸 `ad/src/levels/skate02course.ts`（11 圈：停 2×4／3×4／4×3；吐 8）；影片 `Skate02.tsx`（從 Skate01 複製改，第三支再抽 kit）；Root：Skate02／Skate02EN／Skate02Cover／Skate02CoverEN（cover 模式：隱藏介面、角色開心、封面疊層）。
- 台詞 `ad/src/levels/skate02.json`（20 句 ×中英）；標題（搜尋型，標題規則）：
  - EN `Long Exhale Breathing Exercise for Stress 🛹 Mega Ramp in Miami with a Tiny Octopus`
  - 中 `3 分鐘長吐氣呼吸練習｜減壓放鬆 🛹 跟小章魚在邁阿密衝巨型坡道 · 呼吸電玩 FeelFul`
  - ES `Ejercicio de respiración con exhalación larga 🛹 Mega rampa en Miami con un pulpito · FeelFul`
- 靜態總表 `完成檔/skate02/靜態總表-long.png`、封面 `完成檔/skate02/Skate02Cover(EN).png`。
- 狀態：配音中 → 用戶逐句聽 → 「做成影片」才渲染（成片後 loudnorm）。說明欄 desc 待寫（章節 0:15／1:11／2:11／2:59）。

## ★10/30 改成大迴圈（用戶：「障礙太像 iquique 那一版 換一種」→ 選大迴圈）
- 一圈：平台（吸 4）→ 長下坡（吐 8）→ 坡底 → 繞 360° 大迴圈倒過來（停的前 62%）→ 出口緩坡爬回下一個平台（停的後段）。
- skate02course.ts 改寫（riderPose 回傳迴圈角度 theta；迴圈裡角色往圓心收 22px，透視下才不會看起來在圈外）；Skate02.tsx：3D 迴圈＝螺旋緞帶（入口在前、出口在後錯開 2.2 單位）＋兩條邊緣管、迴圈時鏡頭對準圓心拉遠、空中高度表改「LOOP 角度」、招式 LOOP-DE-LOOP、介面「第 n/11 圈」。
- 封面：迴圈頂端倒過來那格（COVER_T），cover 模式鏡頭拉近 CAM_Z=13.5，角色不放大。
- 台詞改 10 句（巨型坡道→迴圈），o3 挪到 11.95 秒避免撞口令；標題：EN `Long Exhale Breathing Exercise for Stress 🛹 Skate a Giant Loop in Miami with a Tiny Octopus`／中 `3 分鐘長吐氣呼吸練習｜減壓放鬆 🛹 跟小章魚在邁阿密滑 360° 大迴圈 · 呼吸電玩 FeelFul`。
- 試聽頁 `完成檔/配音試聽-skate02-1030-1301.html` 已傳，等用戶逐句聽。
