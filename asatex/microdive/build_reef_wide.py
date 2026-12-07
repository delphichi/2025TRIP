# 組 reef_video_wide.html（B 面罩視角 16:9 YouTube 版）：原生 1920×1080，寬版面罩框、視野更寬，左右多兩個儀表（小地圖／呼吸波形）。
s = open('reef_video.html').read()
def R(a, b, n=1):
    global s
    assert s.count(a) >= 1, a
    s = s.replace(a, b) if n == 0 else s.replace(a, b, n)
R("const W = 1080, H = 1920,", "const W = 1920, H = 1080,")
R("html,body{margin:0;width:1080px;height:1920px;", "html,body{margin:0;width:1920px;height:1080px;")
for a in ['<svg id="fx" width="1080" height="1920"></svg>', '<svg id="visor" width="1080" height="1920" viewBox="0 0 1080 1920"></svg>', '<svg id="push" width="1080" height="1920" viewBox="0 0 1080 1920"></svg>']:
    R(a, a.replace('1080', '1920', 1).replace('height="1920"', 'height="1080"').replace('0 0 1080 1920', '0 0 1920 1080'))

R("</style>", """body.v #top{top:72px;left:330px;right:330px}
body.v #banner{top:150px}
body.v #cap{top:588px;padding:8px 30px 10px} body.v #cap .a{font-size:42px} body.v #cap .b{font-size:23px}
body.v #panel{left:420px;bottom:68px;transform:perspective(1100px) rotateX(12deg) scale(.46);transform-origin:50% 100%}
body.big #cap{top:880px}
#card{width:1920px!important;height:1080px!important} #card img{width:380px!important}
#mini{position:absolute;left:120px;top:250px} #wave{position:absolute;right:120px;top:250px}
</style>""")
# 鏡頭：橫式視野
R("camera.setViewOffset(W, H, 0, 150, W, H);", "camera.setViewOffset(W, H, 0, 70, W, H);")
R("camera.setViewOffset(W, H, 0, -120, W, H); camera.fov = 70;", "camera.setViewOffset(W, H, 0, -40, W, H); camera.fov = 52;")
R("camera.setViewOffset(W, H, 0, 150, W, H); camera.fov = 70 + 3 * Math.min(v, 2.8);", "camera.setViewOffset(W, H, 0, 70, W, H); camera.fov = 54 + 3 * Math.min(v, 2.8);")
# 寬版面罩開口
R("const OPEN = 'M40,300 C40,96 190,40 540,40 C890,40 1040,96 1040,300 L1040,1620 C1040,1836 960,1880 800,1880 C708,1880 664,1834 626,1788 C594,1750 486,1750 454,1788 C416,1834 372,1880 280,1880 C120,1880 40,1836 40,1620 Z';",
  "const OPEN = 'M60,330 C60,110 300,40 960,40 C1620,40 1860,110 1860,330 L1860,760 C1860,980 1760,1045 1480,1045 C1290,1045 1190,1000 1100,945 C1035,905 885,905 820,945 C730,1000 630,1045 440,1045 C160,1045 60,980 60,760 Z';")
R("<path d=\"M150,0 L420,0 L40,1920 L-230,1920 Z\" fill=\"#c9cbd6\" opacity=\".09\"/><path d=\"M500,0 L580,0 L200,1920 L120,1920 Z\" fill=\"#c9cbd6\" opacity=\".06\"/>",
  "<path d=\"M300,0 L700,0 L320,1080 L-80,1080 Z\" fill=\"#c9cbd6\" opacity=\".08\"/><path d=\"M820,0 L920,0 L540,1080 L440,1080 Z\" fill=\"#c9cbd6\" opacity=\".05\"/>")
R('<rect width="1080" height="1920" fill="url(#tint)"/><rect width="1080" height="1920" fill="url(#vig)"/>', '<rect width="1920" height="1080" fill="url(#tint)"/><rect width="1920" height="1080" fill="url(#vig)"/>')
R('M-400,-400 H1480 V2320 H-400 Z', 'M-400,-400 H2320 V1480 H-400 Z')
# 推進鏡片
R("Y = 860 + 100 * u, Tf = `translate(540,${Y}) scale(${K})`", "Y = 470 + 60 * u, Tf = `translate(960,${Y}) scale(${K})`")
R("ln += `<line x1=\"${540 + Math.cos(a) * r1}\" y1=\"${Y + Math.sin(a) * r1 * 1.2}\" x2=\"${540 + Math.cos(a) * r2}\" y2=\"${Y + Math.sin(a) * r2 * 1.2}\"",
  "ln += `<line x1=\"${960 + Math.cos(a) * r1 * 1.5}\" y1=\"${Y + Math.sin(a) * r1}\" x2=\"${960 + Math.cos(a) * r2 * 1.5}\" y2=\"${Y + Math.sin(a) * r2}\"")
R('boot += `<rect x="330"', 'boot += `<rect x="1180"')
R('<text x="330" y="${Y - 120}"', '<text x="1180" y="${Y - 120}"')
R('<mask id="hole" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="#fff"/>', '<mask id="hole" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><rect width="1920" height="1080" fill="#fff"/>')
R('<rect width="1080" height="1920" fill="#2a8fb8" mask="url(#hole)"/>', '<rect width="1920" height="1080" fill="#2a8fb8" mask="url(#hole)"/>')
R("K = 1.15 * Math.pow(16 / 1.15, ease(u) ** 1.5)", "K = 1.0 * Math.pow(20 / 1.0, ease(u) ** 1.5)")
R("${window.awaluz7({ state: 'in', pose: 'wave', fill: .8, f: t * 6 })}</g></g>${GL}", "${window.awaluz7({ state: 'in', pose: 'wave', fill: .8, f: t * 6 })}</g></g>${GL}")
# 版面邊界
R("if (cy + Math.sin(a) * r1 > 1000) continue;", "if (cy + Math.sin(a) * r1 > 690 && Math.abs(cx + Math.cos(a) * r1 - 960) < 380) continue;")
R("const right = cx + half + 230 <= 1010,", "const right = cx + half + 230 <= 1780,")
R("fx += `<circle cx=\"${hx + Math.cos(a) * 400}\" cy=\"${hy + Math.sin(a) * 360 + 8 * Math.sin(t * 2 + i)}\"", "fx += `<circle cx=\"${hx + Math.cos(a) * 330}\" cy=\"${hy + Math.sin(a) * 250 + 8 * Math.sin(t * 2 + i)}\"")
# 11/19 用戶：地圖和呼吸波形兩個儀表移除，畫面乾淨點
open('reef_video_wide.html', 'w').write(s); print('ok')
