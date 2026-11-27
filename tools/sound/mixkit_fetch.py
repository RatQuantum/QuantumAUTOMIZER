"""Search Mixkit's free sound effects / music by tag and download WAV originals (Mixkit free license, commercial use OK,
no account). Files go to D:\\QuantumReels\\sfx\\mixkit\\<id>.wav with catalog.json + CREDITS.md beside them.
  python tools/sound/mixkit_fetch.py list rain wind cow ...      (prints id | length | title per tag)
  python tools/sound/mixkit_fetch.py get 2393 1225 ...           (downloads those ids)
  python tools/sound/mixkit_fetch.py music indian flute          (stock music tags; ids print as m<id>)"""
import json, os, re, sys, urllib.request
OUT = r"D:\QuantumReels\sfx\mixkit"; os.makedirs(OUT, exist_ok=True); CAT = os.path.join(OUT, "catalog.json")
UA = {"User-Agent": "Mozilla/5.0 (compatible; reel-tools)"}
cat = json.load(open(CAT, encoding="utf-8")) if os.path.exists(CAT) else {}
def fetch(url): return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
def parse(html, kind):
    out = []
    for m in re.finditer(r'data-audio-player-preview-url-value="(https://assets\.mixkit\.co/(?:active_storage/)?(sfx|music)/(\d+)/[^"]+)"', html):
        seg = html[m.end(): m.end() + 3000]
        t = re.search(r'title">\s*([^<]+?)\s*<', seg); d = re.search(r'>\s*(\d+:\d{2})\s*<', seg)
        out.append(dict(id=("m" if m.group(2) == "music" else "") + m.group(3), kind=m.group(2), title=t.group(1) if t else "?", dur=d.group(1) if d else "?"))
    return out
cmd, args = sys.argv[1], sys.argv[2:]
if cmd in ("list", "music"):
    base = "https://mixkit.co/free-sound-effects/{}/" if cmd == "list" else "https://mixkit.co/free-stock-music/{}/"   # music: instrument/flute, mood/peaceful, tag/meditation
    for tag in args:
        try: items = parse(fetch(base.format(tag)).decode("utf-8", "ignore"), "sfx")
        except Exception as e: print(f"== {tag}: {e}"); continue
        print(f"== {tag} ({len(items)})")
        for it in items:
            cat[it["id"]] = dict(it, tag=tag); print(f"  {it['id']:>6} | {it['dur']:>5} | {it['title']}")
    json.dump(cat, open(CAT, "w", encoding="utf-8"), indent=1)
elif cmd == "get":
    cred = os.path.join(OUT, "CREDITS.md"); lines = open(cred, encoding="utf-8").read().splitlines() if os.path.exists(cred) else ["# Mixkit sounds (Mixkit free license: https://mixkit.co/license/)", ""]
    for i in args:
        kind = "music" if i.startswith("m") else "sfx"; n = i.lstrip("m"); dst = os.path.join(OUT, f"{i}.wav")
        if not os.path.exists(dst):
            for ext in (".wav", ".mp3", "-preview.mp3"):
                try:
                    data = fetch(f"https://assets.mixkit.co/active_storage/sfx/{n}/{n}{ext}" if kind == "sfx" else f"https://assets.mixkit.co/music/{n}/{n}{ext}")
                    if ext != ".wav": dst = os.path.join(OUT, f"{i}.mp3")
                    open(dst, "wb").write(data); break
                except Exception: continue
        t = cat.get(i, {}).get("title", "?"); line = f"- {i}: {t} (https://mixkit.co, {kind})"
        if line not in lines: lines.append(line)
        print("got", i, t, os.path.basename(dst), os.path.getsize(dst) // 1024, "KB")
    open(cred, "w", encoding="utf-8").write("\n".join(lines) + "\n")
