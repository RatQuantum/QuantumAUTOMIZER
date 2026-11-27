"""KB-19: turn a day's anime stills into one full-length OpenToonz plate (reels/dayN-en/assets/video/toonz.mp4).
Run with the ComfyUI venv (it has torch + transformers for the depth split):
  D:\\Tools\\comfyui\\.venv\\Scripts\\python.exe tools/toonz/day_toonz.py 101 [--only s03] [--preview]

reels/dayN-en/docs/toonz_shots.json:
  {"stills": "D:/QuantumReels/opentoonz/day101/stills", "shots": [
     {"img": "s01", "at": 0, "move": "push", "fx": ["petals"], "glow": 1.0},
     {"img": "s02", "at": ["something", 1], "move": "panl", "fx": []}, ...]}
  at: seconds, or [word, nth] from the voice timings. move: push | pull | panl | panr | rise | sink.
  fx: petals | fireflies | drops | butterflies | motes. glow: bloom strength (0 = off).
Per shot, OpenToonz gets 5 columns: the still (far), a depth-masked mid layer, a depth-masked near layer (each pushed
more than the one behind it: multiplane parallax), a bright-pass layer through OpenToonz's Glow FX (bloom), and a
particle level (a numbered PNG sequence drawn here, deterministic) through Glow. tcomposer renders; ffmpeg joins the
shots with 0.33 s dissolves and cuts to the voice length."""
import argparse, glob, json, math, os, random, re, shutil, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
sys.path.insert(0, os.path.dirname(__file__)); import tnz_build
FPS = 30; W, H = 1080, 1920; OV = 10   # dissolve frames
ap = argparse.ArgumentParser(); ap.add_argument("n", type=int); ap.add_argument("--only"); ap.add_argument("--preview", action="store_true"); a = ap.parse_args()
R = f"reels/day{a.n}-en"; PROJ = f"D:/QuantumReels/opentoonz/day{a.n}"
spec = json.load(open(f"{R}/docs/toonz_shots.json", encoding="utf-8"))
dj = open(f"{R}/assets/data.js", encoding="utf-8").read()
WORDS = json.loads(re.search(r"WORDS = (\[.*?\]);", dj, re.S).group(1)); DUR = float(re.search(r"DURATION = ([\d.]+)", dj).group(1))
norm = lambda w: re.sub(r"[^a-z0-9']", "", w.lower())
def t_at(x):
    if isinstance(x, (int, float)): return float(x)
    w, n = x; k = 0
    for t0, t1, word in WORDS:
        if norm(word) == w:
            k += 1
            if k == n: return t0 - 0.15
    raise SystemExit(f"word {x} not found")
starts = [t_at(s["at"]) for s in spec["shots"]] + [DUR]

_depth = None
def depth(img):
    global _depth
    if _depth is None:
        from transformers import pipeline
        _depth = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf", device=0 if __import__("torch").cuda.is_available() else -1)
    d = np.array(_depth(img)["depth"].resize(img.size), dtype=np.float32)
    return (d - d.min()) / (d.max() - d.min() + 1e-6)   # 1 = near

def mask_layer(img, m, feather, path):
    al = Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(feather))
    out = img.convert("RGBA"); out.putalpha(al); out.save(path)

def particles(kind, n_frames, path_stem, seed):
    """Deterministic particle level: numbered RGBA PNGs path_stem.0001.png..."""
    rnd = random.Random(seed); cfg = {
        "petals": (46, (255, 170, 200), (5, 9), (0.6, 1.6), (-0.5, 0.5)), "drops": (70, (210, 235, 255), (2, 4), (2.5, 5.0), (-0.1, 0.1)),
        "fireflies": (40, (255, 225, 120), (3, 6), (-0.3, 0.3), (-0.4, 0.4)), "motes": (55, (255, 240, 200), (2, 4), (-0.2, 0.2), (-0.3, 0.3)),
        "butterflies": (14, (255, 190, 90), (9, 13), (-0.8, -0.2), (-0.6, 0.6))}[kind]
    N, col, (r0, r1), (vy0, vy1), (vx0, vx1) = cfg
    P = [dict(x=rnd.uniform(0, W), y=rnd.uniform(0, H), r=rnd.uniform(r0, r1), vy=rnd.uniform(vy0, vy1) * 4, vx=rnd.uniform(vx0, vx1) * 4,
              ph=rnd.uniform(0, 6.28), sp=rnd.uniform(0.05, 0.12)) for _ in range(N)]
    for f in range(n_frames):
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        for p in P:
            x = (p["x"] + p["vx"] * f + 18 * math.sin(p["ph"] + f * p["sp"])) % W; y = (p["y"] + p["vy"] * f) % H; r = p["r"]
            a = int(255 * (0.55 + 0.45 * math.sin(p["ph"] + f * p["sp"] * 1.7))) if kind in ("fireflies", "motes") else 235
            c = col + (a,)
            if kind == "drops": d.line([(x, y), (x - p["vx"], y - 18)], fill=c, width=2)
            elif kind == "petals": d.ellipse([x - r, y - r * 0.55, x + r, y + r * 0.55], fill=c)
            elif kind == "butterflies":
                fl = abs(math.sin(f * 0.5 + p["ph"])); d.ellipse([x - r, y - r * fl, x, y + r * fl * 0.6], fill=c); d.ellipse([x, y - r * fl, x + r, y + r * fl * 0.6], fill=c)
            else: d.ellipse([x - r, y - r, x + r, y + r], fill=c)
        im.save(f"{path_stem}.{f + 1:04d}.png")
    return f"{path_stem}..png"

