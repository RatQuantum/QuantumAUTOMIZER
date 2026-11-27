"""Shared bits for the autopilot: paths, config, secrets, JSON state, HTTP with retries, caption parsing.

Secrets never live in this repo (it is public). They come from environment variables (set once with `setx`), and
tokens that refresh themselves (TikTok) are kept in D:\\QuantumReels\\.cache\\autopilot\\ (see SETUP.md)."""
import datetime as dt
import json
import os
import re
import shutil
import statistics
import subprocess
import time
from pathlib import Path

for _s in (__import__("sys").stdout, __import__("sys").stderr):   # Tamil text must never crash a log line
    try:
        _s.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError):
        pass

ROOT = Path(__file__).resolve().parents[2]            # D:\QuantumReels\QuantumAUTOMIZER
DATA = Path(os.environ.get("AUTOPILOT_DATA_DIR") or ROOT / "content" / "autopilot")  # public state: post log, metrics, research, lessons
CAPTIONS = ROOT / "content" / "captions"
REELS = ROOT / "reels"
PRIVATE = Path(os.environ.get("AUTOPILOT_PRIVATE_DIR", r"D:\QuantumReels\.cache\autopilot"))  # tokens, lock files
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))

DEFAULT_CONFIG = {
    "live": False,                      # False = dry run: everything is checked and logged, nothing is posted
    "platforms": ["instagram", "facebook", "tiktok"],
    "post_time": "19:00",               # IST, used when a reel is queued without --at
    "graph_version": "v24.0",
    "tiktok_mode": "inbox",             # "inbox" = lands in TikTok drafts/inbox for you to finish; "direct" = posts
    "tiktok_privacy": "PUBLIC_TO_EVERYONE",  # direct mode only; unaudited TikTok apps may only use SELF_ONLY
    "research_accounts": [],            # Instagram usernames (Business/Creator accounts) in our niche
    "research_posts_per_account": 30,
    "outlier_multiple": 3.0,            # a post is an outlier at >= this many times the account's median
    "analytics_days": 14,               # keep taking snapshots of a post for this many days
    "judge_after_hours": 72,            # lessons judge a reel on its numbers at 72 h
    "hit_multiple": 2.0,                # >= 2x the recent median views = hit (remake with 3 new hooks)
    "flop_multiple": 0.5,               # <= 0.5x = flop (write one lesson)
    "min_group": 3,                     # a lesson about a group (e.g. question hooks) needs at least this many reels
}


def now():
    return dt.datetime.now(dt.timezone.utc)


def iso(t):
    return t.astimezone(dt.timezone.utc).isoformat(timespec="seconds")


def parse_time(s):
    t = dt.datetime.fromisoformat(s.replace("Z", "+00:00").replace("+0000", "+00:00"))
    return t if t.tzinfo else t.replace(tzinfo=IST)


def load_json(path, default):
    p = Path(path)
    if not p.exists():
        return default
    return json.loads(p.read_text(encoding="utf-8"))


