"""FeelFul YouTube 標題＋說明產生器（2026-10-22）。

規則（DelphiChi 2026-10-22）：
- 標題先講「呼吸法＋用途」，關卡名放後面；遊戲是帶人做的方式，不是賣點。
- 說明第一行固定寫等一下要做的呼吸順序（跟影片開頭說明元件同一組數字）。
- 用詞有分寸：只說幫助放鬆，不說治療；結尾放專業協助提醒。
新影片：在 LEVELS 加一行 → python3 youtube_meta.py → 產出 FeelFul-YouTube標題說明.md
"""

from pathlib import Path

SUB = "https://www.youtube.com/@FeelFul?sub_confirmation=1"

# 呼吸法：中文名、英文名、中文步驟、英文步驟
TECH = {
    "46":     ("吸4吐6 放鬆呼吸", "4-6 Calm Breathing", "吸 4 秒 → 吐 6 秒", "Inhale 4 → Exhale 6"),
    "55":     ("5-5 共振呼吸", "5-5 Coherent Breathing", "吸 5 秒 → 吐 5 秒", "Inhale 5 → Exhale 5"),
    "446":    ("吸4停4吐6 呼吸", "4-4-6 Breathing", "吸 4 秒 → 停 4 秒 → 吐 6 秒", "Inhale 4 → Hold 4 → Exhale 6"),
    "box":    ("方形呼吸 4-4-4-4", "Box Breathing 4-4-4-4", "吸 4 → 停 4 → 吐 4 → 停 4", "Inhale 4 → Hold 4 → Exhale 4 → Hold 4"),
    "sigh":   ("生理嘆息", "Physiological Sigh", "鼻子吸 3 → 再補一口 1 → 嘴巴慢慢吐 6", "Inhale 3 → Top-up sip 1 → Long exhale 6"),
    "nadi":   ("交替鼻孔呼吸", "Alternate Nostril Breathing", "一邊鼻子吸 4 → 換另一邊吐 6（左右輪流）", "Inhale one side 4 → Exhale the other 6 (alternate)"),
    "478":    ("4-7-8 呼吸法", "4-7-8 Breathing", "吸 4 秒 → 停 7 秒 → 吐 8 秒", "Inhale 4 → Hold 7 → Exhale 8"),
    "hum":    ("嗡聲呼吸", "Humming Breath", "吸 4 秒 → 哼「嗯」吐 6 秒", "Inhale 4 → Hum out 6"),
    "energy": ("提神呼吸", "Energizing Breath", "快 5 次 → 慢 2 次 → 快 5 次 → 吸飽閉氣 20 秒",
               "5 fast → 2 slow → 5 fast → deep breath, hold 20s"),
}

# LV, 中文關卡, 英文關卡, 呼吸法, 輪數, 秒數, 中文用途, 英文用途, 備註
LEVELS = [
    (1, "星際探索", "Space Explorer", "46", 5, 53, "腦袋停不下來時", "When your mind won't stop", ""),
    (2, "深海水溝", "Deep Trench", "46", 5, 53, "壓力很重的時候", "When stress feels heavy", ""),
    (3, "天空賽道", "Sky Rally", "46", 5, 53, "工作中場休息", "A quick work break", ""),
    (4, "衝浪", "Surf Wave", "46", 5, 53, "焦躁坐不住時", "When you feel restless", ""),
    (5, "滑板", "Skate Park", "46", 5, 53, "兩件事之間重新開機", "A reset between tasks", ""),
    (6, "公園靜坐", "Park Calm", "hum", 5, 53, "想讓自己安靜下來", "To quiet a noisy mind", "輪數秒數待確認"),
    (7, "森林散步", "Forest Walk", "box", 3, 51, "簡報、考試前的緊張", "Before a big moment", ""),
    (8, "夜晚獨木舟", "Night Canoe", "478", 3, 60, "睡前放鬆", "To relax before sleep", ""),
    (9, "雨中舞蹈", "Rain Dance", "energy", 1, 62, "早上提神", "A morning wake-up", "energy"),
    (10, "萬聖節連連看", "Halloween Connect", "446", 3, 52, "萬聖節也要放鬆", "Spooky-season calm", ""),
    (11, "跳水母", "Jelly Jump", "446", 3, 52, "焦慮湧上來時", "When anxiety rises", ""),
    (12, "海上跑道", "Sea Runner", "55", 5, 60, "心跳很快的時候", "When your heart is racing", ""),
    (13, "塗鴉畫章魚", "Doodle Color", "46", 5, 60, "放空一下", "To unwind", ""),
    (14, "漢堡店", "Burger Shop", "446", 3, 54, "忙到喘不過氣時", "On a busy day", ""),
    (15, "出披薩", "Pizza Rush", "478", 3, 65, "睡不著的時候", "When you can't sleep", ""),
    (16, "富士山野餐", "Hanami Calm", "46", 5, 60, "冥想入門", "Beginner meditation", "eyes"),
    (17, "釣魚", "Calm Fishing", "446", 3, 52, "等待結果的焦慮", "While waiting for news", ""),
    (18, "飛天章魚", "Octo Launch", "446", 4, 65, "和家人小孩一起做", "Breathe with family & kids", ""),
]