MOVES = {"punch": dict(far=[1.0, 1.10], mid=[1.0, 1.16], near=[1.0, 1.24]), "push": dict(far=[1.0, 1.04], mid=[1.0, 1.07], near=[1.0, 1.11]), "pull": dict(far=[1.05, 1.0], mid=[1.08, 1.0], near=[1.12, 1.0]),
         "panl": dict(far=[1.06, 1.06], mid=[1.08, 1.08], near=[1.12, 1.12], dx=[0.25, -0.25]), "panr": dict(far=[1.06, 1.06], mid=[1.08, 1.08], near=[1.12, 1.12], dx=[-0.25, 0.25]),
         "rise": dict(far=[1.06, 1.06], mid=[1.08, 1.08], near=[1.12, 1.12], dy=[-0.35, 0.35]), "sink": dict(far=[1.06, 1.06], mid=[1.08, 1.08], near=[1.12, 1.12], dy=[0.35, -0.35])}

out_dir = f"{PROJ}/render"; os.makedirs(out_dir, exist_ok=True); clips = []
for i, s in enumerate(spec["shots"]):
    name = f"shot_{s['img']}"; t0, t1 = starts[i], starts[i + 1]   # named by still, so inserting a shot keeps the other renders
    F = int(round((t1 - t0) * FPS)) + (OV if i < len(spec["shots"]) - 1 else 0)
    if a.only and s["img"] not in a.only.split(","): clips.append((name, t0)); continue
    mp4 = f"{out_dir}/{name}.mp4"; still = f"{spec['stills']}/{s['img']}.png"
    tag = f"{s['img']} {F} {json.dumps(s, sort_keys=True)}"   # a render is reused only for the same still, length and settings
    if not a.only and os.path.exists(mp4) and os.path.exists(mp4 + ".src") and open(mp4 + ".src").read() == tag and os.path.getmtime(mp4) > os.path.getmtime(still):
        clips.append((name, t0)); print(name, "up to date"); continue   # already rendered from this still
    L = f"{PROJ}/layers/{name}"; shutil.rmtree(L, ignore_errors=True); os.makedirs(L)
    if s.get("cam") or s.get("face"):
        # KB-20 motion: the base plate is a moving sequence, not a still. "cam": a DepthFlow 3D camera move (dolly, orbit,
        # crane) on the still; "face": LivePortrait (blinks, breath, small head turns) under a gentle 2D push. OpenToonz then
        # composites the particle levels with Glow on top.
        if s.get("face"):
            subprocess.run([sys.executable, "tools/toonz/live_face.py", still, L, str(F), "--mood", s.get("mood", "serene"), "--crop", s.get("crop", "0,0.6")], check=True)
            src = Image.open(f"{L}/face.0001.png"); sc = max(W * 1.06 / src.width, H * 1.06 / src.height)
            base = dict(seq=f"{L}/face..png", push=MOVES[s.get("move", "push")]["mid"], dpi=120 / sc)
        else:
            cam = f"{L}/cam.mp4"; env = dict(os.environ, PYTHONUTF8="1", PYTHONIOENCODING="utf-8")
            subprocess.run([r"D:\Tools\depthflow\.venv\Scripts\python.exe", "tools/toonz/depth_cam.py", still, cam, s["cam"], f"{F / FPS:.3f}",
                            "--amp", str(s.get("amp", 1.3))], check=True, env=env, capture_output=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", cam, "-frames:v", str(F), f"{L}/cam.%04d.png"], check=True)
            n = len(glob.glob(f"{L}/cam.*.png"))
            for k in range(n + 1, F + 1): shutil.copy(f"{L}/cam.{n:04d}.png", f"{L}/cam.{k:04d}.png")   # hold the last frame if short
            base = dict(seq=f"{L}/cam..png", push=[1.0, 1.0])
        seqs = [dict(seq=particles(kind, F, f"{L}/fx{j}", seed=a.n * 100 + i * 10 + j), push=[1.0, 1.0], glow=dict(value=8, brightness=90))
                for j, kind in enumerate(s.get("fx", []))]
        tnz_build.build(dict(name=name, fps=FPS, frames=F, project=PROJ, layers=[base] + seqs), out_dir)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{out_dir}/frames/{name}.%04d.png", "-vf", "format=yuv420p",
                        "-c:v", "libx264", "-crf", "12", "-preset", "slow", mp4], check=True)
        open(mp4 + ".src", "w").write(tag); clips.append((name, t0)); print(name, s["img"], "motion", s.get("cam") or "face", F, "frames"); continue
    img = Image.open(f"{spec['stills']}/{s['img']}.png").convert("RGB")
    # fill the 9:16 frame with 12% headroom for the camera move
    sc = max(W * 1.12 / img.width, H * 1.12 / img.height); img = img.resize((round(img.width * sc), round(img.height * sc)), Image.LANCZOS)
    dm = depth(img); m1, m2 = s.get("mid", 0.45), s.get("near", 0.72)
    # true multiplane: a layer never also contains what sits in front of it (that showed as a ghost outline when the
    # layers moved apart), so the far and mid plates get the nearer regions painted out (OpenCV inpaint, slightly grown)
    import cv2
    rgb = np.asarray(img); k = np.ones((25, 25), np.uint8)
    hole = lambda m: cv2.dilate((m > 0.5).astype(np.uint8) * 255, k)
    near_m = np.clip((dm - m2) * 8, 0, 1); mid_m = np.clip((dm - m1) * 6, 0, 1)
    far_img = Image.fromarray(cv2.inpaint(rgb, hole(mid_m), 9, cv2.INPAINT_TELEA)); far_img.save(f"{L}/far.png")
    mid_img = Image.fromarray(cv2.inpaint(rgb, hole(near_m), 9, cv2.INPAINT_TELEA))
    mask_layer(mid_img, mid_m * 1.0 + 0, 6, f"{L}/mid.png"); mask_layer(img, near_m, 4, f"{L}/near.png")
    # bloom baked here (OpenToonz Glow on a full-frame layer greyed the whole picture): blurred bright-pass, screen-like over the plate
    g = s.get("glow", 1.0)
    lum = np.asarray(img.convert("L"), dtype=np.float32) / 255
    bl = img.filter(ImageFilter.GaussianBlur(28)); mask_layer(bl, np.asarray(Image.fromarray(((np.clip((lum - 0.7) * 3, 0, 1)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(28)), np.float32) / 255 * 0.55 * g, 0, f"{L}/bright.png")
    mv = MOVES[s.get("move", "push")]; dx = mv.get("dx", [0, 0]); dy = mv.get("dy", [0, 0])
    layers = [dict(png=f"{L}/far.png", push=mv["far"], x=[v * 0.5 for v in dx], y=[v * 0.5 for v in dy]),
              dict(png=f"{L}/mid.png", push=mv["mid"], x=[v * 0.8 for v in dx], y=[v * 0.8 for v in dy]),
              dict(png=f"{L}/near.png", push=mv["near"], x=dx, y=dy, sway=[0.012, 75] if s.get("sway", True) else None)]
    if g > 0: layers.append(dict(png=f"{L}/bright.png", push=mv["mid"], x=[v * 0.8 for v in dx], y=[v * 0.8 for v in dy]))
    seqs = []
    for j, kind in enumerate(s.get("fx", [])):
        seqs.append(dict(seq=particles(kind, F, f"{L}/fx{j}", seed=a.n * 100 + i * 10 + j), push=[1.0, 1.0], glow=dict(value=8, brightness=90)))
    tnz_build.build(dict(name=name, fps=FPS, frames=F, project=PROJ, layers=layers + seqs), out_dir)
    mp4 = f"{out_dir}/{name}.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{out_dir}/frames/{name}.%04d.png", "-vf", "format=yuv420p",
                    "-c:v", "libx264", "-crf", "12", "-preset", "slow", mp4], check=True)
    open(mp4 + ".src", "w").write(tag); clips.append((name, t0)); print(name, s["img"], f"{t0:.2f}-{t1:.2f}s", F, "frames")
if a.only: sys.exit()
# join with dissolves: each clip has OV extra frames that overlap the next one
inputs, fc, prev, acc = [], [], "[0:v]", 0.0
for i, (name, t0) in enumerate(clips): inputs += ["-i", f"{out_dir}/{name}.mp4"]
for i in range(1, len(clips)):
    off = clips[i][1] - clips[0][1]
    fc.append(f"{prev}[{i}:v]xfade=transition=fade:duration={OV / FPS:.3f}:offset={off:.3f}[v{i}]"); prev = f"[v{i}]"
dst = f"{R}/assets/video/toonz.mp4"; os.makedirs(os.path.dirname(dst), exist_ok=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(fc), "-map", prev, "-t", f"{DUR:.3f}",
                "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-pix_fmt", "yuv420p", "-r", str(FPS), dst], check=True)
print("toonz plate", dst, DUR, "s")
