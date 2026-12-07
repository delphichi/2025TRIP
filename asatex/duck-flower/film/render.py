"""整支輸出（分段平行）：python3 render.py <段號 0-3> <起格> <迄格> → out-16x9-c<段號>/f00000.jpg…（格號是全片的格號）
跑完：mv out-16x9-c*/f*.jpg out-16x9/（mux.sh 讀 out-16x9/）"""
import os, subprocess, sys, time
C, FROM, TO = sys.argv[1], sys.argv[2], sys.argv[3]
PORT = 8780 + int(C); ROOT = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"; OUT = f"duck-flower/film/out-16x9-c{C}"
done = os.path.join(ROOT, OUT, "DONE")
if os.path.exists(done): sys.exit("DONE 已存在")
srv = subprocess.Popen(["python3", "duck-shark/film/frame_server.py", str(PORT), OUT], cwd=ROOT); time.sleep(1.5)
ch = subprocess.Popen(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless=new", "--disable-gpu", "--window-size=1920,1080",
                       f"--user-data-dir=/tmp/df-render-{C}", f"http://127.0.0.1:{PORT}/duck-flower/film/anim.html?render=1&from={FROM}&to={TO}"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
t0 = time.time()
while not os.path.exists(done) and time.time() - t0 < 7200: time.sleep(5)
ch.terminate(); srv.terminate()
print(C, "frames", len([f for f in os.listdir(os.path.join(ROOT, OUT)) if f.endswith(".jpg") and not f.startswith("._")]), "done", os.path.exists(done), int(time.time() - t0), "s")
