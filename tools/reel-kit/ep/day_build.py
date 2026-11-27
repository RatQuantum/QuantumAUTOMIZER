"""Build one "Why we do what we do" day end to end (Days 92+). Run from the repo root with the venv Python:
  set PYTHONUTF8=1 & set SONIC_PI_SAMPLES=D:\\QuantumReels\\.cache\\sonic-pi-samples & set KOKORO_DIR=D:\\QuantumReels\\models\\kokoro
  D:\\QuantumReels\\venv\\Scripts\\python.exe tools\\reel-kit\\ep\\day_build.py 92 [--stages scaffold,voice,page,bed,render,send]

You write per day: docs/script.json, docs/meta.txt ([[title "A|B", "#n", CTA, emoji, desc, who], key]), docs/names.txt,
assets/spec.js. Optional Blender plates (KB-18: wide hero shots only): assets/video/hero.mp4 (3 s, opens the reel, held on
assets/img/hold_open.jpg until "stay") and assets/video/hero_end.mp4 + assets/img/hold_end.jpg from docs/plates.json "end_at".
Stages:
  scaffold  folder + kit files (from day91-en; the kit js always refreshed from tools/reel-kit/ep)
  voice     Kokoro am_michael 1.08 + whisper timings, then each heard word is aligned back to the script's spelling
  page      index.html from the template, KB-18 fixes (title inside the grid crop, dark page), Blender plates if present
  bed       raga bed at -19 LUFS, light ducking, no bell (rule 7f)
  render    HyperFrames delivery quality, loudnorm -14.5, cover at 0.8 s, retention brain, critic
  send      full-quality mp4 + cover to the owner's Telegram Saved Messages"""
import argparse, difflib, glob, json, os, re, shutil, subprocess, sys
PY = sys.executable; ROOT = os.getcwd()
ap = argparse.ArgumentParser(); ap.add_argument("n", type=int)
ap.add_argument("--stages", default="scaffold,voice,page,bed,render,send"); a = ap.parse_args()
N = a.n; R = f"reels/day{N}-en"; MP4 = f"{R}/day{N}-english.mp4"; COVER = f"{R}/day{N}-cover.jpg"
ST = a.stages.split(","); norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
def run(cmd, **k): print("+", cmd if isinstance(cmd, str) else " ".join(cmd)); return subprocess.run(cmd, check=True, **k)

if "scaffold" in ST:
    src = "reels/day91-en"
    for d in ("tools", "compositions", "docs", "reviews", "assets/audio", "assets/sfx", "assets/fonts", "assets/img", "assets/video"): os.makedirs(f"{R}/{d}", exist_ok=True)
    for f in ("AGENTS.md", "CLAUDE.md", "hyperframes.json"): shutil.copy(f"{src}/{f}", f"{R}/{f}")
    open(f"{R}/package.json", "w").write(open(f"{src}/package.json").read().replace("day91-en", f"day{N}-en"))
    if not os.path.exists(f"{R}/meta.json"): json.dump({"id": f"day{N}-en", "name": f"day{N}-en", "createdAt": "2026-11-24T00:00:00.000Z"}, open(f"{R}/meta.json", "w"), indent=2)
    for f in glob.glob(f"{src}/assets/fonts/*"): shutil.copy(f, f"{R}/assets/fonts/")
    for f in ("gsap.min.js", "springs.js", "main.js"): shutil.copy(f"{src}/assets/{f}", f"{R}/assets/{f}")
    for f in glob.glob("tools/reel-kit/ep/*.js") + ["tools/reel-kit/ep/three-LICENSE.txt"]: shutil.copy(f, f"{R}/assets/")
    shutil.copy(f"{src}/assets/sfx/CREDITS.md", f"{R}/assets/sfx/CREDITS.md"); print("scaffold", R)

