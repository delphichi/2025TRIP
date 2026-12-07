# 〈工作壓力大？扇貝殼植物館散步〉時間表 → tl.json。吸 4 走 4 步、吐 6 走 6 步，共 6 口；開頭三段＝問題／動作／挑戰（標題規則 12/03）
import json, os
SC = [("aerial", 0, 9), ("path", 9, 30), ("gate", 30, 41), ("atrium", 41, 52), ("top", 52, 73), ("end", 73, 84)]
B = [(9.6, "path"), (19.8, "path"), (30.6, "gate"), (41.6, "atrium"), (52.6, "top"), (62.8, "top")]
CAP = [("吸氣，走 4 步", "Breathe in, 4 steps", "Inhala, 4 pasos", "吐氣，慢慢走 6 步", "Breathe out, 6 slow steps", "Exhala, 6 pasos lentos"),
 ("吸氣，秋天的樹在兩旁", "Breathe in, autumn trees on both sides", "Inhala, árboles de otoño", "吐氣，肩膀放下來", "Breathe out, drop your shoulders", "Exhala, suelta los hombros"),
 ("吸氣，看見扇貝殼了", "Breathe in, there's the shell house", "Inhala, ahí está la casa concha", "吐氣，走進拱門", "Breathe out, walk through the arch", "Exhala, cruza el arco"),
 ("吸氣，沿著走道", "Breathe in, along the walkway", "Inhala, por el pasillo", "吐氣，看中庭的小樹", "Breathe out, the little trees below", "Exhala, los arbolitos de abajo"),
 ("吸氣，坐下來", "Breathe in, sit down", "Inhala, siéntate", "吐氣，抬頭看天窗", "Breathe out, look up at the skylight", "Exhala, mira el tragaluz"),
 ("最後一口，吸氣", "Last one, breathe in", "La última, inhala", "吐氣……你跟到最後一秒了", "Breathe out… you made it to the last second", "Exhala… llegaste al último segundo")]
caps = [(0.4, 3.2, "工作壓力大？", "Stressed at work?", "¿Estrés en el trabajo?", "q"),
        (3.3, 6.2, "呼吸運動：吸氣走 4 步、吐氣走 6 步", "Breathing walk: 4 steps in, 6 steps out", "Camina y respira: 4 pasos inhala, 6 exhala", "a"),
        (6.3, 8.8, "能跟到最後一秒嗎？", "Can you follow to the very last second?", "¿Llegas hasta el último segundo?", "c")]
br = []
for (t0, w), c in zip(B, CAP):
    br.append(dict(t0=t0, tin=4, tout=6, where=w)); caps += [(t0, t0 + 4, c[0], c[1], c[2], ""), (t0 + 4, t0 + 10, c[3], c[4], c[5], "")]
END = 73.3
caps += [(END + 0.3, END + 4.8, "給自己一分鐘，好好呼吸。", "Give yourself a minute. Breathe well.", "Regálate un minuto. Respira bien.", "end"),
         (END + 4.9, 83.6, "你最想住哪一座扇貝殼？留言告訴我", "Which shell house would you live in? Tell me below", "¿En qué casa concha vivirías? Cuéntame", "end")]
out = dict(total=84, end0=END, scenes=[dict(v=v, t0=a, t1=b) for v, a, b in SC], breaths=br, caps=[dict(t0=a, t1=b, zh=z, en=e, es=s, kind=k) for a, b, z, e, s, k in caps])
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "tl.json"), "w"), ensure_ascii=False, indent=1); print("ok")
