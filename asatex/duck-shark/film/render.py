"""整支輸出：python3 render.py 16x9|9x16 [from] [to]
會在 asatex/ 開 frame_server（埠 8767＋），用 headless Chrome 跑 anim.html?render=1，輸出 out-<ar>/f00000.jpg…
"""
import os, subprocess, sys, time
AR = sys.argv[1]; FROM = sys.argv[2] if len(sys.argv) > 2 else "0"; TO = sys.argv[3] if len(sys.argv) > 3 else "999999"
PORT = 8767 if AR == "16x9" else 8768
ROOT = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
OUT = f"duck-shark/film/out-{AR}"
done = os.path.join(ROOT, OUT, "DONE")
if os.path.exists(done): sys.exit("DONE 已存在，先把資料夾改名")
srv = subprocess.Popen(["python3", "duck-shark/film/frame_server.py", str(PORT), OUT], cwd=ROOT)
time.sleep(1.5)
ws = "1920,1080" if AR == "16x9" else "1080,1920"
ch = subprocess.Popen(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless=new", "--use-angle=metal", "--enable-gpu", f"--window-size={ws}",
                       f"--user-data-dir=/tmp/ds-render-{AR}", f"http://127.0.0.1:{PORT}/duck-shark/film/anim.html?render=1&ar={AR}&from={FROM}&to={TO}"],
                      stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
t0 = time.time()
while not os.path.exists(done) and time.time() - t0 < 7200: time.sleep(5)
ch.terminate(); srv.terminate()
n = len([f for f in os.listdir(os.path.join(ROOT, OUT)) if f.endswith(".jpg")])
print(f"{AR} frames={n} done={os.path.exists(done)} seconds={int(time.time() - t0)}")
