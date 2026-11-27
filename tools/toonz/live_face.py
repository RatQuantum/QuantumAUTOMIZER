"""KB-20: bring a Krishna close-up to life (blinks, breathing smile, small head turns) with LivePortrait in ComfyUI
(ComfyUI-AdvancedLivePortrait, no driving video). Writes a numbered PNG sequence OUT_DIR/face.0001.png...
  D:\\Tools\\comfyui\\.venv\\Scripts\\python.exe tools/toonz/live_face.py STILL.png OUT_DIR FRAMES [--mood serene|closed]
The expressions stay serene and holy (owner rule): soft smile, slow blinks, tiny yaw/pitch, never a smirk."""
import argparse, glob, json, os, shutil, subprocess, sys, time, urllib.request
CU = r"D:\Tools\comfyui"; URL = "http://127.0.0.1:8188"
ap = argparse.ArgumentParser(); ap.add_argument("still"); ap.add_argument("out"); ap.add_argument("frames", type=int); ap.add_argument("--mood", default="serene"); ap.add_argument("--crop", default="0,0.6", help="top,bottom of the head band (fraction of height)"); a = ap.parse_args()

def up():
    try: urllib.request.urlopen(URL + "/system_stats", timeout=3); return True
    except Exception: return False
if not up():
    log = open(os.path.join(CU, "server.log"), "a")
    subprocess.Popen([os.path.join(CU, ".venv", "Scripts", "python.exe"), "main.py", "--lowvram", "--listen", "127.0.0.1", "--port", "8188", "--disable-auto-launch"],
                     cwd=CU, stdout=log, stderr=log, creationflags=0x08000000)
    for _ in range(180):
        if up(): break
        time.sleep(2)
inp = os.path.join(CU, "input"); os.makedirs(inp, exist_ok=True); name = "lp_" + os.path.basename(a.still)
# only the head band goes through LivePortrait (full-size frames ran this PC out of RAM); it is pasted back per frame
from PIL import Image
full = Image.open(a.still).convert("RGB"); c0, c1 = [float(v) for v in a.crop.split(",")]; y0, y1 = int(full.height * c0), int(full.height * c1)
full.crop((0, y0, full.width, y1)).save(os.path.join(inp, name))

def ed(i, link, **k):
    base = dict(rotate_pitch=0, rotate_yaw=0, rotate_roll=0, blink=0, eyebrow=0, wink=0, pupil_x=0, pupil_y=0, aaa=0, eee=0, woo=0, smile=0,
                src_ratio=1, sample_ratio=1, sample_parts="OnlyExpression", crop_factor=1.7); base.update(k)
    node = {"class_type": "ExpressionEditor", "inputs": base}
    if link is None: node["inputs"]["src_image"] = ["1", 0]
    else: node["inputs"]["motion_link"] = [link, 1]
    return node

closed = a.mood == "closed"   # eyes already closed (playing the flute): breathe and sway, no blinks
poses = [dict(smile=0.35, rotate_yaw=2.5, rotate_pitch=-1),                                  # 1 soft smile, turn a little
         dict(smile=0.35, rotate_yaw=2.5, rotate_pitch=-1, blink=(0 if closed else -14)),   # 2 blink
         dict(smile=0.5, rotate_yaw=-2.5, rotate_pitch=0.5, pupil_x=(0 if closed else -2)), # 3 the other way, warmer
         dict(smile=0.25, rotate_roll=1.5, rotate_pitch=-1.5)]                               # 4 gentle tilt
g = {"1": {"class_type": "LoadImage", "inputs": {"image": name}}}; prev = None
for i, p in enumerate(poses):
    g[str(10 + i)] = ed(i, prev, **p); prev = str(10 + i)
# [pose] = [frames to change] : [frames to hold]; a slow loop with blinks every ~2-3 s
cmd = "1=12:14\n2=3:0\n1=3:14\n3=16:16\n2=3:0\n3=3:12\n4=12:8\n1=12:6"   # ~114 frames, looped to the shot (206 ran out of RAM)
g["20"] = {"class_type": "AdvancedLivePortrait", "inputs": {"retargeting_eyes": 0, "retargeting_mouth": 0, "crop_factor": 1.7, "turn_on": True,
           "tracking_src_vid": False, "animate_without_vid": True, "command": cmd, "src_images": ["1", 0], "motion_link": [prev, 1]}}
g["30"] = {"class_type": "SaveImage", "inputs": {"images": ["20", 0], "filename_prefix": "lp_face"}}
r = json.load(urllib.request.urlopen(urllib.request.Request(URL + "/prompt", json.dumps({"prompt": g}).encode(), {"Content-Type": "application/json"})))
pid = r["prompt_id"]
while True:
    h = json.load(urllib.request.urlopen(f"{URL}/history/{pid}"))
    if pid in h: break
    time.sleep(3)
st = h[pid].get("status", {})
if st.get("status_str") == "error": raise SystemExit(f"LivePortrait failed: {st.get('messages', [])[-1:]}")
imgs = h[pid]["outputs"]["30"]["images"]; os.makedirs(a.out, exist_ok=True)
for f in glob.glob(os.path.join(a.out, "face.*.png")): os.remove(f)
for k in range(a.frames):   # loop the performance to the shot length
    im = imgs[k % len(imgs)]
    band = Image.open(os.path.join(CU, "output", im.get("subfolder", ""), im["filename"])).convert("RGB")
    fr = full.copy(); fr.paste(band.resize((full.width, y1 - y0)), (0, y0)); fr.save(os.path.join(a.out, f"face.{k + 1:04d}.png"))
print("live face", len(imgs), "frames ->", a.frames, a.out)
