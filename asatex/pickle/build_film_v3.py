import os
d=os.path.dirname(os.path.abspath(__file__));m=open(d+'/main.js').read();head=m[:m.index('(async()=>{\nconst far')]
open(d+'/film_main_v3.js','w').write(head+open(d+'/film_tail_v3.js').read())
b=open(d+'/build.py').read().replace("'main.js'","'film_main_v3.js'").replace('board.html','film_v3.html');exec(compile(b,d+'/build.py','exec'))
