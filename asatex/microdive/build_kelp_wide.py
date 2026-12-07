# 組 kelp_video_wide.html（16:9 YouTube）：直式畫面留在中間 1080 欄，3D 場景往左右延伸成 3414×1920（輸出時縮成 1920×1080）。
src = open('kelp_video.html').read()
WW = 3414; OX = (WW - 1080) // 2
s = src.replace("const W = 1080, H = 1920,", f"const W = {WW}, H = 1920, OX = {OX},")
s = s.replace("html,body{margin:0;width:1080px;", f"html,body{{margin:0;width:{WW}px;")
s = s.replace('<svg id="fx" width="1080" height="1920"></svg>', f'<svg id="fx" width="{WW}" height="1920"></svg><div id="bar"></div>')
css = f"""#top{{left:{OX + 36}px!important;right:{OX + 36}px!important}}
#banner{{left:{OX}px!important;right:{OX}px!important}}
#panel{{left:{OX}px!important}}
#bar{{position:absolute;left:0;right:0;bottom:0;height:340px;background:linear-gradient(#1c2459,#0b1030);border-top:3px solid rgba(255,255,255,.12)}}
#card{{width:{WW}px!important}}
#cap{{transform:translateX(-50%) scale(1.15)!important;transform-origin:50% 0}}
body:not(.big) #cap{{top:1000px!important}}
#top{{transform:scale(1.15);transform-origin:50% 0}}
</style>"""
s = s.replace("</style>", css, 1)
for a, b in [('<text x="540" y="${1320}"', '<text x="${W / 2}" y="${1320}"'), ('<text x="540" y="1300"', '<text x="${W / 2}" y="1300"'), ('<rect width="1080" height="1920" fill="#ffffff"', '<rect width="${W}" height="1920" fill="#ffffff"')]:
    assert a in s, a; s = s.replace(a, b)
# 遙控台滑上來時，底下整條也一起滑
a = "$('panel').style.transform = `translateY(${slide * 780}px)`;"
assert a in s; s = s.replace(a, a + " $('bar').style.transform = `translateY(${slide * 360}px)`; $('bar').style.opacity = card ? 0 : 1;")
a = "f.g.visible = !above; }"
assert a in s; s = s.replace(a, "f.g.visible = !above && f.g.position.distanceTo(camera.position) > 2.6; }")
open('kelp_video_wide.html', 'w').write(s); print('ok')
