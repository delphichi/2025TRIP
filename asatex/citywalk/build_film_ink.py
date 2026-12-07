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
a=head.index("const sc=[[0,0,-30,45]");z=head.index("sun.castShadow=true;");head=head[:a]+"const sc=[0,0,-30,45];sun.position.set(-70,110,-60);"+head[z:]
svg=tailhead[tailhead.index('const svgT='):tailhead.index('const acts=[]')]
open(d+'/film_ink_all.js','w').write(head+svg.replace("t.colorSpace=T.SRGBColorSpace;","")+'\n'+open(d+'/ink_lib.js').read()+open(d+'/film_tail_ink.js').read())
es=os.path.expanduser('~/.cache/feelful-family/node_modules/.bin/esbuild')
p=subprocess.run([es,'film_ink_all.js','--bundle','--minify','--format=iife','--alias:three='+d+'/../tropical-jetlag/node_modules/three/build/three.module.js'],cwd=d,capture_output=True,text=True);print(p.stderr[:1500])
f=lambda s:s.replace('</script','<\\/script');R=lambda n:f(open(d+'/../品牌/角色標準/'+n).read())
open(d+'/film_ink.html','w').write('<!doctype html><meta charset="utf-8"><style>body{margin:0;width:1080px;height:1920px;overflow:hidden}#c{position:fixed;left:0;top:0;width:1080px;height:1920px}#film{position:fixed;inset:0}</style><canvas id="c"></canvas><div id="film"></div><script>'+R('awaluz7.js')+'</script><script>'+R('family.js')+'</script><script>'+f(p.stdout)+'</script>')
