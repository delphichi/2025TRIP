"""EP7（自由發揮，2026-11-09）「吐一口氣，世界大十倍」— 從肺泡到可觀測宇宙，31 口氣。
用戶：「忘了遊樂園這個主題、所有的流程，EP7 真正的自由發揮，讓世界驚艷。」
長片：前導 24 秒 → 31 口氣（吸 4 停住、吐 6 往外拉一個數量級）→ 宇宙邊緣 30 秒 → 6 口氣回家 → 片尾。總長 460 秒。
Shorts：6 口氣（吸 3、吐 5，每口 5.17 個數量級），59.5 秒。
口白全部由 Awaluz7（同一個聲音帶整趟旅程）。→ ad/src/levels/zoom07.json"""
import json, re
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
L = []
CN = {"31": "三十一", "480": "四億八千萬", "4": "四"}
SAY = {"肺泡": "費泡", "吐": "土", "南門二": "南門二"}
def ln(v, id, at, zh, en, es, tag="[soft] ", say=None):
    d = {"v": v, "id": id, "who": "awa", "at": round(at, 2), "zh": zh, "en": en, "es": es, "tag": tag}
    s = say or zh
    for k, x in SAY.items(): s = s.replace(k, x)
    if s != zh: d["zh_say"] = s
    L.append(d)
