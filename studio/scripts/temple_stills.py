"""Stills + a contact sheet for a temple day, one still per listed word (KB-29 review step).

    python -X utf8 studio/scripts/temple_stills.py 107 v1 "1:poison:4 1:hundred:4 2:cows:6 ..."

Each item is beat:wordprefix[:offset frames][:k]. Renders with bridge-stills.mjs at 0.4 scale (killed after the last
still, the script sometimes does not exit) and writes studio/out/dayNNN/sheet_<tag>.jpg.
"""
import glob, json, os, re, subprocess, sys, time
n, tag, items = int(sys.argv[1]), sys.argv[2], sys.argv[3].split()
studio = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
W = json.load(open(os.path.join(studio, "stories", f"day{n:03d}", "words.json"), encoding="utf-8"))
norm = lambda w: re.sub(r"[^a-z']", "", w.lower())
frames = []
for it in items:
    p = it.split(":"); b, w = int(p[0]), p[1]; off = int(p[2]) if len(p) > 2 else 0; k = int(p[3]) if len(p) > 3 else 1
    if b == 0: frames.append(int(w)); continue
    c = 0
    for x in W:
        if x["beat"] == b and norm(x["w"]).startswith(w):
            c += 1
            if c == k: frames.append(max(0, round(x["s"] * 30) + off)); break
    else: sys.exit(f"word {it} not found")
out = os.path.join(studio, "out", f"day{n:03d}", f"stills_{tag}"); os.makedirs(out, exist_ok=True)
env = dict(os.environ, COMP=f"Day{n}", REMOTION_TMP="D:/QuantumReels/.cache/temp/remotion", TEMP="D:/QuantumReels/.cache/temp/remotion", TMP="D:/QuantumReels/.cache/temp/remotion")
pr = subprocess.Popen(["node", "scripts/bridge-stills.mjs", out.replace("\\", "/") + "/s_", ",".join(map(str, frames)), "0.4"], cwd=studio, env=env,
                      stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace")
t0 = time.time(); log = []
while True:
    if len(glob.glob(os.path.join(out, "s_*.jpg"))) >= len(set(frames)) or pr.poll() is not None or time.time() - t0 > 1500: break
    time.sleep(2)
time.sleep(1); pr.kill()
try: log = pr.stdout.read().splitlines()
except Exception: pass
errs = [l for l in log if re.search(r"error|Error|throw", l)]
if errs: print("\n".join(errs[:15]))
from PIL import Image, ImageDraw
fs = sorted(glob.glob(os.path.join(out, "s_*.jpg")), key=lambda p: int(re.findall(r"(\d+)\.jpg", p)[0]))
if not fs: sys.exit("no stills")
ims = [Image.open(f) for f in fs]; w, h = ims[0].size; S = 0.6; Wd, Hd = int(w * S), int(h * S); cols = 7
sheet = Image.new("RGB", (cols * Wd, ((len(ims) + cols - 1) // cols) * Hd), "black")
for i, (f, im) in enumerate(zip(fs, ims)):
    im = im.convert("RGB").resize((Wd, Hd)); ImageDraw.Draw(im).text((6, 6), re.findall(r"(\d+)\.jpg", f)[0], fill="yellow")
    sheet.paste(im, ((i % cols) * Wd, (i // cols) * Hd))
p = os.path.join(studio, "out", f"day{n:03d}", f"sheet_{tag}.jpg"); sheet.save(p, quality=85); print(p, len(fs), "stills")
