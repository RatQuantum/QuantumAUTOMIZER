"""KB-19: make a day's anime stills with the local ComfyUI (D:\\Tools\\comfyui, Animagine XL 4.0, anime 4x upscaler).
  D:\\Tools\\comfyui\\.venv\\Scripts\\python.exe tools/toonz/comfy_gen.py reels/day101-en/docs/stills.json [--only s01,s04] [--seeds 2]
Starts ComfyUI (--lowvram, GTX 1060) if it is not already listening on 127.0.0.1:8188, queues one SDXL txt2img per still and seed
at 768x1344, upscales x4 with RealESRGAN_x4plus_anime_6B and saves <id>.png (seed 1) / <id>_b.png (seed 2) at 1215x2160 in "out".
Prompts never name the reference artist (KB-19)."""
import argparse, json, os, shutil, subprocess, sys, time, urllib.request
CU = r"D:\Tools\comfyui"; URL = "http://127.0.0.1:8188"
ap = argparse.ArgumentParser(); ap.add_argument("spec"); ap.add_argument("--only"); ap.add_argument("--seed0", type=int, default=1010); a = ap.parse_args()
S = json.load(open(a.spec, encoding="utf-8")); os.makedirs(S["out"], exist_ok=True)

def up():
    try: urllib.request.urlopen(URL + "/system_stats", timeout=3); return True
    except Exception: return False
if not up():
    log = open(os.path.join(CU, "server.log"), "a")
    subprocess.Popen([os.path.join(CU, ".venv", "Scripts", "python.exe"), "main.py", "--lowvram", "--listen", "127.0.0.1", "--port", "8188",
                      "--disable-auto-launch"], cwd=CU, stdout=log, stderr=log, creationflags=0x08000000)
    for _ in range(180):
        if up(): break
        time.sleep(2)
    else: raise SystemExit("ComfyUI did not start; see D:\\Tools\\comfyui\\server.log")

def graph(pos, neg, seed, prefix):
    return {
        "1": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": "animagine-xl-4.0-opt.safetensors"}},
        "2": {"class_type": "CLIPTextEncode", "inputs": {"text": pos, "clip": ["1", 1]}},
        "3": {"class_type": "CLIPTextEncode", "inputs": {"text": neg, "clip": ["1", 1]}},
        "4": {"class_type": "EmptyLatentImage", "inputs": {"width": 768, "height": 1344, "batch_size": 1}},
        "5": {"class_type": "KSampler", "inputs": {"model": ["1", 0], "positive": ["2", 0], "negative": ["3", 0], "latent_image": ["4", 0],
              "seed": seed, "steps": 24, "cfg": 5.0, "sampler_name": "euler_ancestral", "scheduler": "normal", "denoise": 1.0}},
        "6": {"class_type": "VAEDecode", "inputs": {"samples": ["5", 0], "vae": ["1", 2]}},
        "7": {"class_type": "UpscaleModelLoader", "inputs": {"model_name": "RealESRGAN_x4plus_anime_6B.pth"}},
        "8": {"class_type": "ImageUpscaleWithModel", "inputs": {"upscale_model": ["7", 0], "image": ["6", 0]}},
        "9": {"class_type": "ImageScale", "inputs": {"image": ["8", 0], "upscale_method": "lanczos", "width": 1215, "height": 2160, "crop": "center"}},
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": prefix}}}

only = set(a.only.split(",")) if a.only else None; jobs = []
for st in S["stills"]:
    if only and st["id"] not in only: continue
    pos = st["p"] if st.get("raw") else (S["krishna"] + ", " if st.get("k") else "") + st["p"] + ", " + S["look"]   # raw: the still carries its whole prompt
    for k in range(st.get("seeds", 1)):
        name = st["id"] + ("" if k == 0 else "_" + "bcdefg"[k - 1]); seed = a.seed0 + sum(map(ord, st["id"])) * 97 + k * 101
        body = json.dumps({"prompt": graph(pos, S["neg"], seed, "qr_" + name)}).encode()
        r = json.load(urllib.request.urlopen(urllib.request.Request(URL + "/prompt", body, {"Content-Type": "application/json"})))
        jobs.append((r["prompt_id"], name)); print("queued", name, seed, flush=True)
t0 = time.time()
for pid, name in jobs:
    while True:
        h = json.load(urllib.request.urlopen(f"{URL}/history/{pid}"))
        if pid in h:
            st = h[pid].get("status", {})
            if st.get("status_str") == "error": print("FAILED", name, st.get("messages", [])[-1:]); break
            img = h[pid]["outputs"]["10"]["images"][0]
            shutil.copy(os.path.join(CU, "output", img.get("subfolder", ""), img["filename"]), os.path.join(S["out"], name + ".png"))
            print("done", name, f"{time.time() - t0:.0f}s", flush=True); break
        time.sleep(3)
