"""Day 91 finish after a voice take: fix whisper's "Wait", retime index.html + bed from the word timings, render, loudnorm,
cover, retention brain, critic.  Run from the repo root with the venv Python:
  set PYTHONUTF8=1 & set SONIC_PI_SAMPLES=D:\\QuantumReels\\.cache\\sonic-pi-samples
  D:\\QuantumReels\\venv\\Scripts\\python.exe reels\\day91-en\\tools\\finish.py"""
import json, re, subprocess, sys, glob, os
R = "reels/day91-en"; PY = sys.executable
norm = lambda w: re.sub(r"[^a-z']", "", w.lower())
# ---- 1. whisper mishears the opening "Wait," of c6 ("way", "weight"): it is always the word before "too short"
s = open(f"{R}/assets/data.js", encoding="utf-8").read()
W = json.loads(re.search(r"WORDS = (\[.*?\]);", s, re.S).group(1))
for k in range(len(W) - 1):
    if norm(W[k + 1][2]) == "too" and norm(W[k][2]) in ("way", "weight", "wait"): W[k][2] = "Wait,"
s = re.sub(r"WORDS = \[.*?\];", lambda m: "WORDS = " + json.dumps(W) + ";", s, flags=re.S)
open(f"{R}/assets/data.js", "w", encoding="utf-8").write(s)
json.dump(W, open(f"{R}/assets/audio/words.json", "w", encoding="utf-8"))
D = float(re.search(r"DURATION = ([\d.]+)", s).group(1)); VD = float(re.search(r"VOICE_DUR = ([\d.]+)", s).group(1))
def at(word, n=1, after=-1):
    k = 0
    for w in W:
        if w[0] > after and norm(w[2]) == word:
            k += 1
            if k == n: return w[0]
    raise SystemExit(f"word {word} #{n} not found")
stay, but5 = at("stay"), at("but", 3)
t_that = at("that's"); lamp_but = at("but", 1, after=t_that)          # "But why a lamp?"
print("stay", stay, "rope but", but5, "lamp but", lamp_but, "duration", D)
# ---- 2. retime the page
p = f"{R}/index.html"; h = open(p, encoding="utf-8").read()
hA = round(stay - 0.05 - 3, 2); hB0 = round(lamp_but - 0.1, 2); hB1 = round(hB0 + 3, 2); hBd = round(D - hB1, 2)
h = re.sub(r'(id="root"[^>]*data-duration=")[\d.]+', lambda m: m.group(1) + str(D), h)
h = re.sub(r'(id="vo"[^>]*data-duration=")[\d.]+', lambda m: m.group(1) + str(VD), h)
h = re.sub(r'(id="bed"[^>]*data-duration=")[\d.]+', lambda m: m.group(1) + str(D), h)
h = re.sub(r'(id="holdA" class="clip plate" data-start="3" data-duration=")[\d.]+', lambda m: m.group(1) + str(hA), h)
h = re.sub(r'(id="heroB"[^>]*data-start=")[\d.]+', lambda m: m.group(1) + str(hB0), h)
h = re.sub(r'(id="holdB" class="clip plate" data-start=")[\d.]+(" data-duration=")[\d.]+', lambda m: m.group(1) + str(hB1) + m.group(2) + str(hBd), h)
h = re.sub(r'(fromTo\("#holdAimg", \{ scale: 1 \}, \{ scale: 1.07, duration: )[\d.]+', lambda m: m.group(1) + str(hA), h)
h = re.sub(r'(fromTo\("#holdBimg", \{ scale: 1 \}, \{ scale: 1.08, duration: )[\d.]+(, ease: "none" \}, )[\d.]+', lambda m: m.group(1) + str(hBd) + m.group(2) + str(hB1), h)
open(p, "w", encoding="utf-8").write(h)
print(re.findall(r'id="(?:root|holdA|heroB|holdB)"[^>]*?data-duration="[\d.]+"', h))
# ---- 3. bed: autobed's cue words, then our fixes (no bell, rule 7f; the rewind on the rope's "But", not c1's)
subprocess.run([PY, "-c", "import sys,runpy; sys.argv=['autobed.py','%s','minor']; import subprocess as s; s.run=lambda *a,**k: None; runpy.run_path('tools/reel-kit/ep/autobed.py', run_name='__main__')" % R], check=True)
b = f"{R}/docs/bed.json"; d = json.load(open(b))
d["fx"] = [f for f in d["fx"] if f[0] != "bell"]
d["level"] = -19; d["duck"] = 0.3   # owner, Nov 23: "use music" -> the bed sits 3 dB under the voice, lighter ducking
for f in d["fx"]:
    if f[0] == "vinyl_rewind": f[1] = round(but5, 2)
json.dump(d, open(b, "w")); subprocess.run([PY, "tools/reel-kit/ep/raga_bed.py", R, b], check=True)
# ---- 4. render + finish
subprocess.run("npx --yes hyperframes@0.8.222 render --quality delivery", shell=True, check=True, cwd=R)
mp4 = max(glob.glob(f"{R}/renders/*.mp4"), key=os.path.getmtime)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp4, "-c:v", "copy", "-af", "loudnorm=I=-14.5:TP=-2:LRA=9", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"{R}/day91-english.mp4"], check=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "0.8", "-i", f"{R}/day91-english.mp4", "-frames:v", "1", "-q:v", "2", f"{R}/day91-cover.jpg"], check=True)
# ---- 5. score
subprocess.run([PY, "-I", "tools/reel-kit/brain/retention_brain.py", f"{R}/day91-english.mp4", "--words", f"{R}/assets/audio/words.json"])
subprocess.run([PY, "tools/critic.py", f"{R}/day91-english.mp4", "--lang", "en", "--no-whisper"], stdout=subprocess.DEVNULL)
# ---- 6. full-quality file + cover to the owner's Telegram Saved Messages (skips itself if not set up)
subprocess.run(["powershell", "-ExecutionPolicy", "Bypass", "-File", "tools/telegram_send.ps1", f"{R}/day91-english.mp4", f"{R}/day91-cover.jpg", "--caption", "Day 91 · full quality for Instagram"])
print("done", mp4)
