"""The analytics agent: snapshot every recent reel's numbers on Instagram, Facebook and TikTok.

  python tools/autopilot/analytics.py

It lists our own recent posts on each platform (so reels posted by hand count too), takes a snapshot of views,
reach, likes, comments, shares, saves, follows and average watch time, and keeps one snapshot a day for each post
for `analytics_days` days. A platform without keys is skipped. Writes content/autopilot/metrics.json, then runs
lessons.py."""
import datetime as dt
import sys

sys.path.insert(0, __import__("os").path.dirname(__file__))
from common import (DATA, ApiError, MissingSecret, config, iso, load_json, log, now, parse_caption,  # noqa: E402
                    parse_time, reel_id_for_day, save_json)

METRICS = DATA / "metrics.json"


def record(db, platform, media_id, caption, posted_at, permalink, numbers, t=None):
    t = t or now()
    key = f"{platform}:{media_id}"
    feats = parse_caption(caption)
    entry = db.setdefault(key, {"platform": platform, "media_id": str(media_id), "snapshots": []})
    entry.update({"posted_at": posted_at, "permalink": permalink, "day": feats["day"],
                  "reel_id": reel_id_for_day(feats["day"]), "features": feats})
    age_h = round((t - parse_time(posted_at)).total_seconds() / 3600, 1) if posted_at else None
    snap = {"at": iso(t), "age_h": age_h, **{k: v for k, v in numbers.items() if v is not None}}
    snaps = entry["snapshots"]
    if snaps and snaps[-1]["at"][:10] == snap["at"][:10]:
        snaps[-1] = snap          # one snapshot per day: keep the latest of the day
    else:
        snaps.append(snap)
    return entry


def due(db, key, posted_at, days):
    if not posted_at:
        return False
    age_d = (now() - parse_time(posted_at)).total_seconds() / 86400
    return age_d <= days or not db.get(key, {}).get("snapshots")


def run(meta=None, tiktok=None):
    cfg = config()
    days = cfg["analytics_days"]
    db = load_json(METRICS, {})
    done = {}

    try:
        if meta is None:
            from meta_api import Meta
            meta = Meta()
    except MissingSecret as e:
        log(f"analytics: Instagram/Facebook skipped, {e}")
        meta = None
    if meta is not None:
        if "instagram" in cfg["platforms"]:
            n = 0
            try:
                for m in meta.ig_media():
                    if m.get("media_product_type") not in ("REELS", None) and m.get("media_type") != "VIDEO":
                        continue
                    if not due(db, f"instagram:{m['id']}", m.get("timestamp"), days):
                        continue
                    record(db, "instagram", m["id"], m.get("caption", ""), m.get("timestamp"), m.get("permalink"),
                           meta.ig_insights(m["id"]))
                    n += 1
            except ApiError as e:
                log(f"analytics: instagram error: {e}")
            done["instagram"] = n
        if "facebook" in cfg["platforms"]:
            n = 0
            try:
                for v in meta.fb_reels():
                    if not due(db, f"facebook:{v['id']}", v.get("created_time"), days):
                        continue
                    link = v.get("permalink_url")
                    if link and link.startswith("/"):
                        link = "https://www.facebook.com" + link
                    record(db, "facebook", v["id"], v.get("description", ""), v.get("created_time"), link,
                           meta.fb_insights(v["id"]))
                    n += 1
            except ApiError as e:
                log(f"analytics: facebook error: {e}")
            done["facebook"] = n

    if "tiktok" in cfg["platforms"]:
        try:
            from tiktok_api import TikTok, tiktok_metrics
            tiktok = tiktok or TikTok()
            n = 0
            for v in tiktok.videos():
                posted = iso(dt.datetime.fromtimestamp(v["create_time"], dt.timezone.utc))
                if not due(db, f"tiktok:{v['id']}", posted, days):
                    continue
                cap = v.get("video_description") or v.get("title") or ""
                record(db, "tiktok", v["id"], cap, posted, v.get("share_url"), tiktok_metrics(v))
                n += 1
            done["tiktok"] = n
        except (MissingSecret, ApiError) as e:
            log(f"analytics: tiktok skipped, {e}")

    save_json(METRICS, db)
    log("analytics: snapshots " + (", ".join(f"{k} {v}" for k, v in done.items()) or "none (no keys set yet)"))
    import lessons
    lessons.run()
    return done


def main():
    run()
    return 0


if __name__ == "__main__":
    sys.exit(main())
