"""Write a temple day's docs/sound.json from a compact cue list keyed to (line, word prefix, k), resolved to seconds
from studio/stories/dayNNN/words.json (the same take sfx_mix plays), then mix the bed and the -14 LUFS voice+bed.

    python -X utf8 studio/scripts/sound_plan.py <spec.json>
spec: {"day": 111, "music": "m680", "swell": [[0,0],[[2,"one"],-6],...], "cues": [["2908", 0, -7, {"len":2.6}], ["788", [1,"thousand",1,-0.05], -9, {}], ...],
       "level": -17}   (an at of [line, prefix, k, offset] or a number of seconds)
"""
import json, os, re, subprocess, sys
spec = json.load(open(sys.argv[1], encoding="utf-8"))
n = spec["day"]; root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
W = json.load(open(os.path.join(root, "studio", "stories", f"day{n:03d}", "words.json"), encoding="utf-8"))
norm = lambda w: re.sub(r"[^a-z']", "", w.lower())
def sec(at):
    if isinstance(at, (int, float)): return float(at)
    b, w, k = at[0], at[1], at[2] if len(at) > 2 else 1; off = at[3] if len(at) > 3 else 0.0; c = 0
    for x in W:
        if x["beat"] == b and norm(x["w"]).startswith(w):
            c += 1
            if c == k: return round(max(0.0, x["s"] + off), 3)
    raise SystemExit(f"day {n}: word {at} not found")
d = {"music": {"file": spec["music"], "from": spec.get("from", 0.0), "fade_in": 0.02, "gain_db": spec.get("gain", -3), "duck_db": -6,
               "swell": [[sec(t), db] for t, db in spec["swell"]]}, "level": spec.get("level", -17),
     "cues": [dict(f=c[0], at=sec(c[1]), db=c[2], **(c[3] if len(c) > 3 else {})) for c in spec["cues"]]}
R = os.path.join(root, "reels", f"day{n}-en")
json.dump(d, open(os.path.join(R, "docs", "sound.json"), "w", encoding="utf-8"), indent=1)
env = dict(os.environ, PYTHONUTF8="1")
p = subprocess.run([sys.executable, "tools/sound/sfx_mix.py", str(n)], cwd=root, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace")
print((p.stdout + p.stderr).strip().splitlines()[-1])
A = os.path.join(R, "assets", "audio"); out = os.path.join(root, "studio", "out", f"day{n:03d}"); os.makedirs(out, exist_ok=True)
tail = spec.get("tail")  # serial parts: let the bed thin out under the last line (KB-30 #6) is done in the swell; nothing here
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(A, "voice.wav"), "-i", os.path.join(A, "bed.wav"), "-filter_complex",
                "[0:a][1:a]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", os.path.join(out, "mix.wav")], check=True)
print(f"day {n}: {len(d['cues'])} cues, mix -> {out}\\mix.wav")
