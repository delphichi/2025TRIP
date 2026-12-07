import os
d=os.path.dirname(os.path.abspath(__file__));t=open(d+'/tea.html').read();b=open(d+'/board.js').read()
lib=t[:t.index('// ---- 牆')];bl=b[:b.index("let A='',front=null;")]
def r(s,a,c):
    assert s.count(a)==1,(s.count(a),a); return s.replace(a,c)
lib=r(lib,"boil=+(q.get('boil')||1),fl=io==='in'?u:1-u;","fl=0;let boil=1;")
lib=r(lib,"const g=document.getElementById('c').getContext('2d'),f=","let g=document.getElementById('c').getContext('2d'),f=")
lib=r(lib,'<canvas id="c" width="1080" height="1920"></canvas><svg id="o" width="1080" height="1920"></svg><canvas id="f" width="1080" height="1920"></canvas>','<div id="stage" style="position:absolute;left:0;top:0;width:1080px;height:1920px"><canvas id="c" width="1080" height="1920"></canvas><svg id="o" width="1080" height="1920"></svg><canvas id="f" width="1080" height="1920"></canvas></div><canvas id="b" width="1080" height="1920"></canvas><div id="fd" style="position:absolute;inset:0;background:#f3e3bd;opacity:0"></div>')
bl=r(bl,"const map=(open,tok,foot)=>{","const map=(open,tok,foot,tm=0,hit=false)=>{")
bl=r(bl,"const hot=foot&&i===3,","const hot=hit&&i===3,")
bl=r(bl,"if(foot)for(let i=0;i<9;i++){","if(foot)for(let i=0;i<Math.floor(foot*9.99)&&i<9;i++){")
bl=r(bl,"const b=j/30*(5.6+i%3)+i,","const b=j/30*(5.6+i%3)+i+tm*.5,")
bl=r(bl,"if(on&&bad){ink(g,[[x+20,y+14],[x+192,y+88]],8,'#7a1f16');ink(g,[[x+192,y+14],[x+20,y+88]],8,'#7a1f16')}","")
bl=r(bl,"[-166,0]].map(p=>[x+p[0]*z,y+p[1]*z]),1,8),'#b9b3a4'","[-166,0]].map(p=>[x+p[0]*z,y+p[1]*z]),1,8),'#a39c8d'")
open(d+'/film.html','w').write(lib+bl+open(d+'/film_tail.js').read())
