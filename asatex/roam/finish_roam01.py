# 章魚漫遊 EP01 收尾：三語 SRT（zh-TW／en／es）＋YouTube 標題說明。時間跟 valpo_video.html 同一套（92 BPM，前奏 12 拍，一口 10 拍）。
import os, re, datetime
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{A}/完成檔/roam/ep01-瓦爾帕萊索"; os.makedirs(O, exist_ok=True)
src = open(f"{A}/roam/valpo_video.html", encoding="utf-8").read()
CAP = re.findall(r"\['([^']+)', (?:'([^']+)'|\"([^\"]+)\")\]", src[src.index("const CAP = ["):src.index("const PLACE")]); CAP = [(a, b or c) for a, b, c in CAP]
assert len(CAP) == 40, len(CAP)
ES = ["Inhala 4 pasos, exhala 6 pasos", "Talón primero, al ritmo del tambor", "Siente las piedras bajo tus pies", "Sin prisa, solo sigue el ritmo",
 "Llegan las escaleras piano", "Un paso, una nota", "Inhala, sube 4 notas", "Exhala, baja 6 notas", "Escucha tus pasos tocar el piano", "¿Sin aire? Pasos más cortos",
 "Está bien respirar más lento", "Últimos peldaños, exhala todo", "Sube al ascensor, descansa los pies", "Sigue respirando con el traqueteo", "Inhala, mira el mar ensancharse",
 "Exhala, baja los hombros", "El ascensor sube despacio", "Ya llegamos, prepárate para bajar", "Los pasajes de murales del Cerro Alegre", "Cada exhalación, busca un color",
 "Exhala — busca algo rojo", "Exhala — busca algo amarillo", "Un perro del barrio te acompaña", "Exhala — busca algo azul", "La ropa se mece con la brisa",
 "Exhala — busca algo verde", "Exhala — busca algo rosado", "El pasaje termina en un mirador", "Siéntate, solo escucha", "Exhala — escucha a las gaviotas",
 "Exhala — escucha el barco a lo lejos", "Inhala, entra la brisa del mar", "Exhala, los sonidos se alejan", "Nada que hacer", "Solo respiración y ritmo",
 "El sol se está poniendo", "Cada exhalación enciende el cerro", "Exhala — más luces", "Exhala — todo el cerro brilla", "400 pasos, de vuelta a ti"]
BEAT = 60 / 92; INTRO = 12; NB = 40
def ts(x): m, s = divmod(x, 60); return f"00:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
intro = {"zh": "走路冥想：吸氣走 4 步・吐氣走 6 步，一步一拍", "en": "Walking meditation: inhale 4 steps, exhale 6 steps, one step per beat", "es": "Meditación caminando: inhala 4 pasos, exhala 6 pasos, un paso por tiempo"}
end = {"zh": "走了 400 步，回到自己。下一站，換一座城市散步", "en": "400 steps, back to yourself. Next stop: another city", "es": "400 pasos, de vuelta a ti. Próxima parada: otra ciudad"}
for lg, code in (("zh", "zh-TW"), ("en", "en"), ("es", "es")):
    rows = [(0.3, INTRO * BEAT - 0.2, intro[lg])]
    for k in range(NB):
        a = (INTRO + k * 10) * BEAT; rows.append((a + 0.1, a + 10 * BEAT - 0.1, CAP[k][0] if lg == "zh" else CAP[k][1] if lg == "en" else ES[k]))
    e0 = (INTRO + NB * 10) * BEAT; rows.append((e0 + 0.3, e0 + 13 * BEAT, end[lg]))
    with open(f"{O}/roam-ep01.{code}.srt", "w") as f:
        for i, (a, b, t) in enumerate(rows, 1): f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n")
day = datetime.date.today().strftime("%Y%m%d"); sub = "https://www.youtube.com/@FeelFul?sub_confirmation=1"
open(f"{O}/YouTube標題說明.md", "w").write(f"""# 章魚漫遊 EP01 瓦爾帕萊索（長片 16:9）：YouTube 標題說明
影片：FeelFul-章魚漫遊-EP01-瓦爾帕萊索-中文-{day}.mp4／-EN-（4:38，字幕已燒入；SRT 三語 roam-ep01.zh-TW/en/es.srt 可另外上傳）
封面：封面-Crucible路徑追蹤-中文.png／-EN.png

### 中文
```
走路冥想呼吸｜吸4步吐6步｜跟章魚散步智利瓦爾帕萊索彩色山城
```
```
🐙 一步一拍：吸氣走 4 步、吐氣走 6 步，40 口氣、400 步。
跟 Awaluz7 從港口出發，走上鋼琴樓梯（每一階一個音）、搭百年纜車上山、穿過歡樂山的壁畫巷，坐在觀景台聽海鷗，看整座山城在黃昏一盞一盞亮起來。
可以真的邊走邊跟，也可以坐著用手指點拍子。不舒服就停，回到平常呼吸。

00:00 片頭：怎麼走
00:07 港口廣場
00:33 鋼琴樓梯
01:26 纜車
02:05 壁畫巷
03:10 觀景台
04:02 黃昏亮燈
🎵 配樂：〈山城散步〉FeelFul 原創，每小節倒過來＋雷鬼頓節奏
💬 留言：你今天在哪裡散步？
👉 訂閱 FeelFul：{sub}
#走路冥想 #呼吸練習 #正念走路 #瓦爾帕萊索 #智利 #章魚 #FeelFul
```

### English
```
Walking Meditation Breathing | 4 Steps In, 6 Steps Out | Stroll Valparaíso with a Tiny Octopus
```
```
🐙 One step per beat: inhale for 4 steps, exhale for 6. 40 breaths, 400 steps.
Walk with Awaluz7 from the port up the piano stairs (one note per step), ride a historic ascensor, wander the mural lanes of Cerro Alegre, sit at a lookout with the seagulls, and watch the hills light up at dusk.
Walk along for real, or sit and tap the beat. If anything feels uncomfortable, stop and breathe normally.

00:00 How to walk
00:07 Port square
00:33 Piano stairs
01:26 Cable car
02:05 Mural lanes
03:10 Lookout
04:02 Dusk lights
🎵 Music: "Hill Town Stroll", FeelFul original, reversed bar by bar with a reggaeton beat
💬 Where did you walk today?
👉 Subscribe: {sub}
#WalkingMeditation #BreathingExercise #MindfulWalking #Valparaiso #Chile #Octopus #FeelFul
```

### Español
```
Respiración para Meditar Caminando | 4 Pasos Inhala, 6 Exhala | Pasea por Valparaíso con un Pulpito
```
```
🐙 Un paso por tiempo: inhala 4 pasos, exhala 6. 40 respiraciones, 400 pasos.
Camina con Awaluz7 desde el puerto, sube las escaleras piano (una nota por peldaño), toma un ascensor, recorre los murales del Cerro Alegre, siéntate en un mirador con las gaviotas y mira cómo se encienden los cerros al atardecer.
Si algo se siente incómodo, detente y respira normal.
🎵 Música: «Paseo en el Cerro», original de FeelFul, invertida compás por compás con ritmo de reggaetón
👉 Suscríbete: {sub}
#MeditaciónCaminando #Respiración #Valparaíso #Chile #Pulpo #FeelFul
```
""")
print(O)
