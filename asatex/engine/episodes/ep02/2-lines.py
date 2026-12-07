"""小鴨射箭特訓：迷霧標靶（試作）：唯一時間表（由 engine/gen_episode.py 產生；改台詞直接改這裡）。格式同 duck-flower/film/lines.py"""
import math
T_END = 251.0
PH = (4, 2, 6)
ROUNDS = [55.0, 78.0, 124.0, 165.0]
SECTIONS = [('L1', 0, 45), ('L2', 45, 60), ('L3', 105, 60), ('L4', 165, 86)]
L = [
 ('d01', 'duck', 6.3, '看我的連發技！', '', '', None),
 ('d02', 'duck', 9.2, '閉著眼睛射應該也會中吧？', '', '', None),
 ('s01', 'sys', 15.3, 'WARNING！STATUS TANGLED！', '', '', 'Warning! Status tangled!'),
 ('d03', 'duck', 19.3, '欸？箭怎麼插在我頭上？', '', '', None),
 ('d04', 'duck', 23.3, '控制器失靈……請求支援！', '', '', None),
 ('a01', 'awa', 31.2, '收到！先別重開機，我來處理！', '', '', None),
 ('s02', 'sys', 35.0, 'NEW QUEST：CLEAR THE FOG', '', '', 'New quest!'),
 ('a02', 'awa', 36.0, '附近有迷霧裡的光點……切換拉弓模式！', '', '', None),
 ('s03', 'sys', 39.5, 'DRAW MODE UNLOCKED', '', '', 'Draw mode unlocked.'),
 ('a03', 'awa', 45.4, '光之弓需要能量！L2 拉弓！', '', '', None),
 ('a04', 'awa', 50.6, '看著光之弓，跟上節奏！準備——', '', '', None),
 ('c11', 'awa', 55.0, '吸氣，拉弓！', '', '', None),
 ('c12', 'awa', 59.0, '停住，瞄準', '', '', None),
 ('c13', 'awa', 61.0, '慢慢吐氣，放箭', '', '', None),
 ('s04', 'sys', 67.3, 'DRAW SUCCESSFUL', '', '', 'Draw successful.'),
 ('a05', 'awa', 72.2, '偏了一點！先看箭落在哪裡！', '', '', None),
 ('d05', 'duck', 75.2, '那邊！還有一組！', '', '', None),
 ('c21', 'awa', 78.0, '再一次，吸氣！', '', '', None),
 ('c22', 'awa', 82.0, '瞄準', '', '', None),
 ('c23', 'awa', 84.0, '吐氣，放箭', '', '', None),
 ('s05', 'sys', 90.3, 'ENERGY 100%！', '', '', 'Energy, one hundred percent!'),
 ('a06', 'awa', 95.2, '滿格！光之弓已就緒！', '', '', None),
 ('d06', 'duck', 100.2, '我的帽沿現在是箭靶了嗎？', '', '', None),
 ('s06', 'sys', 105.6, 'TARGET SCAN…', '', '', 'Target scan.'),
 ('a07', 'awa', 112.2, '風往左吹……準星往右修！', '', '', None),
 ('d07', 'duck', 118.0, '你慢慢來！我現在也跑不了！', '', '', None),
 ('a08', 'awa', 120.8, '啟動子彈時間！', '', '', None),
 ('s07', 'sys', 122.8, 'BULLET TIME', '', '', 'Bullet time.'),
 ('c31', 'awa', 124.0, '再一次，吸氣！', '', '', None),
 ('c32', 'awa', 128.0, '瞄準', '', '', None),
 ('c33', 'awa', 130.0, 'STAR ARROW！慢慢吐氣', '', '', None),
 ('d08', 'duck', 144.5, '中了！我看到標靶亮了！', '', '', None),
 ('a09', 'awa', 150.5, '還差最後一段，再一輪！', '', '', None),
 ('c41', 'awa', 165.0, '最後一輪，吸氣！', '', '', None),
 ('c42', 'awa', 169.0, '瞄準', '', '', None),
 ('c43', 'awa', 171.0, '吐氣，放箭', '', '', None),
 ('s08', 'sys', 177.3, 'FOG CLEARED！100%', '', '', 'Fog Cleared!'),
 ('d09', 'duck', 182.4, '等等！我好像可以動了！', '', '', None),
 ('d10', 'duck', 189.0, '換我拉弓！這次我有在看準星！', '', '', None),
 ('a10', 'awa', 196.2, '隊友狀態正常！任務完成！', '', '', None),
 ('s09', 'sys', 199.5, 'ACHIEVEMENT UNLOCKED：FIRST BULLSEYE', '', '', 'Achievement unlocked!'),
 ('d11', 'duck', 201.0, '原來射偏不是失敗，是在收集資料！', '', '', None),
 ('d12', 'duck', 206.0, '下一關呢？現在立刻出發？', '', '', None),
 ('a11', 'awa', 209.0, '看結果的時間。先休息，不用一直按按鈕。', '', '', None),
 ('d13', 'duck', 213.6, '所以現在可以什麼都不做？', '', '', None),
 ('a12', 'awa', 216.0, '正確。讓系統自然恢復。', '', '', None),
 ('s10', 'sys', 226.0, 'CHECKPOINT SAVED！', '', '', 'Checkpoint saved!'),
 ('d14', 'duck', 227.8, '這次任務，我給自己五顆星！', '', '', None),
 ('a13', 'awa', 231.2, '下一局見，玩家！', '', '', None),
 ('d15', 'duck', 240.8, '那顆蘋果看起來是很好的標靶……', '', '', None),
 ('s11', 'sys', 243.4, 'SECRET QUEST DETECTED！', '', '', 'Secret quest detected!'),
 ('a14', 'awa', 245.0, '玩家，蘋果不在任務清單裡！', '', '', None),
 ('d16', 'duck', 248.3, '那我改射真的標靶！', '', '', None),
]
DIGIT_ZH = {1: '一', 2: '二', 3: '三', 4: '四', 5: '五', 6: '六', 7: '七', 8: '八'}


def digits(meta):
    out = []
    for r, a in enumerate(ROUNDS):
        for k, (name, d) in enumerate(zip(("in", "hold", "out"), PH)):
            if name == "hold": continue
            s = a + sum(PH[:k]); cid = f"c{r + 1}{k + 1}"
            end = s + meta.get(cid, {}).get("dur", 1.5) + 0.05
            for sec in range(max(1, math.ceil(end - s)), d): out.append((s + sec, d - sec))
    return out
