"""The caption agent: watch the video (4 frames), listen to it (Whisper), and write every platform's text.

For each video it produces:
  instagram.caption  facebook.caption  tiktok.caption  youtube.title / description / tags
with the brand's hook style, story, call to action, disclaimer, SEO keyword line and hashtags (content/autopilot/accounts.json).
Reels from our own pipeline already have a finished caption file: that text is kept as is, and only the YouTube title
and tags are written. Runs on the free local model (llm.py)."""
import glob
import os
import re
import shutil
import subprocess
from pathlib import Path

from common import PRIVATE, ROOT, ApiError, brand, brand_dir, log, video_seconds

MAX_IG_TAGS = 30
SCHEMA = {
    "type": "object",
    "properties": {
        "hook": {"type": "string"},
        "story": {"type": "string"},
        "keyword": {"type": "string"},
        "share_line": {"type": "string"},
        "seo_line": {"type": "string"},
        "keywords": {"type": "array", "items": {"type": "string"}},
        "hashtags": {"type": "array", "items": {"type": "string"}},
        "youtube_title": {"type": "string"},
        "youtube_tags": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["hook", "story", "keyword", "share_line", "seo_line", "keywords", "hashtags", "youtube_title",
                 "youtube_tags"],
}


def frames(video, outdir, n=4):
    ff = shutil.which("ffmpeg")
    dur = video_seconds(video) or 30
    os.makedirs(outdir, exist_ok=True)
    out = []
    for i in range(n):
        t = dur * (0.08 + 0.84 * i / max(n - 1, 1))
        p = os.path.join(outdir, f"f{i}.jpg")
        subprocess.run([ff, "-y", "-v", "error", "-ss", f"{t:.2f}", "-i", str(video), "-frames:v", "1",
                        "-vf", "scale=512:-2", p], check=False, timeout=120)
        if os.path.exists(p):
            out.append(p)
    return out


def transcribe(video, cache):
    if os.path.exists(cache):
        return Path(cache).read_text(encoding="utf-8")
    os.environ.setdefault("HF_HOME", r"D:\QuantumReels\.cache\huggingface")
    try:
        import numpy as np
        from faster_whisper import WhisperModel
        # decode with ffmpeg ourselves: faster-whisper's PyAV path breaks on newer PyAV releases
        raw = subprocess.run([shutil.which("ffmpeg"), "-v", "error", "-i", str(video), "-ac", "1", "-ar", "16000",
                              "-f", "f32le", "-"], capture_output=True, timeout=300).stdout
        audio = np.frombuffer(raw, dtype=np.float32)
        model = WhisperModel("small", device="cpu", compute_type="int8")
        segs, info = model.transcribe(audio, vad_filter=True)
        text = " ".join(s.text.strip() for s in segs).strip()
    except Exception as e:   # no speech, odd codec: captions still work from the frames and the note
        log(f"captioner: transcript failed for {video}: {e}")
        text = ""
    Path(cache).write_text(text, encoding="utf-8")
    return text


def tag(t):
    t = re.sub(r"[\s#.,!?;:'\"()\[\]{}/\\|+*&%$@^~`<>=-]+", "", str(t))
    return "#" + t if t else ""


def tags_unique(*groups, limit):
    seen, out = set(), []
    for g in groups:
        for t in g:
            h = tag(t)
            if h and h.lower() not in seen:
                seen.add(h.lower())
                out.append(h)
    return out[:limit]


def brand_context(b):
    parts = []
    if b.get("examples_glob"):
        for f in sorted(glob.glob(str(ROOT / b["examples_glob"])))[:2]:
            parts.append("EXAMPLE CAPTION:\n" + Path(f).read_text(encoding="utf-8")[:1500])
    d = brand_dir(b["key"])
    les = d / "lessons.md"
    if les.exists():
        pats = [l for l in les.read_text(encoding="utf-8").splitlines() if l.startswith("- **")][:5]
        if pats:
            parts.append("WHAT WORKS FOR THIS ACCOUNT (our own numbers):\n" + "\n".join(pats))
    bank = d / "hook-bank.md"
    if bank.exists():
        hooks = [l for l in bank.read_text(encoding="utf-8").splitlines() if l.startswith("- ")][:6]
        if hooks:
            parts.append("HOOKS THAT WENT VIRAL IN OUR NICHE (borrow the pattern, never copy):\n" + "\n".join(hooks))
    return "\n\n".join(parts)


def system_prompt(b):
    rules = "\n".join(f"- {r}" for r in b.get("rules", []))
    return (f"You write social media captions for {b['name']} (@{b['instagram']}).\n"
            f"About: {b['about']}\nAudience: {b['audience']}\nVoice: {b['voice']}\n"
            f"Language: {b['language']}.\nHard rules:\n{rules}\n"
            "- Only say what the video, transcript or owner's note supports. Never invent facts, numbers, prices, "
            "phone numbers or offers.\n- No emojis except at most one at the end of the hook.\n"
            "Answer only with JSON matching the schema.")


def user_prompt(b, transcript, note, existing):
    ask = ("Write: hook (one line, max 12 words, a curiosity gap with stakes that stops the scroll); "
           "story (2-4 short sentences that retell the video and give the payoff); keyword (ONE word in capitals that "
           "people can comment); share_line (completes 'send this to someone who ...'); seo_line (one line of 5-8 "
           "search phrases separated by commas, English); keywords (8 English search keywords); hashtags (5, no #, "
           "mix of big and niche); youtube_title (max 70 characters, searchable, curiosity, no hashtags); "
           "youtube_tags (12 English tags).")
    if existing:   # examples from other videos only confuse the model here
        return "\n\n".join([
            "This video already has its finished caption, below. Write youtube_title and youtube_tags about THIS "
            "video only (same story, same names); fill the other fields from the caption too.", ask,
            "THE FINISHED CAPTION:\n" + existing,
            "TRANSCRIPT OF THE VIDEO: " + (transcript.strip()[:2000] or "(no speech)")])
    parts = [ask, brand_context(b)]
    parts.append("OWNER'S NOTE: " + (note.strip() or "(none)"))
    parts.append("TRANSCRIPT OF THE VIDEO: " + (transcript.strip()[:3000] or "(no speech)"))
    parts.append("The images are 4 frames from the video, in order.")
    return "\n\n".join(p for p in parts if p)


def cta_line(b, d):
    cta = b.get("cta", "")
    if "{keyword}" in cta or "{share}" in cta:
        return cta.format(keyword=d["keyword"].strip().upper().strip('"'), share=d["share_line"].strip().rstrip("."))
    return cta


def assemble(b, d, existing=None):
    gen_tags = d.get("hashtags", [])
    yt_title = re.sub(r"\s+", " ", d.get("youtube_title", "")).strip().strip('"')[:90]
    if "#shorts" not in yt_title.lower():
        yt_title = (yt_title[:91] + " #Shorts").strip()
    yt_tags, total = [], 0
    for t in list(d.get("youtube_tags", [])) + list(d.get("keywords", [])):
        t = str(t).strip().strip("#")
        if t and t.lower() not in (x.lower() for x in yt_tags) and total + len(t) + 2 <= 450:
            yt_tags.append(t)
            total += len(t) + 2
    if existing:
        base = existing.strip()
        words = {w.lower() for w in re.findall(r"[^\W\d_]{5,}", base)}
        title_words = {w.lower() for w in re.findall(r"[^\W\d_]{5,}", yt_title.replace("#Shorts", ""))}
        if not title_words or len(title_words & words) < max(1, len(title_words) // 3):
            hook = base.splitlines()[0]
            yt_title = (re.sub(r"[^\w\s?!,.'-]", "", hook).strip()[:90] + " #Shorts").strip()   # the AI drifted
            yt_tags = [t for t in yt_tags if t.lower() in base.lower()] or yt_tags[:5]
        tiktok = base[:2200]
        desc = base
        return {"instagram": {"caption": base[:2200]}, "facebook": {"caption": base},
                "tiktok": {"caption": tiktok},
                "youtube": {"title": yt_title, "description": desc[:5000], "tags": yt_tags}}
    hook = d["hook"].strip()
    story = d["story"].strip()
    cta = cta_line(b, d)
    disc = b.get("disclaimer", "").strip()
    seo = d.get("seo_line", "").strip()
    ig_tags = tags_unique(b.get("base_hashtags", []), gen_tags, limit=8)
    blocks = [hook, story, cta, disc, seo, " ".join(ig_tags)]
    ig = "\n\n".join(x for x in blocks if x)
    fb = "\n\n".join(x for x in [hook, story, cta, disc, " ".join(ig_tags[:3])] if x)
    first = " ".join(re.split(r"(?<=[.!?])\s+", story)[:2])
    tt = "\n\n".join(x for x in [hook, first, cta, " ".join(tags_unique(b.get("base_hashtags", []), gen_tags,
                                                                          limit=5))] if x)
    desc = "\n\n".join(x for x in [hook, story, cta, disc, seo, " ".join(ig_tags[:3])] if x)
    return {"instagram": {"caption": ig[:2200]}, "facebook": {"caption": fb}, "tiktok": {"caption": tt[:2200]},
            "youtube": {"title": yt_title, "description": desc[:5000], "tags": yt_tags}}


def fallback(b, note, existing):
    """No local AI: keep the finished caption, or build a plain one from the owner's note."""
    first = (existing or note or b["name"]).strip().splitlines()[0][:90]
    d = {"hook": first, "story": (note or "").strip(), "keyword": "YES", "share_line": "needs to see this",
         "seo_line": "", "keywords": [], "hashtags": [], "youtube_title": first, "youtube_tags": [b["name"]]}
    return assemble(b, d, existing)


def write(item):
    """Fill item['captions'] for a queue item (needs item['brand'], item['video'])."""
    b = brand(item["brand"])
    work = PRIVATE / "work" / item["id"]   # frames + transcript stay out of the repo
    work.parent.mkdir(parents=True, exist_ok=True)
    existing = Path(item["caption_file"]).read_text(encoding="utf-8").strip() if item.get("caption_file") else None
    note = item.get("note", "")
    try:
        imgs = frames(item["video"], str(work) + "_frames")
        transcript = transcribe(item["video"], str(work) + ".transcript.txt")
        import llm
        d = llm.chat_json(system_prompt(b), user_prompt(b, transcript, note, existing), imgs, SCHEMA)
        missing = [k for k in SCHEMA["required"] if not d.get(k)]
        if missing and not existing:
            raise ApiError(f"local AI left out {missing}")
        caps = assemble(b, {**{k: d.get(k) or ([] if SCHEMA['properties'][k]['type'] == 'array' else '')
                               for k in SCHEMA["required"]}}, existing)
        item["captions_by"] = "local-ai"
    except (ApiError, OSError, ValueError, KeyError) as e:
        if not existing and not note:
            raise
        log(f"captioner: {item['id']}: local AI failed ({e}); using the fallback caption")
        caps = fallback(b, note, existing)
        item["captions_by"] = "fallback"
    item["captions"] = caps
    return caps


def preview(caps):
    y = caps["youtube"]
    return (f"INSTAGRAM\n{caps['instagram']['caption']}\n\n"
            f"YOUTUBE TITLE\n{y['title']}\nTAGS: {', '.join(y['tags'][:15])}\n\n"
            f"TIKTOK\n{caps['tiktok']['caption']}")
