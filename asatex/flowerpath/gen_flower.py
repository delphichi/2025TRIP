# 〈你正在吸收什麼，就正在走向什麼〉時間軸（畫面 FlowerPathVideo.tsx、聲音 sound_flower.py、字幕 finish_flower.py 都讀這份）
# 11/13 定案：不交錯。A 走兩輪（吸4停2吐6）→ 暫停看鏡頭 → B 一次走完 → 觀眾一起 → 片尾卡
import json, os
H = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(H)
scenes = [("open", 0, 3), ("a1", 3, 15), ("a2", 15, 27), ("freeze", 27, 33.5), ("b", 33.5, 40.8), ("park", 40.8, 50), ("viewer", 50, 62), ("end", 62, 70)]
# 呼吸（kind: in / hold / out），who: octo 或 viewer
B = []
def cyc(t0, who="octo"):
    B.append({"who": who, "a": t0, "b": t0 + 4, "kind": "in"}); B.append({"who": who, "a": t0 + 4, "b": t0 + 6, "kind": "hold"}); B.append({"who": who, "a": t0 + 6, "b": t0 + 12, "kind": "out"})
cyc(3); cyc(15); cyc(33.5); cyc(50, "viewer")
ev = {
 "dings": [3.3, 5.2, 15.3, 16.6],         # 手機叮（看得到手機亮）
 "news": [[3.4, 7.0], [15.4, 19.0]],      # 螢幕新聞跑馬燈＋播報聲
 "drop": [[9.0, 15.0], [21.0, 27.0]],     # 線圖下跌
 "tap": 33.8, "curtain": [34.4, 36.6], "coffee": [36.0, 39.0], "treadmill": [36.4, 39.5],
 "page": 38.2, "shoes": 39.7, "fade": [40.3, 41.3],
 "chirps": [42.2, 43.5, 46.2, 48.6, 52.4, 57.2, 60.4], "gusts": [44.0, 51.0, 58.5], "end": 62,
}
C = [
 (0.2, 3, "你正在吸收什麼，就正在走向什麼", "What you take in is where you're heading", "Lo que absorbes es hacia donde vas"),
 (3, 7, "吸氣……叮、叮，新聞一直跑", "Breathe in… ding, ding, the news keeps running", "Inhala… din, din, las noticias no paran"),
 (7, 9, "停住。聲音突然消失", "Hold. Suddenly, silence", "Pausa. De pronto, silencio"),
 (9, 15, "吐氣……線往下掉，眼睛還盯著螢幕", "Breathe out… the line drops, eyes on the screen", "Exhala… la línea cae, ojos en la pantalla"),
 (15, 19, "又叮了……", "Ding, again…", "Din, otra vez…"),
 (19, 21, "又停在「買進」上", "Hovering over BUY again", "Otra vez sobre COMPRAR"),
 (21, 27, "同一個循環，再一輪", "The same loop, one more round", "El mismo ciclo, otra vuelta"),
 (27.4, 29, "等等。", "Wait.", "Espera."),
 (29, 31, "我現在聽見的是什麼？我正在看什麼？", "What am I hearing? What am I looking at?", "¿Qué oigo? ¿Qué estoy mirando?"),
 (31, 33.5, "這些聲音與畫面，正在把我帶向哪裡？", "Where are these sounds and sights taking me?", "¿Adónde me llevan estos sonidos e imágenes?"),
 (33.5, 37.5, "吸氣。關掉通知，拉開窗簾", "Breathe in. Alerts off, curtains open", "Inhala. Avisos fuera, cortinas abiertas"),
 (37.5, 39.5, "停住。翻開書，聽見自己的想法", "Hold. Open a book, hear your own thoughts", "Pausa. Abre un libro, escucha tus ideas"),
 (39.5, 45.5, "吐氣。走出門，走向公園", "Breathe out. Out the door, to the park", "Exhala. Sal por la puerta, al parque"),
 (45.5, 50, "如果你的人生是一座花園，你今天正在讓什麼進入這座花園？", "If your life were a garden, what are you letting in today?", "Si tu vida fuera un jardín, ¿qué dejas entrar hoy?"),
 (50, 54, "換你：吸 4 秒", "Your turn: breathe in for 4", "Tu turno: inhala 4"),
 (54, 56, "停 2 秒，察覺", "Hold for 2 — notice", "Pausa 2: observa"),
 (56, 62, "吐 6 秒，選擇", "Breathe out for 6 — choose", "Exhala 6: elige"),
 (62, 66, "你每天看見什麼、聽見什麼，都可能成為下一個選擇的起點", "What you see and hear each day can start your next choice", "Lo que ves y oyes cada día puede iniciar tu próxima elección"),
 (66, 70, "察覺，然後選擇。讓好的聲音與畫面，帶你走上人生的花路", "Notice, then choose. Let good sounds and sights lead you down the flower path", "Observa y elige. Deja que buenos sonidos e imágenes te lleven al camino de flores"),
]
data = {"total": 70, "scenes": [{"id": i, "a": a, "b": b} for i, a, b in scenes], "breaths": B, "ev": ev,
        "captions": [{"a": a, "b": b, "zh": z, "en": e, "es": s} for a, b, z, e, s in C],
        "titles": {"zh": "靜心呼吸｜吸4停2吐6・你正在吸收什麼，就正在走向什麼 🐙 走上人生的花路 · FeelFul",
                   "en": "Calm Breathing | 4-2-6 — What You Take In Is Where You're Heading 🐙 Walk Your Flower Path · FeelFul",
                   "es": "Respiración calmante | 4-2-6: lo que absorbes es hacia donde vas 🐙 El camino de flores · FeelFul"}}
for k, v in data["titles"].items(): assert len(v) <= 100, (k, len(v))
json.dump(data, open(f"{A}/ad/src/levels/flowerpath.json", "w"), ensure_ascii=False, indent=1); print("ok", data["total"])
