"""The research agent: for each brand, scan the latest posts of the niche accounts it watches and keep the outliers.

  python tools/autopilot/research.py              (all brands)
  python tools/autopilot/research.py indane

Sources (accounts.json -> research):
  instagram  Instagram Business Discovery (the account must be Business/Creator; needs any brand connected to Meta)
  youtube    YouTube Data API (channel handles like @name or UC... ids; needs YOUTUBE_API_KEY or a brand's login)
  facebook   listed, but other Pages' posts need Meta's "Page Public Content Access" review, so they are skipped
  tiktok     listed, but TikTok only opens other accounts' videos to academic researchers, so they are skipped
An outlier is a post at >= outlier_multiple x that account's median (views when given, else likes + 3 x comments).
Writes content/autopilot/<brand>/research/<date>.md and appends new hooks to content/autopilot/<brand>/hook-bank.md."""
import datetime as dt
import sys

sys.path.insert(0, __import__("os").path.dirname(__file__))
from common import (IST, ApiError, MissingSecret, accounts, brand, brand_dir, config, hook_type, load_json,  # noqa
                    log, median, save_json)

NO_API = {
    "facebook": "skipped: Meta only shows other Pages' posts to apps with 'Page Public Content Access' approval",
    "tiktok": "skipped: TikTok's API for other accounts' videos is only for academic researchers",
}


def score(m):
    if isinstance(m.get("view_count"), (int, float)):
        return m["view_count"], "views"
    return (m.get("like_count") or 0) + 3 * (m.get("comments_count") or 0), "engagement"


def outliers(platform, account, posts, multiple):
    """posts: [{score, kind, hook, permalink, posted}] -> (outliers, median)."""
    med = median([p["score"] for p in posts])
    if not med:
        return [], med
    out = []
    for p in posts:
        if p["score"] >= multiple * med:
            out.append({**p, "platform": platform, "account": account, "multiple": round(p["score"] / med, 1),
                        "hook_type": hook_type(p["hook"])})
    return out, med


def instagram_posts(meta, name, n):
    acc = meta.business_discovery(name, n)
    posts = []
    for m in acc["media"]:
        if not (m.get("media_product_type") == "REELS" or m.get("media_type") == "VIDEO"):
            continue
        s, kind = score(m)
        posts.append({"score": s, "kind": kind, "hook": ((m.get("caption") or "").strip().splitlines() or [""])[0][:200],
                      "permalink": m.get("permalink"), "posted": (m.get("timestamp") or "")[:10]})
    return posts


def youtube_posts(yt, handle, n):
    ch = yt.channel(handle)
    posts = []
    for v in yt.uploads(ch["contentDetails"]["relatedPlaylists"]["uploads"], n):
        views = int(v.get("statistics", {}).get("viewCount", 0))
        posts.append({"score": views, "kind": "views", "hook": v["snippet"]["title"][:200],
                      "permalink": f"https://www.youtube.com/watch?v={v['id']}",
                      "posted": v["snippet"].get("publishedAt", "")[:10]})
    return posts


def write_report(b, day, rows, summary):
    lines = [f"# Research {day}: outliers in {b['name']}'s niche", "",
             "An outlier is a post at or above that account's usual (median) result by the multiple shown. "
             "Read the hooks before picking the next topic.", "",
             "| Platform | Account | Median | Posts | Status |", "|---|---|---|---|---|"]
    lines += [f"| {p} | {a} | {m if m is not None else '-'} | {n} | {st} |" for p, a, m, n, st in summary]
    lines += ["", "| × | Platform | Account | Hook / title | Type | Posted | Link |", "|---|---|---|---|---|---|---|"]
    for r in rows:
        hook = r["hook"].replace("|", "/") or "(no caption)"
        lines.append(f"| {r['multiple']}× | {r['platform']} | {r['account']} | {hook} | {r['hook_type']} | "
                     f"{r['posted']} | [open]({r['permalink']}) |")
    if not rows:
        lines.append("| - | - | - | no outliers today | - | - | - |")
    path = brand_dir(b["key"]) / "research" / f"{day}.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return path


def add_to_bank(b, rows, day):
    d = brand_dir(b["key"])
    seen_file, bank = d / "research" / "seen.json", d / "hook-bank.md"
    seen = set(load_json(seen_file, []))
    new = [r for r in rows if r["permalink"] and r["permalink"] not in seen]
    if not new:
        return 0
    head = f"# Hook bank for {b['name']}: hooks from outlier posts in our niche (newest first)\n\n"
    old = bank.read_text(encoding="utf-8") if bank.exists() else head
    body = old[len(head):] if old.startswith(head) else old
    block = "".join(f"- {day} · {r['multiple']}× {r['platform']} {r['account']} · *{r['hook_type']}* · {r['hook']} "
                    f"([link]({r['permalink']}))\n" for r in new)
    bank.write_text(head + block + body, encoding="utf-8")
    save_json(seen_file, sorted(seen | {r["permalink"] for r in new}))
    return len(new)


def run_brand(key, meta=None, yt=None):
    cfg = config()
    b = brand(key)
    n, multiple = cfg["research_posts_per_account"], cfg["outlier_multiple"]
    rows, summary = [], []
    sources = b.get("research", {})
    for platform in ("instagram", "youtube", "facebook", "tiktok"):
        for name in sources.get(platform, []):
            label = ("@" + name.lstrip("@")) if platform != "youtube" or not name.startswith("UC") else name
            if platform in NO_API:
                summary.append((platform, label, None, 0, NO_API[platform]))
                continue
            try:
                if platform == "instagram":
                    if meta is None:
                        from meta_api import Meta
                        meta = Meta.any_connected()
                    posts = instagram_posts(meta, name.lstrip("@"), n)
                else:
                    if yt is None:
                        from youtube_api import YouTube
                        yt = YouTube.for_research()
                    posts = youtube_posts(yt, name, n)
            except MissingSecret as e:
                summary.append((platform, label, None, 0, f"skipped: not connected ({e.name})"))
                continue
            except ApiError as e:
                summary.append((platform, label, None, 0, f"skipped: {str(e)[:80]}"))
                continue
            found, med = outliers(platform, label, posts, multiple)
            rows += found
            summary.append((platform, label, med, len(posts), f"{len(found)} outliers"))
    rows.sort(key=lambda r: -r["multiple"])
    day = dt.datetime.now(IST).date().isoformat()
    path = write_report(b, day, rows, summary)
    added = add_to_bank(b, rows, day)
    log(f"research {key}: {len(rows)} outliers, {added} new hooks banked -> {path.name}")
    return path


def run(keys=None, **kw):
    return {k: run_brand(k, **kw) for k in (keys or accounts())}


def main():
    run(sys.argv[1:] or None)
    return 0


if __name__ == "__main__":
    sys.exit(main())
