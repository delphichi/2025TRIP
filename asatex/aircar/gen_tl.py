# 章魚空中車大賽 時間表（秒）→ tl.json（畫面、聲音、字幕共用）。吸 4 秒上升、吐 6 秒衝過光圈；一口一圈，5 口一圈
import json, os
B0 = 8.5; BR = [dict(t0=B0 + 10 * k, tin=4, tout=6) for k in range(5)]
FIN = BR[-1]["t0"] + 10; TOTAL = FIN + 16
shots = [("start", 0, B0), ("front", B0, B0 + 4), ("chase", B0 + 4, B0 + 20), ("fpv", B0 + 20, B0 + 30), ("side", B0 + 30, B0 + 40), ("chase", B0 + 40, FIN + 1.5), ("orbit", FIN + 1.5, TOTAL)]
caps = [(0.4, 4.8, "章魚空中車大賽", "Octopus Sky Pod Race", "Carrera de cápsulas voladoras", "title"),
 (4.9, B0 - 0.3, "吸氣上升，吐氣衝過光圈", "Breathe in to rise, breathe out to dash", "Inhala para subir, exhala para avanzar", ""),
 (B0, B0 + 4, "吸氣——旋翼加速，往上升", "Breathe in — rotors spin up, rise", "Inhala — las hélices aceleran, sube", ""),
 (B0 + 4, B0 + 10, "吐氣——衝！穿過第 1 圈", "Breathe out — go! Through ring 1", "Exhala — ¡vamos! Por el aro 1", ""),
 (B0 + 10, B0 + 14, "吸氣，越升越高", "Breathe in, higher and higher", "Inhala, más y más alto", ""),
 (B0 + 14, B0 + 20, "吐氣慢慢吐，速度最穩", "Breathe out slowly — steady speed", "Exhala lento, velocidad estable", ""),
 (B0 + 20, B0 + 24, "吸氣，看著前面的光圈", "Breathe in, eyes on the ring", "Inhala, mira el aro", ""),
 (B0 + 24, B0 + 30, "吐氣，穿過去", "Breathe out, fly through", "Exhala, atraviésalo", ""),
 (B0 + 30, B0 + 34, "燈塔彎道——吸飽一點", "Lighthouse bend — fill up", "Curva del faro — llénate de aire", ""),
 (B0 + 34, B0 + 40, "吐長一點，就超過去！", "A longer exhale — overtake!", "Exhala más largo — ¡adelanta!", ""),
 (B0 + 40, B0 + 44, "最後一圈，吸氣", "Last ring, breathe in", "Último aro, inhala", ""),
 (B0 + 44, B0 + 50, "吐氣，衝線！", "Breathe out — to the finish!", "Exhala — ¡a la meta!", ""),
 (FIN + 0.3, FIN + 5.5, "5 口氣，一整圈！", "Five breaths, one lap!", "¡Cinco respiraciones, una vuelta!", "end"),
 (FIN + 5.6, FIN + 10.5, "給自己一分鐘，好好呼吸。", "Give yourself a minute. Breathe well.", "Regálate un minuto. Respira bien.", "end"),
 (FIN + 10.6, TOTAL - 0.3, "你吐氣最長能吐幾秒？留言告訴我", "How long can your exhale last? Tell me in the comments", "¿Cuántos segundos dura tu exhalación? Cuéntame", "end")]
out = dict(breaths=BR, finish=FIN, overtake=B0 + 35, total=TOTAL, endBrand=FIN + 5.6, shots=[dict(k=k, t0=a, t1=b) for k, a, b in shots],
  caps=[dict(t0=a, t1=b, zh=z, en=e, es=s, kind=k) for a, b, z, e, s, k in caps])
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "tl.json"), "w"), ensure_ascii=False, indent=1); print("total", TOTAL)
