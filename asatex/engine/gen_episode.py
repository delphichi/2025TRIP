"""FeelFul 遊戲化呼吸「腳本產生器」（2026-10-26，從《毒花危機》反推）
用法：python3 gen_episode.py episodes/ep02-拉弓.json
輸出到 episodes/<id>/：
  1-故事大綱.md   2-lines.py（台詞時間表，可直接給 vo.py／captions.py／anim 用）   3-拍攝表.md
  4-介面音效表.md   5-角色素材表.md   6-品質檢查.md
固定核心（呼吸語法、四關骨架、三高點、冷卻、存檔、命名規則）寫死在這裡；每集只改 json 的可替換欄位。
產生的台詞是「可用的初稿」：骨架句子由欄位組合，笑點和反轉台詞要人（或 Claude）再潤一次。
"""
import json, os, sys

# ── 吸氣動作庫（可替換模組「本集機制」）：吸／停／吐／冷卻 的動詞與介面字 ──
ACTIONS = {
    "光球":  dict(inn=("蓄力", "CHARGE"), hold=("鎖定", "FOCUS"), out=("釋放", "RELEASE"), cool=("休息", "COOLDOWN"), key=("L2 長按", "放開不動", "R2 慢慢放")),
    "拉弓":  dict(inn=("拉弓", "DRAW"), hold=("瞄準", "AIM"), out=("放箭", "RELEASE"), cool=("看結果", "REVIEW"), key=("L2 拉弓", "穩住準星", "R2 放箭")),
    "星塵":  dict(inn=("收集星塵", "COLLECT"), hold=("裝滿容器", "FILL"), out=("轉成技能", "CONVERT"), cool=("整理", "SORT"), key=("L2 吸引", "穩住", "R2 轉換")),
    "護盾":  dict(inn=("展開護盾", "SHIELD UP"), hold=("穩住", "HOLD"), out=("覆蓋隊友", "COVER"), cool=("休息", "COOLDOWN"), key=("L2 展開", "穩住", "R2 覆蓋")),
    "零件":  dict(inn=("吸引零件", "ASSEMBLE"), hold=("對齊", "ALIGN"), out=("卡入定位", "LOCK IN"), cool=("檢查結構", "CHECK"), key=("L2 吸引", "對齊", "R2 卡入")),
    "掃描":  dict(inn=("展開掃描", "SCAN"), hold=("鎖定線索", "LOCK"), out=("標記目標", "MARK"), cool=("看線索", "REVIEW"), key=("L2 掃描", "鎖定", "R2 標記")),
    "發條":  dict(inn=("上緊發條", "WIND UP"), hold=("卡榫", "CLICK"), out=("機關啟動", "START"), cool=("聽齒輪轉", "IDLE"), key=("L2 上緊", "卡住", "R2 放手")),
    "風帆":  dict(inn=("張開風帆", "SAIL UP"), hold=("選方向", "STEER"), out=("順風前進", "GO"), cool=("看地圖", "MAP"), key=("L2 張帆", "轉舵", "R2 前進")),
    "彈簧":  dict(inn=("壓縮彈簧", "COMPRESS"), hold=("蓄勢", "READY"), out=("跳過障礙", "JUMP"), cool=("落地休息", "LAND"), key=("L2 壓下", "穩住", "R2 起跳")),
    "線索":  dict(inn=("牽引線索", "PULL"), hold=("交會", "MEET"), out=("連成路徑", "LINK"), cool=("看全貌", "OVERVIEW"), key=("L2 牽引", "對準", "R2 連線")),
    "水滴":  dict(inn=("聚集水滴", "GATHER"), hold=("水滴飽滿", "FULL"), out=("滋養植物", "GROW"), cool=("看它長大", "WATCH"), key=("L2 聚集", "穩住", "R2 落下")),
    "彈弓":  dict(inn=("拉開彈弓", "STRETCH"), hold=("看角度", "ANGLE"), out=("發射", "FIRE"), cool=("修正", "ADJUST"), key=("L2 拉開", "瞄準", "R2 發射")),
    "帷幕":  dict(inn=("拉開帷幕", "OPEN"), hold=("新區域浮現", "REVEAL"), out=("踏進新場景", "ENTER"), cool=("看看四周", "EXPLORE"), key=("L2 拉開", "看清楚", "R2 前進")),
}
DIG = {1: "一", 2: "二", 3: "三", 4: "四", 5: "五", 6: "六", 7: "七", 8: "八"}

