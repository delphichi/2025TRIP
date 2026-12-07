#!/usr/bin/env python3
"""分鏡表.md → 分鏡表.html（Artifact 用的自含頁面）。md 是正本，改 md 後重跑這支。

    python3 asatex/nochebuena/build_page.py
"""
import html, re
from pathlib import Path

HERE = Path(__file__).resolve().parent
MD = (HERE / "分鏡表.md").read_text(encoding="utf-8")
OUT = HERE / "分鏡表.html"

ACT_TONE = {"第一幕": "cold", "第二幕": "dream", "第三幕": "cold", "第四幕": "warm", "第五幕": "night", "第六幕": "dawn"}
MARK = {"🅐": "睡", "🅑": "抱", "🅒": "衣", "🅓": "桌", "🅔": "電", "🅕": "門"}


def esc(s):
    return html.escape(s, quote=False)


def marks(s):
    s = esc(s)
    for k, v in MARK.items():
        s = re.sub(re.escape(k) + r"(\d?)", lambda m, v=v: f'<span class="mk mk-{v}">{v}{m.group(1)}</span>', s)
    return s.replace("**", "")


def table_rows(block):
    rows = [l for l in block.splitlines() if l.startswith("|")]
    out = []
    for l in rows[2:]:
        out.append([c.strip() for c in l.strip().strip("|").split("|")])
    return rows[0].strip().strip("|").split("|"), out


# ── 拆段 ──
parts = re.split(r"^## ", MD, flags=re.M)
head, sections = parts[0], parts[1:]
meta = [l[2:] for l in head.splitlines() if l.startswith("- ")]
title = head.splitlines()[0].lstrip("# ").strip()

acts, other = [], {}
for sec in sections:
    name, body = sec.split("\n", 1)
    name = name.strip()
    if name.startswith("第") and "幕" in name[:3]:
        _, rows = table_rows(body)
        acts.append((name, ACT_TONE.get(name[:3], "cold"), rows))
    else:
        other[name] = body

shots = [(r, tone) for _, tone, rows in acts for r in rows]


def tspan(t):
    a, b = [float(x) for x in t.split("–")]
    return a, b


# ── 時間軸 ──
tl = []
for r, tone in shots:
    a, b = tspan(r[1])
    tl.append(f'<a class="seg t-{tone}" href="#s{r[0]}" style="left:{a / 60 * 100:.3f}%;width:{(b - a) / 60 * 100:.3f}%" title="#{r[0]} {r[1]} 秒"><span>{r[0]}</span></a>')
ticks = "".join(f'<span class="tick" style="left:{s / 60 * 100:.3f}%">{s}</span>' for s in range(0, 61, 10))


# ── 卡片 ──
def card(r, tone):
    n, t, place, who, mood, size, ang, move, pic, line = r
    a, b = tspan(t)
    line_html = ""
    if line and line != "—":
        spk, _, said = line.partition("：")
        if spk in ("字", "字卡"):
            line_html = f'<p class="cap"><b>字卡</b>{marks(said)}</p>'
        else:
            line_html = f'<p class="say"><b>{esc(spk)}</b><q>{marks(said)}</q></p>'
    key = ' key' if "關鍵鏡頭" in pic else ''
    return f'''<article class="shot t-{tone}{key}" id="s{n}">
  <header><span class="no">{n}</span><span class="tc">{t} 秒<em>{b - a:.1f}s</em></span><span class="how">{esc(mood)}</span></header>
  <p class="where"><b>{esc(place)}</b>　{esc(who)}</p>
  <div class="chips"><span><i>景別</i>{marks(size)}</span><span><i>角度</i>{marks(ang)}</span><span><i>運鏡</i>{marks(move)}</span></div>
  <p class="pic">{marks(pic)}</p>
  {line_html}
</article>'''


acts_html = []
for name, tone, rows in acts:
    nm, _, sub = name.partition("｜")
    acts_html.append(f'<section class="act t-{tone}"><h2><span>{esc(nm)}</span>{esc(sub)}</h2><div class="grid">' + "".join(card(r, tone) for r in rows) + "</div></section>")


def md_table(body):
    hdr, rows = table_rows(body)
    th = "".join(f"<th>{esc(h.strip())}</th>" for h in hdr)
    tr = "".join("<tr>" + "".join(f"<td>{marks(c)}</td>" for c in r) + "</tr>" for r in rows)
    return f'<div class="scroll"><table><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>'


comp = other.get("直式構圖原則", "")
notes = "".join(f"<li>{marks(l[2:])}</li>" for l in other.get("拍攝備註", "").splitlines() if l.startswith("- "))
rules_body = other.get("鏡頭語言總規則", "")
rule_parts = rules_body.split("\n\n")
rules_tables = [p for p in rule_parts if p.strip().startswith("|")]
rules_text = [p.strip() for p in rule_parts if p.strip() and not p.strip().startswith("|")]
dist = other.get("景別分布（避免單調）", "")
dist_tbl = md_table(dist.split("\n\n")[0]) if dist else ""
dist_notes = "".join(f"<p>{marks(p.strip())}</p>" for p in dist.split("\n\n")[1:] if p.strip())
todo = "".join(f"<li>{marks(re.sub(r'^\d+\. ', '', l))}</li>" for l in other.get("待決定", "").splitlines() if re.match(r"^\d+\.", l))

