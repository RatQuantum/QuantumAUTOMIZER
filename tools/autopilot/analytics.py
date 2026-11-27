"""The analytics agent: snapshot every brand's recent posts on Instagram, Facebook, YouTube and TikTok.

  python tools/autopilot/analytics.py            (all brands)
  python tools/autopilot/analytics.py temple

It lists each brand's own recent posts on each platform (so videos posted by hand count too), records views, reach,
likes, comments, shares, saves, follows and average watch time where the platform gives them, and keeps one
snapshot a day per post for `analytics_days` days. A platform that is not connected yet is skipped.
Writes content/autopilot/<brand>/metrics.json, then runs lessons.py for that brand."""
import datetime as dt
import sys

sys.path.insert(0, __import__("os").path.dirname(__file__))
from common import (ApiError, MissingSecret, accounts, brand, brand_dir, config, iso, load_json, log, now,  # noqa
                    parse_caption, parse_time, reel_id_for_day, save_json)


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


def run_brand(key, clients=None):
    clients = clients or {}
    cfg = config()
    days = cfg["analytics_days"]
    b = brand(key)
    path = brand_dir(key) / "metrics.json"
    db = load_json(path, {})
    done = {}

    def client(name):
        if name not in clients:
            if name == "meta":
                from meta_api import Meta
                clients[name] = Meta(key)
            elif name == "youtube":
                from youtube_api import YouTube
                clients[name] = YouTube(key)
            else:
                from tiktok_api import TikTok
                clients[name] = TikTok(key)
        return clients[name]

    for p in b["platforms"]:
        n = 0
        try:
            if p == "instagram":
                meta = client("meta")
                for m in meta.ig_media():
                    if m.get("media_product_type") not in ("REELS", None) and m.get("media_type") != "VIDEO":
                        continue
                    if due(db, f"instagram:{m['id']}", m.get("timestamp"), days):
                        record(db, "instagram", m["id"], m.get("caption", ""), m.get("timestamp"),
                               m.get("permalink"), meta.ig_insights(m["id"]))
                        n += 1
            elif p == "facebook":
                meta = client("meta")
                for v in meta.fb_reels():
                    if due(db, f"facebook:{v['id']}", v.get("created_time"), days):
                        link = v.get("permalink_url")
                        if link and link.startswith("/"):
                            link = "https://www.facebook.com" + link
                        record(db, "facebook", v["id"], v.get("description", ""), v.get("created_time"), link,
                               meta.fb_insights(v["id"]))
                        n += 1
            elif p == "youtube":
                from youtube_api import video_metrics
                for v in client("youtube").my_videos():
                    sn = v.get("snippet", {})
                    if due(db, f"youtube:{v['id']}", sn.get("publishedAt"), days):
                        cap = (sn.get("title", "") + "\n\n" + sn.get("description", "")).strip()
                        record(db, "youtube", v["id"], cap, sn.get("publishedAt"),
                               f"https://www.youtube.com/shorts/{v['id']}", video_metrics(v))
                        n += 1
            elif p == "tiktok":
                from tiktok_api import tiktok_metrics
                for v in client("tiktok").videos():
                    posted = iso(dt.datetime.fromtimestamp(v["create_time"], dt.timezone.utc))
                    if due(db, f"tiktok:{v['id']}", posted, days):
                        cap = v.get("video_description") or v.get("title") or ""
                        record(db, "tiktok", v["id"], cap, posted, v.get("share_url"), tiktok_metrics(v))
                        n += 1
            done[p] = n
        except MissingSecret:
            done[p] = "not connected"
        except ApiError as e:
            log(f"analytics {key}: {p} error: {e}")
            done[p] = "error"
    save_json(path, db)
    log(f"analytics {key}: " + ", ".join(f"{p} {v}" for p, v in done.items()))
    import lessons
    lessons.run(key)
    return done


def run(keys=None):
    return {k: run_brand(k) for k in (keys or accounts())}


def main():
    run(sys.argv[1:] or None)
    return 0


if __name__ == "__main__":
    sys.exit(main())
