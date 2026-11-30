"""Make studio/stories/dayNNN/words.json ([{w, s, e, beat}]) for story.ts.

From the real take when it exists (reels/dayNNN/voice/f5-F.words.json: [[s, e, word, line], ...], made by
tools/word_times.py), else a provisional one spread over the script table's times (lessons-summary: re-check the
camera speeds after the real voice lands). Also copies the take to studio/public/dayNNN/voice.wav.

    python -X utf8 studio/scripts/words_day.py 2
"""
import json, os, re, shutil, sys

day = int(sys.argv[1])
root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
reel = os.path.join(root, "reels", f"day{day:03d}")
out_dir = os.path.join(root, "studio", "stories", f"day{day:03d}")
pub = os.path.join(root, "studio", "public", f"day{day:03d}")
os.makedirs(out_dir, exist_ok=True); os.makedirs(pub, exist_ok=True)

real = os.path.join(reel, "voice", "f5-F.words.json")
if os.path.exists(real):
    rows = json.load(open(real, encoding="utf-8-sig"))
    words = [{"w": w, "s": round(s, 3), "e": round(e, 3), "beat": int(b)} for s, e, w, b in rows]
    wav = os.path.join(reel, "voice", "f5-F.wav")
    if os.path.exists(wav): shutil.copyfile(wav, os.path.join(pub, "voice.wav"))
    src = "real take"
else:
    lines = []
    for ln in open(os.path.join(reel, "script.md"), encoding="utf-8-sig"):
        m = re.match(r"\|\s*(\d+)\s*\|\s*([\d.]+)\s*\|\s*(.+?)\s*\|", ln)
        if m: lines.append((int(m.group(1)), float(m.group(2)), m.group(3)))
    end = None
    for ln in open(os.path.join(reel, "script.md"), encoding="utf-8-sig"):
        m = re.match(r"\|\s*end\s*\|\s*([\d.]+)", ln)
        if m: end = float(m.group(1))
    words = []
    for i, (n, t0, text) in enumerate(lines):
        t1 = (lines[i + 1][1] if i + 1 < len(lines) else (end or t0 + 4)) - 0.25
        ws = [w for w in text.replace('"', " ").split() if w.strip()]
        dur = (t1 - t0) / max(1, len(ws))
        for k, w in enumerate(ws): words.append({"w": w, "s": round(t0 + k * dur, 3), "e": round(t0 + (k + 0.9) * dur, 3), "beat": n})
    src = "provisional (script times)"
json.dump(words, open(os.path.join(out_dir, "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(f"words_day: {len(words)} words, {words[-1]['e']:.1f} s, {src} -> {out_dir}")
