# 收尾：三語 SRT（en／zh-Hant／es，從時間表＋配音秒數出，不靠 Whisper）＋ YouTube 標題說明 ＋ 影音合併
# 西文：python3 finish.py 畫面_es.mp4 --lang es
# 用法：python3 finish.py 畫面.mp4          配音全部「通過」才出正式檔
#       python3 finish.py 畫面.mp4 --draft  配音還沒審完，出「預覽-配音待審」版
import json, os, subprocess, sys
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
H = f"{A}/hanami20"; OUT = f"{A}/完成檔/hanami20"; os.makedirs(OUT, exist_ok=True)
TL = json.load(open(f"{A}/ad/src/levels/hanami20.json"))
LANG = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else "en"
LJ = f"{A}/ad/public/feelful/hanami20/lines.json" if LANG == "en" else f"{A}/ad/public/feelful/hanami20/{LANG}/lines.json"
rows = {r["id"]: r for r in json.load(open(LJ))}
video = sys.argv[1]; draft = "--draft" in sys.argv
PRE = "" if LANG == "en" else f"{LANG.upper()}版-"
bad = [i for i, r in rows.items() if r["status"] != "通過"]
if bad and not draft:
    sys.exit(f"配音還沒全部通過：{' '.join(bad)} → 先給用戶試聽，或加 --draft 出預覽")
ZH = {
 "v01": "你真的想靜下來嗎？大部分人 30 秒就滑走了。", "v02": "把手機螢幕朝下。感覺一下肩膀，是不是快貼到耳朵了？",
 "v03": "三個關卡，二十分鐘。跟著花瓣就好。", "v04": "閉上眼睛，吸氣。", "v05": "張開眼睛，輕輕吹。",
 "v06": "看到那棵樹上最大的花苞了嗎？它會在你最後一口氣時開花。", "v07": "第二關。吸六秒，輕輕停兩秒，吐八秒。",
 "v08": "過一半了。如果剛剛分心了，沒關係，回到花瓣就好。", "v09": "再一分鐘左右，就是最後一關。",
 "v10": "最後一關。吸六秒，輕輕停住七秒，吐八秒。", "v11": "覺得頭暈嗎？跳過停氣，直接吐氣就好。",
 "v12": "你做到了。現在輕鬆呼吸，吸四、吐六。", "v13": "最後一口氣。看那顆花苞。", "v14": "再感覺一次肩膀。有什麼不一樣嗎？",
 "v15": "你留下來了。這就是你的答案。", "v16": "給自己一分鐘，好好呼吸。", "v17": "留言告訴我：你撐到第幾分鐘？"}
ES = {
 "v01": "¿De verdad quieres calmarte? La mayoría se va en 30 segundos.", "v02": "Pon el teléfono boca abajo. Siente tus hombros. ¿Están cerca de tus orejas?",
 "v03": "Tres niveles. Veinte minutos. Solo sigue los pétalos.", "v04": "Cierra los ojos. Inhala.", "v05": "Abre los ojos. Sopla suavemente.",
 "v06": "¿Ves el capullo más grande de ese árbol? Se abre en tu última respiración.", "v07": "Nivel dos. Inhala seis. Una pausa suave de dos. Exhala ocho.",
 "v08": "Mitad del camino. Si tu mente se distrajo, está bien. Vuelve a los pétalos.", "v09": "Más o menos un minuto más. Luego, el nivel final.",
 "v10": "Nivel final. Inhala seis. Retén suavemente siete. Exhala ocho.", "v11": "¿Te mareas? Salta la pausa. Solo exhala.",
 "v12": "Lo lograste. Ahora respiraciones fáciles. Inhala cuatro, exhala seis.", "v13": "Última respiración. Mira el capullo.",
 "v14": "Siente tus hombros otra vez. ¿Cambió algo?", "v15": "Te quedaste. Esa fue tu respuesta.", "v16": "Regálate un minuto. Respira bien.",
 "v17": "Cuéntame en los comentarios: ¿a qué minuto llegaste?"}
ts = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
for lang, tr in (("en", None), ("zh-Hant", ZH), ("es", ES)):
    out = []
    for n, v in enumerate(TL["vo"], 1):
        d = rows[v["id"]]["duration"] or 3
        out.append(f"{n}\n{ts(v['t'])} --> {ts(v['t'] + d + 0.4)}\n{tr[v['id']] if tr else v['text']}\n")
    open(f"{OUT}/{PRE}字幕-{lang}.srt", "w").write("\n".join(out))
# 章節（說明欄用）
chap = [("0:00", "Are you ready?"), ("0:25", "Warm-up · 4-6")]
for s, nm in zip(TL["stages"][1:], ["Level 2 · 6-2-8", "Final Boss · 6-7-8", "Cool down · 4-6"]):
    g = s["t0"] - TL["gap"]; chap.append((f"{int(g // 60)}:{int(g % 60):02d}", nm))
