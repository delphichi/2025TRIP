# 組 kelp_video.html：kelp01.html 的 CSS＋世界（到「主角位置與鏡頭」前）＋ kelp_video_runtime.js
import re
src = open('kelp01.html').read()
css = src[src.index('<style>') + 7: src.index('</style>')]
css += """#card{position:absolute;left:0;top:0;width:1080px;height:1920px;background:radial-gradient(circle at 50% 40%,#2a9a8a,#0f4a48 70%,#062a2a);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;opacity:0}
#card .cn{font:900 88px 'PingFang TC';margin-top:30px;letter-spacing:4px}#card .ca{font:700 40px 'PingFang TC';margin-top:14px;opacity:.9}#card .cb{font:700 32px 'PingFang TC';margin-top:60px;background:rgba(255,255,255,.15);padding:12px 34px;border-radius:30px}
#panel{transition:none}
"""
mod = src[src.index('<script type="module">') + len('<script type="module">'): src.index('</script></body>')]
world = mod[mod.index('const renderer'): mod.index('// ── 主角位置與鏡頭 ──')]
head = """
// 章魚微型探險・海藻森林 影片頁（A 版：背後追尾＋下方遙控台）：window.setFrame(t)；?lang=en 出英文版。世界＝kelp01.html 原樣照抄（build_kelp_video.py 組裝）。
import * as THREE from '../park/vendor/three.module.js';
const W = 1080, H = 1920, QS = new URLSearchParams(location.search), EN = QS.get('lang') === 'en', SHOT = 0, S = {};
"""
html = f"""<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><title>章魚微型探險 海藻森林 影片</title>
<style>{css}</style></head>
<body>
<svg id="fx" width="1080" height="1920"></svg>
<div id="top"><div><div class="pill" id="lv"></div><div class="small" id="depth"></div></div><div id="pearls"></div><div><div class="pill" id="br"></div></div></div>
<div id="banner"></div>
<div id="cap"><div class="a" id="capa"></div><div class="b" id="capb"></div></div>
<svg id="panel" width="1080" height="760" viewBox="0 0 1080 760"></svg>
<div id="card"></div>
<script src="../品牌/角色標準/awaluz7.js"></script>
<script type="module">{head}{world}
{open('kelp_video_runtime.js').read()}
</script></body></html>
"""
open('kelp_video.html', 'w').write(html); print('ok', len(html))
