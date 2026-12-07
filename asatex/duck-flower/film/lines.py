"""《毒花危機》唯一的時間表：台詞、系統播報、呼吸輪次（動畫、配音、字幕、倒數都讀這份）。
spk: duck 小鴨（阿健）｜awa Awaluz7（雨婷）｜sys 系統（英文播報員）
tts: 給配音念的字（多音字用同音字替換、英文縮寫念法），字幕仍用 zh
呼吸：每輪 吸 4／停 2／吐 6；每段開頭由 Awaluz7 喊口令（c 開頭），剩下的秒數由逐字倒數補上（見 digits()）
"""
T_END = 251.0
PH = (4, 2, 6)
ROUNDS = [55.0, 78.0, 124.0, 165.0]
SECTIONS = [("L1", 0, 45), ("L2", 45, 60), ("L3", 105, 60), ("L4", 165, 86)]

L = [
 # id, spk, start, zh, en, es, tts
 ("d01", "duck", 6.3, "喔！隱藏道具！", "Ooh! A hidden item!", "¡Oh! ¡Un objeto oculto!", None),
 ("d02", "duck", 9.2, "吃一口，看看有什麼 Buff！", "One bite, let's see what buff I get!", "¡Un mordisco, a ver qué mejora me da!", "吃一口，看看有什麼巴夫！"),
 ("s01", "sys", 15.3, "WARNING！STATUS ABNORMAL！", "WARNING! STATUS ABNORMAL!", "¡ALERTA! ¡ESTADO ANORMAL!", "Warning! Status abnormal!"),
 ("d03", "duck", 19.3, "欸？我沒按旋轉鍵啊！", "Huh? I didn't press the spin button!", "¿Eh? ¡No apreté el botón de girar!", None),
 ("d04", "duck", 23.3, "控制器失靈……請求支援！", "Controller malfunction... requesting backup!", "Control averiado... ¡pido refuerzos!", None),
 ("a01", "awa", 31.2, "收到！先別重開機，我來處理！", "Copy that! Don't reboot, I've got this!", "¡Recibido! ¡No te reinicies, yo me encargo!", None),
 ("s02", "sys", 35.0, "NEW QUEST：RESTORE 小鴨", "NEW QUEST: RESTORE THE DUCK", "NUEVA MISIÓN: RESTAURAR AL PATITO", "New quest!"),
 ("a02", "awa", 36.0, "附近有能量節點……切換修復技能！", "Energy nodes nearby... switching to repair skill!", "Nodos de energía cerca... ¡cambio a habilidad de reparación!", None),
 ("s03", "sys", 39.5, "REPAIR MODE UNLOCKED", "REPAIR MODE UNLOCKED", "MODO REPARACIÓN DESBLOQUEADO", "Repair mode unlocked."),
 ("a03", "awa", 45.4, "修復技能需要能量！長按蓄力！", "Repair skill needs energy! Hold to charge!", "¡La reparación necesita energía! ¡Mantén para cargar!", "修復技能需要能量！長按旭力！"),
 ("a04", "awa", 50.6, "看著光球，跟上節奏！準備——", "Watch the orb, follow the rhythm! Ready—", "¡Mira el orbe, sigue el ritmo! ¿Listo?", None),
 # 第 1 輪（完整口令）
 ("c11", "awa", 55.0, "吸氣，長按蓄力！", "Breathe in, hold to charge!", "¡Inhala, mantén para cargar!", "吸氣，長按旭力！"),
 ("c12", "awa", 59.0, "停住，鎖定能量", "Hold, lock the energy", "Para, fija la energía", None),
 ("c13", "awa", 61.0, "慢慢吐氣，穩住能量", "Slowly breathe out, steady the energy", "Exhala despacio, estabiliza la energía", None),
 ("s04", "sys", 67.3, "CHARGE SUCCESSFUL", "CHARGE SUCCESSFUL", "CARGA EXITOSA", "Charge successful."),
 ("a05", "awa", 72.2, "只有 35%？不夠！", "Only 35%? Not enough!", "¿Solo 35%? ¡No alcanza!", "只有百分之三十五？不夠！"),
 ("d05", "duck", 75.2, "那邊！還有一組！", "Over there! Another set!", "¡Allá! ¡Hay otro grupo!", None),
 # 第 2 輪
 ("c21", "awa", 78.0, "再次蓄力，吸氣！", "Charge again, breathe in!", "¡Carga otra vez, inhala!", "再次旭力，吸氣！"),
 ("c22", "awa", 82.0, "停，穩住", "Hold, steady", "Para, firme", None),
 ("c23", "awa", 84.0, "吐氣，釋放震盪", "Breathe out, release the shake", "Exhala, suelta la vibración", None),
 ("s05", "sys", 90.3, "ENERGY 100%！", "ENERGY 100%!", "¡ENERGÍA 100%!", "Energy, one hundred percent!"),
 ("a06", "awa", 95.2, "滿格！修復光球已就緒！", "Full! Healing orb ready!", "¡Lleno! ¡Orbe de curación listo!", None),
 ("d06", "duck", 100.2, "拜託快點！我的待機畫面快要跳出來了！", "Hurry! My standby screen is about to pop up!", "¡Rápido! ¡Ya casi me sale el protector de pantalla!", None),
 ("s06", "sys", 105.6, "TARGET SCAN…", "TARGET SCAN…", "ESCANEANDO OBJETIVO…", "Target scan."),
 ("a07", "awa", 112.2, "距離太近！光球不穩……調整角度！", "Too close! The orb is unstable... adjust the angle!", "¡Muy cerca! El orbe está inestable... ¡ajusta el ángulo!", None),
 ("d07", "duck", 118.0, "你慢慢來！我現在也跑不了！", "Take your time! I'm not going anywhere!", "¡Tómate tu tiempo! ¡No me voy a ir a ningún lado!", None),
 ("a08", "awa", 120.8, "啟動子彈時間！", "Bullet time, on!", "¡Activar tiempo bala!", None),
 ("s07", "sys", 122.8, "BULLET TIME", "BULLET TIME", "TIEMPO BALA", "Bullet time."),
 # 第 3 輪（停住後立刻吐氣，技能名併進吐氣口令）
 ("c31", "awa", 124.0, "長按蓄力，吸氣！", "Hold to charge, breathe in!", "¡Mantén para cargar, inhala!", "長按旭力，吸氣！"),
 ("c32", "awa", 128.0, "鎖定小鴨", "Lock on the duck", "Fija al patito", None),
 ("c33", "awa", 130.0, "HEALING BURST！慢慢吐氣", "HEALING BURST! Slowly breathe out", "¡HEALING BURST! Exhala despacio", "Healing Burst！慢慢吐氣"),
 ("d08", "duck", 144.5, "喔！畫面不轉了！再來一點！", "Oh! The screen stopped spinning! A bit more!", "¡Oh! ¡Ya no da vueltas! ¡Un poco más!", None),
 ("a09", "awa", 150.5, "還差最後一段，再一輪！", "One last stretch, one more round!", "¡Falta el último tramo, una ronda más!", "孩差最後一段，再一輪！"),
 # 第 4 輪
 ("c41", "awa", 165.0, "最後一輪，吸氣！", "Last round, breathe in!", "¡Última ronda, inhala!", None),
 ("c42", "awa", 169.0, "穩住", "Steady", "Firme", None),
 ("c43", "awa", 171.0, "吐氣，完成修復", "Breathe out, finish the repair", "Exhala, termina la reparación", None),
 ("s08", "sys", 177.3, "REPAIR COMPLETE！100%", "REPAIR COMPLETE! 100%", "¡REPARACIÓN COMPLETA! 100%", "Repair complete!"),
 ("d09", "duck", 182.4, "等等！我好像可以動了！", "Wait! I think I can move!", "¡Espera! ¡Creo que puedo moverme!", None),
 ("d10", "duck", 189.0, "控制系統恢復！我又能走路了！", "Controls restored! I can walk again!", "¡Controles restaurados! ¡Puedo caminar otra vez!", None),
 ("a10", "awa", 196.2, "隊友狀態正常！任務完成！", "Teammate status normal! Mission complete!", "¡Compañero en estado normal! ¡Misión cumplida!", None),
 ("s09", "sys", 199.5, "ACHIEVEMENT UNLOCKED：TEAM RESCUE", "ACHIEVEMENT UNLOCKED: TEAM RESCUE", "LOGRO DESBLOQUEADO: RESCATE EN EQUIPO", "Achievement unlocked!"),
 ("d11", "duck", 201.0, "下次遇到隱藏道具……我先看說明書！", "Next hidden item... I'll read the manual first!", "Próximo objeto oculto... ¡primero leo el manual!", None),
 ("d12", "duck", 206.0, "下一關呢？現在立刻出發？", "Next level? Should we go right now?", "¿Y el siguiente nivel? ¿Salimos ya?", None),
 ("a11", "awa", 209.0, "技能還在冷卻。先休息，不用一直按按鈕。", "Skills are cooling down. Rest first, no need to keep pressing buttons.", "Las habilidades se están enfriando. Descansa, no hace falta apretar botones.", "技能孩在冷卻。先休息，不用一直按按鈕。"),
 ("d13", "duck", 213.6, "所以現在可以什麼都不做？", "So right now I can do... nothing?", "¿Entonces ahora puedo no hacer nada?", None),
 ("a12", "awa", 216.0, "正確。讓系統自然恢復。", "Correct. Let the system recover on its own.", "Correcto. Deja que el sistema se recupere solo.", None),
 ("s10", "sys", 226.0, "CHECKPOINT SAVED！", "CHECKPOINT SAVED!", "¡PUNTO DE CONTROL GUARDADO!", "Checkpoint saved!"),
 ("d14", "duck", 227.8, "這次任務，我給自己五顆星！", "I'm giving myself five stars for this mission!", "¡Me doy cinco estrellas por esta misión!", None),
 ("a13", "awa", 231.2, "下一局見，玩家！", "See you next round, player!", "¡Nos vemos en la próxima partida, jugador!", None),
 # 彩蛋
 ("d15", "duck", 240.8, "等等……這朵應該沒有毒吧？", "Wait... this one isn't poisonous, right?", "Espera... esta no es venenosa, ¿verdad?", None),
 ("s11", "sys", 243.4, "SECRET QUEST DETECTED！", "SECRET QUEST DETECTED!", "¡MISIÓN SECRETA DETECTADA!", "Secret quest detected!"),
 ("a14", "awa", 245.0, "玩家，這個操作不在任務清單裡！", "Player, that move is not on the quest list!", "¡Jugador, esa acción no está en la lista de misiones!", None),
 ("d16", "duck", 248.3, "那我改吃補給品！", "Then I'll eat the supplies instead!", "¡Entonces mejor me como los suministros!", None),
]

DIGIT_ZH = {1: "一", 2: "二", 3: "三", 4: "四", 5: "五"}


def phase_at(t):
    """回傳 (輪次 0-3, 'in'|'hold'|'out', 已過秒數, 該段長度) 或 None"""
    for r, a in enumerate(ROUNDS):
        for k, (name, d) in enumerate(zip(("in", "hold", "out"), PH)):
            s = a + sum(PH[:k])
            if s <= t < s + d: return r, name, t - s, d
    return None


def digits(meta):
    """逐字倒數：每段口令念完之後，從下一個整數秒開始念剩下的數字（停 2 秒那段不倒數）"""
    out = []
    for r, a in enumerate(ROUNDS):
        for k, (name, d) in enumerate(zip(("in", "hold", "out"), PH)):
            if name == "hold": continue
            s = a + sum(PH[:k]); cid = f"c{r + 1}{k + 1}"
            end = s + meta.get(cid, {}).get("dur", 1.5) + 0.05
            import math
            first = max(1, math.ceil(end - s))
            for sec in range(first, d):
                out.append((s + sec, d - sec))   # 在第 sec 秒念「剩下幾秒」
    return out
