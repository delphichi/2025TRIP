"""整支輸出：開 headless Chrome 跑 anim.html?render=1，等 out/DONE 出現就關掉 Chrome。
前提：frame_server.py 已在 8766 埠跑著（在 asatex/ 執行）。
用法（在 asatex/ 執行）：python3 duo-domino/render_run.py
"""
import os
import subprocess
import sys
import time

OUT = os.environ.get("RENDER_OUT", "duo-domino/out")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PROFILE = os.environ.get("RENDER_PROFILE", "/tmp/duo-render-profile")
done = os.path.join(OUT, "DONE")
if os.path.exists(done):
    print("out/DONE 已存在：請先把 out/ 改名備份再跑", file=sys.stderr)
    sys.exit(1)

p = subprocess.Popen([CHROME, "--headless=new", "--use-angle=metal", "--enable-gpu", "--window-size=1080,1920",
                      f"--user-data-dir={PROFILE}", "http://127.0.0.1:8766/duo-domino/anim.html?render=1"],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
t0 = time.time()
while not os.path.exists(done) and time.time() - t0 < 1800:
    time.sleep(5)
p.terminate()
n = len([f for f in os.listdir(OUT) if f.endswith(".jpg")])
print(f"frames={n} done={os.path.exists(done)} seconds={int(time.time() - t0)}")