if "voice" in ST:
    prompt = open(f"{R}/docs/names.txt", encoding="utf-8").read().strip()
    for tries in range(3):   # Kokoro on Windows sometimes segfaults; a retry always got through
        p = subprocess.run([PY, "tools/reel-kit/voice_build.py", R, "am_michael", "1.08", prompt], capture_output=True, text=True, encoding="utf-8", errors="replace")
        if p.returncode == 0: break
        print("voice retry", tries + 1, p.stderr[-300:])
    else: raise SystemExit("voice failed")
    # align whisper's words to the script so names and re-hook words ("Wait", "But") are spelled as written
    s = open(f"{R}/assets/data.js", encoding="utf-8").read(); W = json.loads(re.search(r"WORDS = (\[.*?\]);", s, re.S).group(1))
    script = " ".join(r[1] for r in json.load(open(f"{R}/docs/script.json", encoding="utf-8"))).split()
    sm = difflib.SequenceMatcher(a=[norm(w[2]) for w in W], b=[norm(t) for t in script], autojunk=False); fixed = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "replace" and i2 - i1 == j2 - j1:
            for k in range(i2 - i1): fixed.append((W[i1 + k][2], script[j1 + k])); W[i1 + k][2] = script[j1 + k]
    s = re.sub(r"WORDS = \[.*?\];", lambda m: "WORDS = " + json.dumps(W) + ";", s, flags=re.S)
    open(f"{R}/assets/data.js", "w", encoding="utf-8").write(s); json.dump(W, open(f"{R}/assets/audio/words.json", "w", encoding="utf-8"))
    print("voice", re.search(r"DURATION = ([\d.]+)", s).group(1), "s; respelled:", fixed)

def words():
    s = open(f"{R}/assets/data.js", encoding="utf-8").read()
    return json.loads(re.search(r"WORDS = (\[.*?\]);", s, re.S).group(1)), float(re.search(r"DURATION = ([\d.]+)", s).group(1)), float(re.search(r"VOICE_DUR = ([\d.]+)", s).group(1))
def at(W, word, n=1, after=-1):
    k = 0
    for w in W:
        if w[0] > after and norm(w[2]) == word:
            k += 1
            if k == n: return w[0]
    raise SystemExit(f"word {word} #{n} not found")

if "page" in ST:
    (t, num, cta, emo, desc, who), key = json.load(open(f"{R}/docs/meta.txt", encoding="utf-8"))
    run([PY, "tools/reel-kit/ep/make_index.py", R, t, num, cta, emo, desc, f"💬 Comment <b>“{cta}”</b> and send this to {who}", f"DAY {N} · FOLLOW FOR TOMORROW'S STORY"])
    p = f"{R}/index.html"; h = open(p, encoding="utf-8").read()
    h = h.replace("      #title {\n        top: 150px;", "      /* KB-18: inside the profile-grid crop (y 240-1680) */\n      #title {\n        top: 290px;")
    h = h.replace("        background: #7fb8e8;\n      }", "        background: #0b0710;\n      }", 1)
    W, D, VD = words(); open_p = os.path.exists(f"{R}/assets/video/hero.mp4"); end_p = os.path.exists(f"{R}/assets/video/hero_end.mp4")
    full_p = os.path.exists(f"{R}/assets/video/toonz.mp4")   # KB-19: a full-length OpenToonz plate (tools/toonz/day_toonz.py) under the overlays
    if full_p:
        h = h.replace("    </style>", "      video.plate { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; object-fit: cover; }\n    </style>", 1)
        h = re.sub(r'<div id="stage" class="clip" data-start="0" data-duration="[\d.]+" data-track-index="0" data-layout-ignore>',
                   '<div id="stage" style="position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden" data-layout-ignore>', h)
        h = h.replace('<canvas id="gl" width="1080" height="1920"></canvas>', '<canvas id="gl" width="1080" height="1920"></canvas>'
                      f'\n        <video id="toonz" class="clip plate" src="assets/video/toonz.mp4" muted playsinline data-start="0" data-duration="{D}" data-track-index="4"></video>', 1)
    elif open_p or end_p:
        css = """      .plate { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden; background: #0b0710; }
      video.plate, .plate img { width: 1080px; height: 1920px; object-fit: cover; display: block; }
    </style>"""
        h = h.replace("    </style>", css, 1)
        h = re.sub(r'<div id="stage" class="clip" data-start="0" data-duration="[\d.]+" data-track-index="0" data-layout-ignore>',
                   '<div id="stage" style="position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden" data-layout-ignore>', h)
        tags, tl = "", ""
        if open_p:
            hA = round(at(W, "stay") - 0.05 - 3, 2)
            tags += f'\n        <video id="heroA" class="clip plate" src="assets/video/hero.mp4" muted playsinline data-start="0" data-duration="3" data-track-index="4"></video>'
            tags += f'\n        <div id="holdA" class="clip plate" data-start="3" data-duration="{hA}" data-track-index="4"><img id="holdAimg" src="assets/img/hold_open.jpg" alt="" /></div>'
            tl += f'\n      window.__timelines["main"].fromTo("#holdAimg", {{ scale: 1 }}, {{ scale: 1.07, duration: {hA}, ease: "none" }}, 3);'
        if end_p:
            pl = json.load(open(f"{R}/docs/plates.json")); w0, n0 = pl["end_at"]; b0 = round(at(W, w0, n0) - 0.1, 2); b1 = round(b0 + 3, 2); bd = round(D - b1, 2)
            tags += f'\n        <video id="heroB" class="clip plate" src="assets/video/hero_end.mp4" muted playsinline data-start="{b0}" data-duration="3" data-track-index="4"></video>'
            tags += f'\n        <div id="holdB" class="clip plate" data-start="{b1}" data-duration="{bd}" data-track-index="4"><img id="holdBimg" src="assets/img/hold_end.jpg" alt="" /></div>'
            tl += f'\n      window.__timelines["main"].fromTo("#holdBimg", {{ scale: 1 }}, {{ scale: 1.08, duration: {bd}, ease: "none" }}, {b1});'
        h = h.replace('<canvas id="gl" width="1080" height="1920"></canvas>', '<canvas id="gl" width="1080" height="1920"></canvas>' + tags, 1)
        h = h.replace('window.__timelines["main"] = gsap.timeline({ paused: true });', 'window.__timelines["main"] = gsap.timeline({ paused: true });' + tl, 1)
    open(p, "w", encoding="utf-8").write(h); print("page", D, "plates", open_p, end_p)

