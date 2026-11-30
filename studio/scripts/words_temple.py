"""Make studio/stories/dayNNN/words.json ([{w, s, e, beat}]) for a temple reel's story.ts.

From the real take when it matches the script (reels/dayN-en/assets/audio/words.json [[s, e, word], ...] plus
lines.json [[s, e, line_id, voice], ...]; beat = the line's number, c1 -> 1), else a provisional one at 3.4 words/s
from docs/script.json (lessons-summary: re-check camera speeds once the real voice lands). Copies voice.wav and
bed.wav to studio/public/dayNNN/ when they exist.

    python -X utf8 studio/scripts/words_temple.py 106 [--provisional]
"""
import json, os, shutil, sys

day = int(sys.argv[1])
prov = "--provisional" in sys.argv
root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
reel = os.path.join(root, "reels", f"day{day}-en")
out_dir = os.path.join(root, "studio", "stories", f"day{day:03d}")
pub = os.path.join(root, "studio", "public", f"day{day:03d}")
os.makedirs(out_dir, exist_ok=True); os.makedirs(pub, exist_ok=True)
script = json.load(open(os.path.join(reel, "docs", "script.json"), encoding="utf-8-sig"))
ids = [r[0] for r in script]
A = os.path.join(reel, "assets", "audio")
words = []
lines_p = os.path.join(A, "lines.json")
if not prov and os.path.exists(lines_p):
    lines = json.load(open(lines_p, encoding="utf-8-sig"))
    if [l[2] for l in lines] != ids:
        sys.exit(f"lines.json has {[l[2] for l in lines]}, script has {ids}: rebuild the voice first (or pass --provisional)")
    for s, e, w in json.load(open(os.path.join(A, "words.json"), encoding="utf-8-sig")):
        mid = (s + e) / 2
        beat = next((i + 1 for i, l in enumerate(lines) if l[0] - 0.05 <= mid <= l[1] + 0.05), None)
        if beat is None: beat = min(range(len(lines)), key=lambda i: min(abs(mid - lines[i][0]), abs(mid - lines[i][1]))) + 1
        words.append({"w": w, "s": round(s, 3), "e": round(e, 3), "beat": beat})
    src = "real take"
    for n in ("voice.wav", "bed.wav"):
        if os.path.exists(os.path.join(A, n)): shutil.copyfile(os.path.join(A, n), os.path.join(pub, n))
else:
    t = 0.06
    for i, row in enumerate(script):
        ws = [w for w in row[1].replace('"', " ").split() if w.strip()]
        for w in ws:
            d = 0.12 + 0.045 * len(w)
            words.append({"w": w, "s": round(t, 3), "e": round(t + d, 3), "beat": i + 1}); t += d + 0.04
        t += 0.12
    src = "provisional (3.4 words/s)"
json.dump(words, open(os.path.join(out_dir, "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(f"{len(words)} words, {words[-1]['e']:.2f} s, {src} -> {out_dir}")
