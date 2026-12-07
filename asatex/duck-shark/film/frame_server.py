"""本機小伺服器：提供 asatex/ 的網頁檔案，並接收動畫頁一格一格傳來的畫面存成圖檔。
用法（在 asatex/ 資料夾執行）：python3 duo-domino/frame_server.py 8766 duo-domino/out
  GET  任何檔案            → 照一般靜態網站回傳
  POST /frame?i=12         → 存成 out/f00012.jpg
  POST /meta               → 存成 out/meta.json（骨牌倒下時間等，給音效用）
  POST /done               → 寫 out/DONE，伺服器自己結束
"""
import http.server
import os
import sys
import threading
from urllib.parse import urlparse, parse_qs

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8766
OUT = sys.argv[2] if len(sys.argv) > 2 else "duo-domino/out"
os.makedirs(OUT, exist_ok=True)


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_POST(self):
        u = urlparse(self.path)
        n = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(n)
        if u.path == "/frame":
            i = int(parse_qs(u.query)["i"][0])
            with open(os.path.join(OUT, f"f{i:05d}.jpg"), "wb") as f:
                f.write(body)
        elif u.path == "/meta":
            with open(os.path.join(OUT, "meta.json"), "wb") as f:
                f.write(body)
        elif u.path == "/done":
            open(os.path.join(OUT, "DONE"), "w").close()
            threading.Thread(target=self.server.shutdown).start()
        self.send_response(200)
        self.end_headers()


http.server.ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