T0, BL = 24.0, 10.0
B = lambda b: T0 + BL * b          # 第 b 口（0 起）吸氣開始
# ── 長片 ──
ln("long", "i1", 0.5, "這是你肺裡的一個小氣泡，叫肺泡。", "This is a tiny air sac inside your lung.", "Esto es un pequeño saco de aire dentro de tu pulmón.", "[whisper] ")
ln("long", "i2", 5.0, "你有大約四億八千萬個。每一口氣，都經過它們。", "You have about 480 million of them. Every breath passes through them.", "Tienes unos 480 millones. Cada respiración pasa por ellos.", say="你有大約四億八千萬個。每一口氣，都經過它們。")
ln("long", "i3", 11.2, "接下來，每吐一口氣，我們看到的世界，就大十倍。", "From here, every time you breathe out, the world we see gets ten times bigger.", "Desde aquí, cada vez que exhales, el mundo que vemos será diez veces más grande.")
ln("long", "i4", 17.3, "猜猜看：要吐幾口氣，才看得到整個宇宙？", "Guess: how many breaths out until we see the whole universe?", "Adivina: ¿cuántas exhalaciones hasta ver todo el universo?", "[curious] ")
ln("long", "i5", 22.0, "準備好，吸氣。", "Ready. Breathe in.", "Listo. Inhala.", "[calm] ")
ln("long", "n1", B(0) + 4.2, "慢慢吐——", "Slowly breathe out.", "Exhala despacio.", "[calm] ")
ln("long", "n2", B(1) + 0.3, "吸氣，停在這裡。", "Breathe in. Stay here.", "Inhala. Quédate aquí.", "[calm] ")
ln("long", "n3", B(1) + 4.2, "吐氣，往外。", "Breathe out. Further out.", "Exhala. Más afuera.", "[calm] ")
ln("long", "s4", B(3) + 0.3, "這是我的臉。你剛剛，在我的肺裡。", "That's my face. You were just inside my lungs.", "Esa es mi cara. Estabas dentro de mis pulmones.", "[happy] ")
ln("long", "s6", B(5) + 0.3, "我漂在夜晚的海上，身邊都是會發光的浮游生物。", "I'm floating on the night sea, surrounded by glowing plankton.", "Floto en el mar nocturno, rodeado de plancton que brilla.")
ln("long", "s8", B(7) + 0.3, "一座小島。有人還醒著。", "A small island. Someone's still awake.", "Una pequeña isla. Alguien sigue despierto.")
ln("long", "s10", B(9) + 0.3, "雲，一朵一朵飄過去。", "Clouds drifting by.", "Nubes que pasan despacio.")
ln("long", "s12", B(11) + 0.3, "地球。所有你擔心的事，都在這上面。", "Earth. Everything you've ever worried about is down there.", "La Tierra. Todo lo que alguna vez te preocupó está ahí abajo.")
ln("long", "s14", B(13) + 0.3, "月亮。三十八萬公里，光走一秒多。", "The Moon. 384,000 kilometers. Light takes just over a second.", "La Luna. 384.000 kilómetros. La luz tarda poco más de un segundo.", say="月亮。三十八萬公里，光走一秒多。")
ln("long", "s16", B(15) + 0.3, "太陽。它的光，要八分鐘才到地球。", "The Sun. Its light takes eight minutes to reach Earth.", "El Sol. Su luz tarda ocho minutos en llegar a la Tierra.")
ln("long", "s18", B(17) + 0.3, "整個太陽系。地球，已經小到看不見了。", "The whole solar system. Earth is too small to see now.", "Todo el sistema solar. La Tierra ya es demasiado pequeña para verla.")
ln("long", "s21", B(20) + 0.3, "一光年。光要走一整年。", "One light-year. Light travels a whole year to cross it.", "Un año luz. La luz viaja un año entero para cruzarlo.")
ln("long", "s22", B(21) + 0.3, "最近的恆星，南門二，四光年多。", "The nearest stars, Alpha Centauri. A little over four light-years.", "Las estrellas más cercanas, Alfa Centauri. Algo más de cuatro años luz.")
ln("long", "s24", B(23) + 0.3, "如果你分心了，沒關係。下一口氣，再回來。", "If your mind wandered, that's okay. Come back on the next breath.", "Si te distrajiste, no pasa nada. Vuelve en la próxima respiración.")
ln("long", "s26", B(25) + 0.3, "銀河系，十萬光年寬。我們在這裡。", "The Milky Way. A hundred thousand light-years across. We're here.", "La Vía Láctea. Cien mil años luz de ancho. Estamos aquí.")
ln("long", "s28", B(27) + 0.3, "仙女座星系，兩百五十萬光年，正慢慢朝我們靠近。", "Andromeda. Two and a half million light-years away, slowly coming our way.", "Andrómeda. A dos millones y medio de años luz, acercándose despacio.")
ln("long", "s30", B(29) + 0.3, "星系連成一張網。每一個光點，都是一整個銀河。", "Galaxies form a web. Every dot is a whole galaxy.", "Las galaxias forman una red. Cada punto es una galaxia entera.")
ln("long", "e1", 335.0, "到了。這是我們看得到的全部，九百三十億光年。", "We're here. Everything we can see. Ninety-three billion light-years.", "Llegamos. Todo lo que podemos ver. Noventa y tres mil millones de años luz.", "[whisper] ")
ln("long", "e2", 343.5, "答案是：三十一口氣。", "The answer: thirty-one breaths.", "La respuesta: treinta y una respiraciones.", "[happy] ")
ln("long", "e3", 348.0, "我的煩惱，沒有變小……", "My worries didn't get any smaller...", "Mis preocupaciones no se hicieron más pequeñas...")
ln("long", "e4", 352.6, "是我看見的世界，變大了。", "...the world I can see got bigger.", "...el mundo que puedo ver se hizo más grande.")
ln("long", "e5", 358.0, "現在，我們回家。吐氣，往回走。", "Now let's go home. Breathe out, and head back.", "Ahora volvamos a casa. Exhala, y de regreso.", "[calm] ")
ln("long", "h1", 384.3, "經過銀河……經過太陽……", "Past the galaxy... past the Sun...", "Pasando la galaxia... pasando el Sol...", "[whisper] ")
ln("long", "h2", 404.3, "地球……小島……海……", "Earth... the island... the sea...", "La Tierra... la isla... el mar...", "[whisper] ")
ln("long", "f1", 425.5, "歡迎回來。", "Welcome back.", "Bienvenido de vuelta.", "[whisper] ")
ln("long", "f2", 429.0, "下次腦袋太擠的時候，吐一口氣，往外看大十倍。", "Next time your head feels crowded, breathe out, and look ten times wider.", "La próxima vez que tu cabeza esté llena, exhala y mira diez veces más lejos.")
ln("long", "f3", 438.0, "下一次，我們往裡面走，走到比原子還小。", "Next time, we go inward. Smaller than an atom.", "La próxima vez, vamos hacia adentro. Más pequeño que un átomo.", "[curious] ")
ln("long", "f4", 444.5, "訂閱 FeelFul，一起去。", "Subscribe to FeelFul, and come along.", "Suscríbete a FeelFul y ven con nosotros.", "[happy] ", say="訂閱 Feel Full，一起去。")
# ── Shorts ──
ln("short", "q1", 0.3, "這是你肺裡的一個氣泡。", "This is an air sac in your lung.", "Esto es un saco de aire en tu pulmón.", "[whisper] ")
ln("short", "q2", 3.2, "吐六口氣，看到整個宇宙。", "Six breaths out, and you'll see the whole universe.", "Seis exhalaciones y verás todo el universo.")
ln("short", "q3", 54.3, "這是全部。你的煩惱沒變小，是世界變大了。", "That's everything. Your worries didn't shrink. The world got bigger.", "Eso es todo. Tus preocupaciones no se encogieron. El mundo se hizo más grande.", "[whisper] ")
L.sort(key=lambda d: (d["v"], d["at"]))
SUB = "https://www.youtube.com/@FeelFul?sub_confirmation=1"
CH = [(0, "從一個肺泡開始", "Starting inside one air sac", "Desde un alveolo"), (24, "每吐一口氣，大十倍", "Each breath out: 10× bigger", "Cada exhalación: 10× más grande"),
      (54, "Awaluz7 的臉", "Awaluz7's face", "La cara de Awaluz7"), (94, "小島", "The island", "La isla"), (134, "地球", "Earth", "La Tierra"),
      (154, "月亮", "The Moon", "La Luna"), (174, "太陽與太陽系", "The Sun & solar system", "El Sol y el sistema solar"), (224, "光年與最近的恆星", "Light-years & the nearest stars", "Años luz y estrellas cercanas"),
      (274, "銀河系", "The Milky Way", "La Vía Láctea"), (294, "仙女座", "Andromeda", "Andrómeda"), (314, "宇宙網", "The cosmic web", "La red cósmica"),
      (334, "可觀測宇宙（答案）", "The observable universe (the answer)", "El universo observable (la respuesta)"), (358, "6 口氣回家", "Six breaths home", "Seis respiraciones a casa"), (425, "下一趟：往裡面走", "Next: going inward", "Próximo: hacia adentro")]
