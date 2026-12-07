"""書情對談：從程式時間軸出三語 SRT（zh-TW 用 lines.json 的 sub；en/es 用 subs_en_es.json）。
用法：python3 make_reading_srt.py NN timeline.json 輸出前綴   → 前綴-zh-TW.srt / -en.srt / -es.srt"""
import json, sys
AD = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex/ad"
nn, tl, pre = sys.argv[1:4]
L = json.load(open(tl))["lines"]
D = json.loads(open(f"{AD}/src/reading{nn}Durs.ts").read().split("= ", 1)[1].rstrip().rstrip(";"))
rows = json.load(open(f"{AD}/public/feelful/reading{nn}/lines.json", encoding="utf-8"))
T = json.load(open(f"{AD}/public/feelful/reading{nn}/subs_en_es.json", encoding="utf-8"))
NAME = {"雨婷": {"zh-TW": "雨婷", "en": "Yuting", "es": "Yuting"}, "阿健": {"zh-TW": "阿健", "en": "Jian", "es": "Jian"}}
ts = lambda x: f"{int(x//3600):02d}:{int(x%3600//60):02d}:{int(x%60):02d},{int(round((x%1)*1000)):03d}".replace(",1000", ",999")
miss = [r["id"] for r in rows if r["id"] not in T]
assert not miss, f"缺翻譯：{miss}"
for li, lang in enumerate(["zh-TW", "en", "es"]):
    out = []
    for k, r in enumerate(rows, 1):
        a = L[r["id"]]; b = a + D[r["id"]] + 0.3
        txt = r["sub"] if lang == "zh-TW" else T[r["id"]][li - 1]
        who = NAME.get(r["who"], {}).get(lang)
        out.append(f"{k}\n{ts(a)} --> {ts(b)}\n{(who + '：' if lang == 'zh-TW' else who + ': ') if who else ''}{txt}\n")
    open(f"{pre}-{lang}.srt", "w", encoding="utf-8").write("\n".join(out))
    print(lang, len(out), "條")