if "bed" in ST:
    key = json.load(open(f"{R}/docs/meta.txt", encoding="utf-8"))[1]; W, D, VD = words()
    run([PY, "-c", "import sys,runpy,subprocess as s; sys.argv=['autobed.py',%r,%r]; s.run=lambda *a,**k: None; runpy.run_path('tools/reel-kit/ep/autobed.py', run_name='__main__')" % (R, key)])
    b = f"{R}/docs/bed.json"; d = json.load(open(b)); d["fx"] = [f for f in d["fx"] if f[0] != "bell"]; d["level"] = -19; d["duck"] = 0.3
    buts = [w[0] for w in W if norm(w[2]) == "but"]
    for f in d["fx"]:
        if f[0] == "vinyl_rewind" and len(buts) > 1: f[1] = round(buts[1], 2)   # c1's "But" is the hook; the rewind marks the story's turn
    json.dump(d, open(b, "w")); run([PY, "tools/reel-kit/ep/raga_bed.py", R, b])

if "render" in ST:
    run("npx --yes hyperframes@0.8.222 render --quality delivery", shell=True, cwd=R)
    mp4 = max(glob.glob(f"{R}/renders/*.mp4"), key=os.path.getmtime)
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp4, "-c:v", "copy", "-af", "loudnorm=I=-14.5:TP=-2:LRA=9", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", MP4])
    run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "0.8", "-i", MP4, "-frames:v", "1", "-q:v", "2", COVER])
    out = subprocess.run([PY, "-I", "tools/reel-kit/brain/retention_brain.py", MP4, "--words", f"{R}/assets/audio/words.json"], capture_output=True, text=True).stdout
    print("\n".join(l for l in out.splitlines() if "per_second" not in l))
    subprocess.run([PY, "tools/critic.py", MP4, "--lang", "en", "--no-whisper"], stdout=subprocess.DEVNULL)

if "send" in ST:
    t = json.load(open(f"{R}/docs/meta.txt", encoding="utf-8"))[0][0].replace("|", " ")
    cap = f"content/captions/day{N}-en.txt"; extra = [cap, "--text-file", cap] if os.path.exists(cap) else []
    subprocess.run(["powershell", "-ExecutionPolicy", "Bypass", "-File", "tools/telegram_send.ps1", MP4, COVER, *extra[:1], "--caption", f"Day {N} · {t.title()} · full quality for Instagram (v2: replaces the earlier one)", *extra[1:]])
print("day_build done", N, ST)
