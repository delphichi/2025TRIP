"""章魚救援隊 4 分鐘版：唯一的台詞／系統提示時間表（動畫、配音、字幕都讀這份）。
spk: duck 小鴨｜awa Awaluz7｜sys 系統（英文播報員）｜txt 只上字不配音
tts: 給配音念的字（多音字用同音字替換，字幕仍用 zh）
"""
L = [
 # id, spk, start, zh, en, es, tts
 ("d01", "duck", 0.6, "完美漂移！", "Perfect drift!", "¡Derrape perfecto!", None),
 ("d02", "duck", 2.7, "等等……那是什麼？", "Wait... what was that?", "Espera... ¿qué fue eso?", None),
 ("d03", "duck", 5.3, "哇啊啊啊！", "Whoaaa!", "¡Aaaah!", None),
 ("s01", "sys", 19.5, "WARNING！大型敵對單位接近！", "WARNING! Large hostile unit approaching!", "¡ALERTA! ¡Gran unidad hostil acercándose!", "Warning! Hostile unit approaching!"),
 ("d04", "duck", 23.3, "我沒帶游泳裝備啊！！", "I didn't bring any swim gear!!", "¡¡No traje equipo para nadar!!", None),
 ("a01", "awa", 34.2, "收到求救訊號！新任務：救出小鴨！", "Distress signal received! New mission: rescue the duck!", "¡Señal de auxilio recibida! Nueva misión: ¡rescatar al patito!", None),
 ("s02", "sys", 40.5, "RESCUE MISSION START！", "RESCUE MISSION START!", "¡COMIENZA LA MISIÓN DE RESCATE!", "Rescue mission, start!"),
 ("a02", "awa", 47.4, "玩家一號，出擊！", "Player One, go!", "¡Jugador uno, adelante!", None),
 ("a03", "awa", 56.0, "防禦技能！泡泡護盾！", "Defense skill! Bubble Shield!", "¡Habilidad defensiva! ¡Escudo burbuja!", None),
 ("s03", "sys", 59.7, "SHIELD ACTIVATED！", "SHIELD ACTIVATED!", "¡ESCUDO ACTIVADO!", "Shield activated!"),
 ("s04", "sys", 66.0, "ERROR！護盾失去控制！", "ERROR! Shield out of control!", "¡ERROR! ¡Escudo fuera de control!", "Error!"),
 ("d05", "duck", 68.0, "這是防禦技能，還是彈射器啊？！", "Is this a defense skill or a catapult?!", "¿¡Esto es defensa o una catapulta!?", "這是防禦技能，孩是彈射器啊？！"),
 ("t01", "txt", 71.5, "NEW OBJECTIVE：穿越珊瑚迷宮", "NEW OBJECTIVE: Cross the coral maze", "NUEVO OBJETIVO: Cruza el laberinto de coral", None),
 ("a04", "awa", 75.5, "新目標！啟動三個水流機關！", "New objective! Activate the three current switches!", "¡Nuevo objetivo! ¡Activa los tres mecanismos de corriente!", None),
 ("a05", "awa", 81.0, "不對！方向錯了！重設！", "No! Wrong direction! Reset!", "¡No! ¡Dirección equivocada! ¡Reinicia!", None),
 ("s05", "sys", 103.0, "ENERGY 100%！", "ENERGY 100%!", "¡ENERGÍA 100%!", "Energy full!"),
 ("a06", "awa", 104.3, "八觸手同步！", "Eight-arm sync!", "¡Sincronía de ocho brazos!", None),
 ("s06", "sys", 106.2, "SPECIAL MOVE — TIDAL BURST！", "SPECIAL MOVE — TIDAL BURST!", "¡MOVIMIENTO ESPECIAL: ESTALLIDO DE MAREA!", "Special move! Tidal burst!"),
 ("s07", "sys", 115.0, "COMBO！成功脫離！", "COMBO! Escape successful!", "¡COMBO! ¡Escapaste!", "Combo! Escape successful!"),
 ("s08", "sys", 120.3, "WARNING！BOSS 再度接近！", "WARNING! The boss is back!", "¡ALERTA! ¡El jefe se acerca otra vez!", "Warning! Boss approaching!"),
 ("d06", "duck", 123.4, "前面是死路！怎麼辦？！", "Dead end ahead! What now?!", "¡Callejón sin salida! ¿¡Y ahora!?", None),
 ("a07", "awa", 127.3, "等等！掃描機關……找到隱藏路線！", "Wait! Scanning... hidden route found!", "¡Espera! Escaneando... ¡ruta oculta encontrada!", None),
 ("s09", "sys", 132.0, "PUZZLE ACTIVATED！", "PUZZLE ACTIVATED!", "¡ACERTIJO ACTIVADO!", "Puzzle activated!"),
 ("s10", "sys", 138.2, "SLOW MOTION ACTIVATED", "SLOW MOTION ACTIVATED", "CÁMARA LENTA ACTIVADA", "Slow motion."),
 ("a08", "awa", 146.6, "第一格解鎖！能量槽，繼續充！", "First tile unlocked! Keep charging!", "¡Primera casilla desbloqueada! ¡Sigue cargando!", None),
 ("d07", "duck", 152.3, "牠怎麼卡住了？這是遊戲 Bug 嗎？", "Why is it frozen? Is this a game bug?", "¿Por qué se congeló? ¿Es un bug del juego?", None),
 ("a09", "awa", 156.3, "別管 Bug！第二段路線，開啟！", "Forget the bug! Route two, open!", "¡Olvida el bug! ¡Ruta dos, abierta!", None),
 ("s11", "sys", 175.6, "SYNC 100%！PATH UNLOCKED！", "SYNC 100%! PATH UNLOCKED!", "¡SINCRONÍA 100%! ¡CAMINO DESBLOQUEADO!", "Path unlocked!"),
 ("a10", "awa", 177.6, "衝刺！下一個 Checkpoint！", "Dash! To the next checkpoint!", "¡Corre! ¡Al siguiente punto de control!", None),
 ("s12", "sys", 185.8, "CHECKPOINT REACHED！", "CHECKPOINT REACHED!", "¡PUNTO DE CONTROL ALCANZADO!", "Checkpoint reached!"),
 ("d08", "duck", 188.2, "HP 還剩多少？我覺得我只剩一根羽毛了……", "How much HP is left? I think I'm down to one feather...", "¿Cuánta vida me queda? Creo que solo una pluma...", "HP 孩剩多少？我覺得我只剩一根羽毛了……"),
 ("a11", "awa", 192.6, "任務完成。進入安全區。", "Mission complete. Entering safe zone.", "Misión cumplida. Entrando a zona segura.", None),
 ("d09", "duck", 196.4, "不追了？那我可以休息了？", "It stopped chasing? So I can rest now?", "¿Ya no nos persigue? ¿Puedo descansar?", None),
 ("a12", "awa", 198.5, "可以。這裡沒有倒數計時。", "Yes. There's no countdown here.", "Sí. Aquí no hay cuenta regresiva.", None),
 ("d10", "duck", 225.6, "原來英雄也可以按暫停？", "So heroes can hit pause too?", "¿Así que los héroes también pueden pausar?", None),
 ("a13", "awa", 228.2, "當然。休息好，再開下一局。", "Of course. Rest up, then start the next round.", "Claro. Descansa y luego empieza otra partida.", None),
 ("s13", "sys", 231.9, "GAME SAVED", "GAME SAVED", "PARTIDA GUARDADA", "Game saved."),
 ("t02", "txt", 232.4, "深呼吸，用遊戲學習｜隨時歡迎回到這裡存檔。", "Breathe deep, learn through play | Come back and save here anytime.", "Respira hondo, aprende jugando | Vuelve a guardar aquí cuando quieras.", None),
 ("t03", "txt", 240.3, "🎁 SECRET ENDING 隱藏結局解鎖", "🎁 SECRET ENDING unlocked", "🎁 FINAL SECRETO desbloqueado", None),
 ("t04", "txt", 242.6, "……要一起玩嗎？", "...wanna play together?", "...¿jugamos juntos?", None),
]
VOICE = {"duck": ("zh-TW-YunJheNeural", "+12%", "+28Hz"), "awa": ("zh-TW-HsiaoChenNeural", "+5%", "+0Hz"), "sys": ("en-US-GuyNeural", "+0%", "-6Hz")}
T_END = 245.0
SECTIONS = [("L1", 0, 55), ("L2", 55, 120), ("L3", 120, 185), ("L4", 185, 245)]
