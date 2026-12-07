import subprocess,os
d=os.path.dirname(os.path.abspath(__file__));es=os.path.expanduser('~/.cache/feelful-family/node_modules/.bin/esbuild')
p=subprocess.run([es,'main.js','--bundle','--minify','--format=iife','--alias:three='+d+'/../tropical-jetlag/node_modules/three/build/three.module.js'],cwd=d,capture_output=True,text=True);print(p.stderr[:1500])
f=lambda s:s.replace('</script','<\\/script')
open(d+'/scene.html','w').write('<!doctype html><meta charset="utf-8"><style>body{margin:0;width:1080px;height:1920px;overflow:hidden}canvas,svg{position:fixed;left:0;top:0;width:1080px;height:1920px}</style><canvas id="c"></canvas><svg id="o" width="1080" height="1920"></svg><script>'+f(open(d+'/../品牌/角色標準/awaluz7.js').read())+'</script><script>'+f(p.stdout)+'</script>')
