import subprocess,os
d=os.path.dirname(os.path.abspath(__file__));es=os.path.expanduser('~/.cache/feelful-family/node_modules/.bin/esbuild')
js=subprocess.run([es,'main.js','--bundle','--minify','--format=iife','--alias:three='+d+'/../tropical-jetlag/node_modules/three/build/three.module.js'],cwd=d,capture_output=True,text=True);print(js.stderr)
aw=open(d+'/../品牌/角色標準/awaluz7.js').read();f=lambda s:s.replace('</script','<\\/script')
h=open(d+'/shell.html').read().replace('/*AW7*/',f(aw)).replace('/*MAIN*/',f(js.stdout));open(d+'/呼吸滑雪.html','w').write(h);print(len(h)//1024,'KB')
b=h[h.index('<title>'):];b=b.replace('</head><body data-s="menu">','').replace('</body></html>','');open(d+'/呼吸滑雪-artifact.html','w').write('<meta name="claude:viewport-fit-sides" content="cover">\n'+b)
f2=h.replace('</body>','<link rel="stylesheet" href="film.css"><div id="film"></div><script src="film.js"></script></body>');open(d+'/film.html','w').write(f2)