mm = lambda t: f"{int(t//60)}:{int(t%60):02d}"
chap = lambda i: "\n".join(f"{mm(c[0])} {c[i]}" for c in CH)
TI = {"en": "Breathe Out, Zoom Out ✨ From One Breath to the Edge of the Universe in 31 Exhales | FeelFul",
      "zh": "吐一口氣，世界大十倍 ✨ 從肺泡到宇宙邊緣，31 口氣的呼吸練習｜FeelFul 呼吸練習電玩",
      "es": "Exhala y aléjate ✨ De un alveolo al borde del universo en 31 respiraciones | FeelFul"}
DESC = {
 "zh": "🫁 一個用「吐氣」旅行的呼吸練習：吸氣 4 秒，停在原地；吐氣 6 秒，我們看到的世界就大十倍。從你肺裡的一個肺泡出發，經過小章魚 Awaluz7、夜海、小島、地球、月亮、太陽系、最近的恆星、銀河、仙女座，一直到可觀測宇宙的邊緣——猜猜看要幾口氣？\n\n" + chap(1) +
       "\n\n📏 尺度都是真實的：肺泡約 0.2 毫米（成人約 4.8 億個，Ochs 等 2004）、地球直徑 12,742 公里、地月距離 38.4 萬公里、太陽光到地球約 8 分 20 秒、南門二 4.37 光年、銀河系約 10 萬光年、仙女座約 250 萬光年、可觀測宇宙直徑約 930 億光年。畫面上天體的位置與方向為示意。\n\n🧠 為什麼看大的東西會讓人平靜一點？心理學把它叫「敬畏感（awe）」：研究發現，人在面對很大的事物時，比較會覺得「自己小小的」（Bai 等，2017）。這支影片不是治療，只是陪你換個尺度看看。\n\n※ 吐氣慢慢的、不用憋氣；頭暈就恢復自然呼吸。\n\n👉 訂閱 FeelFul，深呼吸，用遊戲學習：" + SUB + "\n\n#呼吸練習 #放鬆 #宇宙 #睡前 #焦慮 #冥想 #FeelFul",
 "en": "🫁 A breathing exercise that travels on your exhale. Breathe in for 4 and stay put; breathe out for 6 and the world we see gets ten times bigger. Start inside a single air sac in your lung, then pass Awaluz7 the tiny octopus, the night sea, an island, Earth, the Moon, the solar system, the nearest stars, the Milky Way and Andromeda — all the way to the edge of the observable universe. How many breaths do you think it takes?\n\n" + chap(2) +
       "\n\n📏 The scales are real: an alveolus is about 0.2 mm (adults have roughly 480 million — Ochs et al., 2004); Earth is 12,742 km across; the Moon is 384,400 km away; sunlight takes about 8 min 20 s to reach us; Alpha Centauri is 4.37 light-years away; the Milky Way is about 100,000 light-years wide; Andromeda is about 2.5 million light-years away; the observable universe is about 93 billion light-years across. Positions and directions on screen are illustrative.\n\n🧠 Why does looking at something huge feel calming? Psychologists call it awe: studies find that people feel a \"smaller self\" in front of vast things (Bai et al., 2017). This isn't therapy — just a change of scale for a few minutes.\n\n※ Breathe out slowly, no breath-holding. If you feel dizzy, go back to normal breathing.\n\n👉 Subscribe to FeelFul — breathe deep, learn through play: " + SUB + "\n\n#breathingexercise #relaxing #universe #powerstoscale #sleep #anxiety #meditation #FeelFul",
 "es": "🫁 Un ejercicio de respiración que viaja con tu exhalación. Inhala 4 y quédate; exhala 6 y el mundo que vemos se hace diez veces más grande. Empezamos dentro de un alveolo de tu pulmón y pasamos por Awaluz7, el pulpito, el mar nocturno, una isla, la Tierra, la Luna, el sistema solar, las estrellas más cercanas, la Vía Láctea y Andrómeda, hasta el borde del universo observable. ¿Cuántas respiraciones crees que hacen falta?\n\n" + chap(3) +
       "\n\n📏 Las escalas son reales (alveolo ≈ 0,2 mm; ~480 millones en un adulto, Ochs et al. 2004; Tierra 12.742 km; Luna 384.400 km; luz del Sol ≈ 8 min 20 s; Alfa Centauri 4,37 años luz; Vía Láctea ≈ 100.000 años luz; Andrómeda ≈ 2,5 millones de años luz; universo observable ≈ 93.000 millones de años luz). Posiciones ilustrativas.\n\n🧠 Asombro (awe): ante algo enorme, nos sentimos \"más pequeños\" (Bai et al., 2017). No es terapia.\n\n※ Exhala despacio, sin retener el aire. Si te mareas, respira normal.\n\n👉 Suscríbete a FeelFul: " + SUB + "\n\n#respiracion #relajacion #universo #meditacion #FeelFul"}