page = f'''<title>Este año, todos 分鏡表</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&family=Courier+Prime:wght@400;700&display=swap">
<style>
/* 版面：拍攝用分鏡單。上方 60 秒時間軸（依色調分段、可點），下面依幕排卡片；每幕的色帶就是劇本規定的色調 */
:root{{
  --bg:#f1f0ec;--card:#ffffff;--ink:#1e2124;--mute:#5f6469;--line:#d9d7d0;
  --cold:#3f6f9f;--dream:#9a8550;--warm:#c4782a;--night:#8c3f57;--dawn:#b0894e;
  --sans:"Noto Sans TC",-apple-system,"PingFang TC",sans-serif;--mono:"Courier Prime","Courier New",monospace;
}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#16181b;--card:#1f2226;--ink:#e6e7e8;--mute:#9da3a9;--line:#33373c;--cold:#79a7d6;--dream:#c9b27a;--warm:#e39b55;--night:#d27a96;--dawn:#d5b07a;color-scheme:dark}}}}
:root[data-theme="dark"]{{--bg:#16181b;--card:#1f2226;--ink:#e6e7e8;--mute:#9da3a9;--line:#33373c;--cold:#79a7d6;--dream:#c9b27a;--warm:#e39b55;--night:#d27a96;--dawn:#d5b07a;color-scheme:dark}}
*{{box-sizing:border-box}}
body{{background:var(--bg);color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.65;padding-inline:16px;padding-block:24px 48px}}
.wrap{{max-width:1180px;margin:0 auto;display:grid;gap:22px}}
.t-cold{{--tone:var(--cold)}}.t-dream{{--tone:var(--dream)}}.t-warm{{--tone:var(--warm)}}.t-night{{--tone:var(--night)}}.t-dawn{{--tone:var(--dawn)}}
header.top{{display:grid;gap:6px}}
.slate{{font:700 13px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}}
h1{{margin:0;font-size:clamp(26px,4.5vw,40px);font-weight:900;line-height:1.2;text-wrap:balance}}
.meta{{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px;color:var(--mute);font-size:13.5px}}
.timeline{{position:relative;height:46px;margin-top:6px}}
.bar{{position:absolute;inset:0 0 16px 0;border-radius:6px;overflow:hidden;background:var(--line)}}
.seg{{position:absolute;top:0;bottom:0;background:var(--tone);border-right:1px solid var(--bg);display:grid;place-items:center;text-decoration:none;color:#fff;font:700 11px var(--mono)}}
.seg span{{overflow:hidden}}
.seg:hover,.seg:focus-visible{{filter:brightness(1.15);outline:none}}
.tick{{position:absolute;bottom:0;transform:translateX(-50%);font:12px var(--mono);color:var(--mute)}}
.tick:first-child{{transform:none}}.tick:last-child{{transform:translateX(-100%)}}
.box{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px;display:grid;gap:10px;min-width:0}}
.box h2{{margin:0;font-size:17px}}
.box p{{margin:0;color:var(--mute);font-size:14px}}
.scroll{{overflow-x:auto}}
table{{border-collapse:collapse;width:100%;font-size:13.5px}}
th,td{{text-align:left;padding:6px 10px;border-bottom:1px solid var(--line);vertical-align:top}}
th{{color:var(--mute);font-weight:600;font-size:12.5px;white-space:nowrap}}
.two{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
.act{{display:grid;gap:12px}}
.act h2{{margin:0;font-size:19px;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;padding-left:12px;border-left:6px solid var(--tone)}}
.act h2 span{{font:700 14px var(--mono);color:var(--tone)}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px}}
.shot{{background:var(--card);border:1px solid var(--line);border-top:4px solid var(--tone);border-radius:10px;padding:12px 14px;display:grid;gap:8px;align-content:start;min-width:0;scroll-margin-top:16px}}
.shot.key{{box-shadow:0 0 0 2px var(--tone)}}
.shot header{{display:flex;align-items:baseline;gap:10px}}
.no{{font:700 22px var(--mono);color:var(--tone);min-width:30px}}
.tc{{font:700 13px var(--mono)}}
.tc em{{font-style:normal;color:var(--mute);margin-left:6px;font-weight:400}}
.how{{margin-left:auto;font-size:12px;color:var(--mute);border:1px solid var(--line);border-radius:999px;padding:1px 8px;white-space:nowrap}}
.chips{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}}
.chips > span{{background:var(--bg);border-radius:6px;padding:5px 8px;font-size:13px;line-height:1.4;min-width:0}}
.chips i{{display:block;font-style:normal;font-size:11px;color:var(--mute);letter-spacing:.06em}}
.pic{{margin:0}}
.say,.cap{{margin:0;font-size:14px;padding:8px 10px;border-radius:6px;background:var(--bg);border-left:3px solid var(--tone)}}
.say b,.cap b{{display:block;font-size:11.5px;color:var(--mute);font-weight:600}}
.say q{{font-family:var(--mono);font-style:italic}}
.cap{{font-family:var(--mono)}}
.snd{{margin:0;font-size:13px;color:var(--mute)}}
.where{{margin:0;font-size:13.5px;color:var(--mute)}}.where b{{color:var(--ink)}}
.how{{white-space:normal!important;text-align:right}}
.pilot h2 small{{display:block;font-weight:400;font-size:12.5px;color:var(--mute)}}
.pv{{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:18px;align-items:start}}
.pv video{{width:100%;max-width:100%;aspect-ratio:9/16;border-radius:10px;background:#000}}
@media (max-width:720px){{.pv{{grid-template-columns:1fr}}.pv video{{max-width:360px;margin:0 auto}}}}
ul.notes{{margin:0;padding-left:18px;display:grid;gap:4px;font-size:14px;color:var(--mute)}}
.snd i{{font-style:normal;margin-right:6px;font-weight:600}}
.mk{{display:inline-block;font:700 11px var(--sans);padding:0 6px;border-radius:999px;margin-left:3px;color:var(--card);background:var(--ink);vertical-align:1px}}
.mk-電{{background:var(--warm)}}.mk-門{{background:var(--dream)}}.mk-抱{{background:var(--night)}}.mk-睡{{background:var(--cold)}}.mk-衣{{background:var(--warm)}}.mk-桌{{background:var(--dream)}}
ol.todo{{margin:0;padding-left:20px;display:grid;gap:4px;font-size:14.5px}}
a:focus-visible{{outline:2px solid var(--ink);outline-offset:2px}}
@media (max-width:720px){{.two{{grid-template-columns:1fr}}.grid{{grid-template-columns:1fr}}.seg span{{display:none}}}}
</style>
<div class="wrap">
  <header class="top">
    <span class="slate">ASATEX · Nochebuena · 60 s · 9:16 · 分鏡表 v5 · {len(shots)} 格</span>
    <h1>{esc(title.split("《")[1].split("》")[0]) if "《" in title else esc(title)}</h1>
    <ul class="meta">{"".join(f"<li>{marks(m)}</li>" for m in meta)}</ul>
    <nav class="timeline" aria-label="60 秒時間軸，點一格跳到該分鏡"><div class="bar">{"".join(tl)}</div>{ticks}</nav>
  </header>
  {'<section class="box pilot"><h2>完整 60 秒・公仔預覽版<small>17 格・程式 3D 模型屋＋真實商品照插入・全程免費製作・用來決定要不要花錢做寫實 3D</small></h2><div class="pv"><video src="noche60.mp4" controls playsinline preload="metadata"></video><ul class="notes"><li>配音：Fish Audio 免費模型（西文），爸爸兩句、兒子三句、三人一起喊「¡Estamos todos!」、旁白兩句。</li><li>配樂與音效全部程式合成：前 30 秒只有環境音，第 30 秒換上睡衣時配樂才第一次完整進來；午夜鐘聲、露台蟲鳴。</li><li>真實商品照：口袋刺繡拉遠開場、夢裡沒拆的淺藍睡衣、兒子的布料特寫、領口／袖口／花朵細節圓圖、結尾花朵大特寫。</li><li>片尾：Asatex 字樣＋「Asatex te acompaña en todos tus momentos.」＋四色，不放聖誕字眼，平常也能用。</li></ul></div></section>' if (HERE / "noche60.mp4").exists() else ""}
  {'<section class="box pilot"><h2>開場 10 秒試片<small>第 1–4 格・程式 3D 模型屋風格・免費製作</small></h2><div class="pv"><video src="noche10.mp4" controls playsinline preload="metadata"></video><ul class="notes"><li>v4：第 1 格改成一顆連續拉遠：從睡衣口袋花朵刺繡大特寫（真實照片）往後拉出胸口與 Asatex 品牌字卡，交疊淡入 3D 媽媽，繼續拉到她講電話；3D 睡衣使用商品照取樣的真實布紋。</li><li>內容：媽媽穿 #8025 打電話 → 兒子夾著電話打字回覆 → 高角度推近趴桌睡著、失焦 → 字卡 40 años después → 夢裡推開老家的門（滑動變焦）。</li><li>配音：Fish Audio 免費模型（西文），Whisper 聽寫逐字正確。音效、環境音用程式合成。</li><li>台詞比分鏡表預留的長（媽媽 3.1 秒、兒子 4.0 秒），試片把第 1、2 格各延長，聲音跨過剪接點；正式版第一幕約 9 秒。</li></ul></div></section>' if (HERE / "noche10.mp4").exists() else ""}
  <div class="two">
    <section class="box"><h2>直式構圖原則</h2>{md_table(comp) if comp else ""}</section>
    <section class="box"><h2>拍攝備註</h2><ul class="notes">{notes}</ul></section>
  </div>
  {"".join(acts_html)}
  <div class="two">
    <section class="box"><h2>待決定</h2><ol class="todo">{todo}</ol></section>
  </div>
</div>
'''
OUT.write_text(page, encoding="utf-8")
print("✓", OUT, len(shots), "格")
