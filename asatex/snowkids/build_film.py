import subprocess,os
d=os.path.dirname(os.path.abspath(__file__));s=d+'/../snow';es=os.path.expanduser('~/.cache/feelful-family/node_modules/.bin/esbuild')
open(d+'/film_all.js','w').write(open(s+'/main.js').read()+'\n'+open(d+'/film_tail.js').read())
p=subprocess.run([es,'film_all.js','--bundle','--minify','--format=iife','--alias:three='+d+'/../tropical-jetlag/node_modules/three/build/three.module.js'],cwd=d,capture_output=True,text=True);print(p.stderr[:1500])
f=lambda x:x.replace('</script','<\\/script');R=lambda n:f(open(d+'/../品牌/角色標準/'+n).read())
h=open(s+'/shell.html').read().replace('/*AW7*/',R('awaluz7.js')+'\n'+R('family.js')).replace('/*MAIN*/',f(p.stdout)).replace('</body>','<link rel="stylesheet" href="../snow/film.css"><style>#f_act{top:71.5%!important;-webkit-text-stroke:10px rgba(16,36,56,.8);paint-order:stroke fill}</style><div id="film"></div></body>')
open(d+'/film.html','w').write(h)
