# 六款呼吸面板 Shorts 時間表 → tl_01..06.json（畫面字幕、SRT、配樂都讀這份）。開頭卡＝問題／動作／挑戰（標題規則）
import json, os
H = os.path.dirname(os.path.abspath(__file__))
TAGS = [("待辦 12", "12 to-dos", "12 pendientes"), ("帳單", "the bills", "las cuentas"), ("沒回的訊息", "unanswered messages", "mensajes sin responder"),
        ("那句話", "that comment", "ese comentario"), ("睡不著", "sleepless nights", "el insomnio"), ("明天的會", "tomorrow's meeting", "la reunión de mañana")]
NAMES = [("媽媽", "Mom", "mamá"), ("老朋友", "an old friend", "un viejo amigo"), ("第一個老師", "your first teacher", "tu primer maestro"),
         ("幫你開門的人", "the one who held the door", "quien te abrió la puerta"), ("以前的同事", "a former coworker", "un excompañero"), ("今天的自己", "yourself today", "a ti mismo hoy")]
WHO = [("Calmar", "Calmar", "Calmar"), ("Sereno", "Sereno", "Sereno"), ("Aire", "Aire", "Aire"), ("小扇貝", "Little Scallop", "Pequeña Vieira")]
def C(n, p, last, k):
    if k == "01":
        if p == "in": return ("吸氣，讓念頭轉回來", "Breathe in, pull your thoughts back", "Inhala, trae tus pensamientos")
        if last: return ("吐氣……只剩你自己了", "Breathe out… just you now", "Exhala… solo quedas tú")
        z, e, s = TAGS[n - 1]; return (f"吐氣，把「{z}」甩出去", f"Breathe out, fling away {e}", f"Exhala, suelta {s}")
    if k == "02":
        if p == "in": return ("吸氣，把雜事倒進漏斗", "Breathe in, pour the clutter in", "Inhala, vierte el desorden")
        if p == "hold": return ("輕輕停一下，全部收在這一點", "Pause gently, gather it here", "Pausa suave, reúnelo aquí")
        if last: return ("吐氣，最後一件也放下了", "Breathe out, the last one is let go", "Exhala, sueltas lo último")
        return ("吐氣，讓它慢慢漏下去", "Breathe out, let it slowly drain", "Exhala, deja que se vacíe")
    if k == "03":
        if p == "in": return ("吸氣，把光收進來", "Breathe in, gather the light", "Inhala, recoge la luz")
        if last: return ("吐氣……一分鐘跟完了", "Breathe out… a full minute, done", "Exhala… un minuto completo")
        return ("吐氣，讓它一圈圈放出去", "Breathe out, let it ripple out", "Exhala, deja que se expanda")
    if k == "04":
        if p == "in": return ("吸氣，想一個想謝謝的人", "Breathe in, think of someone to thank", "Inhala, piensa en alguien a quien agradecer")
        z, e, s = NAMES[n - 1]; return (f"吐氣，在心裡謝謝{z}", f"Breathe out, silently thank {e}", f"Exhala, agradece en silencio a {s}")
    if k == "05":
        if p == "in": return ("吸氣，替家人存一口", "Breathe in, save a breath for family", "Inhala, guarda un aliento para tu familia")
        if last: return ("吐氣，最小的小扇貝也收到了", "Breathe out, even Little Scallop got it", "Exhala, hasta la Pequeña Vieira lo recibió")
        z, e, s = WHO[n - 1]; return (f"吐氣，把這口氣送給 {z}", f"Breathe out, send it to {e}", f"Exhala, envíaselo a {s}")
    if k == "06":
        if p == "in": return ("吸氣，替自己再存一口", "Breathe in, save one more for you", "Inhala, guarda una más para ti")
        if last: return ("吐氣，今天存滿 6 口", "Breathe out, 6 saved today", "Exhala, 6 guardadas hoy")
        return ("吐氣，存進去了", "Breathe out, saved", "Exhala, guardada")
