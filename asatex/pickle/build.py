import subprocess,os
d=os.path.dirname(os.path.abspath(__file__));es=os.path.expanduser('~/.cache/feelful-family/node_modules/.bin/esbuild')
p=subprocess.run([es,'main.js','--bundle','--minify','--format=iife','--alias:three='+d+'/../tropical-jetlag/node_modules/three/build/three.module.js'],cwd=d,capture_output=True,text=True);print(p.stderr[:1500])
f=lambda s:s.replace('</script','<\\/script');r=lambda n:f(open(d+'/../品牌/角色標準/'+n).read())
open(d+'/board.html','w').write('<!doctype html><meta charset="utf-8"><style>body{margin:0;width:1080px;height:1920px;overflow:hidden}#c{position:fixed;left:0;top:0;width:1080px;height:1920px}#film{position:fixed;inset:0}</style><canvas id="c"></canvas><div id="film"></div><script>'+r('awaluz7.js')+'</script><script>'+r('family.js')+'</script><script>'+f(p.stdout)+'</script>')
