# 組〈LV01 2.0〉影片頁：lv01_video_runtime.js（範本）＋分鏡頁 lv01_2.html 的底圖筆觸（夜空…坐墊）→ lv01_video.html
import os
H = os.path.dirname(os.path.abspath(__file__))
src = open(f"{H}/lv01_2.html").read().split("\n")
i = next(k for k, l in enumerate(src) if l.startswith("// ── 夜空")); j = next(k for k, l in enumerate(src) if l.startswith("// 極光（第 8 顆星"))
open(f"{H}/lv01_video.html", "w").write(open(f"{H}/lv01_video_runtime.js").read().replace("/*__BASE__*/", "\n".join(src[i:j])))
print("→ lv01_video.html")
