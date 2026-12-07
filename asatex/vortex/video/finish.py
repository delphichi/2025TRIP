# 收尾：逐格→mp4（9:16）、三語 SRT（從 tl_0N.json）、YouTube 標題說明。用法：python3 finish.py 01..06（不給＝全部）
import json, os, subprocess, sys
A = "/Volumes/Crucial X6/claudecode/2025TRIP"; H = f"{A}/asatex/vortex/video"; OUT = f"{A}/完成檔/vortex"
ts = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
T = {  # 標題規則：困擾問句＋用途呼吸＋呼吸法｜情境 emoji 挑戰 · FeelFul（企劃-六款呼吸面板.md）
 "01": ("腦袋停不下來？想太多 放鬆呼吸 吸4吐6｜旋風呼吸艙 🌀 能甩掉幾個念頭？· FeelFul", "Can't Stop Overthinking? 4-6 Breathing to Relax | Vortex Breathing Pod 🌀 · FeelFul", "¿No paras de pensar? Respiración 4-6 para relajarte | Cápsula remolino 🌀 · FeelFul",
        "吸氣，漩渦收緊，念頭轉回核心；吐氣，漩渦鬆開，把一個念頭甩出畫面。6 口氣，6 個念頭：待辦、帳單、沒回的訊息、那句話、睡不著、明天的會。", "Breathe in, the vortex tightens; breathe out, fling one thought away. 6 breaths, 6 thoughts.", "#想太多 #放鬆呼吸 #呼吸練習"),
 "02": ("睡前還在想明天的事？睡前呼吸 4-4-8｜呼吸漏斗 ⏳ 能把 5 件事都放下嗎？· FeelFul", "Still Thinking About Tomorrow? 4-4-8 Sleep Breathing | Breath Funnel ⏳ · FeelFul", "¿Piensas en mañana antes de dormir? Respiración 4-4-8 para dormir | Embudo ⏳ · FeelFul",
        "吸 4 秒，把一件雜事倒進漏斗；輕輕停 4 秒（不用憋氣，舒服就好）；吐 8 秒，讓它慢慢漏下去。5 口氣，清單上 5 件事一件件變成「已放下」。", "In 4, a gentle pause 4 (no need to strain), out 8. Five breaths, five things let go.", "#睡前呼吸 #助眠 #呼吸練習"),
 "03": ("一整天都很緊繃？放鬆呼吸 5-5 共振｜呼吸光譜環 🌈 能跟完一整分鐘嗎？· FeelFul", "Tense All Day? 5-5 Coherent Breathing to Relax | Spectrum Ring 🌈 · FeelFul", "¿Tenso todo el día? Respiración coherente 5-5 | Anillo de luz 🌈 · FeelFul",
        "共振呼吸：吸 5 秒，光束聚到章魚身上；吐 5 秒，光譜往外一圈圈放出去。一分鐘 6 口，下方清單從起床一路勾到「現在」。", "Coherent breathing: 5 in, 5 out, 6 breaths a minute. Follow the light for one full minute.", "#共振呼吸 #放鬆呼吸 #呼吸練習"),
 "04": ("今天過得很糟？感恩呼吸 吸4吐6｜感謝星圖 ✨ 能點亮幾顆星？· FeelFul", "Rough Day? 4-6 Gratitude Breathing | Thanks Map with a Tiny Octopus ✨ · FeelFul", "¿Un mal día? Respiración 4-6 de gratitud | Mapa de estrellas ✨ · FeelFul",
        "吸氣，想起一個人；吐氣，在心裡說謝謝，那顆星變成金色。媽媽、老朋友、第一個老師、幫你開門的人、以前的同事，最後一顆是今天的自己。", "Breathe in, think of someone; breathe out, silently thank them, and their star turns gold. The last star is you.", "#感恩 #感恩呼吸 #呼吸練習"),
 "05": ("家裡氣氛很僵？親子呼吸 吸4吐6｜一口氣傳給家人 🐙 能傳到最小的嗎？· FeelFul", "Tense at Home? 4-6 Family Breathing | Pass a Breath to Each Family Member 🐙 · FeelFul", "¿Tensión en casa? Respiración 4-6 en familia | Pasa una respiración 🐙 · FeelFul",
        "吸氣，替家人存一口；吐氣，橘色光點沿著虛線飛過去。Calmar、Sereno、Aire，最後傳到最小的小扇貝。可以和家人一起跟著做。", "Breathe in, save a breath; breathe out, pass it along: Calmar, Sereno, Aire, and little Scallop. Try it together as a family.", "#親子呼吸 #家庭 #呼吸練習"),
 "06": ("總說沒時間練呼吸？每日放鬆呼吸 吸4吐6｜呼吸技能庫 📈 今天能存到第幾口？· FeelFul", "No Time to Breathe? 1-Minute 4-6 Daily Breathing | Breath Skills Counter 📈 · FeelFul", "¿Sin tiempo para respirar? Respiración diaria 4-6 | Contador de respiraciones 📈 · FeelFul",
        "每天存一口：吸 4 秒載入，吐 6 秒存進去，計數器加一。今天存滿 6 口，徽章亮起。（畫面數字是示意計數）", "Save one breath a day: in 4, out 6, counter +1. Fill today's 6 and the badge lights up.", "#每日呼吸 #放鬆呼吸 #呼吸練習"),
}
for k in (sys.argv[1:] or ["01", "02", "03", "04", "05", "06"]):
    TL = json.load(open(f"{H}/tl_{k}.json")); D = f"{OUT}/{k}-{TL['name']}"; os.makedirs(D, exist_ok=True)
    zh, en, es, dz, de, tag = T[k]
    for x in (zh, en, es): assert len(x) <= 100, (k, len(x), x)
    for lang, key in (("zh-Hant", "zh"), ("en", "en"), ("es", "es")):
        open(f"{D}/字幕-{lang}.srt", "w").write("\n".join(f"{i}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c[key]}\n" for i, c in enumerate(TL["caps"], 1)))
    end = [c for c in TL["caps"] if c["kind"] == "end2"][0]
    open(f"{D}/YouTube標題說明.md", "w").write(f"""# YouTube 標題說明 — {TL['name']}（9:16 Shorts，{TL['total']:.0f} 秒）

## 中文標題
{zh}

## 說明（中文）
{dz}
{end['zh']} 👇
給自己一分鐘，好好呼吸。

{tag} #FeelFul #Shorts

## 英文標題
{en}

## 英文說明
{de}
{end['en']} 👇
Give yourself a minute. Breathe well.

## 西文標題
{es}

## 西文留言題
{end['es']}
""")
    name = f"{D}/{TL['name']}-中文-v1.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{H}/frames_{k}/f%05d.jpg", "-i", f"{H}/_music_{k}.wav", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
      "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", name], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", name, "-vf", "scale=720:-2", "-c:v", "libx264", "-crf", "27", "-preset", "fast", "-c:a", "aac", "-b:a", "128k", f"{D}/{TL['name']}-手機預覽.mp4"], check=True)
    print("→", name)
