import subprocess,os
d=os.path.dirname(os.path.abspath(__file__));m=open(d+'/main.js').read()
m=m.replace("const shot=+(new URLSearchParams(location.search).get('shot')||0)","const shot=4");m=m.replace("const back=(shot===0)?null:","const back=true?null:");head=m[:m.index('(async()=>{')]
open(d+'/art_main.js','w').write(head+open(d+'/art_tail.js').read())
es=os.path.expanduser('~/.cache/feelful-family/node_modules/.bin/esbuild')
p=subprocess.run([es,'art_main.js','--bundle','--minify','--format=iife','--alias:three='+d+'/../tropical-jetlag/node_modules/three/build/three.module.js'],cwd=d,capture_output=True,text=True);print(p.stderr)
f=lambda s:s.replace('</script','<\\/script');r=lambda n:f(open(d+'/../品牌/角色標準/'+n).read())
open(d+'/art.html','w').write('<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="../snow/film.css"><style>body{margin:0;width:1080px;height:1920px;overflow:hidden;font-family:"PingFang TC",sans-serif}#c{position:fixed;left:0;top:0;width:1080px;height:1920px;display:block}#f_dots i{border-width:4px}#f_top span{background:rgba(16,36,56,.72);border-radius:18px;padding:8px 22px}#f_act{-webkit-text-stroke:10px rgba(16,36,56,.8);paint-order:stroke fill}</style><canvas id="c"></canvas><div id="ui"></div><script>'+r('awaluz7.js')+'</script><script>'+r('family.js')+'</script><script>'+f(p.stdout)+'</script>')
