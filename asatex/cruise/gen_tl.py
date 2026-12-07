# Awaluz7 搭郵輪 影片時間表（秒）→ tl.json。一層一口氣：吸 4、吐 6
import json, os
SC = [("far", "index.html", 0, 9), ("deck", "index.html", 9, 21), ("corridor", "interior.html", 21, 33), ("casino", "interior.html", 33, 45), ("restaurant", "interior.html", 45, 57), ("pool", "index.html", 57, 79)]
CAP = {"deck": ("吸氣，冰涼的空氣", "Breathe in the cold air", "Inhala el aire frío", "吐氣，看冰山慢慢經過", "Breathe out, icebergs drift by", "Exhala, los icebergs pasan"),
 "corridor": ("吸氣，走四步", "Breathe in, four steps", "Inhala, cuatro pasos", "吐氣，再走六步", "Breathe out, six more steps", "Exhala, seis pasos más"),
 "casino": ("吸氣，拉下拉桿", "Breathe in, pull the lever", "Inhala, tira de la palanca", "吐氣……轉出三隻章魚！", "Breathe out… three octopuses!", "Exhala… ¡tres pulpos!"),
 "restaurant": ("吸氣，熱湯好香", "Breathe in the warm soup", "Inhala la sopa caliente", "吐氣，冰山漂過窗外", "Breathe out, icebergs float past", "Exhala, los icebergs flotan afuera"),
 "pool": ("吸氣，泡進溫水", "Breathe in, warm water", "Inhala, agua tibia", "吐氣，冰山就在旁邊", "Breathe out, icebergs right beside you", "Exhala, los icebergs a tu lado")}
br, caps = [], [(0.5, 4.8, "Awaluz7 搭郵輪・北極航線", "An Arctic cruise with a tiny octopus", "Un crucero ártico con un pulpito", "title"),
  (4.9, 8.7, "一層一層往上逛，一層一口氣", "Deck by deck — one breath per deck", "Piso por piso: una respiración por piso", "")]
for v, p, a, b in SC[1:]:
    t0 = a + 1.5; br.append(dict(t0=t0, tin=4, tout=6, where=v)); c = CAP[v]
    caps += [(t0, t0 + 4, c[0], c[1], c[2], ""), (t0 + 4, t0 + 10, c[3], c[4], c[5], "")]
END = 69
caps += [(END + 0.3, END + 4.8, "給自己一分鐘，好好呼吸。", "Give yourself a minute. Breathe well.", "Regálate un minuto. Respira bien.", "end"),
  (END + 4.9, 78.7, "你最想在哪一層待最久？留言告訴我", "Which deck would you stay on? Tell me in the comments", "¿En qué piso te quedarías? Cuéntame", "end")]
DECK = {"deck": (5, "船頭甲板", "Bow deck"), "corridor": (6, "客房走道", "Cabin corridor"), "casino": (7, "幸運貝殼賭場", "Lucky Shell casino"), "restaurant": (9, "冰河景觀餐廳", "Glacier view restaurant"), "pool": (14, "頂層泳池", "Top deck pool")}
out = dict(total=79, end0=END, scenes=[dict(v=v, page=p, t0=a, t1=b, deck=DECK.get(v)) for v, p, a, b in SC], breaths=br, caps=[dict(t0=a, t1=b, zh=z, en=e, es=s, kind=k) for a, b, z, e, s, k in caps])
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "tl.json"), "w"), ensure_ascii=False, indent=1); print("ok")
