# 〈腦袋停不下來？海底散步〉時間表 → tl.json。吸 4 走 4 步、吐 6 走 6 步，共 6 口；開頭三段＝問題／動作／挑戰（標題規則 12/03）
import json, os
SC = [("aerial", 0, 9), ("path", 9, 30), ("gate", 30, 41), ("atrium", 41, 52), ("top", 52, 73), ("end", 73, 84)]
B = [(9.6, "path"), (19.8, "path"), (30.6, "gate"), (41.6, "atrium"), (52.6, "top"), (62.8, "top")]
CAP = [("吸氣，走 4 步", "Breathe in, 4 steps", "Inhala, 4 pasos", "吐氣，慢慢走 6 步", "Breathe out, 6 slow steps", "Exhala, 6 pasos lentos"),
 ("吸氣，珊瑚在兩旁", "Breathe in, coral on both sides", "Inhala, coral a los lados", "吐氣，魚群游過去", "Breathe out, the fish swim by", "Exhala, pasan los peces"),
 ("吸氣，看見水母館了", "Breathe in, there's the jellyfish house", "Inhala, ahí está la casa medusa", "吐氣，穿過觸手門簾", "Breathe out, through the tentacle curtain", "Exhala, cruza la cortina de tentáculos"),
 ("吸氣，沿著走道", "Breathe in, along the walkway", "Inhala, por el pasillo", "吐氣，看天井下的珊瑚花園", "Breathe out, the coral garden below", "Exhala, el jardín de coral abajo"),
 ("吸氣，坐下來", "Breathe in, sit down", "Inhala, siéntate", "吐氣，停下來，才看見整片海草林", "Breathe out — stop, and see the whole kelp forest", "Exhala: detente y mira todo el bosque"),
 ("最後一口，吸氣", "Last one, breathe in", "La última, inhala", "吐氣……你走完 6 口氣了", "Breathe out… you made all 6 breaths", "Exhala… lo lograste, 6 respiraciones")]
caps = [(0.4, 3.2, "腦袋停不下來？", "Can't stop overthinking?", "¿No puedes parar de pensar?", "q"),
        (3.3, 6.2, "跟章魚海底散步：吸氣走 4 步、吐氣走 6 步", "Walk the seafloor: 4 steps in, 6 steps out", "Pasea bajo el mar: 4 pasos inhala, 6 exhala", "a"),
        (6.3, 8.8, "能陪我走完 6 口氣嗎？", "Can you make it all 6 breaths?", "¿Llegas a las 6 respiraciones?", "c")]
br = []
for (t0, w), c in zip(B, CAP):
    br.append(dict(t0=t0, tin=4, tout=6, where=w)); caps += [(t0, t0 + 4, c[0], c[1], c[2], ""), (t0 + 4, t0 + 10, c[3], c[4], c[5], "")]
END = 73.3
caps += [(END + 0.3, END + 4.8, "給自己一分鐘，好好呼吸。", "Give yourself a minute. Breathe well.", "Regálate un minuto. Respira bien.", "end"),
         (END + 4.9, 83.6, "你想住哪一座水母館？留言告訴我", "Which jellyfish house would you live in? Tell me below", "¿En qué casa medusa vivirías? Cuéntame", "end")]
out = dict(total=84, end0=END, scenes=[dict(v=v, t0=a, t1=b) for v, a, b in SC], breaths=br, caps=[dict(t0=a, t1=b, zh=z, en=e, es=s, kind=k) for a, b, z, e, s, k in caps])
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "tl.json"), "w"), ensure_ascii=False, indent=1); print("ok")