# 西班牙文（2026-10-23 加）：呼吸法名稱、步驟；關卡名、用途
TECH_ES = {
    "46": ("Respiración 4-6 para calmarte", "Inhala 4 → Exhala 6"),
    "55": ("Respiración coherente 5-5", "Inhala 5 → Exhala 5"),
    "446": ("Respiración 4-4-6", "Inhala 4 → Retén 4 → Exhala 6"),
    "box": ("Respiración cuadrada 4-4-4-4", "Inhala 4 → Retén 4 → Exhala 4 → Retén 4"),
    "sigh": ("Suspiro fisiológico", "Inhala 3 → Un sorbo más 1 → Exhala lento 6"),
    "nadi": ("Respiración alterna", "Inhala por un lado 4 → Exhala por el otro 6 (alternando)"),
    "478": ("Respiración 4-7-8", "Inhala 4 → Retén 7 → Exhala 8"),
    "hum": ("Respiración del zumbido", "Inhala 4 → Exhala 6 tarareando «mmm»"),
    "energy": ("Respiración energizante", "5 rápidas → 2 lentas → 5 rápidas → inhala profundo y retén 20 s"),
}
LEVELS_ES = {
    1: ("Explorador espacial", "Cuando tu mente no para"),
    2: ("Fosa profunda", "Cuando el estrés pesa"),
    3: ("Rally en el cielo", "Una pausa rápida en el trabajo"),
    4: ("Ola de surf", "Cuando te sientes inquieto"),
    5: ("Skatepark", "Un reinicio entre tareas"),
    6: ("Calma en el parque", "Para calmar una mente ruidosa"),
    7: ("Paseo por el bosque", "Antes de un momento importante"),
    8: ("Canoa nocturna", "Para relajarte antes de dormir"),
    9: ("Baile bajo la lluvia", "Para despertar por la mañana"),
    10: ("Halloween conecta", "Calma en temporada de Halloween"),
    11: ("Salto de medusa", "Cuando sube la ansiedad"),
    12: ("Corredor del mar", "Cuando el corazón va rápido"),
    13: ("Colorea al pulpo", "Para desconectar"),
    14: ("Hamburguesería", "En un día muy ocupado"),
    15: ("Pizza a toda prisa", "Cuando no puedes dormir"),
    16: ("Picnic en el monte Fuji", "Meditación para principiantes"),
    17: ("Pesca tranquila", "Mientras esperas noticias"),
    18: ("Pulpo volador", "Respira en familia y con niños"),
}
SAFE_ES = "※ Solo para relajarte, no es consejo médico. Si la ansiedad o el insomnio persisten, consulta a un profesional."
ENERGY_ES = "⚠ Hazlo sentado o acostado. Para si te mareas; respira cuando lo necesites. Nunca en el agua, manejando o de pie. Sáltate este nivel si estás embarazada o tienes problemas cardíacos, epilepsia o trastorno de pánico."


SAFE_ZH = "※ 本影片幫助放鬆，不是醫療。長期焦慮或失眠，請找專業協助。"
SAFE_EN = "※ For relaxation only, not medical advice. If anxiety or sleep problems persist, please talk to a professional."
ENERGY_ZH = "⚠ 請坐著或躺著做，頭暈就停、想呼吸隨時呼吸。水中、開車、站立時不要做；懷孕、心臟病、癲癇、恐慌症請跳過這關。"
ENERGY_EN = "⚠ Do this sitting or lying down. Stop if dizzy; breathe anytime you need. Never in water, while driving or standing. Skip if pregnant or with heart conditions, epilepsy or panic disorder."


