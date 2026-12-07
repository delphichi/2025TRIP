import os,subprocess
d=os.path.dirname(os.path.abspath(__file__));lib=open(d+'/../citywalk/ink_lib.js').read()
def r(a,b):
    global lib
    assert lib.count(a)==1,(lib.count(a),a); lib=lib.replace(a,b)
r("o.material=p?inv:fn(o,m);","o.material=p?(o.userData.iv||inv):fn(o,m);")
# 灰色城市：只保留珊瑚紅
r("vec3 base=mix(A,vec3(.96,.92,.83),.22);","float kp=1.-smoothstep(.05,.13,distance(A,vec3(1.,.373,.29)));vec3 gy0=mix(vec3(lum),vec3(.93,.92,.90),.34)*vec3(1.0,.99,.97);vec3 base=mix(gy0,A,kp);")
r("base=mix(base,st,.75*gy);","st=mix(vec3(dot(st,vec3(.3,.59,.11)))*(.86+.16*t),st,.06);base=mix(base,st,.75*gy);")
r("base=mix(base,vec3(.93,.88,.78),.86);","base=mix(base,vec3(.87,.86,.84),.86);")
r("vec3 lc=base*mix(vec3(1.0,.93,.76),vec3(1.12,1.06,.92),wc);lc+=vec3(.05,.035,-.01);","vec3 lc=base*mix(vec3(.98,.97,.95),vec3(1.10,1.09,1.06),wc);lc=mix(lc,base*vec3(1.06,1.0,.96),kp);")
r("vec3 cs=base*mix(vec3(.38,.50,.74),vec3(.52,.64,.84),wc);cs=mix(cs,vec3(.30,.44,.70),.22);","vec3 cs=base*mix(vec3(.44,.47,.53),vec3(.56,.59,.65),wc);cs=mix(cs,base*vec3(.66,.42,.46),kp);")
r("c=mix(c,vec3(.95,.60,.30),eb*.5*(1.-sky));","")
r("c=mix(c,vec3(.80,.88,.92),smoothstep(30.,300.,dep)*.5*(1.-sky));","c=mix(c,vec3(.90,.91,.91),smoothstep(22.,160.,dep)*.55*(1.-sky)*(1.-kp*.8));")
# 灰天
r("vec3 s0=mix(vec3(.93,.94,.88),vec3(.52,.77,.88)","vec3 s0=mix(vec3(.95,.95,.94),vec3(.80,.83,.85)")
open(d+'/film_all.js','w').write(open(d+'/scene.js').read()+lib+open(d+'/film_tail.js').read())
es=os.path.expanduser('~/.cache/feelful-family/node_modules/.bin/esbuild')
p=subprocess.run([es,'film_all.js','--bundle','--minify','--format=iife','--alias:three='+d+'/../tropical-jetlag/node_modules/three/build/three.module.js'],cwd=d,capture_output=True,text=True);print(p.stderr[:1500])
f=lambda s:s.replace('</script','<\\/script');R=lambda n:f(open(d+'/../品牌/角色標準/'+n).read())
open(d+'/film.html','w').write('<!doctype html><meta charset="utf-8"><style>body{margin:0;width:1080px;height:1920px;overflow:hidden}#c{position:fixed;left:0;top:0;width:1080px;height:1920px}#film{position:fixed;inset:0}</style><canvas id="c"></canvas><div id="film"></div><script>'+R('awaluz7.js')+'</script><script>'+R('family.js')+'</script><script>'+f(p.stdout)+'</script>')
