import os,re
d=os.path.dirname(os.path.abspath(__file__));m=open(d+'/main.js').read();head=m[:m.index('const BF=async')]
def r(a,b,n=1):
    global head
    assert head.count(a)==n,(head.count(a),a); head=head.replace(a,b)
r("UW=k>=8;","UW=false;")
r("S.add(new T.HemisphereLight(UW?'#c9fbff':'#eefaff',UW?'#2a6f8a':'#e8c79c',UW?1.2:1.35));","const hemi=new T.HemisphereLight('#eefaff','#e8c79c',1.4);S.add(hemi);")
r("||Math.abs(x)<6)continue;","||Math.abs(x)<6||(x>3&&x<20&&z<92))continue;")
r("if(!UW){const sea=add(","const n0=S.children.length;if(!UW){const sea=add(")
r("// 海底章魚小學\n","const SEA=S.children.slice(n0);let schoolG,schoolL;\n// 海底章魚小學\n")
r("{const g=new T.Group;g.position.set(SX,SY,SZ);S.add(g);","{const g=schoolG=new T.Group;g.position.set(SX,SY,SZ);S.add(g);")
r("const l=new T.PointLight('#fff0c0',UW?90:60,50,1.6);","const l=schoolL=new T.PointLight('#fff0c0',60,50,1.6);")
r("opacity:UW?.1:.22","opacity:.1")
a=head.index("const sc=[[0,0,-30,45]");z=head.index("sun.castShadow=true;");head=head[:a]+"const sc=[0,0,-30,45];sun.position.set(-70,110,-60);"+head[z:]
r(",[2.2,10,'#b9a6ea'],[-2.2,-90,'#fff3df']","")
r("sun.shadow.mapSize.set(8192,8192)","sun.shadow.mapSize.set(4096,4096)")
open(d+'/film_main.js','w').write(head+open(d+'/film_tail.js').read())
b=open(d+'/build.py').read().replace("'main.js'","'film_main.js'").replace('board.html','film.html');exec(compile(b,d+'/build.py','exec'))
