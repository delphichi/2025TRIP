"""產生 src/Reading05.tsx 的 SCRIPT（台詞來自 lines.json 的 sub；鏡頭／字卡記號寫在 BEFORE／AFTER）。改稿：重跑 gen_reading_vo.py → 再跑這支。"""
import json
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex/ad"
rows = json.load(open(f"{A}/public/feelful/reading05/lines.json", encoding="utf-8"))
SPK = {"雨婷": "A", "阿健": "B", "旁白": "N"}
BEFORE = {
    "n01": 'P(0, "lampOn"), P(2.0, "title")',
    "b01": 'P(0.6, "c1")',
    "b02": 'M("A1")',
    "a06": 'P(0.4, "c2"), M("q1")',
    "a07": 'P(0.6, "q1off")',
    "a11": 'M("q3")',
    "b09": 'P(0.4, "c3")',
    "a18": 'P(0.4, "c4")',
    "a23": 'M("bk1"), P(2.8), M("bk1off")',
    "b19": 'P(0.4, "c5")',
    "b23": 'P(0.4, "c7")',
    "b28": 'P(0.4, "c8")',
    "a45": 'M("A4")',
    "a53": 'P(0.6, "rule"), P(4.4), M("ruleOff"), M("map"), P(7.5), M("mapOff"), P(0.4)',
}
AFTER = {
    "n02": 'P(0.8, "titleOff")',
    "n03": 'M("sigh"), P(6.0, "sighEnd"), P(0.4)',
    "a05": 'P(1.6, "freeze"), M("A1off")',
    "a10": 'P(3.0)',
    "a11": 'P(0.8, "q3off")',
    "a12": 'M("vY"), P(2.6), M("vYoff")',
    "a14": 'M("q4"), P(4.2), M("q4off")',
    "a15": 'M("A2"), P(1.2)',
    "a16": 'M("A2off"), M("vD"), P(2.6), M("vDoff")',
    "a19": 'P(1.6)',
    "a20": 'M("q6"), P(3.0), M("q6off")',
    "a27": 'P(4.6), M("vG"), P(2.8), M("vGoff")',
    "b19": 'M("A3"), P(1.4)',
    "a28": 'M("A3off"), M("bk2"), P(2.8), M("bk2off")',
    "a32": 'P(1.0)',
    "a33": 'M("idiom"), P(4.0), M("idiomOff")',
    "a34": 'P(0.4, "c6"), M("octoIn"), P(0.8, "inhale")',
    "a35": 'UNTIL("inhale", 4), M("exhale")',
    "a36": 'UNTIL("exhale", 6), M("breathEnd"), P(1.0, "octoOut"), P(0.4)',
    "a37": 'P(1.0)',
    "a42": 'P(2.0)',
    "a43": 'M("hw"), P(5.0), M("hwOff")',
    "a44": 'M("q7"), P(3.2), M("q7off")',
    "b29": 'P(1.0), M("A4off")',
    "a51": 'P(0.3, "lampOff"), P(2.0)',
    "a52": 'P(0.6)',
    "a54": 'M("next"), P(4.6), M("nextOff"), P(0.4, "end"), P(6.0)',
}
out, seg = [], None
for r in rows:
    if r["seg"] != seg:
        seg = r["seg"]; out.append(f"  // {seg}")
    if r["id"] in BEFORE: out.append(f"  {BEFORE[r['id']]},")
    out.append(f'  L("{r["id"]}", "{SPK[r["who"]]}", {json.dumps(r["sub"], ensure_ascii=False)}),')
    if r["id"] in AFTER: out.append(f"  {AFTER[r['id']]},")
src = open(f"{A}/src/Reading05.tsx", encoding="utf-8").read()
s, e = src.index("// <SCRIPT>") + len("// <SCRIPT>\n"), src.index("  // </SCRIPT>")
open(f"{A}/src/Reading05.tsx", "w", encoding="utf-8").write(src[:s] + "\n".join(out) + "\n" + src[e:])
print("SCRIPT", len(rows), "句")
