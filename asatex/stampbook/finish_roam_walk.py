# 〈章魚漫遊・台北 街頭漫遊 Short〉收尾（2026-11-27）：無聲影片＋配樂（loudnorm -16 LUFS）＋三語 SRT（字幕＝畫面字）＋YouTube 標題說明
# 用法：python3 finish_roam_walk.py longshan|ximen
# 前置：PAGE=roam_walk_<id>.html node ~/.cache/crucible/lsrender.mjs zh|en 完成檔/stampbook/walk-<id>/_silent-{zh,en}.mp4；python3 music/roam_taipei_walk_music.py <id>
import json, os, subprocess, sys
SPOT = sys.argv[1]
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O = os.path.normpath(f"{A}/../完成檔/stampbook/walk-{SPOT}")
INFO = {
  "longshan": dict(name="台北01-龍山寺", es=["Buenos días, Taipéi: inhala 4 pasos, exhala 6", "El gato del callejón nos sigue", "Llegamos: templo Longshan", "Próxima parada: Casa Roja de Ximen"],
    md="""## 中文
- 標題：早上腦袋還沒醒？晨間走路呼吸 吸4步吐6步｜逛萬華老街走到龍山寺 #shorts
- 說明：清晨從龍山寺站出來，跟著章魚 Awaluz7 走過萬華老街：早餐店的蒸籠、一排排機車、跟上來的巷口貓、過馬路的小綠人，頭上的燈籠一串串亮起來，最後走到龍山寺蓋第一枚郵戳。吸氣 4 步、吐氣 6 步，一起走。
  章魚漫遊・台北一日集郵：6 站 6 枚郵票，下一站西門紅樓。留言你的城市，說不定下一本郵冊就是你家。

## English
- Title: Brain still asleep? Morning walking breath, in 4 steps out 6 | Wanhua old streets to Longshan Temple #shorts
- Description: Out of Longshan Temple Station at dawn, walk with Awaluz7 the octopus through Wanhua's old streets — breakfast steamers, rows of scooters, an alley cat tagging along, the little green walking man — as strings of lanterns light up overhead, all the way to Longshan Temple for the first stamp. In for 4 steps, out for 6.
  Octopus Roam · Taipei stamp book: 6 stops, 6 stamps. Next stop: Ximen Red House. Comment your city — the next stamp book might be yours.

## Español
- Título: ¿Todavía dormido? Respiración caminando de mañana, 4 y 6 pasos | Calles de Wanhua al templo Longshan #shorts
- Descripción: Saliendo de la estación Longshan al amanecer, camina con Awaluz7 el pulpo por las calles antiguas de Wanhua — vaporeras de desayuno, filas de motos, un gato que nos sigue, el hombrecito verde del semáforo — mientras se encienden los faroles, hasta el templo Longshan y su primer sello. Inhala 4 pasos, exhala 6.
  Octopus Roam · Álbum de Taipéi: 6 paradas, 6 sellos. Próxima parada: Casa Roja de Ximen. Comenta tu ciudad: el próximo álbum podría ser el tuyo.
"""),
  "ximen": dict(name="台北02-西門紅樓", es=["Buenos días, Ximending: inhala 4 pasos, exhala 6", "Las burbujas de un artista callejero flotan sobre nosotros", "Llegamos: Casa Roja de Ximen", "Próxima parada: Salón Conmemorativo de Chiang Kai-shek"],
    md="""## 中文
- 標題：想出門走走放空？走路呼吸 吸4步吐6步｜逛西門町走到紅樓 #shorts
- 說明：從西門站 6 號出口出來，跟著章魚 Awaluz7 走過西門町徒步區：大看板、橫幅、珍奶攤，街頭藝人的泡泡飄過頭頂，鴿子在前面帶路，走到底就是八角形的西門紅樓。吸氣 4 步、吐氣 6 步，一起走。
  章魚漫遊・台北一日集郵：6 站 6 枚郵票，下一站中正紀念堂。留言你的城市，說不定下一本郵冊就是你家。

## English
- Title: Need a walk to clear your head? Walking breath, in 4 steps out 6 | Ximending to the Red House #shorts
- Description: Out of Ximen Station Exit 6, walk with Awaluz7 the octopus through the Ximending pedestrian street — big billboards, banners, a bubble tea stand, a street artist's bubbles floating overhead, pigeons leading the way — to the octagonal Ximen Red House. In for 4 steps, out for 6.
  Octopus Roam · Taipei stamp book: 6 stops, 6 stamps. Next stop: CKS Memorial Hall. Comment your city — the next stamp book might be yours.

## Español
- Título: ¿Necesitas caminar para despejarte? Respiración caminando, 4 y 6 pasos | Ximending a la Casa Roja #shorts
- Descripción: Saliendo de la estación Ximen, salida 6, camina con Awaluz7 el pulpo por la calle peatonal de Ximending — carteles gigantes, pancartas, un puesto de té con burbujas, burbujas de un artista callejero, palomas guiando el camino — hasta la Casa Roja octogonal. Inhala 4 pasos, exhala 6.
  Octopus Roam · Álbum de Taipéi: 6 paradas, 6 sellos. Próxima parada: Salón Conmemorativo de Chiang Kai-shek. Comenta tu ciudad: el próximo álbum podría ser el tuyo.
"""),
  "cks": dict(name="台北03-中正紀念堂", es=["Buenas tardes, Taipéi: inhala 4 pasos, exhala 6", "Cruzamos la puerta de la Plaza de la Libertad", "Qué plaza tan grande: alguien vuela una cometa", "Última respiración: un paso, un escalón", "Llegamos: Salón Conmemorativo de Chiang Kai-shek", "Próxima parada: Teleférico de Maokong"],
    md="""## 中文
- 標題：午休想放空一下？走路呼吸 吸4步吐6步｜穿過自由廣場走到中正紀念堂 #shorts
- 說明：中午從中正紀念堂站出來，跟著章魚 Awaluz7 走過林蔭大道，樹葉飄下來；穿過自由廣場的大門，廣場好大，天上有人在放風箏；最後一口氣，一步一階走上大階梯，蓋第三枚郵戳。吸氣 4 步、吐氣 6 步，一起走。
  章魚漫遊・台北一日集郵：6 站 6 枚郵票，下一站貓空纜車。留言你的城市，說不定下一本郵冊就是你家。

## English
- Title: Need a lunch-break reset? Walking breath, in 4 steps out 6 | Through Liberty Square to CKS Memorial Hall #shorts
- Description: At noon, out of CKS Memorial Hall Station, walk with Awaluz7 the octopus down a tree-lined boulevard as leaves drift down, through the Liberty Square gate, across the huge square where someone is flying a kite, and — on the last breath — up the grand stairs one step at a time for the third stamp. In for 4 steps, out for 6.
  Octopus Roam · Taipei stamp book: 6 stops, 6 stamps. Next stop: Maokong Gondola. Comment your city — the next stamp book might be yours.

## Español
- Título: ¿Una pausa al mediodía? Respiración caminando, 4 y 6 pasos | Por la Plaza de la Libertad al Salón Conmemorativo #shorts
- Descripción: Al mediodía, saliendo de la estación, camina con Awaluz7 el pulpo por un bulevar con árboles mientras caen las hojas, cruza la puerta de la Plaza de la Libertad, atraviesa la enorme plaza donde alguien vuela una cometa y, en la última respiración, sube la gran escalinata paso a paso hasta el tercer sello. Inhala 4 pasos, exhala 6.
  Octopus Roam · Álbum de Taipéi: 6 paradas, 6 sellos. Próxima parada: Teleférico de Maokong. Comenta tu ciudad: el próximo álbum podría ser el tuyo.
"""),
  "maokong": dict(name="台北04-貓空纜車", es=["Buenas tardes, Maokong: inhala 4 pasos, exhala 6, por el sendero del té", "Arriba, los teleféricos pasan despacio", "El aroma del té de la casa de té", "A lo lejos se ve el Taipei 101", "Llegamos: Teleférico de Maokong", "Próxima parada: Puente de los Enamorados de Tamsui"],
    md="""## 中文
- 標題：下午累了想透透氣？走路呼吸 吸4步吐6步｜走茶園小路上貓空 #shorts
- 說明：下午從貓空步道出發，跟著章魚 Awaluz7 走茶園小路上山：兩側一層層茶樹、頭頂纜車慢慢經過、茶館飄來茶香，遠遠看得到台北 101，最後走到山頂的貓空纜車站蓋第四枚郵戳。吸氣 4 步、吐氣 6 步，一起走。
  章魚漫遊・台北一日集郵：6 站 6 枚郵票，下一站淡水情人橋。留言你的城市，說不定下一本郵冊就是你家。

## English
- Title: Afternoon slump? Walking breath, in 4 steps out 6 | Up the tea-garden path to Maokong #shorts
- Description: In the afternoon, walk with Awaluz7 the octopus up the Maokong tea-garden trail — rows of tea bushes, gondolas drifting overhead, the scent of tea from a teahouse, Taipei 101 far away — to the hilltop Maokong Gondola station for the fourth stamp. In for 4 steps, out for 6.
  Octopus Roam · Taipei stamp book: 6 stops, 6 stamps. Next stop: Tamsui Lover's Bridge. Comment your city — the next stamp book might be yours.

## Español
- Título: ¿Cansancio de la tarde? Respiración caminando, 4 y 6 pasos | Sendero del té hasta Maokong #shorts
- Descripción: Por la tarde, camina con Awaluz7 el pulpo por el sendero de los campos de té de Maokong — filas de arbustos de té, teleféricos pasando por arriba, el aroma de una casa de té, el Taipei 101 a lo lejos — hasta la estación del teleférico en la cima y el cuarto sello. Inhala 4 pasos, exhala 6.
  Octopus Roam · Álbum de Taipéi: 6 paradas, 6 sellos. Próxima parada: Puente de los Enamorados de Tamsui. Comenta tu ciudad: el próximo álbum podría ser el tuyo.
"""),
  "tamsui": dict(name="台北05-淡水情人橋", es=["Buenas tardes, Tamsui: inhala 4 pasos, exhala 6, junto al río", "Puestos de comida de la calle vieja, bien calientes", "Una gaviota vuela con nosotros", "El sol se está hundiendo en el mar", "Llegamos: Puente de los Enamorados de Tamsui", "Próxima parada: Taipei 101"],
    md="""## 中文
- 標題：傍晚想把一天放下？走路呼吸 吸4步吐6步｜沿淡水河走到情人橋看夕陽 #shorts
- 說明：傍晚從淡水站出來，跟著章魚 Awaluz7 沿著河邊的木棧道走：右邊老街的阿給、魚丸、蝦捲冒著熱氣，左邊渡輪慢慢開過，一隻海鷗跟著飛；最後走上白色的情人橋，太陽正好落海，橋燈一盞盞亮起來，蓋第五枚郵戳。吸氣 4 步、吐氣 6 步，一起走。
  章魚漫遊・台北一日集郵：6 站 6 枚郵票，最後一站台北 101。留言你的城市，說不定下一本郵冊就是你家。

## English
- Title: Ready to let the day go? Walking breath, in 4 steps out 6 | Along the Tamsui River to Lover's Bridge at sunset #shorts
- Description: At dusk, out of Tamsui Station, walk with Awaluz7 the octopus along the riverside boardwalk — old-street snacks steaming on the right, a ferry gliding by on the left, a seagull flying along — then up onto the white Lover's Bridge just as the sun sinks into the sea and the bridge lights turn on, for the fifth stamp. In for 4 steps, out for 6.
  Octopus Roam · Taipei stamp book: 6 stops, 6 stamps. Last stop: Taipei 101. Comment your city — the next stamp book might be yours.

## Español
- Título: ¿Listo para soltar el día? Respiración caminando, 4 y 6 pasos | Por el río Tamsui al Puente de los Enamorados al atardecer #shorts
- Descripción: Al atardecer, saliendo de la estación Tamsui, camina con Awaluz7 el pulpo por el paseo junto al río — puestos de comida humeantes a la derecha, un ferry a la izquierda, una gaviota que vuela con nosotros — y sube al puente blanco justo cuando el sol se hunde en el mar y se encienden las luces, para el quinto sello. Inhala 4 pasos, exhala 6.
  Octopus Roam · Álbum de Taipéi: 6 paradas, 6 sellos. Última parada: Taipei 101. Comenta tu ciudad: el próximo álbum podría ser el tuyo.
"""),
  "t101": dict(name="台北06-台北101", es=["Buenas noches, Taipéi: inhala 4 pasos, exhala 6, por la pasarela hasta el 101", "Las luces de los coches fluyen bajo nuestros pies", "Con cada exhalación se ilumina una sección del 101", "El último tramo: mira hacia arriba", "Llegamos: Taipei 101", "Taipéi: ¡los 6 sellos completos!"],
    md="""## 中文
- 標題：睡前想把腦袋關機？走路呼吸 吸4步吐6步｜走信義空橋看 101 一節一節亮起來 #shorts
- 說明：晚上從信義商圈出發，跟著章魚 Awaluz7 走空中步道：腳下車燈一條條流過，兩邊大樓的窗一格格亮著，每吐一口氣，台北 101 就亮一節。走到盡頭抬頭看，整座塔亮起彩虹，煙火綻放，台北 6 枚郵票集滿。吸氣 4 步、吐氣 6 步，一起走。
  章魚漫遊・台北一日集郵完結。留言你的城市，說不定下一本郵冊就是你家。

## English
- Title: Need to switch your brain off before bed? Walking breath, in 4 steps out 6 | Xinyi skywalk as Taipei 101 lights up #shorts
- Description: At night, walk with Awaluz7 the octopus along the Xinyi skywalk — car lights flowing below, office windows glowing on both sides — and with every breath out, Taipei 101 lights up one more section. At the end, look up: the whole tower glows in rainbow colors, fireworks burst, and all 6 Taipei stamps are collected. In for 4 steps, out for 6.
  Octopus Roam · Taipei stamp book complete. Comment your city — the next stamp book might be yours.

## Español
- Título: ¿Apagar la mente antes de dormir? Respiración caminando, 4 y 6 pasos | Pasarela de Xinyi y el Taipei 101 iluminándose #shorts
- Descripción: De noche, camina con Awaluz7 el pulpo por la pasarela de Xinyi — luces de coches abajo, ventanas encendidas a los lados — y con cada exhalación el Taipei 101 enciende una sección más. Al final, mira hacia arriba: la torre brilla en colores, estallan fuegos artificiales y se completan los 6 sellos de Taipéi. Inhala 4 pasos, exhala 6.
  Octopus Roam · Álbum de Taipéi completo. Comenta tu ciudad: el próximo álbum podría ser el tuyo.
"""),
}[SPOT]
def ts(x):
    ms = int(round(x * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
caps = {l: json.load(open(f"{O}/_silent-{l}.caps.json"))["caps"] for l in ("zh", "en")}
assert len(caps["zh"]) == len(INFO["es"])
for lang, rows in (("zh-TW", [c[2] for c in caps["zh"]]), ("en", [c[2] for c in caps["en"]]), ("es", INFO["es"])):
    open(f"{O}/FeelFul-章魚漫遊-{INFO['name']}-街頭漫遊-{lang}.srt", "w").write("\n".join(f"{k + 1}\n{ts(c[0])} --> {ts(c[1] - .05)}\n{rows[k]}\n" for k, c in enumerate(caps["zh"])))
for lang, tag in (("zh", "中文"), ("en", "EN")):
    out = f"{O}/FeelFul-章魚漫遊-{INFO['name']}-街頭漫遊-{tag}-20261127.mp4"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{O}/_silent-{lang}.mp4", "-i", f"{O}/_music.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", out], check=True)
    print("→", out)
open(f"{O}/YouTube標題說明.md", "w").write(f"# 章魚漫遊・{INFO['name']} 街頭漫遊 Short — YouTube 標題說明（2026-11-27，未上傳）\n\n規則：先講困擾 → 用途呼吸＋呼吸法＋情境；三語各 ≤100 字。\n\n" + INFO["md"])
print("→ YouTube標題說明.md")