# ── 固定骨架（4 分鐘版）：每一格＝(開始秒, 區塊, 鏡頭, 事件)；呼吸輪次固定在這四個時間 ──
LONG = dict(T_END=251.0, ROUNDS=[55.0, 78.0, 124.0, 165.0], SECTIONS=[("L1", 0, 45), ("L2", 45, 60), ("L3", 105, 60), ("L4", 165, 86)])
SHORT = dict(T_END=60.0, ROUNDS=[30.0], SECTIONS=[("S", 0, 60)])
MID = dict(T_END=125.0, ROUNDS=[40.0, 70.0], SECTIONS=[("A", 0, 60), ("B", 60, 65)])


def build(ep):
    A = ACTIONS[ep["mechanic"]]; ph = ep.get("breath", [4, 2, 6]); fmt = {"60": SHORT, "120": MID, "240": LONG}[str(ep.get("length", 240))]
    mate, hero, tool, skill, src = ep.get("mate", "小鴨"), ep.get("hero", "Awaluz7"), ep["tool"], ep["skill"], ep["energy_source"]
    L = []

    def line(i, spk, t, zh, en="", es="", tts=None): L.append((i, spk, t, zh, en or ep.get("en", {}).get(i, ""), es or ep.get("es", {}).get(i, ""), tts))

    # 每輪口令：第 1 輪完整句、之後縮短；停住之後立刻吐氣（技能名併進吐氣口令）
    def rounds():
        for r, a in enumerate(fmt["ROUNDS"]):
            first = r == 0; last = r == len(fmt["ROUNDS"]) - 1
            line(f"c{r+1}1", "awa", a, f"吸氣，{A['inn'][0]}！" if first else ("最後一輪，吸氣！" if last and r else "再一次，吸氣！"))
            line(f"c{r+1}2", "awa", a + ph[0], f"停住，{A['hold'][0]}" if first else A["hold"][0])
            out = f"{skill}！慢慢吐氣" if r == len(fmt["ROUNDS"]) - 2 or len(fmt["ROUNDS"]) == 1 else ("慢慢吐氣，" + A["out"][0] if first else "吐氣，" + A["out"][0])
            line(f"c{r+1}3", "awa", a + ph[0] + ph[1], out)

    if fmt is LONG:
        line("d01", "duck", 6.3, ep["l1_find"]); line("d02", "duck", 9.2, ep["l1_try"])
        line("s01", "sys", 15.3, f"WARNING！STATUS {ep['status']}！", tts=f"Warning! Status {ep['status'].lower()}!")
        line("d03", "duck", 19.3, ep["l1_react"]); line("d04", "duck", 23.3, "控制器失靈……請求支援！")
        line("a01", "awa", 31.2, ep.get("l1_hero", "收到！先別重開機，我來處理！"))
        line("s02", "sys", 35.0, f"NEW QUEST：{ep['quest_ui']}", tts="New quest!")
        line("a02", "awa", 36.0, f"附近有{src}……切換{A['inn'][0]}模式！")
        line("s03", "sys", 39.5, f"{A['inn'][1]} MODE UNLOCKED", tts=f"{A['inn'][1].title()} mode unlocked.")
        line("a03", "awa", 45.4, f"{tool}需要能量！{A['key'][0]}！"); line("a04", "awa", 50.6, f"看著{tool}，跟上節奏！準備——")
        line("s04", "sys", 67.3, f"{A['inn'][1]} SUCCESSFUL", tts=f"{A['inn'][1].title()} successful.")
        line("a05", "awa", 72.2, ep["twist_line"]); line("d05", "duck", 75.2, ep.get("twist_mate", "那邊！還有一組！"))
        line("s05", "sys", 90.3, "ENERGY 100%！", tts="Energy, one hundred percent!")
        line("a06", "awa", 95.2, f"滿格！{tool}已就緒！"); line("d06", "duck", 100.2, ep["l2_joke"])
        line("s06", "sys", 105.6, "TARGET SCAN…", tts="Target scan."); line("a07", "awa", 112.2, ep["l3_problem"])
        line("d07", "duck", 118.0, ep.get("l3_joke", "你慢慢來！我現在也跑不了！"))
        line("a08", "awa", 120.8, "啟動子彈時間！"); line("s07", "sys", 122.8, "BULLET TIME", tts="Bullet time.")
        line("d08", "duck", 144.5, ep["l3_progress"]); line("a09", "awa", 150.5, "還差最後一段，再一輪！")
        line("s08", "sys", 177.3, f"{ep['done_ui']}！100%", tts=f"{ep['done_ui'].title()}!")
        line("d09", "duck", 182.4, "等等！我好像可以動了！"); line("d10", "duck", 189.0, ep["revive_line"])
        line("a10", "awa", 196.2, "隊友狀態正常！任務完成！"); line("s09", "sys", 199.5, f"ACHIEVEMENT UNLOCKED：{ep['achievement']}", tts="Achievement unlocked!")
        line("d11", "duck", 201.0, ep["lesson_line"])
        line("d12", "duck", 206.0, "下一關呢？現在立刻出發？"); line("a11", "awa", 209.0, f"{A['cool'][0]}的時間。先休息，不用一直按按鈕。")
        line("d13", "duck", 213.6, "所以現在可以什麼都不做？"); line("a12", "awa", 216.0, "正確。讓系統自然恢復。")
        line("s10", "sys", 226.0, "CHECKPOINT SAVED！", tts="Checkpoint saved!"); line("d14", "duck", 227.8, "這次任務，我給自己五顆星！"); line("a13", "awa", 231.2, "下一局見，玩家！")
        line("d15", "duck", 240.8, ep["egg_1"]); line("s11", "sys", 243.4, "SECRET QUEST DETECTED！", tts="Secret quest detected!")
        line("a14", "awa", 245.0, ep["egg_2"]); line("d16", "duck", 248.3, ep["egg_3"])
    else:
        line("d01", "duck", 1.0, ep["l1_try"]); line("s01", "sys", 4.0, f"WARNING！STATUS {ep['status']}！", tts=f"Warning! Status {ep['status'].lower()}!")
        line("a01", "awa", 8.0, ep.get("l1_hero", "收到！我來處理！")); line("a03", "awa", 20.0, f"{tool}需要能量！{A['key'][0]}！")
        line("s08", "sys", fmt["ROUNDS"][-1] + sum(ph) + 1, f"{ep['done_ui']}！", tts=f"{ep['done_ui'].title()}!")
        line("d10", "duck", fmt["T_END"] - 9, ep["revive_line"]); line("a13", "awa", fmt["T_END"] - 4.5, "完整冒險看相關影片！")
    rounds()
    L.sort(key=lambda x: x[2])
    return A, ph, fmt, L


