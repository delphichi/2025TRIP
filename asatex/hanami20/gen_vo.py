# 20 分鐘呼吸挑戰 英文配音：一句一檔（Fish，Emily meditation，與 LV.16 同聲）。
# 西文：python3 gen_vo.py --lang es …（其餘參數一樣）
# 用法：python3 gen_vo.py            產生「待產生／需重錄」的句子 → 狀態變「待檢查」
#       python3 gen_vo.py v03 v08    只重錄這幾句
#       python3 gen_vo.py --pass v01 v02 ... ／ --pass-all-but v03 v08 ／ --redo v03   用戶聽完回報後更新狀態（Claude 不自己標通過）
# 試聽頁：python3 ../ad/scripts/review_vo.py ../ad/public/feelful/hanami20/lines.json
import json, os, subprocess, sys, time
A = "/Volumes/Crucial X6/claudecode/2025TRIP/asatex"
args = sys.argv[1:]
LANG = "en"
if args[:1] == ["--lang"]: LANG, args = args[1], args[2:]
LJ = f"{A}/ad/public/feelful/hanami20/lines.json" if LANG == "en" else f"{A}/ad/public/feelful/hanami20/{LANG}/lines.json"
VOICE = {"en": "a325095a7cc049cebf39b1de9464fc73", "es": "9ea79fe31584435abe88b02e7aed4e6e", "zh": "fdbbf544b0ff431d8048e1c07b69c35c"}[LANG]  # zh＝旁白「台灣姐」  # 西文＝D Mujer（溫暖成熟女聲），用戶 12/04 選
if args[:1] == ["--lines"]: LJ, args = args[1], args[2:]  # 另一份逐句表（例：西文 Short）
rows = json.load(open(LJ))
def save(): json.dump(rows, open(LJ, "w"), ensure_ascii=False, indent=1)
if args and args[0] in ("--pass", "--redo", "--pass-all-but"):
    ids = set(args[1:])
    for r in rows:
        if args[0] == "--pass" and r["id"] in ids: r["status"] = "通過"
        if args[0] == "--redo" and r["id"] in ids: r["status"] = "需重錄"
        if args[0] == "--pass-all-but": r["status"] = "需重錄" if r["id"] in ids else "通過"
    save(); print({r["id"]: r["status"] for r in rows}); sys.exit()
key = next(l.split("=", 1)[1].strip() for l in open("/Volumes/Crucial X6/claudecode/2025TRIP/.env") if l.startswith("FISH_AUDIO_API_KEY="))
os.makedirs(os.path.dirname(f"{A}/ad/{rows[0]['audio']}"), exist_ok=True)
assert VOICE, "還沒選西文聲音"
for r in rows:
    if args and r["id"] not in args: continue
    if not args and r["status"] not in ("待產生", "需重錄"): continue
    wav = f"{A}/ad/{r['audio']}"; raw = wav + ".raw.wav"
    body = json.dumps({"text": r["tag"] + r["say"], "reference_id": VOICE, "format": "wav", "sample_rate": 44100})
    code = subprocess.run(["curl", "-s", "--max-time", "240", "-X", "POST", "https://api.fish.audio/v1/tts", "-H", f"Authorization: Bearer {key}",
                           "-H", "Content-Type: application/json", "-H", "model: s3-pro-free", "-d", body, "-o", raw, "-w", "%{http_code}"], capture_output=True, text=True).stdout
    if code != "200": print(r["id"], "失敗", code); continue
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-ar", "48000", "-ac", "1", "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", wav], check=True)
    os.remove(raw)
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav], capture_output=True, text=True).stdout)
    heard = subprocess.run(["whisper-cli", "-m", "/Volumes/Crucial X6/SilATP/models/ggml-small.bin", "-l", LANG, "-nt", "-np", wav], capture_output=True, text=True).stdout.strip().replace("\n", " ")
    r["duration"] = round(d, 2); r["status"] = "待檢查"; r["heard"] = heard
    save(); print(f"{r['id']} {d:5.2f}s | {heard}")
    time.sleep(0.5)
