"""配音逐句試聽頁：把還沒通過的句子做成一個 HTML（音檔內嵌），傳到手機一句一句聽。
聽完頁面底下會產生一行「重錄 b05 a12（其他通過）」，貼回給 Claude 就好。

用法：
  python3 ad/scripts/review_vo.py 05          只放「待檢查」「需重錄」的句子
  python3 ad/scripts/review_vo.py 05 --all    全部句子都放
輸出：asatex/完成檔/配音試聽-readingNN-<時間>.html
流程：產生（gen_reading_vo.py）→ --check → 這支試聽 → 用戶回報 → --pass／--redo → 只重錄錯的 → 再試聽 → 全部通過才 reading_durs.py 合併
"""
import base64
import html
import json
import os
import subprocess
import sys
import tempfile
import time

A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
AD = f"{A}/ad"
nn = sys.argv[1]
show_all = "--all" in sys.argv
# 參數可以是集數（書情對談 05）或 lines.json 路徑（呼吸電玩：make_breath.py review 會傳路徑進來）
LJ = nn if nn.endswith(".json") else f"{AD}/public/feelful/reading{nn}/lines.json"
if nn.endswith(".json"):
    nn = os.path.basename(os.path.dirname(nn))
rows = json.load(open(LJ, encoding="utf-8"))
pick = [r for r in rows if show_all or r["status"] in ("待檢查", "需重錄")]
if not pick:
    sys.exit("沒有待檢查的句子（全部通過了，或還沒 --check）")
tmp = tempfile.mkdtemp(prefix="review_")
items = []
for r in pick:
    wav = f"{AD}/{r['audio']}" if r.get("audio") else ""
    if not wav or not os.path.exists(wav):
        print("缺音檔，跳過：", r["id"])
        continue
    m4a = os.path.join(tmp, r["id"].replace("/", "_") + ".m4a")  # AAC：iPhone Safari 也能播
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-ac", "1", "-c:a", "aac", "-b:a", "64k", m4a], check=True)
    sub = html.escape(r["sub"])
    for w in r.get("watch") or []:
        sub = sub.replace(html.escape(w), f"<mark>{html.escape(w)}</mark>")
    items.append({"id": r["id"], "who": r["who"], "seg": r["seg"], "sub": sub, "st": r["status"],
                  "dur": r.get("duration") or 0, "src": "data:audio/mp4;base64," + base64.b64encode(open(m4a, "rb").read()).decode()})

