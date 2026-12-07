"""子彈時間片段輸出：python3 render_bt.py 16x9|9x16 → out-bt-<ar>/f00000.jpg…（15 秒 450 格）"""
import os, subprocess, sys, time
AR = sys.argv[1]; PORT = 8771 if AR == "16x9" else 8772
ROOT = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"; OUT = f"duck-shark/film/out-bt-{AR}"
done = os.path.join(ROOT, OUT, "DONE")
if os.path.exists(done): sys.exit("DONE 已存在，先把資料夾改名")
srv = subprocess.Popen(["python3", "duck-shark/film/frame_server.py", str(PORT), OUT], cwd=ROOT); time.sleep(1.5)
ws = "1920,1080" if AR == "16x9" else "1080,1920"
ch = subprocess.Popen(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless=new", "--use-angle=metal", "--enable-gpu", f"--window-size={ws}",
                       f"--user-data-dir=/tmp/ds-bt-{AR}", f"http://127.0.0.1:{PORT}/duck-shark/film/bt.html?render=1&ar={AR}"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
t0 = time.time()
while not os.path.exists(done) and time.time() - t0 < 1800: time.sleep(3)
ch.terminate(); srv.terminate()
print(AR, "frames", len([f for f in os.listdir(os.path.join(ROOT, OUT)) if f.endswith(".jpg")]), "done", os.path.exists(done), int(time.time() - t0), "s")
