import os,subprocess
d=os.path.dirname(os.path.abspath(__file__));sb=d+'/../schoolbus';m=open(sb+'/main.js').read();head=m[:m.index('const BF=async')]
cut=head.index('// ===== 角色 =====');tailhead=head[cut:];head=head[:cut]
def r(a,b,n=1):
    global head
    assert head.count(a)==n,(head.count(a),a); head=head.replace(a,b)
r("import * as T from 'three';","import * as T from 'three';\nT.ColorManagement.enabled=false;")
r("UW=k>=8;","UW=false;");r("t.colorSpace=T.SRGBColorSpace;","")
r("S.add(new T.HemisphereLight(UW?'#c9fbff':'#eefaff',UW?'#2a6f8a':'#e8c79c',UW?1.2:1.35));","const hemi=new T.HemisphereLight('#eefaff','#e8c79c',1.4);S.add(hemi);")
r("{const g=new T.Group;g.position.set(SX,SY,SZ);S.add(g);","let schoolG;{const g=schoolG=new T.Group;g.position.set(SX,SY,SZ);S.add(g);")
r(",[2.2,10,'#b9a6ea'],[-2.2,-90,'#fff3df']","");r("sun.shadow.mapSize.set(8192,8192)","sun.shadow.mapSize.set(4096,4096)")
r("const wall=['#f2a493','#f6c98b','#9fd3c7','#b9b2e6','#f3e3c3','#8fc1e3','#f1b5c8','#c7d98f','#e98f7a','#fff3df'],roof=['#d9695a','#5e8f9a','#8a77b8','#c98a4e','#e9dcc3'];","const wall=['#2f9d9a','#f1e6c4','#3f7fb0','#7fc2b4','#efe0b4','#5aa6c0','#f4ecd4','#4aa89a','#e8c860','#d8ead8'],roof=['#1d5c86','#2f7a8a','#174a70','#d9653a','#e9dcc3'];")
a=head.index("const sc=[[0,0,-30,45]");z=head.index("sun.castShadow=true;");head=head[:a]+"const sc=[0,0,-30,45];sun.position.set(-70,110,-60);"+head[z:]
svg=tailhead[tailhead.index('const svgT='):tailhead.index('const acts=[]')]
open(d+'/film_all.js','w').write(head+svg.replace("t.colorSpace=T.SRGBColorSpace;","")+'\n'+open(d+'/paint_lib.js').read()+open(d+'/film_tail.js').read())
es=os.path.expanduser('~/.cache/feelful-family/node_modules/.bin/esbuild')
p=subprocess.run([es,'film_all.js','--bundle','--minify','--format=iife','--alias:three='+d+'/../tropical-jetlag/node_modules/three/build/three.module.js'],cwd=d,capture_output=True,text=True);print(p.stderr[:1500])
f=lambda s:s.replace('</script','<\\/script');R=lambda n:f(open(d+'/../品牌/角色標準/'+n).read())
open(d+'/film.html','w').write('<!doctype html><meta charset="utf-8"><style>body{margin:0;width:1080px;height:1920px;overflow:hidden}#c{position:fixed;left:0;top:0;width:1080px;height:1920px}#film{position:fixed;inset:0}</style><canvas id="c"></canvas><div id="film"></div><script>'+R('awaluz7.js')+'</script><script>'+R('family.js')+'</script><script>'+f(p.stdout)+'</script>')