def write(ep, A, ph, fmt, L, out):
    os.makedirs(out, exist_ok=True)
    W = lambda name, s: open(os.path.join(out, name), "w", encoding="utf-8").write(s)
    # 1 故事大綱
    W("1-故事大綱.md", f"""# {ep['title']}（{ep['id']}）
- 支線：{ep['branch']}｜場景：{ep['scene']}｜長度：{ep.get('length', 240)} 秒｜呼吸 {'-'.join(map(str, ph))} × {len(fmt['ROUNDS'])} 輪
- 任務：{ep['quest']}｜隊友出包：{ep['mistake']}｜異常狀態（虛構）：{ep['status']}
- 能量來源：{ep['energy_source']}｜技能道具：{ep['tool']}｜技能名：{ep['skill']}
- ★本集機制：{ep['mechanic']}（吸＝{A['inn'][0]}、停＝{A['hold'][0]}、吐＝{A['out'][0]}、冷卻＝{A['cool'][0]}）
- ★本集反轉：{ep['twist']}
- 復活：{ep['revive']}｜冷卻地點：{ep['cooldown_place']}｜彩蛋：{ep['egg']}
- 三高點：①{ep['mistake']} ②{ep['skill']} 發動 ③{ep['revive']}
""")
    # 2 台詞時間表
    body = "\n".join(f" ({i!r}, {s!r}, {t}, {z!r}, {e!r}, {es!r}, {tts!r})," for (i, s, t, z, e, es, tts) in L)
    W("2-lines.py", f'''"""{ep['title']}：唯一時間表（由 engine/gen_episode.py 產生；改台詞直接改這裡）。格式同 duck-flower/film/lines.py"""
import math
T_END = {fmt['T_END']}
PH = {tuple(ph)}
ROUNDS = {fmt['ROUNDS']}
SECTIONS = {fmt['SECTIONS']}
L = [
{body}
]
DIGIT_ZH = {DIG!r}


def digits(meta):
    out = []
    for r, a in enumerate(ROUNDS):
        for k, (name, d) in enumerate(zip(("in", "hold", "out"), PH)):
            if name == "hold": continue
            s = a + sum(PH[:k]); cid = f"c{{r + 1}}{{k + 1}}"
            end = s + meta.get(cid, {{}}).get("dur", 1.5) + 0.05
            for sec in range(max(1, math.ceil(end - s)), d): out.append((s + sec, d - sec))
    return out
''')
    # 3 拍攝表（骨架：呼吸段運鏡固定，劇情段景別照節奏規則）
    rows = []
    for (i, s, t, z, *_r) in L:
        cam = "吸：慢推／停：固定／吐：慢拉" if i.startswith("c") else ("近（反應）" if s == "duck" else "中（動作）" if s == "awa" else "特（介面）")
        rows.append(f"| {t:6.1f} | {i} | {cam} | {'—' if s == 'sys' else ('小鴨' if s == 'duck' else 'Awaluz7')} | {z} |")
    W("3-拍攝表.md", "# 拍攝表骨架（再照 duck-flower/逐鏡頭拍攝表 補動作、轉場）\n\n規則：劇情段 3–6 秒換景別；呼吸段不硬切；冷卻區遠景固定、無介面；三高點前鏡頭要穩。\n\n| 秒 | id | 鏡頭 | 角色 | 台詞／系統 |\n|---|---|---|---|---|\n" + "\n".join(rows) + "\n")
    # 4 介面音效表
    W("4-介面音效表.md", f"""# 介面與音效
| 事件 | 介面 | 音效 |
|---|---|---|
| 吸（{A['inn'][0]}） | {A['inn'][1]}、倒數圈、{A['key'][0]}、能量條上升 | 上升能量音 |
| 停（{A['hold'][0]}） | {A['hold'][1]}、準星／目標穩定 | 環境音降低、鎖定「喀」 |
| 吐（{A['out'][0]}） | {A['out'][1]}、{A['key'][2]}、{ep['tool']}移動 | 下行晶亮音、技能 {ep['skill']} 發射 |
| 冷卻（{A['cool'][0]}） | {A['cool'][1]} 出現後淡出，之後無介面 | 柔和長音＋環境聲 |
| 異常 | STATUS: {ep['status']}／TEAMMATE DOWN | 低沉警報、失真 |
| 完成 | {ep['done_ui']}、ACHIEVEMENT: {ep['achievement']}、CHECKPOINT SAVED | 成就音、存檔音 |
""")
    # 5 角色素材表
    W("5-角色素材表.md", f"""# 角色與素材（程式畫，不用生圖）
- ★Awaluz7＝固定 IP（10/26 定案）：直接用 `品牌/角色標準/awaluz7.js` → awaluz7({{state,pose,x,y,s,f,fill,flip}})；表情 in/hold/out/rest/happy/shock、姿勢 idle/crouch/stretch/push/sit/jump/wave、補間 aw7Tween／aw7PoseAt。不准重畫
- 呼吸對姿勢建議：吸＝crouch→stretch（蓄力）、停＝維持、吐＝push（釋放）、冷卻＝sit
- 小鴨（Microduck 造型）＝ duck()（happy/dizzy/down/half/recover/sneak/frozen；stretch 伸脖子）
- 本集要新畫：{ep['scene']} 背景、{ep['energy_source']}、{ep['tool']}、異常效果（{ep['status']}）、彩蛋道具
- 介面元件沿用：level／sys／dialog／bar／cue（倒數圈）／pill／quest
""")
    # 6 品質檢查
    W("6-品質檢查.md", open(os.path.join(os.path.dirname(__file__), "..", "FeelFul-遊戲呼吸腳本模板.md"), encoding="utf-8").read().split("## 六、交件前品質檢查")[-1].strip() + "\n")


if __name__ == "__main__":
    ep = json.load(open(sys.argv[1], encoding="utf-8"))
    A, ph, fmt, L = build(ep)
    out = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), ep["id"])
    write(ep, A, ph, fmt, L, out)
    print("ok →", out, f"{len(L)} 句", f"{len(fmt['ROUNDS'])} 輪")