PAGE = """<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>配音試聽 reading__NN__</title><style>
:root{--bg:#0b1226;--card:#141d38;--ink:#ffe7c4;--dim:#9fb0d6;--ok:#4cc38a;--bad:#ff6b6b;--hl:#ffd166}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 'PingFang TC',sans-serif;padding:16px 16px 150px}
h1{font-size:20px;margin:0 0 4px}p.k{color:var(--dim);margin:0 0 14px;font-size:14px}
.row{background:var(--card);border-radius:14px;padding:12px;margin:10px 0;border:2px solid transparent}
.row.on{border-color:var(--hl)}.row.ok{border-color:var(--ok)}.row.bad{border-color:var(--bad)}
.meta{font-size:13px;color:var(--dim)}.sub{margin:6px 0 10px;font-size:19px}mark{background:var(--hl);color:#000;border-radius:4px;padding:0 3px}
.btns{display:flex;gap:8px}button{font:inherit;border:0;border-radius:10px;padding:10px 14px;background:#24305a;color:var(--ink)}
button.ok{background:var(--ok);color:#000}button.bad{background:var(--bad);color:#000}
input{width:100%;margin-top:8px;font:inherit;padding:8px;border-radius:8px;border:0;display:none}.row.bad input{display:block}
#bar{position:fixed;left:0;right:0;bottom:0;background:#060a18;padding:12px 16px;border-top:1px solid #24305a}
#out{font-size:15px;word-break:break-all;margin:6px 0}#top{display:flex;gap:8px;margin-bottom:8px}
</style><h1>配音試聽 · reading__NN__</h1><p class="k">每句按 ▶ 聽，對的按 ✅、錯的按 ❌（可寫哪裡錯）。黃底字＝要特別聽的詞。最後按「複製結果」貼回給 Claude。</p>
<div id="top"><button id="all">▶ 從頭連播</button><button id="okall">剩下的全部 ✅</button></div><div id="list"></div>
<div id="bar"><div id="cnt"></div><div id="out"></div><button id="copy">複製結果</button></div>
<script>
const D=__DATA__;let mark={};try{mark=JSON.parse(localStorage.getItem('rv__NN__')||'{}')}catch(e){}
const L=document.getElementById('list');let au=new Audio(),chain=false;
D.forEach((d,i)=>{const e=document.createElement('div');e.className='row';e.id='r'+i;
e.innerHTML=`<div class="meta">${d.id} · ${d.who} · ${d.seg} · ${d.dur}s${d.st==='需重錄'?' · 重錄後':''}</div><div class="sub">${d.sub}</div>
<div class="btns"><button class="p">▶</button><button class="y">✅</button><button class="n">❌</button></div><input placeholder="哪裡錯？（例：房貸念成房甲）">`;
L.appendChild(e);e.querySelector('.p').onclick=()=>{chain=false;play(i)};
e.querySelector('.y').onclick=()=>set(d.id,{v:'ok'});e.querySelector('.n').onclick=()=>set(d.id,{v:'bad',t:(mark[d.id]||{}).t||''});
e.querySelector('input').oninput=ev=>set(d.id,{v:'bad',t:ev.target.value},true);});
function play(i){document.querySelectorAll('.row.on').forEach(x=>x.classList.remove('on'));if(i>=D.length)return;
const e=document.getElementById('r'+i);e.classList.add('on');e.scrollIntoView({block:'center',behavior:'smooth'});
au.pause();au=new Audio(D[i].src);au.onended=()=>{if(chain)setTimeout(()=>play(i+1),600)};au.play()}
document.getElementById('all').onclick=()=>{chain=true;play(0)};
document.getElementById('okall').onclick=()=>{D.forEach(d=>{if(!mark[d.id])mark[d.id]={v:'ok'}});save();draw()};
function set(id,m,quiet){mark[id]=m;save();if(!quiet)draw();else out()}
function save(){try{localStorage.setItem('rv__NN__',JSON.stringify(mark))}catch(e){}}
function draw(){D.forEach((d,i)=>{const e=document.getElementById('r'+i),m=mark[d.id];e.classList.toggle('ok',!!(m&&m.v==='ok'));e.classList.toggle('bad',!!(m&&m.v==='bad'));
const inp=e.querySelector('input');if(m&&m.v==='bad'&&document.activeElement!==inp)inp.value=m.t||''});out()}
function out(){const bad=D.filter(d=>(mark[d.id]||{}).v==='bad'),ok=D.filter(d=>(mark[d.id]||{}).v==='ok'),left=D.length-bad.length-ok.length;
document.getElementById('cnt').textContent=`✅ ${ok.length}　❌ ${bad.length}　未聽 ${left}`;
let s=bad.length?'reading__NN__ 重錄 '+bad.map(d=>d.id+((mark[d.id].t)?'（'+mark[d.id].t+'）':'')).join('、'):(left?'reading__NN__ 還沒聽完':'reading__NN__ 全部正確');
if(ok.length)s+='；通過 '+ok.map(d=>d.id).join(' ');if(left)s+='；未聽 '+left+' 句';document.getElementById('out').textContent=s;return s}
document.getElementById('copy').onclick=()=>{const s=out();(navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(()=>alert('已複製'),()=>prompt('長按複製',s))};
draw();
</script></html>"""
page = PAGE.replace("reading__NN__", "reading" + nn if nn.isdigit() else nn).replace("__NN__", nn).replace("__DATA__", json.dumps(items, ensure_ascii=False))
outdir = f"{A}/完成檔"
os.makedirs(outdir, exist_ok=True)
out = f"{outdir}/配音試聽-{nn if not nn.isdigit() else 'reading' + nn}-{time.strftime('%m%d-%H%M')}.html"
open(out, "w", encoding="utf-8").write(page)
print(f"{len(items)} 句 → {out}（{os.path.getsize(out) / 1e6:.1f} MB）")
