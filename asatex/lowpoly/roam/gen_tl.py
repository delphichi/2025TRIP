# 地圖漫遊・Iquique 時間表（單位：拍，92 BPM 一步一拍；吸 4 拍、吐 6 拍）→ ../roam_tl.json（畫面、配樂、字幕共用）
import json, os
BPM = 92; beat = 60 / BPM
A_END = 50                                     # 地圖段 0–50 拍，之後是商店街
SHOPS = [  # id, 店主, 停的位置 x, 打招呼開始拍
  dict(id="frutas", who="scallop", x=1.8, greet=64), dict(id="flores", who="aire", x=-5.6, greet=86),
  dict(id="ropa", who="sereno", x=-16.6, greet=108), dict(id="cafe", who="calmar", x=-27.6, greet=130)]
BR = [dict(b=12, where="map"), dict(b=22, where="map"), dict(b=32, where="map")] + [dict(b=s["greet"] + 2, where=s["id"]) for s in SHOPS]
for b in BR: b.update(inb=4, outb=6)
END0, TOTAL = 142, 156
C = [  # 拍起、拍止、中文、英文、西文
 (0, 6, "地圖漫遊・伊基克", "Map Walk · Iquique, Chile", "Paseo por el mapa · Iquique", "title"),
 (6, 12, "跟著小章魚，一步一呼吸", "Follow the little octopus — one step, one breath", "Sigue al pulpito: un paso, una respiración", ""),
 (12, 16, "吸氣……城市長出來", "Breathe in… the city rises", "Inhala… la ciudad crece", ""), (16, 22, "吐氣，往前走", "Breathe out, walk on", "Exhala, sigue caminando", ""),
 (22, 26, "吸氣，再長高一點", "Breathe in, a little taller", "Inhala, un poco más alto", ""), (26, 32, "吐氣，肩膀放下來", "Breathe out, drop your shoulders", "Exhala, baja los hombros", ""),
 (32, 36, "吸氣，整座城醒來了", "Breathe in, the whole city wakes up", "Inhala, toda la ciudad despierta", ""), (36, 42, "吐氣，走進去吧", "Breathe out, let's go in", "Exhala, entremos", ""),
 (50, 56, "早安，伊基克！", "Good morning, Iquique!", "¡Buenos días, Iquique!", ""), (56, 63, "沿著街慢慢走，一步一拍", "Walk slowly, one step per beat", "Camina despacio, un paso por tiempo", ""),
 (64, 66, "水果攤・小扇貝", "Fruit stand · Little Scallop", "Frutería · Conchita", "shop"), (66, 70, "吸氣，聞聞橘子香", "Breathe in the smell of oranges", "Inhala el aroma a naranja", ""), (70, 76, "吐氣，說聲早安", "Breathe out, say good morning", "Exhala, di buenos días", ""),
 (86, 88, "花店・Aire", "Flower shop · Aire", "Florería · Aire", "shop"), (88, 92, "吸氣，聞一朵花", "Breathe in, smell a flower", "Inhala, huele una flor", ""), (92, 98, "吐氣，讓花瓣慢慢打開", "Breathe out, let the petals open", "Exhala, deja que se abran los pétalos", ""),
 (108, 110, "服飾店・Sereno", "Clothes shop · Sereno", "Tienda de ropa · Sereno", "shop"), (110, 114, "吸氣，挑一個今天的顏色", "Breathe in, pick today's color", "Inhala, elige el color de hoy", ""), (114, 120, "吐氣，把舊心情掛回去", "Breathe out, hang up the old mood", "Exhala, cuelga el ánimo viejo", ""),
 (130, 132, "咖啡店・小花枝", "Café · Calmar", "Café · Calmar", "shop"), (132, 136, "吸氣，咖啡香", "Breathe in the coffee smell", "Inhala el aroma del café", ""), (136, 142, "吐氣，坐下來休息", "Breathe out, sit down and rest", "Exhala, siéntate a descansar", ""),
 (142, 149, "給自己一分鐘，好好呼吸。", "Give yourself a minute. Breathe well.", "Regálate un minuto. Respira bien.", "end"),
 (149, 156, "你最想在哪家店停下來？留言告訴我", "Which shop would you stop at? Tell me in the comments", "¿En qué tienda te detendrías? Cuéntame en los comentarios", "end")]
out = dict(bpm=BPM, beat=beat, fps=30, aEnd=A_END * beat, total=TOTAL * beat, end0=END0 * beat,
  shops=[dict(s, greet=s["greet"] * beat) for s in SHOPS], walkStart=56 * beat,
  breaths=[dict(t0=b["b"] * beat, tin=b["inb"] * beat, tout=b["outb"] * beat, where=b["where"]) for b in BR],
  caps=[dict(t0=a * beat, t1=b * beat, zh=z, en=e, es=s, kind=k) for a, b, z, e, s, k in C])
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "roam_tl.json"), "w"), ensure_ascii=False, indent=1)
print("total", round(out["total"], 2), "s; map", round(out["aEnd"], 2), "s")