def zh(lv, name, _en, t, rounds, secs, use, _use_en, note):
    tz, _, steps, _ = TECH[t]
    title = f"{tz}｜{use}｜{name} · FeelFul LV.{lv}"
    rnd = "" if t == "energy" else f"，共 {rounds} 輪"
    lines = [
        f"🫁 等一下要做：{steps}{rnd}（約 {secs} 秒）",
        "",
        f"{use}，跟著小章魚 Awaluz7 一起呼吸。吸氣、吐氣都看畫面，不用數。",
    ]
    if note == "eyes":
        lines.append("吸氣閉眼、吐氣張眼。")
    if note == "energy":
        lines += ["", ENERGY_ZH]
    lines += ["", f"👉 訂閱 FeelFul，每天一關：{SUB}",
              "留言告訴我：做完壓力從 __ 降到 __？（1–10）", "", SAFE_ZH, "",
              "#呼吸練習 #放鬆 #FeelFul #CalmQuest #shorts"]
    return title, "\n".join(lines)


def en(lv, _zh, name, t, rounds, secs, _use, use, note):
    _, te, _, steps = TECH[t]
    title = f"{te} – {use} | {name} · FeelFul LV.{lv}"
    rnd = "" if t == "energy" else f" · {rounds} rounds"
    lines = [
        f"🫁 What we'll do: {steps}{rnd} (~{secs} sec)",
        "",
        f"{use} — breathe along with Awaluz7 the little octopus. Just follow the screen, no counting needed.",
    ]
    if note == "eyes":
        lines.append("Close your eyes as you inhale, open them as you exhale.")
    if note == "energy":
        lines += ["", ENERGY_EN]
    lines += ["", f"👉 Subscribe to FeelFul for a new level every day: {SUB}",
              "Tell me in the comments: your stress level went from __ to __? (1–10)", "", SAFE_EN, "",
              "#breathingexercise #calm #FeelFul #CalmQuest #shorts"]
    return title, "\n".join(lines)


def es(lv, _zh, _en, t, rounds, secs, _use, _use_en, note):
    tname, steps = TECH_ES[t]
    name, use = LEVELS_ES[lv]
    title = f"{tname} – {use} | {name} · FeelFul LV.{lv}"
    rnd = "" if t == "energy" else f" · {rounds} rondas"
    lines = [
        f"🫁 Lo que haremos: {steps}{rnd} (~{secs} s)",
        "",
        f"{use}: respira junto a Awaluz7, el pequeño pulpo. Solo sigue la pantalla, no necesitas contar.",
    ]
    if note == "eyes":
        lines.append("Cierra los ojos al inhalar y ábrelos al exhalar.")
    if note == "energy":
        lines += ["", ENERGY_ES]
    lines += ["", f"👉 Suscríbete a FeelFul, un nivel nuevo cada día: {SUB}",
              "Cuéntame en los comentarios: ¿tu estrés bajó de __ a __? (1–10)", "", SAFE_ES, "",
              "#respiracion #calma #FeelFul #CalmQuest #shorts"]
    return title, "\n".join(lines)


def main():
    out = ["# FeelFul YouTube 標題＋說明（自動產生，改內容請改 scripts/youtube_meta.py）", ""]
    for row in LEVELS:
        lv, note = row[0], row[-1]
        out.append(f"## LV.{lv} {row[1]} / {row[2]}" + ("　⚠ " + note if note not in ("", "eyes", "energy") else ""))
        for lang, fn in (("中文版", zh), ("EN", en), ("ES", es)):
            title, desc = fn(*row)
            warn = f"　⚠ 標題 {len(title)} 字，超過 100 上限" if len(title) > 100 else ""
            out += [f"### {lang}{warn}", "**標題**", "```", title, "```", "**說明**", "```", desc, "```", ""]
    p = Path(__file__).resolve().parent.parent / "FeelFul-YouTube標題說明.md"
    p.write_text("\n".join(out), encoding="utf-8")
    print(p, len(LEVELS) * 3, "支")


if __name__ == "__main__":
    main()