V = {
 "01": dict(name="旋風呼吸艙", NB=6, ph=[["in", 4], ["out", 6]], card=[("腦袋停不下來？", "Can't stop overthinking?", "¿No paras de pensar?"), ("旋風呼吸：吸氣把念頭轉回來、吐氣甩出去", "Vortex breathing: pull thoughts in, fling them out", "Respiración remolino: atrae y suelta tus pensamientos"), ("能甩掉幾個念頭？", "How many thoughts can you fling away?", "¿Cuántos pensamientos puedes soltar?")],
   end=("你甩掉了什麼念頭？", "What thought did you let go?", "¿Qué pensamiento soltaste?")),
 "02": dict(name="呼吸漏斗", NB=5, ph=[["in", 4], ["hold", 4], ["out", 8]], card=[("睡前還在想明天的事？", "Still thinking about tomorrow?", "¿Piensas en mañana antes de dormir?"), ("漏斗呼吸：吸 4、輕停 4、吐 8", "Funnel breathing: in 4, gentle pause 4, out 8", "Embudo: inhala 4, pausa 4, exhala 8"), ("能把 5 件事都放下嗎？", "Can you let all 5 things go?", "¿Puedes soltar las 5 cosas?")],
   end=("你今天放下了哪件事？", "What did you let go of today?", "¿Qué soltaste hoy?")),
 "03": dict(name="呼吸光譜環", NB=6, ph=[["in", 5], ["out", 5]], card=[("一整天都很緊繃？", "Tense all day?", "¿Tenso todo el día?"), ("共振呼吸：吸 5 秒收光、吐 5 秒放光", "Coherent breathing: 5 in, 5 out", "Respiración coherente: 5 y 5"), ("能跟完一整分鐘嗎？", "Can you follow a full minute?", "¿Aguantas un minuto completo?")],
   end=("你哪個時段最需要這一分鐘？", "When do you need this minute most?", "¿Cuándo necesitas más este minuto?")),
 "04": dict(name="感謝星圖", NB=6, ph=[["in", 4], ["out", 6]], card=[("今天過得很糟？", "Rough day?", "¿Un mal día?"), ("感恩呼吸：吸氣想一個人、吐氣在心裡說謝謝", "Gratitude breathing: think of someone, thank them", "Gratitud: piensa en alguien y agradécele"), ("能點亮幾顆星？", "How many stars can you light?", "¿Cuántas estrellas puedes encender?")],
   end=("你今天想謝謝誰？", "Who do you want to thank today?", "¿A quién quieres agradecer hoy?")),
 "05": dict(name="一口氣傳給家人", NB=4, ph=[["in", 4], ["out", 6]], card=[("家裡氣氛很僵？", "Tense at home?", "¿Tensión en casa?"), ("家人呼吸：吸氣存一口，吐氣傳給家人", "Family breathing: save a breath, pass it on", "En familia: guarda un aliento y pásalo"), ("能傳到最小的小扇貝嗎？", "Can it reach Little Scallop?", "¿Llegará a la Pequeña Vieira?")],
   end=("你想把這口氣送給誰？", "Who would you send this breath to?", "¿A quién le enviarías este aliento?")),
 "06": dict(name="呼吸技能庫", NB=6, ph=[["in", 4], ["out", 6]], card=[("總說沒時間練呼吸？", "No time to breathe?", "¿Sin tiempo para respirar?"), ("每天存一口：吸 4 吐 6，計數器加一", "Save one a day: in 4, out 6, +1", "Guarda una al día: 4 y 6, +1"), ("今天能存到第幾口？", "How many can you save today?", "¿Cuántas guardas hoy?")],
   end=("你今天存了幾口？", "How many did you save today?", "¿Cuántas guardaste hoy?")),
}
for k, v in V.items():
    T0 = 9.0; L = sum(d for _, d in v["ph"]); end0 = T0 + v["NB"] * L; total = end0 + 10
    caps = []
    for i, (z, e, s) in enumerate(v["card"]): caps.append(dict(t0=[0.4, 3.3, 6.3][i], t1=8.8, zh=z, en=e, es=s, kind="qac"[i]))
    t = T0
    for n in range(1, v["NB"] + 1):
        for p, d in v["ph"]:
            z, e, s = C(n, p, n == v["NB"], k); caps.append(dict(t0=t, t1=t + d, zh=z, en=e, es=s, kind="", n=n, p=p)); t += d
    caps += [dict(t0=end0 + 0.3, t1=end0 + 4.8, zh="給自己一分鐘，好好呼吸。", en="Give yourself a minute. Breathe well.", es="Regálate un minuto. Respira bien.", kind="end"),
             dict(t0=end0 + 4.9, t1=total - 0.4, zh="留言：" + v["end"][0], en=v["end"][1], es=v["end"][2], kind="end2")]
    out = dict(k=k, name=v["name"], NB=v["NB"], ph=v["ph"], t0=T0, end0=end0, total=total, caps=caps,
               tags=[x[0] for x in TAGS], names=[x[0] for x in NAMES], who=[x[0] for x in WHO])
    json.dump(out, open(f"{H}/tl_{k}.json", "w"), ensure_ascii=False, indent=1); print(k, v["name"], total)