def save_json(path, obj):
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(json.dumps(obj, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    os.replace(tmp, p)


def config():
    cfg = dict(DEFAULT_CONFIG)
    cfg.update(load_json(DATA / "config.json", {}))
    return cfg


def accounts():
    """The brands we run, from content/autopilot/accounts.json (key -> profile)."""
    return load_json(DATA / "accounts.json", {})


def brand(key):
    b = accounts().get(key)
    if not b:
        raise KeyError(f"unknown brand '{key}' (see content/autopilot/accounts.json)")
    return {"key": key, **b}


def brand_dir(key):
    d = DATA / key
    d.mkdir(parents=True, exist_ok=True)
    return d


def brand_secret(key, name, required=True):
    """Per-brand secrets live in env vars with the brand as suffix, e.g. META_PAGE_TOKEN_TEMPLE."""
    return secret(f"{name}_{key.upper()}", required)


def secret(name, required=True):
    v = (os.environ.get(name) or _user_env(name) or "").strip()
    if required and not v:
        raise MissingSecret(name)
    return v


def _user_env(name):
    """Values saved with setx reach new processes only; read the registry so a long-running shell sees them too."""
    if os.name != "nt":
        return None
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
            return winreg.QueryValueEx(k, name)[0]
    except OSError:
        return None


class MissingSecret(RuntimeError):
    def __init__(self, name):
        super().__init__(f"{name} is not set (see tools/autopilot/SETUP.md)")
        self.name = name


class ApiError(RuntimeError):
    pass


def log(msg):
    line = f"[{dt.datetime.now(IST):%Y-%m-%d %H:%M}] {msg}"
    print(line, flush=True)
    PRIVATE.mkdir(parents=True, exist_ok=True)
    with open(PRIVATE / "autopilot.log", "a", encoding="utf-8") as f:
        f.write(line + "\n")


def http(method, url, session=None, retries=3, **kw):
    """requests call with retries on network errors and 429/5xx. Returns the Response (any status)."""
    import requests
    s = session or requests
    kw.setdefault("timeout", 120)
    for attempt in range(retries):
        try:
            r = s.request(method, url, **kw)
        except requests.RequestException as e:   # network hiccup
            if attempt == retries - 1:
                raise ApiError(f"{method} {redact(url)}: {e}") from e
            time.sleep(2 ** attempt * 3)
            continue
        if r.status_code in (429, 500, 502, 503, 504) and attempt < retries - 1:
            time.sleep(2 ** attempt * 5)
            continue
        return r
    return r


def redact(url):
    return re.sub(r"(access_token=)[^&]+", r"\1***", str(url))


# ---------- captions and reels ----------

HOOK_TYPES = ("question", "number", "you", "negation", "statement")
_NUM_WORDS = r"\b(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|\d[\d,]*)\b"


def hook_type(hook):
    h = hook.lower()
    if "?" in h:
        return "question"
    if re.search(_NUM_WORDS, h):
        return "number"
    if re.search(r"\byou(r|'re)?\b", h):
        return "you"
    if re.search(r"\b(never|nobody|no one|nothing|not|don't|didn't|can't)\b", h):
        return "negation"
    return "statement"


def parse_caption(text):
    text = (text or "").strip()
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    hook = lines[0] if lines else ""
    day = re.search(r"\bDay\s+(\d+)\b", text)
    series = re.search(r"\bDay\s+\d+\s*·\s*([^#·\n]+?)\s*#\d+", text)
    cta = re.search(r'Comment\s+"([^"]+)"', text)
    return {
        "hook": hook,
        "hook_type": hook_type(hook),
        "hook_words": len(re.findall(r"[\w']+", hook)),
        "day": int(day.group(1)) if day else None,
        "series": series.group(1).strip() if series else None,
        "cta_word": cta.group(1) if cta else None,
        "share_ask": bool(re.search(r"\bsend this to\b", text, re.I)),
    }


def find_reel(reel_id):
    """reel_id like 'day107-en' -> (mp4 path, caption path, cover path or None)."""
    folder = REELS / reel_id
    cap = CAPTIONS / f"{reel_id}.txt"
    if not folder.is_dir():
        raise FileNotFoundError(f"no folder {folder}")
    mp4s = [p for p in folder.glob("*.mp4") if "cover" not in p.name.lower()]
    if not mp4s:
        raise FileNotFoundError(f"no rendered .mp4 in {folder}")
    mp4 = max(mp4s, key=lambda p: p.stat().st_mtime)
    if not cap.exists():
        raise FileNotFoundError(f"no caption {cap}")
    covers = sorted(folder.glob("*cover*.jpg"))
    return mp4, cap, (covers[0] if covers else None)


def reel_id_for_day(day):
    if day is None:
        return None
    hits = sorted(CAPTIONS.glob(f"day{day}-*.txt"))
    hits = [h for h in hits if not h.name.endswith(".alt.txt")]
    return hits[0].stem if hits else None


def video_seconds(path):
    exe = shutil.which("ffprobe")
    if not exe or not path or not Path(path).exists():
        return None
    try:
        out = subprocess.run([exe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                             capture_output=True, text=True, timeout=60).stdout.strip()
        return round(float(out), 1)
    except (ValueError, subprocess.SubprocessError):
        return None


def median(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


class Lock:
    """One run at a time (Task Scheduler can overlap a slow upload with the next tick)."""

    def __init__(self, name, stale_minutes=90):
        self.path = PRIVATE / f"{name}.lock"
        self.stale = stale_minutes * 60

    def __enter__(self):
        PRIVATE.mkdir(parents=True, exist_ok=True)
        if self.path.exists() and time.time() - self.path.stat().st_mtime < self.stale:
            raise SystemExit(f"{self.path.name}: another run is in progress")
        self.path.write_text(str(os.getpid()))
        return self

    def __exit__(self, *a):
        self.path.unlink(missing_ok=True)
