# 熱帶時差 — 10 秒 MV（Awaluz7 版，本機）

原版來源：Google Drive「熱帶時差_MV程式碼」（2026-11-24 雲端 session 做的，主角是 2D 橘貓）。
本機版 2026-11-24 改動：

1. **貓 → Awaluz7**：`scene.js` 每格呼叫標準造型 `awaluz7()`（本資料夾的 `awaluz7.js` 是 `品牌/角色標準/awaluz7.js` 的複本，造型要改去改原檔再複製）→ SVG → canvas → 3D 看板。
   時間表（`awaluzAt`）：0–1.3 秒閉眼聽風（rest）→ 上衝音效睜眼吸飽、蹲下蓄力（in, sit→crouch）→ 鼓進來開心搖擺（happy，大鼓壓下、拍間彈起）→ Oh-eh-oh 睜眼唱＋揮手（in, wave）→ 9.18 秒停住（hold）。
   `renderAt(t)` 因此變成 async。
2. **字型**：WenQuanYi Zen Hei（Linux）→ PingFang TC；招牌畫之前先 `document.fonts.load`。
3. **render.js**：預設用 Mac GPU（Metal）；雲端沒 GPU 時 `SWIFTSHADER=1 node render.js ...`。M1 上 300 格約 16 秒（原本 CPU 模式一格約 1 秒）。實測 GPU 與 CPU 畫面一致。
4. **audio.py**：G 和弦 `66 - 4`（D 重複）→ `[55, 59, 62, 67]`；殘響那行沒作用的 `* 0` 已刪。

## 重新產生
```bash
npm install                      # three@0.170.0 + playwright@1.65.1
python3 audio.py music.wav
python3 -m http.server 8123 --bind 127.0.0.1   # 另開終端機
node render.js http://127.0.0.1:8123/index.html frames 30
ffmpeg -framerate 30 -i frames/f%04d.jpg -i music.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest 熱帶時差_Awaluz7_10秒.mp4
```
快速看幾格：`node render.js http://127.0.0.1:8123/index.html test 30 "0.5,3.0,6.5,9.6"`

`scene.js` 與 `audio.py` 共用 `BPM`、`DROP`、`STOP`，改節奏兩邊一起改。

## 整首歌（2026-11-24 補）
- `熱帶時差_和弦譜.md`：完整 2:40 歌詞＋和弦譜（用戶依 `編曲混音檢查清單41步.md` 請 Claude 網頁版寫的）
- `midi_skeleton.py` → `熱帶時差_骨架.mid`：6 軌編曲骨架（段落標記／歌詞／拍號／調號、Pad、貝斯 3-3-2、Riff 木琴→尼龍吉他、最後副歌銅管、Dembow 鼓），拖進 GarageBand／Logic 換音色。不含主唱旋律。
- `midi_preview.py`：把 .mid 讀回來用 numpy 合成試聽（`熱帶時差_骨架_試聽.m4a`），順便驗證檔案結構。
- `熱帶時差_Suno_Prompt.md`：Suno 的 Style＋Lyrics（含 [Stop]／轉調標籤）。