SHORT_T = {"en": "Breathe Out 6 Times and See the Whole Universe 🌌 #shorts", "zh": "吐 6 口氣，看到整個宇宙 🌌 從肺泡到宇宙邊緣 #shorts", "es": "Exhala 6 veces y verás todo el universo 🌌 #shorts"}
D = {"id": "zoom07", "series": {"zh": "呼吸之旅", "en": "Breath Journey", "es": "Viaje de respiración"}, "ep": 7,
     "name": {"zh": "吐一口氣世界大十倍", "en": "Breathe Out Zoom Out", "es": "Exhala y aléjate"}, "tech": "zoom",
     "voices": {"zh": {"awa": "e855dc04a51f48549b484e41c4d4d4cc", "sys": "a71c7dc48a9f4dc3b69df54f63769d63"}, "en": {"awa": "a325095a7cc049cebf39b1de9464fc73", "sys": "say:Daniel"}},
     "versions": {"long": {"w": 1920, "h": 1080, "intro": 24, "end": 36, "steps": [["in", 4], ["out", 6]], "rounds": 31, "total": 460.0, "out": [T0, BL, 31], "edge": [334, 364], "home": [364, 10, 6]},
                  "short": {"w": 1080, "h": 1920, "intro": 7, "end": 4.5, "steps": [["in", 3], ["out", 5]], "rounds": 6, "total": 59.5, "out": [7.0, 8.0, 6]}},
     "banners": [], "labels": {}, "meta": {}, "lines": L, "titles": TI, "desc": DESC, "short_titles": SHORT_T}
json.dump(D, open(f"{A}/ad/src/levels/zoom07.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for v in ("long", "short"):
    ls = [l for l in L if l["v"] == v]; bad = []
    for a, b in zip(ls, ls[1:]):
        za = len(re.sub(r"[\W\d_]", "", a.get("zh_say", a["zh"]))) / 4.5 + 0.4; ea = len(a["en"].split()) / 2.6 + 0.4
        if a["at"] + max(za, ea) > b["at"]: bad.append((a["id"], b["id"], round(a["at"] + max(za, ea) - b["at"], 1)))
    print(v, len(ls), "句；可能重疊", bad)
print({k: len(v) for k, v in TI.items()})
