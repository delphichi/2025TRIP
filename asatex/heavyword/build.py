import os
d=os.path.dirname(os.path.abspath(__file__));t=open(d+'/../preview3/heavy.html').read()
i=t.index("const k=+(q.get('k')");j=t.index("const D=[[");head=t[:i].replace('#v{position:absolute;inset:0}','#v{position:absolute;inset:0}#end{position:absolute;inset:0;background:rgba(255,253,246,.97);display:grid;place-content:center;justify-items:center;gap:30px;font:800 62px/1.4 "PingFang TC";color:#17303c;opacity:0}#end img{width:380px}#end small{font-size:42px;font-weight:500}')
lib=t[i:j].replace("const k=+(q.get('k')||0),INK","const INK")
open(d+'/film.html','w').write(head+lib+open(d+'/film.js').read()+'\n</script>')