o = TL["segs"][-1]["t0"]; chap.append((f"{int(o // 60)}:{int(o % 60):02d}", "Check in"))
meta = f"""# YouTube 標題說明 — 20 分鐘呼吸挑戰（櫻花）

## 標題（EN，≤100 字）
Do You Really Want to Calm Down? 20-Minute Breathing Challenge 🌸 6-2-8 & 6-7-8 | Hanami with a Tiny Octopus · FeelFul

## 說明（EN）
Most people say they want to calm down — then leave in 30 seconds. Stay 20 minutes and find out.
Phone face down. Follow the petals: they come close when you breathe in, and fly away when you breathe out.

{chr(10).join(f"{a} {b}" for a, b in chap)}

Hold softly — never squeeze. If you feel dizzy, skip the holds and just breathe out.
If you have a breathing or heart condition, or are pregnant, skip the holds entirely.

Comment: what minute did you reach? 🌸
Give yourself a minute. Breathe well.

#breathwork #breathingexercise #calm #meditation #FeelFul

## 中文標題（備用）
你真的想靜下來嗎？呼吸挑戰，陪你 20 分鐘 🌸 6-2-8＋6-7-8｜跟小章魚在富士山下賞櫻 · FeelFul

## 西文標題（備用）
¿De verdad quieres calmarte? Reto de respiración de 20 minutos 🌸 6-2-8 y 6-7-8 · FeelFul
"""
if LANG == "zh":
    chap_zh = ["準備好了嗎？", "暖身 · 4-6", "第二關 · 6-2-8", "最後魔王 · 6-7-8", "收操 · 4-6", "回來感覺一下"]
    T_ZH = "你真的想靜下來嗎？呼吸挑戰，陪你 20 分鐘 🌸 6-2-8＋6-7-8｜跟小章魚在富士山下賞櫻 · FeelFul"
    assert len(T_ZH) <= 100
    meta = f"""# YouTube 標題說明 — 20 分鐘呼吸挑戰（櫻花）中文版

## 標題（中文，≤100 字）
{T_ZH}

## 說明（中文）
大部分人都說想靜下來，結果 30 秒就滑走了。留下來 20 分鐘，看看你的答案。
手機螢幕朝下。跟著花瓣呼吸：吸氣時花瓣靠過來，吐氣時把它們輕輕吹走。

{chr(10).join(f"{a} {b}" for (a, _), b in zip(chap, chap_zh))}

停氣是「輕輕停住」，不要用力憋。頭暈就跳過停氣，直接吐氣。
有呼吸道或心臟方面的狀況、或懷孕中，請不要做停氣的部分。

留言告訴我：你撐到第幾分鐘？🌸
給自己一分鐘，好好呼吸。

#呼吸練習 #靜心 #冥想 #放鬆 #FeelFul

## 上片時間
台灣 20:30（UTC 12:30）
"""
    open(f"{OUT}/YouTube標題說明-ZH.md", "w").write(meta)
elif LANG == "es":
    chap_es = ["¿Listo?", "Calentamiento · 4-6", "Nivel 2 · 6-2-8", "Jefe final · 6-7-8", "Vuelta a la calma · 4-6", "Cierre"]
    meta = f"""# YouTube 標題說明 — 20 分鐘呼吸挑戰（櫻花）西文版

## 標題（ES，≤100 字）
¿De verdad quieres calmarte? Reto de respiración de 20 minutos 🌸 6-2-8 y 6-7-8 · FeelFul

## 說明（ES）
Casi todos dicen que quieren calmarse… y se van a los 30 segundos. Quédate 20 minutos y descúbrelo.
Teléfono boca abajo. Sigue los pétalos: se acercan cuando inhalas y se van volando cuando exhalas.

{chr(10).join(f"{a} {b}" for (a, _), b in zip(chap, chap_es))}

Retén suave, sin apretar. Si te mareas, salta las pausas y solo exhala.
Si tienes una condición respiratoria o cardíaca, o estás embarazada, no hagas las pausas.

Comenta: ¿a qué minuto llegaste? 🌸
Regálate un minuto. Respira bien.

#respiración #meditación #calma #ansiedad #FeelFul

## 上片時間（測試）
智利 20:30（UTC 23:30）
"""
    open(f"{OUT}/YouTube標題說明-ES.md", "w").write(meta)
else:
    open(f"{OUT}/YouTube標題說明.md", "w").write(meta)
AUD = f"{H}/audio.wav" if LANG == "en" else f"{H}/audio_{LANG}.wav"
name = f"20分鐘呼吸挑戰-櫻花-{LANG.upper()}-{'預覽-配音待審' if bad else 'v1'}.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", AUD, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                "-af", "loudnorm=I=-18:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-shortest", "-movflags", "+faststart", f"{OUT}/{name}"], check=True)
print("→", f"{OUT}/{name}")
print("→", f"{OUT}/字幕-*.srt、YouTube標題說明.md")
